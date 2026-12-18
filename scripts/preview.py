"""Render the HTML-only modern pages for local review without Ruby.

This is a preview helper, not a replacement for a Jekyll production build.
Run: python scripts/preview.py; python -m http.server 8765 --bind 127.0.0.1
Open: http://127.0.0.1:8765/tmp/preview/
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "tmp" / "preview"
OUT.mkdir(parents=True, exist_ok=True)
layout = (ROOT / "_layouts/modern.html").read_text(encoding="utf-8")

def expand(text):
    return re.sub(r"{% include ([\w.-]+) %}", lambda m: expand(
        (ROOT / "_includes" / m[1]).read_text(encoding="utf-8")), text)

for source, route, title in [
    ("about.md", "", "Sebastián Gómez Roca"),
    ("publications.md", "publications", "Research"),
    ("teaching.html", "teaching", "Teaching"),
    ("cv.md", "cv", "Curriculum vitae"),
]:
    content = (ROOT / "_pages" / source).read_text(encoding="utf-8").split("---", 2)[2]
    html = expand(layout.replace("{{ content }}", content))
    html = re.sub(r"{% if page.url != '/' %}(.*?){% endif %}",
                  lambda m: m[1] if route else "", html)
    html = html.replace("{{ page.title }}", title)
    html = html.replace("{{ page.url | absolute_url }}", "https://Sebastian-GR.github.io/" + route)
    html = re.sub(r"{{ '([^']+)' \| (?:relative_url|absolute_url) }}", r"\1", html)
    # Preview links stay inside the generated preview for navigation tests.
    html = html.replace('href="/#', 'href="/tmp/preview/#').replace('href="/"', 'href="/tmp/preview/"')
    assert "{{" not in html and "{%" not in html, "Unresolved preview template"
    dest = OUT / route
    dest.mkdir(exist_ok=True)
    (dest / "index.html").write_text(html, encoding="utf-8")
print(f"Rendered four preview pages in {OUT}")
