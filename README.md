# azakeri94.github.io

Static personal website. No build step: copy everything in this folder to the root of the
`AZakeri94/azakeri94.github.io` repository and push. GitHub Pages serves it as is.

## Pages
index.html (home) · research.html · publications.html · news.html · experience.html · collaborations.html

## Updating content (no HTML editing needed)
- `data/publications.json` – one entry per paper. `type`: journal | conference | review | thesis.
  `topics`: isac | multimodal | learning | aoi | networks. `links` may hold paper, arxiv, preprint, code.
  Set `"featured": true` to show a paper on the home page. BibTeX is generated automatically.
- `data/news.json` – newest first. `date` is "YYYY-MM" or "YYYY"; `ref` links to a paper id.
- `data/projects.json` – research areas, projects and code repositories.
- `data/collaborations.json` – institutions; `match` lists author surnames used to count joint papers.

## Files to add
- `assets/profile.jpg` – square headshot (about 600 x 600 px). Until it exists the home page shows initials.
- `assets/Zakeri_CV.pdf` – optional. When present, a "Download CV" button appears on the Experience page.

## Local preview
Browsers block loading JSON from file:// pages. Run `python3 -m http.server` in this folder and open
http://localhost:8000.
