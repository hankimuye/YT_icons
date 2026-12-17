# YT Icons — Open Icons for YOOtheme

**Status:** Proposed initial scope; integration mechanism not yet qualified.  
**Date:** 17 December 2026  
**Repository:** `hankimuye/YT_icons`  
**First target:** YOOtheme Pro 5.0.58 for WordPress (owner-confirmed; compatibility not yet tested).

## Goal

A reusable WordPress plugin that makes open-source SVG icons selectable within YOOtheme Pro's existing native icon fields, including buttons, icon elements, lists and supported panel/grid items. The plugin must not require editing a template or typing icon names manually as the usual workflow.

## Requirements

- R01: Retain the native UIkit icons and all existing saved layouts.
- R02: Extend the existing visual icon picker; do not substitute a separate custom element.
- R03: Use stable, collection-prefixed identifiers, e.g. `oi-lucide-book-open`. No collisions with built-in UIkit icons.
- R04: Store icon assets locally, with no third-party CDN or subscription dependency.
- R05: Support name search and collection filtering; make collections independently manageable after the proof of concept.
- R06: Ensure chosen icons render in the live builder preview and on the published frontend, respecting normal icon sizing and theme colour wherever appropriate.
- R07: Bundle upstream licence notices, identify versions and provenance, and only distribute permitted assets.
- R08: Never edit YOOtheme Pro core files or override its built-in icon identifiers. Isolate version-sensitive code in one adapter; safely disable incompatible editor integration.
- R09: Only trusted, validated bundled SVGs in the first release; arbitrary SVG uploads and import are deferred until an SVG sanitization policy and validation tests exist.
- R10: Distribute as an installable WordPress plugin ZIP. Activation with a different theme must not cause a fatal error. Deactivation may remove custom icon rendering but must never corrupt or erase saved layout values.

## Phase 0 — Compatibility qualification

1. Confirm exact WordPress, PHP and YOOtheme Pro versions on the intended test site.
2. Inspect the matching, legitimately obtained YOOtheme package privately (do not commit proprietary source).
3. Identify how the picker obtains icon names, previews, selection values and persistence; identify the runtime registry and the timing of editor and frontend assets.
4. Prefer a documented YOOtheme extension point. If an internal hook is necessary, record its supported versions and failure behavior before implementing it.
5. Establish a local or staging WordPress test site; do not first test on a production site.

## Phase 1 — Native integration proof of concept (v0.1.0)

- A minimal WordPress plugin and a single version-specific adapter.
- A handful of clearly distinct, original test SVGs or properly licensed sample icons.
- Demonstrate selection in the real native icon modal without modifying the parent theme.
- Persist the namespaced icon identifier and demonstrate editor/frontend rendering.
- Keep a complete packaged test installation and test evidence.

### Acceptance checks

| ID | Check |
| --- | --- |
| POC-01 | Plugin activates successfully with supported WordPress and YOOtheme versions. |
| POC-02 | Native picker still displays built-in icons and retains normal search and selection. |
| POC-03 | Test icons are visible and searchable in the existing native picker. |
| POC-04 | Select a test icon on a Button, save, reopen the builder and verify retained selection. |
| POC-05 | Repeat for an Icon element and another icon-capable native element. |
| POC-06 | Published page and live preview show the same selected SVG. |
| POC-07 | Normal icon colour, sizing, alignment and accessible markup are retained. |
| POC-08 | Existing layouts/native icon IDs remain unchanged; no duplicate IDs. |
| POC-09 | No browser console errors or unexpected PHP errors; no external asset requests. |
| POC-10 | Different/unsupported active theme fails safely. Deactivation preserves saved values and reactivation restores rendering. |
| POC-11 | No changes to the installed YOOtheme parent theme; no proprietary sources in repository or plugin ZIP. |

## Phase 2 — Collections

Start with Lucide (ISC and applicable MIT notices) and Tabler (MIT). Pin upstream versions and validate SVGs during import. Introduce collection management, search metadata, paginated/lazy picker previews and a rendering strategy that avoids delivering the whole catalogue to every public page. Measure loading overhead before adding more collections. Preserve stable IDs across updates; document removed-icon behavior. Additional icon families and website-specific packs follow only after baseline tests pass.

## Phase 3 — Release

Document compatibility, installation and rollback. Validate packaging, licensing, staging installation and regression tests. Tag releases and retain the installable ZIP. No automatic deployment to live websites.

## References

- YOOtheme Pro WordPress modules: https://yootheme.com/docs/wordpress/developers-modules
- YOOtheme starter plugin: https://yootheme.com/docs/wordpress/developers-starter-plugin
- YOOtheme support on custom icons (distinguishes runtime registration from native picker inclusion): https://yootheme.com/support/question/143059
- Lucide licence: https://lucide.dev/license/
- Tabler licence: https://tabler.io/license

## Open decisions

- WordPress/PHP versions and staging environment. YOOtheme Pro 5.0.58 is the initial target.
- Native picker adapter mechanism (requires source inspection and real runtime test).
- Plugin distribution licence and update mechanism, before public distribution.
