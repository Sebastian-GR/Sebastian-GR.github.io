# Personal website

The website is plain HTML and CSS. GitHub Pages serves the committed files
directly. There is no Jekyll, Ruby, npm, or Python build step.

The public address remains **https://sebastian-gr.github.io/**.

## Editing

- `index.html`: biography, section headings, research, experience, teaching,
  presentations, contact details, navigation, and footer.
- `assets/css/modern.css`: typography, colors, spacing, and responsive layouts.
- `cv/index.html`: the short CV download page.
- `files/Sebastian_Gomez_Roca_CV.pdf`: downloadable CV.
- `images/sebastian-gomez-roca.jpg`: portrait.
- `404.html`: the missing-page screen.

Edit the HTML directly and save. The files under `_includes`, `_pages`,
`_layouts`, and the other old template directories are historical reference;
they no longer generate or change the published site. Likewise, `Gemfile`,
`_config.yml`, and the old theme build scripts are unused. They have been kept
to preserve earlier material and do not need to be installed or maintained.

The old `/publications/`, `/teaching/`, `/talks/`, `/about/`, `/resume`, and
historical publication and teaching URLs have static redirect pages leading
to the corresponding current content. These use HTML redirects and include
ordinary fallback links; visitor-side JavaScript is unnecessary.

## Local preview

From the repository folder:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open **http://127.0.0.1:8765/**. Leave the terminal running and refresh the
browser after saving changes. Use Ctrl+F5 if CSS appears cached.

There is nothing to render or regenerate. The old `scripts/preview.py` command
now only prints these instructions. The old `/tmp/preview/` is obsolete.

## Publishing

Commit and push the changed files to `master`, as before. Keep the existing
GitHub Pages source set to the root of that branch. The empty `.nojekyll` file
disables Jekyll so its legacy dependencies and collections cannot block
deployment. Keep `.nojekyll` committed, even though it is empty.

GitHub still runs a Pages deployment; its result is visible in the repository's
Actions tab. Local edits do not change the public website until pushed and
successfully deployed. No domain or hosting migration is needed.

## Verification

With the local server running:

```powershell
python scripts/check-static.py
node scripts/check-preview.mjs
```

The first command checks public HTML files, assets, anchors, redirects, and
the static-site marker. The second uses installed Windows Edge to inspect
four viewport widths and test compatibility URLs, the portrait, disclosure
controls, the email link, and CV access. Screenshots and the browser report
are written to ignored `tmp/`.

The original theme's license remains in `LICENSE`.
