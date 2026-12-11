#!/usr/bin/env python3
"""Fetch freely licensed Wikipedia/Commons images for events, people and snapshots.

Run from the project root:

    python3 scripts/build_history_images.py

The script reads the record inventory from dump_history_records.mjs, resolves
each article to a Wikimedia Commons lead image, downloads a 640px thumbnail,
normalises it to WebP, and writes src/history-images.js plus a missing report.
"""

from __future__ import annotations

import concurrent.futures
import html
import io
import json
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

import requests
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "history-images"
MANIFEST = ROOT / "src" / "history-images.js"
MISSING_REPORT = ROOT / "data" / "history-images-missing.json"
OVERRIDES_FILE = ROOT / "scripts" / "history-image-overrides.json"
SOURCE_CACHE = ROOT / "data" / "history-images-sources.json"

USER_AGENT = "euro-redraw-image-builder/1.0 (educational local project)"
PLURALS = {"event": "events", "person": "people", "snapshot": "snapshots"}
WIKI = {
    "zh": "https://zh.wikipedia.org/w/api.php",
    "en": "https://en.wikipedia.org/w/api.php",
}
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
BATCH_SIZE = 50
THUMB_WIDTH = 640
MAX_IMAGE_EDGE = 900

session = requests.Session()
session.headers.update({"User-Agent": USER_AGENT})


def api_get(endpoint: str, params: dict[str, Any], attempts: int = 6) -> dict[str, Any]:
    params = {**params, "format": "json"}
    last_error: Exception | None = None
    for attempt in range(attempts):
        try:
            time.sleep(0.4)  # Wikimedia asks automated clients to stay polite.
            response = session.get(endpoint, params=params, timeout=45)
            response.raise_for_status()
            return response.json()
        except requests.HTTPError as error:
            last_error = error
            if error.response is not None and error.response.status_code == 429:
                retry_after = error.response.headers.get("Retry-After", "")
                delay = float(retry_after) if retry_after.isdigit() else 6 * (attempt + 1)
                time.sleep(min(delay, 45))
                continue
            time.sleep(1.5 * (attempt + 1))
        except Exception as error:  # noqa: BLE001 - retry on any transient failure
            last_error = error
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"API request failed: {params.get('action')}: {last_error}")


