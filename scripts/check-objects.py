"""Check plates 111–150 against their Commons pages and local file digests.

Offline by default. --restore-missing retrieves only absent JPEGs from the
recorded Wikimedia thumbnail URLs. No resampling, edits or overwrites.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import subprocess
import time
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
ATLAS = ROOT / 'atlas'
IDS = set(range(111, 151))


def check(condition, message):
    if not condition:
        raise ValueError(message)


def check_metadata(row, work):
    ident = row['id']
    for key in ('photo', 'source', 'credit', 'license'):
        check(work[key] == row[key], f'{ident}: {key} 与目录不一致')
    check(work['kind'] == ('建筑' if ident < 131 else '雕塑'), f'{ident}: 门类不符')
    check(row['license'] in row['offered'], f'{ident}: 许可未列在记录中')
    check(row['credit'].strip(), f'{ident}: 缺署名')
    if row['license'].startswith('CC '):
        _, kind, version = row['license'].lower().split()
        target = f'creativecommons.org/licenses/{kind}/{version}'
        check(any(url.split('://', 1)[-1].rstrip('/') == target for url in row['licenseLinks']),
              f'{ident}: 许可条款与链接不一致')
    else:
        check(row['license'] in ('Attribution', 'Public domain'), f'{ident}: 需复核许可')
    page, image = map(urlsplit, (row['photo'], row['file']))
    check(page.scheme == image.scheme == 'https' and page.hostname == 'commons.wikimedia.org'
          and page.path.startswith('/wiki/File:'), f'{ident}: 图版来源页不符')
    check(image.hostname in ('upload.wikimedia.org', 'thumb.wikimedia.org')
          and image.path.startswith('/wikipedia/commons/thumb/'), f'{ident}: 缩略图来源不符')
    check(unquote(image.path.split('/')[-2]) == unquote(page.path.split('File:', 1)[1]),
          f'{ident}: 缩略图与许可页文件名不符')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--restore-missing', action='store_true')
    args = cli.parse_args()
    rows = json.loads((ATLAS / 'object-photos.json').read_text(encoding='utf-8'))
    check(len(rows) == len(IDS) and {r['id'] for r in rows} == IDS, '编号缺失或重复')
    works = json.loads((ATLAS / 'works.json').read_text(encoding='utf-8'))
    indexed = {w['id']: w for w in works}
    seen = set()
    for row in rows:
        ident = row['id']
        check_metadata(row, indexed[ident])
        path = ROOT / 'assets' / 'works' / f'{ident}.jpg'
        missing = not path.exists()
        if missing and args.restore_missing:
            data = subprocess.check_output(['curl', '-fsSL', '--proto', '=https',
                                            '--max-time', '40', '--max-filesize', '8000000',
                                            row['file']])
            time.sleep(1)
        else:
            data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        check(digest == row['sha256'], f'{ident}: 图版发生变化，需复核')
        check(digest not in seen, f'{ident}: 图版重复')
        seen.add(digest)
        if missing:
            with path.open('xb') as stream:
                stream.write(data)
    print('建筑、雕塑图版校验通过', len(rows), dict(Counter(r['license'] for r in rows)))


if __name__ == '__main__':
    main()
