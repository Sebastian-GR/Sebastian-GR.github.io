# Personal website

This repository remains a GitHub Pages / Jekyll website. The current design uses
plain HTML and CSS, local assets, and system fonts. It needs no JavaScript or npm
build for the visitor-facing pages.

## Updating content

- `_pages/about.md`: introduction, portrait, skills, and contact.
- `_includes/research.html`: work in progress and publications.
- `_includes/presentations.html`: presentations.
- `_includes/experience.html`: employment and education.
- `_includes/teaching.html`: teaching appointments.
- `_layouts/modern.html`: shared navigation, metadata, and footer.
- `assets/css/modern.css`: colors, typography, and responsive layouts.
- `files/Sebastian_Gomez_Roca_CV.pdf`: downloadable CV.
- `images/sebastian-gomez-roca.jpg`: supplied portrait, cropped through CSS.

The research and teaching includes are shared by the homepage and their existing
dedicated URLs. The CV page links to the PDF. Historical publication URLs remain
available, and the teaching URL collision has been resolved.

## Local preview

For the real production build, install Ruby and Bundler, then run:

```powershell
bundle install
bundle exec jekyll serve
```

When Ruby is unavailable, the HTML-only modern pages can be reviewed with:

```powershell
python scripts/preview.py
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/tmp/preview/`. This helper expands only the modern
pages' template expressions; it does not replace a full Jekyll build or test
Jekyll plugins, Markdown processing, sitemaps, and redirects.

With that server running, `node scripts/check-preview.mjs` uses the installed
Windows Edge browser to check four viewport widths, image loading, overflow,
navigation anchors, the publication disclosure, the email link, and CV access.
Review screenshots and the report are saved in ignored `tmp/`.

## Deployment

Keep the repository's existing GitHub Pages deployment configuration. Changes
must be committed and pushed before the public website changes. No new hosting
provider, remote fonts, analytics, or third-party scripts are required by the
modern layout.

The original theme's license remains in `LICENSE`.
