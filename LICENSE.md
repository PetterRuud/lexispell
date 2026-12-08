# License

## lexispell source code

MIT License

Copyright (c) 2026 Petter Ruud

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

This license covers only the files in this repository. It does not cover the
third-party packages below, which are installed by `npm install` and keep
their own licenses.

## Third-party licenses

No third-party code or dictionary data is committed to this repository.
`npm install` downloads the packages, and `scripts/copy-dictionaries.mjs`
copies the dictionaries and the Hunspell WASM glue into `public/`, which is
git-ignored. A build or deployment of this app does contain them, so the
terms below apply to anything you ship.

### Needs attention: GPL dictionaries

| Package | Version | License | What it is |
| --- | --- | --- | --- |
| `dictionary-nb` | 3.0.0 | GPL-2.0 | Norwegian Bokmål `.aff` / `.dic`, from the spell-norwegian project v2.2 |
| `dictionary-nn` | 3.0.0 | GPL-2.0 | Norwegian Nynorsk `.aff` / `.dic`, from the spell-norwegian project v2.2 |

The dictionary and affix files are GPL-2.0. The JavaScript wrapper around them
is MIT (© Titus Wormer). The app loads them as data files at runtime and
serves them next to their `license` file at `/dictionaries/{nb,nn}/license`.

If you distribute a build that includes these files, you must pass on the GPL
terms for them and keep the license file with them. Whether serving GPL
dictionary data alongside a closed-source app affects the rest of that app is
a legal question. Get it reviewed before you embed them in a proprietary
product.

### Hunspell

| Package | Version | License | What it is |
| --- | --- | --- | --- |
| `@farscrl/hunspell-wasm` | 1.0.1 | MIT (© 2026 far ScRL) | Hunspell 1.7.3 compiled to WebAssembly, plus a JS wrapper |

The package is published as MIT, but the WASM binary inside
`hunspell.web.mjs` is a compiled copy of Hunspell. Upstream Hunspell is
tri-licensed: MPL 1.1, GPL 2.0 or later, or LGPL 2.1 or later, at your choice.
Those terms apply to the Hunspell binary this app serves from `/hunspell/`.
The package does not ship the upstream Hunspell license text.

### English dictionary

| Package | Version | License | What it is |
| --- | --- | --- | --- |
| `dictionary-en` | 4.0.0 | MIT AND BSD | en_US `.aff` / `.dic`, derived from SCOWL 2020.12.07 |

The word list is © 2000–2018 Kevin Atkinson under a permissive notice license.
The affix file derives from Geoff Kuenning's Ispell (BSD). It also includes
WordNet data (© Princeton University) and several public-domain word lists.
All of these require their copyright notices to stay with the files. The full
text is copied to `/dictionaries/en/license`.

### Other direct dependencies

| Package | Version | License |
| --- | --- | --- |
| `@base-ui/react` | 1.8.0 | MIT |
| `@lexical/react` | 0.50.0 | MIT |
| `lexical` | 0.50.0 | MIT |
| `class-variance-authority` | 0.7.1 | Apache-2.0 |
| `cn` | 0.2.5 | MIT |
| `lucide-react` | 1.41.0 | ISC |
| `next` | 16.3.4 | MIT |
| `react` | 19.2.8 | MIT |
| `react-dom` | 19.2.8 | MIT |
| `shadcn` | 4.21.0 | MIT |
| `tw-animate-css` | 1.4.0 | MIT |

Development only, not part of a build:

| Package | Version | License |
| --- | --- | --- |
| `@tailwindcss/postcss` | 4.3.3 | MIT |
| `tailwindcss` | 4.3.3 | MIT |
| `eslint` | 9.39.5 | MIT |
| `eslint-config-next` | 16.3.4 | MIT |
| `typescript` | 5.9.3 | Apache-2.0 |
| `@types/node` | 20.19.43 | MIT |
| `@types/react` | 19.2.18 | MIT |
| `@types/react-dom` | 19.2.7 | MIT |

### Transitive dependencies

Counted from the `license` field of every package in `package-lock.json`.

| License | Runtime | Dev only |
| --- | --- | --- |
| MIT | 344 | 244 |
| ISC | 23 | 7 |
| Apache-2.0 | 20 | 17 |
| BSD-3-Clause | 7 | 1 |
| BSD-2-Clause | 5 | 7 |
| BlueOak-1.0.0 | 2 | 1 |
| 0BSD | 1 | 0 |
| Python-2.0 | 1 | 0 |
| CC-BY-4.0 | 1 | 0 |
| CC0-1.0 | 0 | 1 |
| MPL-2.0 | 0 | 13 |
| LGPL-3.0-or-later, alone or combined with Apache-2.0 / MIT | 14 | 0 |
| GPL-2.0 | 2 | 0 |
| MIT AND BSD | 1 | 0 |

Notes on the non-permissive entries:

- **LGPL-3.0-or-later:** the `@img/sharp-*` and `@img/sharp-libvips-*`
  packages. These are optional, per-platform native binaries that Next.js uses
  for server-side image optimization. They are separate libraries on the
  server and are not sent to the browser.
- **MPL-2.0:** dev-only build tooling. It is not part of the app's output.
- **CC-BY-4.0:** `caniuse-lite` browser-support data, used by build tooling.
- **GPL-2.0** and **MIT AND BSD:** the three dictionaries described above.
