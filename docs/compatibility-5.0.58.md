# Source qualification — YOOtheme Pro 5.0.58 (WordPress)

Status: source inspected; native WordPress runtime not yet verified.

## Findings

- Theme header and customizer bundle identify 5.0.58. The theme declares PHP 7.4 and WordPress 6.1 minimums; actual intended site versions are not yet known.
- The existing native picker explicitly asks its Vue event manager for additional tabs via `iconsModalTabs`. Its tab contract accepts a name and a Vue component emitting a `select` event containing an icon identifier. The native modal resolves that identifier through the ordinary field workflow.
- Built-in icons are enumerated separately from UIkit's registration API. Merely registering an icon does not append it to the built-in tab.
- The WordPress customizer template emits a screen-specific `admin_head-yootheme-customizer` action. UIkit is loaded in the editor through deferred assets and the customizer module initializes its Vue event bus before document readiness.
- The public frontend loads UIkit and the theme's UIkit icon pack before later `wp_head` actions. Native element templates pass saved icon strings through to UIkit's icon component; no layout transformation is needed for additional identifiers.
- UIkit's registry exposes `UIkit.icon.add` and accepts a map of string IDs to SVG strings.

## Adapter

The alpha uses a separate YT Icons tab within the existing native modal, not a replacement for the existing icon list/editor. Code registers a four-icon original catalogue with UIkit in both the editor and frontend and extends the picker via the event above. The editor uses a standalone Vue render-function component and emits the same type of value as the native picker. It appends to existing extension tabs without mutating their arrays.

Stable names use the `yti-` prefix; this initial test pack uses `yti-test-`. The alpha gates both editor and frontend on the exact parent-theme name/version. Other versions are intentionally unsupported until qualified. A future adapter may allow stable frontend icons across upgrades independently from the editor compatibility gate.

The picker event is present in the supplied bundle but is not claimed to be a documented stable public API. The adapter may need revision after upgrades. No proprietary assets or source are included. No site settings or layouts are written by the plugin.

## Evidence

- JavaScript syntax check: passed.
- Node isolated tests: 5 passed, 0 failed (editor/frontend identity, composition, search, delayed registration, absent APIs).
- PHP lint: not run, PHP executable unavailable.
- Optional browser fixture: attempted but blocked before reaching the fixture; the local Chromium executable is unavailable. The fixture uses the owner's existing private copy of Vue and UIkit and a simulated picker event, not a full WordPress instance.
- Native modal, actual save/reopen, frontend/preview, PHP logs and activation: **not yet tested**.
- POC-01–11 remain open pending staging verification.

## Next steps

Record actual WordPress/PHP versions and test on a staging site. Install the plugin ZIP, not the source-code archive. Disable the plugin to roll back; chosen test IDs may not render until reactivation, but the plugin does not erase them. No production deployment until tests pass. No large collections yet.
