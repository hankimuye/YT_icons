# YT Icons 1.0.0

Date: 17 December 2026.

## Owner acceptance
The owner reported the 0.9.0 RC1 functionality worked as expected with no
errors, requested a compact picker, then accepted RC2 ("Looks much better
now. It works as expected. Let's go to version 1.0.").
Release 1.0.0 promotes RC2 without changing functionality. The only plugin
code differences are version metadata, asset cache-busting version, comments
and release documentation. No new features or database migrations.

## Qualification
YOOtheme Pro 5.0.58 for WordPress. Native icons and other plugin tabs remain
untouched. Lucide, Tabler, My Icons, optional visibility, and legacy IDs
preserved. Existing 17,827 SVG files including branding are byte identical
to RC2. The same custom storage and UUIDs are used.

## Verification
- 16 Node suites, 33 SVG sanitizer checks, 15 authorization checks, and
  15 settings/compatibility checks: 79 total.
- PHP syntax lint under PHP WASM 8.5; package manifest and byte-for-byte
  comparison of previously accepted RC2 assets; archive integrity.
- The owner verified RC2 in the real YOOtheme editor. Minimum PHP/WordPress
  versions, multisite and an independent security audit remain unverified.
  No claim of support for other YOOtheme versions.
- Legacy Phosphor assets remain bundled to protect saved layouts.
- SVG limits and public retrieval remain as documented; maximum 300 records
  checked before insert, not atomically across multiple simultaneous admins.
- No automatic updates, no import/export, no destructive custom-icon
  management and no new plugin distribution licence assigned.

## Upgrade and rollback
Back up the database, install the new ZIP over RC2, check settings, select
an icon in each collection and verify a previously uploaded icon on the
frontend. Version 1.0.0 is a functional promotion of owner-approved RC2.
Keep the RC2 ZIP as a rollback option. There is no data migration. Disabling
or replacing the plugin does not erase custom-icon records.
