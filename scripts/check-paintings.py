"""Check the 40 painting plates against atlas/paintings-sources.json.

Run offline with python3 scripts/check-paintings.py. With Pillow installed,
--restore-missing retrieves missing plates from the exact Commons image URL
recorded for each work. Existing images are never overwritten. A discrepancy
in the downloaded image or in JPEG encoder output requires manual review.
"""
import argparse
from collections import Counter
import hashlib
import io
import json
from pathlib import Path
import subprocess
import tempfile
import time
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
ATLAS = ROOT / 'atlas'
IDS = set(range(71, 111))


def check(condition, message):
    if not condition:
        raise ValueError(message)


def check_metadata(row, work):
    ident = row['id']
    for field in ('credit', 'license', 'source', 'photo'):
        check(work[field] == row[field], f'{ident}: {field} 与作品目录不一致')
    check(work['kind'] == '绘画', f'{ident}: 不是绘画')
    check(row['license'] in ('CC BY-SA 3.0', 'CC BY-SA 4.0', 'Public domain'),
          f'{ident}: 许可类型需要人工复核')
    page = urlsplit(row['photo'])
    remote = urlsplit(row['file'])
    check(page.scheme == 'https' and page.hostname == 'commons.wikimedia.org'
          and page.path.startswith('/wiki/File:'), f'{ident}: 图版来源页不符')
    check(remote.scheme == 'https' and remote.hostname == 'upload.wikimedia.org'
          and remote.path.startswith('/wikipedia/commons/'), f'{ident}: 图像地址不符')
    filename = remote.path.split('/')[-2 if '/thumb/' in remote.path else -1]
    check(unquote(filename) == unquote(page.path.split('File:', 1)[1]),
          f'{ident}: 图像与许可页文件名不一致')
    for key in ('source', 'article'):
        check(urlsplit(row[key]).scheme == 'https', f'{ident}: {key} 链接不符')


def retrieve(row):
    from PIL import Image, ImageOps

    with tempfile.TemporaryDirectory() as folder:
        raw = Path(folder) / 'source'
        subprocess.run(['curl', '-fsSL', '--proto', '=https', '--max-time', '90',
                        '--max-filesize', '48000000', '-o', str(raw), row['file']], check=True)
        with Image.open(raw) as image:
            image.draft('RGB', (1550, 1550))
            scaled = ImageOps.exif_transpose(image)
            scaled.thumbnail((1750, 1750), Image.Resampling.LANCZOS)
            check(list(scaled.size) == row['pixels'], f"{row['id']}: 恢复后尺寸不同")
            out = io.BytesIO()
            scaled.convert('RGB').save(out, format='JPEG', quality=90,
                                       optimize=True, progressive=True)
            return out.getvalue()


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--restore-missing', action='store_true')
    args = cli.parse_args()
    rows = json.loads((ATLAS / 'paintings-sources.json').read_text(encoding='utf-8'))
    check(len(rows) == len(IDS) and {r['id'] for r in rows} == IDS, '图版编号缺失或重复')
    works = json.loads((ATLAS / 'works.json').read_text(encoding='utf-8'))
    indexed = {w['id']: w for w in works}
    seen = set()
    for row in rows:
        ident = row['id']
        check_metadata(row, indexed[ident])
        path = ROOT / 'assets' / 'works' / f'{ident}.jpg'
        missing = not path.exists()
        if missing and args.restore_missing:
            data = retrieve(row)
            time.sleep(1)
        else:
            data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        check(digest == row['sha256'], f'{ident}: 图版内容已变动，需复核')
        check(digest not in seen, f'{ident}: 图版重复')
        seen.add(digest)
        if missing:
            with path.open('xb') as dest:
                dest.write(data)
    print(f'{len(rows)} 件绘画图版校验通过', dict(Counter(r['license'] for r in rows)))


if __name__ == '__main__':
    main()
