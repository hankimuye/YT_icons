=== YT Icons ===
Version: 0.1.0-alpha.1
Requires at least: 6.1
Requires PHP: 7.4

Experimental proof of concept for WordPress with YOOtheme Pro 5.0.58 only.
The actual WordPress runtime has not been verified. Use on staging only.

== Testing ==
1. In WordPress, Plugins > Add New > Upload Plugin, upload the installable ZIP and activate.
2. Open the YOOtheme builder, edit a Button or Icon element and open its native icon picker.
3. Look for an additional YT Icons tab next to Icons.
4. Search the four test icons: Lighthouse, Sailing boat, Heritage arch, Ancient scroll.
5. Choose an icon, save, reopen and verify preview and published staging frontend.
6. Confirm the standard Icons tab still functions and logs contain no new errors.

Deactivation removes the extension and icons, but does not intentionally modify saved layout data.
Reactivating on the supported theme should make those icon IDs available again.
