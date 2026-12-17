=== YT Icons ===
Version: 0.5.0-beta.1
Requires at least: 6.1
Requires PHP: 7.4 (DOM extension required for uploads)

Beta for WordPress with YOOtheme Pro 5.0.58 only.

== Collections ==
Native Icons remains unchanged.
Lucide 1.8.0: 1,695 canonical icons, ISC plus Feather MIT.
Tabler 3.59.0: 5,683 outline and 1,376 filled, MIT.
My Icons: upload simple SVGs, search by name or keywords, edit metadata,
choose theme colour or keep original colours. Administrators manage artwork.
Previously selected Phosphor 2.1.1 and original test icons remain renderable;
they are no longer displayed in the picker. Licence texts are included.

== Custom artwork ==
Up to 300 icons (64 KiB each); simple shapes and paths, groups and transforms.
A viewBox is required. No embedded CSS, scripts, gradients or external links.
Sanitized artwork is stored in the site's database, not the plugin directory.
Custom artwork can be accessed publicly by its UUID, as required for display.
Back up the database. Deletion, replacement and export are not provided.
No unrestricted SVG upload is enabled in the WordPress Media Library.

== Testing ==
1. Back up staging and upload the new ZIP, replacing the existing version.
2. Open a native icon field. Confirm Icons, Lucide, Tabler and My Icons tabs.
3. Select a Lucide and a Tabler outline/filled icon; save and verify public page.
4. Upload simple SVGs in My Icons, select, save, reload, verify public page.
5. Rename an uploaded icon and add keywords; verify earlier layouts still work.
6. Confirm native and previously selected legacy icons render after upgrade.
7. Test a rejected SVG and a non-admin account, check PHP/browser logs.
Installation extracts over 17,000 files; server upload limits may apply.
