# Assets and licences

## Project

DREAME is under the MIT License (`LICENSE`).

## Images, icons, fonts and sound

- **Images:** the DREAME logo is the builder's own design; the landing site (`apps/site`) draws it as inline SVG and as `apps/site/public/favicon.svg`. The landing site's illustrations (`apps/site/public/assets/`, 37 WebP files) come from the builder's asset pack of AI-generated visual concepts (retro factory props, pixel sprites); they were cleaned and converted with `apps/site/scripts/prep_assets.py` (see `apps/site/DESIGN.md`). They show no third-party brand, logo or character. The film grain tile is generated noise. The three apps use no images.
- **Brand marks:** the headers show the emoji ✏️ (Practice Path) and 🛍️ (Shop Challenge) as text, marked `aria-hidden`. They are drawn by the visitor's own system emoji font; no emoji image is shipped.
- **Fonts:** none shipped. The theme uses the system font stack `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. The Check page editor uses the system monospace font stack.
- **Sound and video:** none.

## Demo content

All demo activities in `activities/` are synthetic: made-up products, prices, lessons and questions, with no real people, brands or logos. The WhatsApp link `https://wa.me/12125550142` uses a fictional 555-01xx number; the Telegram link `https://t.me/dreame_demo_shop` is a demo handle.

## Third-party packages

Produced with `pnpm licenses list` on 28 Nov 2026 (pnpm 12.21.0).

**Shipped in the app bundles** (`pnpm --filter "./apps/*" licenses list --prod`): 7 packages, all MIT.

| Package | Version | Licence |
|---|---|---|
| react | 19.3.1 | MIT |
| react-dom | 19.3.1 | MIT |
| react-router | 8.5.2 | MIT |
| @remix-run/route-pattern | 0.22.1 | MIT |
| cookie-es | 3.1.1 | MIT |
| scheduler | 0.28.0 | MIT |
| typebox | 1.4.7 | MIT |

The workspace packages (`@dreame/*`) are part of this repository and under its MIT License.

**Build, test and lint tools** (`pnpm licenses list --recursive`, all workspace packages including dev dependencies): 344 packages.

| Licence | Packages | Examples |
|---|---|---|
| MIT | 294 | vite, vitest, fast-check, ajv, jsdom, eslint plugins, @testing-library/* |
| Apache-2.0 | 19 | typescript, @eslint/*, aria-query, axobject-query |
| BSD-2-Clause | 9 | espree, eslint-scope, entities |
| ISC | 9 | semver, picocolors, saxes |
| BSD-3-Clause | 4 | esquery, fast-uri, source-map-js, tough-cookie |
| BlueOak-1.0.0 | 4 | lru-cache, minimatch 11, graceful-fs |
| MPL-2.0 | 3 | axe-core (tests only), lightningcss (build only) |
| Python-2.0 | 1 | argparse (eslint config loading) |
| CC0-1.0 | 1 | language-subtag-registry |

None of the build, test or lint tools is included in the deployed apps. To regenerate: `pnpm licenses list --recursive` and `pnpm --filter "./apps/*" licenses list --prod`.
