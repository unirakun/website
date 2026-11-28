## 🦝✨ Website

The site of [uni rakun](https://unirakun.fr), built with [Astro](https://astro.build): a static site in French (`/`) and English (`/en/`), plus the résumés of Guillaume (`/Guillaume-CRESPEL/`) and Fabien (`/Fabien-JUIF/`), each in French and in English (`/en/…`).

**🚀 Start developing** (Node 22.23.4 or later, pnpm)

```sh
pnpm install
pnpm dev
```

The site runs at `http://localhost:4321`.

**🚀 Build and preview**

```sh
pnpm build
pnpm preview
```

`pnpm build` also prints the résumé PDFs. `pnpm build:site` builds the site alone, without Playwright.

Pushing to `master` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).

**Where things live**

| Path                                 | Content                                                                                                               |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `src/i18n/copy.ts`                   | Every string of the home page, in French and English                                                                  |
| `src/data/products.ts`               | The apps shown on the home page                                                                                       |
| `src/data/members/`                  | The résumés: who, description, skills, experiences                                                                    |
| `src/components/home/`               | The home page sections                                                                                                |
| `src/components/cv/Resume.astro`     | The résumé page, served in French (`src/pages/[member].astro`) and English (`src/pages/en/[member].astro`)            |
| `src/data/members/*/translations.js` | Each résumé in its other language, keyed by the source strings                                                        |
| `public/llms.txt`                    | The site summarised for AI assistants                                                                                 |
| `scripts/cv-pdf.mjs`                 | Prints each résumé to `dist/cv/<id>-<lang>.pdf` after the build (needs `pnpm exec playwright install chromium` once)  |
| `scripts/og-image.mjs`               | Rebuilds `public/og.png`, the image shown when the site is shared                                                     |
| `scripts/favicon.mjs`                | Rebuilds the favicons (an SVG that follows light and dark mode, PNG fallbacks) from the header raccoon, after a build |
| `public/brand/`                      | The logos, served at `unirakun.fr/brand/…` (see below)                                                                |
| `scripts/brand.mjs`                  | Rebuilds `public/brand/` from the favicon and the hero wordmark, after a build and `scripts/favicon.mjs`              |

**🦝 Logos**

Public URLs, to use anywhere (Google Workspace, email signatures, slides…). The PNG and WebP have transparent backgrounds, except the avatar and the team pictures.

| File                                                                                           | Content                                                                                                                  |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`raccoon.svg`](https://unirakun.fr/brand/raccoon.svg) · `.png` · `.webp`                      | The raccoon head, in ink (1024 px wide)                                                                                  |
| [`raccoon-white.svg`](https://unirakun.fr/brand/raccoon-white.svg) · `.png` · `.webp`          | The raccoon head, in white for dark backgrounds                                                                          |
| [`raccoon-avatar.png`](https://unirakun.fr/brand/raccoon-avatar.png) · `.webp`                 | The head on a paper square (1024 px), for profile pictures                                                               |
| [`unirakun.svg`](https://unirakun.fr/brand/unirakun.svg) · `.png` · `.webp`                    | The "uni rakun" wordmark with its raccoon, in ink (1200 px wide)                                                         |
| [`unirakun-white.svg`](https://unirakun.fr/brand/unirakun-white.svg) · `.png` · `.webp`        | The wordmark, in white for dark backgrounds                                                                              |
| [`unirakun-google-workspace.png`](https://unirakun.fr/brand/unirakun-google-workspace.png)     | The wordmark at Google Workspace's logo limits (PNG, 320×132, 30 kB)                                                     |
| [`team/guillaume-crespel.png`](https://unirakun.fr/brand/team/guillaume-crespel.png) · `.webp` | Guillaume's profile picture (512 px), with a raccoon badge at the bottom right that stays whole when cropped to a circle |
| [`team/fabien-juif.png`](https://unirakun.fr/brand/team/fabien-juif.png) · `.webp`             | Fabien's profile picture, with the same badge                                                                            |

# About uni rakun ![unirakun](https://avatars3.githubusercontent.com/u/26111459?s=50&v=4)

**uni rakun** is the product studio of Guillaume CRESPEL (product) and Fabien JUIF (tech), in Nantes and Saumur, France. It builds custom software and AI-powered apps for founders, startups and small businesses.

To talk about a project, go to [unirakun.fr](https://unirakun.fr).

<table border="0">
 <tr>
  <td align="center"><img src="https://avatars1.githubusercontent.com/u/26094222?s=460&v=4" width="100" /></td>
  <td align="center"><img src="https://avatars1.githubusercontent.com/u/17828231?s=460&v=4" width="100" /></td>
 </tr>
 <tr>
  <td align="center"><a href="https://github.com/guillaumecrespel">Guillaume CRESPEL</a></td>
  <td align="center"><a href="https://github.com/fabienjuif">Fabien JUIF</a></td>
</table>
