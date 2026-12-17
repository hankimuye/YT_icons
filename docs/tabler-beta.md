# Tabler beta 0.3.0-beta.1

The owner reports the Lucide beta works and authorizes continuation. This is general
owner acceptance, not independent logs or full regression evidence. This version
continues from the exact Lucide candidate and does not change the main branch.

## Collections
- Lucide 1.8.0: 1695, unchanged canonical IDs and files.
- Tabler 3.59.0 (npm official package @tabler/icons): 5683 outline, 1376 filled.
- Original test collection: 4, unchanged IDs.
Total: 8758 selectable variants. Tabler style variants have distinct IDs. Upstream
Tabler metadata is included as keywords in the editor-only index where present.
Some upstream tags are numeric or null: normalize integers to strings, omit null.

The Tabler npm archive SHA-512 verified against registry metadata:
NKtHK6GgS2Q6ZwG7PuWyW4omrB57EgxfU202OM6SH6HYff176egrf9k990Q9Ccz7FODPfEMMaA+iPqN6jNiM+w== (base64).

## Architecture
A source descriptor specifies collection key, prefix, local directory, count,
index format and outline/filled validation. Prefixes: yti-lucide- (unchanged),
yti-tabler-outline-, yti-tabler-filled-. Both editor and frontend share the
same resolver and validated, per-icon loading. No full catalogue index requested
by public pages. The editor loads three indexes only when opening the tab,
and handles partial index failures. Lucide and test IDs unchanged. All assets
bundled locally; no runtime npm dependency.

The upstream Tabler SVGs are parsed, limited to expected paths and attributes,
normalized to the existing 20x20 display size, and stripped of upstream CSS
classes. Fill and stroke styles remain intact. Complete upstream MIT and Lucide
licence texts accompany the generated plugin. Icon artwork licences do not
automatically grant trademark rights for brand logos. Generated asset directories
are excluded from Git; reproducible scripts use the pinned packages. The plugin
ZIP is built only from the verified expected sets.

Build: npm ci --ignore-scripts; npm run build:icons; npm test; python3 scripts/package.py.
Requires Node 24 and Python 3 for build only.

## Verification
9 isolated Node tests passed; all 8754 SVG files parsed as XML, all index and
packaging checks passed. Browser fixture and PHP lint unavailable locally;
actual Tabler outline/filled selection, frontend, size and color require staging
verification. Keep previous successful candidate available until acceptance.
