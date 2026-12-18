"""Check the files GitHub Pages will serve, without Jekyll or dependencies."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://sebastian-gr.github.io'
assert (ROOT / '.nojekyll').is_file(), 'Missing .nojekyll: Pages would run Jekyll'

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.links, self.ids, self.duplicates, self.refresh = [], set(), [], None
        self.feed(text)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                self.duplicates.append(attrs['id'])
            self.ids.add(attrs['id'])
        for name in ('href', 'src'):
            if name in attrs:
                self.links.append(attrs[name])
        if tag == 'meta' and attrs.get('http-equiv', '').lower() == 'refresh':
            self.refresh = attrs['content'].split('url=', 1)[1]
            self.links.append(self.refresh)

def target(path):
    candidate = ROOT / unquote(path).lstrip('/')
    if candidate.is_dir():
        candidate /= 'index.html'
    return candidate

pages = [ROOT / name for name in ('index.html', '404.html', 'about.html', 'talkmap.html')]
for folder in ('about', 'cv', 'resume', 'publications', 'research', 'teaching', 'talks', 'publication', 'sitemap'):
    pages.extend((ROOT / folder).rglob('*.html'))
parsed = {}
for path in pages:
    text = path.read_text(encoding='utf-8')
    assert '{{' not in text and '{%' not in text, f'Unrendered template: {path}'
    assert not text.startswith('---'), f'Jekyll front matter in {path}'
    parsed[path] = Page(text)
    assert not parsed[path].duplicates, f'Duplicate IDs in {path}'

count = 0
for path, page in parsed.items():
    for link in page.links:
        url = urlsplit(link)
        if url.scheme and not link.startswith(SITE + '/'):
            continue
        assert not url.path.startswith('/tmp/'), f'Preview URL in {path}: {link}'
        dest = target(url.path) if url.path else path
        assert dest.is_file(), f'Missing local target in {path}: {link}'
        if url.fragment and dest.suffix == '.html':
            destination = parsed.get(dest) or Page(dest.read_text(encoding='utf-8'))
            assert unquote(url.fragment) in destination.ids, f'Missing anchor: {link}'
        count += 1
    if page.refresh:
        assert page.refresh in page.links, f'Missing redirect in {path}'

assert 'id="presentations"' in (ROOT / 'index.html').read_text(encoding='utf-8')
ET.parse(ROOT / 'sitemap.xml')
assert SITE in (ROOT / 'robots.txt').read_text(encoding='utf-8')
assert (ROOT / 'files/Sebastian_Gomez_Roca_CV.pdf').read_bytes().startswith(b'%PDF-')
print(f'PASS: {len(parsed)} static pages, {count} local references, anchors, redirects, PDF, sitemap, and .nojekyll.')
