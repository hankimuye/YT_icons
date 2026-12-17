=== YT Icons ===
Version: 0.2.0-beta.1
Requires at least: 6.1
Requires PHP: 7.4

Beta for WordPress with YOOtheme Pro 5.0.58 only.
The four-icon alpha received positive owner feedback. The new Lucide collection has
not yet been verified on a real WordPress installation. Use on staging only.

== Collections ==
1695 original canonical icons from Lucide 1.8.0, locally generated as SVG.
Upstream licence: assets/lucide/LICENSE.txt (ISC plus Feather MIT notices).
Four previous test icons retain their IDs.

== Testing ==
1. Back up the staging site; upload this ZIP through Plugins > Add New > Upload Plugin.
2. If replacing the alpha, use WordPress's Replace current with uploaded control.
3. Open an existing Button or Icon element and open its native picker.
4. Choose YT Icons; confirm 1699 total icons. Search book open, filter Lucide, select and save.
5. Check live preview, reopen the builder and verify published frontend after reload.
6. Confirm changed colour and size work, and original test and built-in icons remain.
7. Test pagination and collection filter. Check the browser console and PHP logs.
8. Deactivate on a staging test to confirm layout values remain; reactivate to restore rendering.
