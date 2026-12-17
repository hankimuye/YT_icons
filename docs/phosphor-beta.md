# Phosphor 0.4.0-beta.1

The owner reports the Tabler beta works and authorizes continuation. General
owner acceptance is not a replacement for itemized logs or rollback evidence.
The previous candidates and main branch remain unchanged.

## Collection
Official @phosphor-icons/core 2.1.1 (MIT), 1512 distinct names, six weights
(regular, thin, light, bold, fill, duotone): 9072 SVG variants. Combined totals:
Lucide 1695, Tabler 7059, Phosphor 9072, original test 4 = 17830.

Upstream archive SHA512 verified against npm registry:
v4ARvrip4qBCImOE5rmPUylOEK4iiED9ZyKjcvzuezqMaiRASCHKcRIuvvxL/twvLpkfnEODCOJp5dM4eZilxQ== (base64).

## Architecture
All styles use filled path geometry, even the visual line weights. Preserve
currentColor, path data, viewbox and duotone opacity. Set the same 20x20 base
display size as other collections. Use prefixes yti-phosphor-STYLE-NAME.
The six styles share one validated index since their names are identical.
Source descriptors share the index promise per index URL. Editor loads only
four index files when opening the tab; public pages fetch only referenced SVGs.
Family filters (all Tabler, all Phosphor) plus individual style filters.
Phosphor metadata supplies categories and tags; all previous IDs unchanged.
The new pack is generated with the pinned npm dependency; no runtime remote
requests or proprietary YOOtheme files. MIT and ISC licence notices included.

## Reproducible build
npm ci --ignore-scripts; npm run build:icons; npm test; python3 scripts/package.py.
Requires Node 24 and Python 3 for build only.

## Evidence and acceptance
10 isolated tests passed; the 9072 additional SVGs independently parsed as XML;
earlier Lucide and Tabler files byte-identical; package contents verified.
Real WordPress testing of new styles, PHP lint and full browser fixture pending.
Check all six styles, colour inheritance, duotone opacity, selection, persistence
and published front end; also verify older IDs and native icons. Large plugin
archive contains 17836 entries, so hosting extraction limits/timeouts may apply.
Keep previous successful candidates until acceptance. No production deployment.
