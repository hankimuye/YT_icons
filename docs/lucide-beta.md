# Lucide beta — 0.2.0-beta.1

Target: WordPress running YOOtheme Pro 5.0.58 only.

The owner reported that the native four-icon prototype works. This is general
owner feedback, not individual acceptance logs. The alpha remains under review.
The beta branches from that exact prototype and preserves the same four legacy IDs.

## Collection and packaging

Lucide npm package 1.8.0 (1695 canonical icon modules, not aliases). The pinned
package is the build input, not a runtime dependency. The generator produces
individual local SVGs and the names index, and includes the unmodified upstream
licence (ISC and applicable MIT). Generated assets are deliberately not committed
to Git; installable ZIPs include all of them. A clean checkout requires npm install
and npm run build:icons before npm test or packaging. Node 24 was used for building.
No YOOtheme assets are bundled.

## Architecture

The existing extra native picker tab is retained. The collection view displays
96 icons per page, uses lazy image previews, filters by collection and searches
by canonical name or the test icons' keywords. It does not expose aliases or
descriptive keyword metadata for Lucide yet.

The frontend scans native UIkit icon attributes and observes added/changed nodes.
It fetches each distinct referenced Lucide SVG locally, validates its markup and
registers it via UIkit. UIkit resets already-initialized matching icon components.
The full index is fetched only by the editor tab; the whole icon catalogue is not
loaded by a published page. Test icons remain embedded. A JavaScript optimization
plugin that changes the script URL or evaluation order may interfere; not tested.

## Evidence

- 8 isolated Node tests passed.
- All 1695 SVGs separately parsed as XML, all stable names distinct.
- PHP lint not available in the execution environment.
- Native staging workflow for the beta and browser fixture remain unverified.

## Beta acceptance

Confirm the tab shows 1699 results, filters/search/pagination, original test icon IDs, selection, live preview, saved state on reopen and public
frontend reload. Confirm native and original test icons still work. Check visual
size/colour, console/PHP logs, local-only requests, and rollback. Do not deploy
to production until verified.
