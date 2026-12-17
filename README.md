# YT Icons

A free and open-source WordPress plugin extending YOOtheme Pro's native icon picker without
modifying theme files. Tested by the owner on YOOtheme Pro 5.0.58; 5.0.59 source compatibility verified, live-site retest pending.

![YT Icons logo](branding/icon.svg)

## Features

- Original YOOtheme Icons tab remains unchanged.
- Lucide: 1,695 icons; Tabler: 7,059 outline and filled icons.
- My Icons: upload and search sanitized SVG artwork, rename and edit keywords.
- Compact responsive icon grid, hover/focus names, search and pagination.
- Settings > YT Icons: see compatibility diagnostics and show/hide tabs.
- All existing identifiers, custom records and hidden legacy icons preserved.
- No external runtime icon services or subscriptions.

## Installation

Get the installable `YT_Icons_1.0.2.zip` package from
[GitHub Releases](https://github.com/hankimuye/YT_icons/releases) 
(not the GitHub-generated source archive). Back up the WordPress database and test on staging first.
In WordPress, choose Plugins > Add New Plugin > Upload Plugin, select the ZIP
and activate or replace the previous YT Icons version.

**Important: YOOtheme Pro 5.0.58 and 5.0.59 (WordPress) are source-qualified.** On other
theme versions the plugin deliberately disables both picker and rendering,
so saved plugin icons may disappear visually until compatibility is restored.
Before updating YOOtheme, check for a compatible YT Icons release. WordPress 6.1 and PHP 7.4 are declared
minimums; those minimum runtime versions were not independently exercised.
The PHP DOM extension is required for custom uploads and custom rendering.

My Icons artwork is stored in the site's database, and can be accessed
publicly by its UUID. Do not upload private material. Disabling the plugin
or hiding a tab does not erase stored icon data. Deactivation temporarily
removes plugin rendering; reactivation on the supported theme restores it.

## Build from source

Generated SVG assets are excluded from Git. Install pinned npm development
dependencies and generate the local collections before testing/packaging:

```sh
npm ci
npm run build:icons
npm test
php tests/svg.test.php
php tests/custom.test.php
php tests/settings.test.php
python3 scripts/package.py
```

A PHP runtime with DOM/XML and a modern Node.js runtime and Python 3.9+
are needed for the development checks. The ZIP is written one directory
above the checkout. The package includes upstream icon licence notices.
See [release verification and limitations](docs/release-1.0.2.md).

Third-party icon licences: Lucide ISC / Feather MIT; Tabler MIT; legacy
Phosphor MIT. No proprietary YOOtheme code or assets are included.
The plugin code and original branding are licensed under GPL-3.0-only.
See [LICENSE](LICENSE). Each third-party collection retains its own licence
and copyright notices. GitHub is the sole distribution channel; no automatic
updates or paid edition are offered.

## Support

Use [GitHub Issues](https://github.com/hankimuye/YT_icons/issues) for bug
reports and compatibility requests. Include the WordPress, PHP, YOOtheme
and plugin versions, reproduction steps and non-sensitive errors.
See [SECURITY.md](SECURITY.md) for private vulnerability reporting.
Contributions and fixes are welcome under the project's licence.

YT Icons is an independent plugin, not an official YOOtheme product.
