"""Compatibility helper: the site is now plain HTML; no rendering is needed."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
assert (root / 'index.html').is_file(), 'Missing static homepage'
assert (root / '.nojekyll').is_file(), 'Missing GitHub Pages static-site marker'
print('No build required. Save your edits directly in index.html.')
print('From the project folder, run: python -m http.server 8765 --bind 127.0.0.1')
print('Then open http://127.0.0.1:8765/ and refresh after editing.')
