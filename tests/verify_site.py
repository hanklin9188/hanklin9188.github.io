"""Dependency-free static and optional HTTP verification: python tests/verify_site.py --url http://127.0.0.1:8191/"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin
from urllib.request import urlopen
import argparse
import hashlib
import json
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]

class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.anchors = []
        self.assets = set()
        self.schema = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, ('Duplicate ID', attrs['id'])
            self.ids.add(attrs['id'])
        for key in ('src', 'href'):
            value = attrs.get(key, '')
            if value.startswith('#'):
                if len(value) > 1:
                    self.anchors.append(value[1:])
            elif value and ':' not in value and not value.startswith('//'):
                self.assets.add(value.split('#')[0].split('?')[0])

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--url')
    parser.add_argument('--baseline', help='Optional Git ref for unchanged existing assets')
    parser.add_argument('--allow-changed', action='append', default=[], help='Exact original asset intentionally revised; repeat for each file')
    options = parser.parse_args()
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    document = Document()
    document.feed(page)
    assert set(document.anchors) <= document.ids, ('Missing anchors', set(document.anchors) - document.ids)
    document.assets.update(['index.html', 'assets/fonts/geist-latin.woff2', 'assets/social-preview.png', 'robots.txt', 'sitemap.xml'])
    for folder in ['assets', 'papers', 'resume', 'projects', 'data']:
        document.assets.update(path.relative_to(ROOT).as_posix() for path in (ROOT / folder).rglob('*') if path.is_file())
    if (ROOT / 'casebook.json').exists():
        for key in json.loads((ROOT / 'casebook.json').read_text(encoding='utf-8-sig')):
            name = key + '.html'
            case = Document()
            case.feed((ROOT / name).read_text(encoding='utf-8'))
            document.assets.add(name)
            document.assets.update('index.html' if a == './' else a for a in case.assets)
            for other in ('fad', 'sharing', 'kvpareto'):
                assert (other in case.ids) == (other == key), (key, other)
    assert all((ROOT / name).is_file() for name in document.assets), ('Missing files', [name for name in document.assets if not (ROOT / name).is_file()])
    assert 'chatgpt' not in page.lower()
    assert 'https://hanklin9188.github.io/' in page
    ET.parse(ROOT / 'sitemap.xml')
    dataset = json.loads((ROOT / 'data/itri-evaluation.json').read_text(encoding='utf-8'))
    assert len(dataset['records']) == 24
    assert len({(r['size'], r['mode'], r['role'], r['precision']) for r in dataset['records']}) == 24
    for record in dataset['records']:
        assert abs(record['correct'] / record['scored'] * 100 - record['accuracy']) < 1e-9
    original_count = 0
    if options.baseline:
        originals = subprocess.check_output(['git', 'ls-tree', '-r', '--name-only', options.baseline, '--', 'papers', 'resume', 'projects', 'data'], cwd=ROOT, text=True).splitlines()
        assert set(options.allow_changed) <= set(originals), ('Unknown baseline asset', options.allow_changed)
        for name in originals:
            path = ROOT / name
            assert path.is_file(), ('Original artifact missing', name)
            if name in options.allow_changed:
                continue
            original = subprocess.check_output(['git', 'show', options.baseline + ':' + name], cwd=ROOT)
            current = path.read_bytes()
            if path.suffix in ('.json', '.csv'):
                assert original.replace(b'\r\n', b'\n') == current.replace(b'\r\n', b'\n'), name
            else:
                assert hashlib.sha256(original).digest() == hashlib.sha256(current).digest(), name
            original_count += 1
    if options.url:
        for name in sorted(document.assets):
            with urlopen(urljoin(options.url, name), timeout=20) as response:
                assert response.status == 200, (name, response.status)
                remote = response.read()
                local = (ROOT / name).read_bytes()
                if name.endswith(('.html', '.css', '.js', '.mjs', '.svg', '.txt', '.xml', '.json', '.csv', '.tex')):
                    assert remote.replace(b'\r\n', b'\n') == local.replace(b'\r\n', b'\n'), name
                else:
                    assert hashlib.sha256(remote).digest() == hashlib.sha256(local).digest(), name
    print(json.dumps({'unique_ids': len(document.ids), 'checked_assets': len(document.assets), 'benchmark_records': 24, 'unchanged_original_assets': original_count, 'intentionally_revised_assets': options.allow_changed, 'http_verified': bool(options.url)}, indent=2))

if __name__ == '__main__':
    main()
