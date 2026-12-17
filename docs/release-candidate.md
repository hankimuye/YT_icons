# YT Icons 0.9.0-rc.1

The owner verified the 0.5.0-beta.1 upload workflow and requested skipping
0.6–0.8. No favourites, recents, new collections, destructive management,
import/export or automatic updates are included.

## Scope
- Native WordPress Settings > YT Icons diagnostics and tab visibility.
- Hide Lucide, Tabler or My Icons in the picker only; rendering retains all
  original IDs. Default is all three visible. Native and other tabs unchanged.
- WordPress Settings API with manage_options, nonce and strict boolean
  allowlist; no settings exposed through REST. Defaults if option missing.
- AJAX list/upload/metadata updates require POST, appropriate capabilities
  and scalar nonce taken from POST specifically; invalid colour values rejected.
- Bound SVG path coordinate magnitude and reject non-finite numeric values.
  Existing ordinary stored SVGs are still revalidated on retrieval. A previously
  saved path with extreme coordinates may now be rejected by the stricter check.
- Branding asset included. Custom artwork remains in the same post type
  and meta keys with stable UUIDs; no migration or database deletion.
- Existing hidden Phosphor and original test assets retained, with licences.

## WordPress references
- https://developer.wordpress.org/plugins/settings/settings-api/
- https://developer.wordpress.org/reference/functions/register_setting/
- https://developer.wordpress.org/reference/functions/add_options_page/

## Evidence
- 13 Node test suites, including all 17,826 bundled SVG assets, legacy IDs,
  selection, simulated AJAX and hidden-tab rendering.
- PHP WASM 8.5: 33 SVG checks, 15 authorization checks, 13 settings and
  compatibility checks; PHP syntax lint.
- ZIP complete expected manifest, integrity and byte comparison.
- Real WordPress settings save, existing custom-icon rendering after update,
  real browser, PHP 7.4 and multisite remain unverified. Actual earlier
  WordPress 0.5 upload was verified by owner, not automated on this machine.
- A 300-icon count is checked before insert, not atomically across simultaneous
  administrators. The public JSON UUID endpoint intentionally serves sanitized
  artwork; do not upload private material.
- Strict qualification remains YOOtheme Pro 5.0.58. Updating it without
  qualification disables plugin icon rendering and picker until supported.
- No independent security audit; not a claim of complete SVG safety.
- No control for default picker tab: preserving the native initial behaviour
  avoids reliance on an additional private editor hook.

## Owner acceptance
Back up staging and upgrade in place from 0.5. Verify the four tabs, existing
custom artwork and frontend rendering. Settings > YT Icons: hide Lucide and
My Icons, save, reopen builder: hidden tabs absent; earlier selections still
render. Reenable tabs, upload the logo, save and reload. Test invalid SVG and
a non-administrator account. Confirm no warnings/errors and restore preferred
settings. Check backup/restore before production use.
