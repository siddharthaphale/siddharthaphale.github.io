# siddharthaphale.github.io

Personal academic site built with React, Vite and MDX. The build writes complete HTML
for every public route. React adds navigation, filters and figure controls in the browser.

## Stack

- React 18 + Vite 5
- React Router (clean URLs)
- MDX for blog posts (`@mdx-js/rollup`) with `remark-gfm`, `remark-math`, `rehype-katex`
- KaTeX for math rendering

## Local development

Use Node 22 to match CI. The tests use Python 3 and a local installation of Google Chrome.

```bash
npm ci
npm run dev        # local dev server with HMR (http://localhost:5173)
npm run build      # production build into dist/
npm test           # check MDX and run browser tests against the built site
npm run preview    # serve the built site locally
```

## Project layout

```
.
├── .github/workflows/deploy.yml   # GitHub Pages deploy on push to main
├── public/                        # static assets, served at /
│   ├── assets/                    # social icons, headshot, link previews
│   ├── projects/                  # per-paper figures + posters (no HTML pages left)
│   └── .nojekyll
├── scripts/                       # build, prerender, social cards and tests
├── src/
│   ├── main.jsx                   # browser bootstrap and hydration
│   ├── App.jsx / site.js          # routing and page metadata
│   ├── index.css / App.css        # global styles and shared layout
│   ├── styles/                    # page styles and figure styling
│   ├── components/                # navigation, cards, research map and figures
│   │   └── paper/                 # ArticleReading and FigureLegend
│   ├── pages/                     # Home, Research, Blog, PaperPostPage, NotFound
│   ├── data/                      # papers.js, posts.js, projects.js
│   └── posts/                     # MDX blog posts
├── index.html                     # Vite entry HTML
├── vite.config.js
└── package.json
```

## Adding a paper

Add an entry to `src/data/papers.js` with `thumb`, `title`, `authors`, `venue`, `year`, `links`,
and `blurb`. Author entries use `me: true` to bold your name and `equal: true` for shared
first-author asterisks. `paperUrl` may point to an internal `/projects/...` page or an external URL.

## Adding a blog post

1. Create `src/posts/<slug>.mdx`.
2. Register it in `src/data/posts.js` with a `load: () => import('../posts/<slug>.mdx')` entry.
   Every post renders through `PaperPostPage`; keep an entry in the `DRAFTS` array to hold it
   back from the live site while you write.
3. After publishing the entry in `ALL_POSTS`, run `npm run cards` to generate the 1200 × 630
   sharing images with Chrome. Include the new PNG in `public/assets/images/` in the commit.
   Refresh the cards when a title, cover or page description changes.
4. Run `npm run build` and `npm test` to verify the article, navigation and layout.

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`. GitHub Actions installs dependencies,
builds the site, runs the checks and deploys `dist/` to GitHub Pages. Set the Pages source to
**GitHub Actions** in the repository settings.

Each public URL gets its own directory index with a canonical URL and social metadata.
Unknown URLs use a separate `404.html`. Use `npm run preview` for direct-link testing.

## Licensing

Two licenses, because the code and the writing want different terms.

| | Covers | License |
|:---|:---|:---|
| Code | `src/` (except posts and data blurbs), `scripts/`, config | [MIT](LICENSE) |
| Content | `src/posts/`, `public/blog/assets/`, `public/projects/`, site imagery | [CC BY-NC 4.0](LICENSE-CONTENT) |

Reuse the code freely. The posts and figures may be shared and adapted with
attribution, but not commercially. Where a figure reproduces a result from a
paper published elsewhere, that publication's terms also apply.

## Credits

Site structure and layout adapted from [jaydenteoh/jaydenteoh.github.io](https://github.com/jaydenteoh/jaydenteoh.github.io)
(whose design is in turn inspired by [stephenkyang.github.io](https://github.com/stephenkyang/stephenkyang.github.io)).
Visual identity (typography, cardinal palette, icon buttons) is original.

Note: the upstream repository carries no license, so no redistribution rights
were granted by it. The adaptation here is limited to layout conventions, and
the MIT grant above covers only this repository's own code.
