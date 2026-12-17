# 0.5.0-beta.1: separate tabs and My Icons

YOOtheme Pro 5.0.58 remains the sole supported version. Existing native Icons
and third-party tabs are unchanged. Lucide and Tabler load their own indexes on
mount; Tabler has All styles, Outline and Filled filters. Both paginate 96
items. Hidden test and Phosphor assets remain supplied for saved layout IDs.

My Icons uses the same native select event and persistent `yti-custom-UUID`
IDs. Uploads are available to manage_options users; listing requires an editor
capability and nonce. Upload and metadata changes require POST and nonce.
Raw file content is not stored; XML is parsed with NONET, DTDs blocked, and
the accepted shape subset rebuilt with new elements and allowlisted attributes.
Stored artwork is revalidated for public JSON retrieval, and the client checks
the returned markup before registration. No arbitrary paths, global SVG MIME
enablement, external services, or original uploaded file persistence.
Public SVG retrieval by UUID is intentional; artwork is not private.
Database records survive plugin replacement. No deletion, overwrite or export
in this beta, to avoid breaking layouts; back up the database. The cap of 300
is checked before insertion, not transactionally enforced across simultaneous
administrators. 64 KiB, 512 nodes, nesting limit 16, viewBox required; styles,
text, gradients, masks, embedded images and other advanced constructs rejected.
Theme colour converts explicit paints to currentColor, except none.

## Verification
- 12 Node suites (all bundled assets and legacy IDs checked; mocked AJAX).
- 30 SVG sanitizer checks, 12 authorization/route checks; PHP 8.5 WASM.
- PHP syntax checks on all plugin files.
- ZIP entry check and byte-for-byte verification.
- Browser fixture updated but not run successfully (Chromium executable absent).
- Real WordPress upload, database persistence, UIkit rendering and site-specific
  AJAX/cache/security plugin compatibility require owner staging verification.
- PHP 7.4 runtime and multisite remain unverified.

Do not deploy as stable until owner verification.