def strip_html(value: str | None) -> str:
    if not value:
        return ""
    text = re.sub(r"<[^>]+>", " ", value)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def load_records() -> list[dict[str, Any]]:
    result = subprocess.run(
        ["node", "--experimental-default-type=module", "scripts/dump_history_records.mjs"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(result.stdout)


def load_overrides() -> dict[str, str]:
    if not OVERRIDES_FILE.exists():
        return {}
    data = json.loads(OVERRIDES_FILE.read_text(encoding="utf-8"))
    return {f"{kind}:{key}": file for kind, key_file in data.items() for key, file in key_file.items()}


def chunks(items: list[Any], size: int) -> list[list[Any]]:
    return [items[i : i + size] for i in range(0, len(items), size)]


def follow_alias(title: str, mappings: list[dict[str, str]]) -> str:
    result = title
    for _ in range(8):
        mapping = next((m for m in mappings if m.get("from") == result), None)
        if not mapping:
            break
        result = mapping["to"]
    return result


def resolve_lead_files(records: list[dict[str, Any]]) -> dict[str, str]:
    """Map record key to a Commons File: title from the article's lead image."""
    resolved: dict[str, str] = {}
    candidates: dict[str, dict[str, Any]] = {}
    for record in records:
        article = record["article"]
        lang = "en" if article.startswith("@") else "zh"
        title = article[1:] if lang == "en" else article
        candidates.setdefault(lang, {})[title] = record

    for lang, title_map in candidates.items():
        titles = list(title_map)
        for batch in chunks(titles, BATCH_SIZE):
            payload = api_get(
                WIKI[lang],
                {
                    "action": "query",
                    "formatversion": 2,
                    "prop": "pageimages",
                    "piprop": "thumbnail|original|name",
                    "pithumbsize": THUMB_WIDTH,
                    "redirects": 1,
                    "titles": "|".join(batch),
                },
            )
            query = payload.get("query", {})
            normalized = query.get("normalized", [])
            redirects = query.get("redirects", [])
            final_to_request: dict[str, str] = {}
            for title in batch:
                final = follow_alias(title, normalized)
                final = follow_alias(final, redirects)
                final_to_request[final] = title
            for page in query.get("pages", []):
                page_title = page.get("title", "")
                request_title = final_to_request.get(page_title, page_title)
                record = title_map.get(request_title)
                if not record or page.get("missing"):
                    continue
                file_name = page.get("pageimage")
                thumbnail = page.get("thumbnail", {}).get("source", "")
                if not file_name or "wikipedia/commons/" not in thumbnail:
                    continue
                resolved[f"{record['kind']}:{record['key']}"] = f"File:{file_name}"
    return resolved


def imageinfo(file_titles: list[str]) -> dict[str, dict[str, Any]]:
    """Fetch metadata for Commons file titles in batches."""
    result: dict[str, dict[str, Any]] = {}
    for batch in chunks(file_titles, BATCH_SIZE):
        payload = api_get(
            COMMONS_API,
            {
                "action": "query",
                "formatversion": 2,
                "titles": "|".join(batch),
                "prop": "imageinfo",
                "iiprop": "url|extmetadata|mime|size",
                "iiurlwidth": THUMB_WIDTH,
            },
        )
        query = payload.get("query", {})
        normalized = query.get("normalized", [])
        redirects = query.get("redirects", [])
        final_to_request: dict[str, str] = {}
        for title in batch:
            final = follow_alias(title, normalized)
            final = follow_alias(final, redirects)
            final_to_request[final] = title
        for page in query.get("pages", []):
            final_title = page.get("title", "")
            request_title = final_to_request.get(final_title, final_title)
            info = page.get("imageinfo", [{}])[0] if page.get("imageinfo") else {}
            if info:
                result[request_title] = info
    return result


def free_license(info: dict[str, Any]) -> bool:
    meta = info.get("extmetadata", {})
    license_name = strip_html(meta.get("LicenseShortName", {}).get("value"))
    usage = strip_html(meta.get("UsageTerms", {}).get("value"))
    combined = f"{license_name} {usage}".lower()
    return "fair use" not in combined and "non-free" not in combined and "nonfree" not in combined


_SEARCH_CACHE: dict[str, str | None] = {}


def search_commons(record: dict[str, Any]) -> str | None:
    """Last-resort Commons search for records whose article has no lead image."""
    article = record["article"].lstrip("@")
    queries = [article]
    if record.get("original"):
        queries.append(record["original"])
    for query in dict.fromkeys(q for q in queries if q):
        if query in _SEARCH_CACHE:
            if _SEARCH_CACHE[query]:
                return _SEARCH_CACHE[query]
            continue
        payload = api_get(
            COMMONS_API,
            {
                "action": "query",
                "formatversion": 2,
                "generator": "search",
                "gsrsearch": query,
                "gsrnamespace": 6,
                "gsrlimit": 8,
                "prop": "imageinfo",
                "iiprop": "url|extmetadata|mime",
                "iiurlwidth": THUMB_WIDTH,
            },
        )
        pages = payload.get("query", {}).get("pages", [])
        for page in sorted(pages, key=lambda item: item.get("index", 99)):
            info = (page.get("imageinfo") or [{}])[0]
            mime = info.get("mime", "")
            if not mime.startswith("image/"):
                continue
            if not free_license(info):
                continue
            title = page.get("title", "")
            if title.lower().endswith((".svg", ".gif")):
                continue
            _SEARCH_CACHE[query] = title
            return title
        _SEARCH_CACHE[query] = None
    return None


def normalise_image(data: bytes) -> tuple[bytes, int, int]:
    with Image.open(io.BytesIO(data)) as source:
        source = ImageOps.exif_transpose(source)
        source.thumbnail((MAX_IMAGE_EDGE, MAX_IMAGE_EDGE), Image.Resampling.LANCZOS)
        if source.mode not in ("RGB", "L"):
            source = source.convert("RGB")
        buffer = io.BytesIO()
        source.save(buffer, format="WEBP", quality=82, method=6)
        return buffer.getvalue(), source.width, source.height


def credit_for(info: dict[str, Any]) -> str:
    meta = info.get("extmetadata", {})
    artist = strip_html(meta.get("Artist", {}).get("value"))
    license_name = strip_html(meta.get("LicenseShortName", {}).get("value"))
    if artist and license_name:
        return f"{artist} · {license_name}"
    return artist or license_name or "Wikimedia Commons"


def file_page_url(file_title: str) -> str:
    from urllib.parse import quote

    return "https://commons.wikimedia.org/wiki/" + quote(file_title.replace(" ", "_"))


def thumbnail_candidates(info: dict[str, Any]) -> list[str]:
    """Build standard-size thumb.wikimedia.org URLs; upload.wikimedia.org rate-limits us."""
    from urllib.parse import urlparse

    source = info.get("thumburl") or info.get("url") or ""
    if not source:
        return []
    parsed = urlparse(source)
    path = parsed.path
    if "/wikipedia/commons/" not in path:
        return []
    if "/thumb/" in path:
        prefix, last = path.rsplit("/", 1)
        base = prefix
        filename = re.sub(r"^\d+px-", "", last)
    else:
        filename = path.rsplit("/", 1)[1]
        base = path.replace(
            "/wikipedia/commons/", "/wikipedia/commons/thumb/", 1
        )
    return [
        f"https://thumb.wikimedia.org{base}/{width}px-{filename}"
        for width in (500, 320, 800)
    ]


def download_one(
    record: dict[str, Any], file_title: str, info: dict[str, Any]
) -> tuple[dict[str, Any] | None, str | None]:
    urls = thumbnail_candidates(info)
    if not urls:
        return None, "no thumbnail URL"
    content: bytes | None = None
    width = height = 0
    last_error: Exception | None = None
    for thumb_url in urls:
        for attempt in range(2):
            try:
                time.sleep(0.2 * (attempt + 1))
                response = session.get(thumb_url, timeout=60)
                response.raise_for_status()
                content, width, height = normalise_image(response.content)
                break
            except Exception as error:  # noqa: BLE001
                last_error = error
                time.sleep(1.5 * (attempt + 1))
        if content is not None:
            break
    if content is None:
        return None, f"download failed: {last_error}"

    key = re.sub(r"[^a-zA-Z0-9_-]", "-", record["key"])
    path = OUT_DIR / record["kind"] / f"{key}.webp"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)
    meta = info.get("extmetadata", {})
    entry = {
        "src": f"assets/history-images/{record['kind']}/{key}.webp",
        "credit": credit_for(info),
        "license": strip_html(meta.get("LicenseShortName", {}).get("value")),
        "licenseUrl": strip_html(meta.get("LicenseUrl", {}).get("value")),
        "fileUrl": file_page_url(file_title),
        "article": record["article"],
        "width": width,
        "height": height,
    }
    return entry, None


def write_manifest(manifest: dict[str, dict[str, dict[str, Any]]]) -> None:
    lines = [
        "// Generated by scripts/build_history_images.py. Do not edit by hand.",
        "export const historyImages = ",
        json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True),
        ";",
        "",
    ]
    MANIFEST.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    for kind in PLURALS:
        (OUT_DIR / kind).mkdir(parents=True, exist_ok=True)

    records = load_records()
    overrides = load_overrides()
    counts = ", ".join(
        f"{plural} {sum(r['kind'] == kind for r in records)}"
        for kind, plural in PLURALS.items()
    )
    print(f"Records: {len(records)} ({counts})")

    files = (
        json.loads(SOURCE_CACHE.read_text(encoding="utf-8"))
        if SOURCE_CACHE.exists()
        else {}
    )
    if files:
        print(f"Loaded {len(files)} cached image sources")
    pending_resolve = [
        record
        for record in records
        if f"{record['kind']}:{record['key']}" not in files
    ]
    if pending_resolve:
        files.update(resolve_lead_files(pending_resolve))
    print(f"Lead images resolved: {len(files)}")

    # Search Commons for the remainder.
    for record in records:
        record_id = f"{record['kind']}:{record['key']}"
        if record_id in files:
            continue
        found = search_commons(record)
        if found:
            files[record_id] = found
    print(f"Images after Commons search: {len(files)}")
    SOURCE_CACHE.write_text(
        json.dumps(files, ensure_ascii=False, indent=2, sort_keys=True),
        encoding="utf-8",
    )

    for record_id, file_title in overrides.items():
        files[record_id] = file_title

    manifest: dict[str, dict[str, dict[str, Any]]] = {
        plural: {} for plural in PLURALS.values()
    }
    force = "--force" in sys.argv
    if MANIFEST.exists() and not force:
        source = MANIFEST.read_text(encoding="utf-8")
        existing = json.loads(source[source.index("{") : source.rindex(";")])
        manifest.update(existing)
        print(
            "Kept "
            + ", ".join(
                f"{len(manifest[plural])} {plural}" for plural in PLURALS.values()
            )
            + " images already on disk"
        )

    pending = [
        record
        for record in records
        if record["key"] not in manifest[PLURALS[record["kind"]]]
    ]
    titles = sorted({files[f"{r['kind']}:{r['key']}"] for r in pending if f"{r['kind']}:{r['key']}" in files})
    metadata = imageinfo(titles) if titles else {}
    missing: list[dict[str, str]] = []

    tasks = []
    for record in pending:
        record_id = f"{record['kind']}:{record['key']}"
        file_title = files.get(record_id)
        info = metadata.get(file_title) if file_title else None
        if not file_title or not info:
            missing.append({**record, "reason": "no image found"})
            continue
        if not free_license(info):
            missing.append({**record, "reason": "non-free license"})
            continue
        tasks.append((record, file_title, info))

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        futures = {
            pool.submit(download_one, record, file_title, info): record
            for record, file_title, info in tasks
        }
        for future in concurrent.futures.as_completed(futures):
            record = futures[future]
            entry, error = future.result()
            if error:
                missing.append({**record, "reason": error})
            elif entry:
                manifest[PLURALS[record["kind"]]][record["key"]] = entry

    write_manifest(manifest)
    MISSING_REPORT.write_text(
        json.dumps(missing, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(
        ", ".join(
            f"{len(manifest[plural])} {plural} images"
            for plural in PLURALS.values()
        )
        + f"; {len(missing)} unresolved."
    )
    if missing:
        print(f"Missing report: {MISSING_REPORT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
