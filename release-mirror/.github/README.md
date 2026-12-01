# Section Editor Kit

Section Editor Kit (SEK) is a section system for classic WordPress themes. A developer defines each section type in the theme's YAML config, editors compose pages from those sections in the WordPress admin with a live preview, and the theme's own templates render the result.

## Requirements

- WordPress 6.7 or later
- PHP 8.2 or later
- A classic theme

## Install

Install from the `section-editor-kit.zip` attached to the release under Assets, never from "Source code (zip)". GitHub's automatic source archive unpacks to `section-editor-kit-<version>/`, which installs the plugin under the wrong folder name, so it does not receive updates by that name.

The stable download link always points at the latest release:

<https://github.com/worldofth/section-editor-kit/releases/latest/download/section-editor-kit.zip>

1. In the WordPress admin, go to **Plugins**, then **Add Plugin**.
2. Select **Upload Plugin** and choose the ZIP.
3. Select **Install Now**.
4. Activate the plugin.

These labels are from WordPress 7.1.

## Updates

A copy installed from the release ZIP at version 1.0.1 or later finds new releases through WordPress's own Plugins and Updates screens, which read the `update.json` attached to the latest release. A copy at version 1.0.0 has no updater, so update it once by hand: download the new ZIP and upload it the same way, and WordPress offers to replace the installed copy. Listing the plugin on WordPress.org is planned, but it has no date, and it is not promised that copies installed from GitHub will then update themselves.

## Links

- Website: <https://www.sectioneditorkit.com>
- Documentation: <https://docs.sectioneditorkit.com>

## Licence

GPL-2.0-or-later. The full text is in `LICENSE`.

## Security and contributing

To report a vulnerability, read `SECURITY.md`. To learn how this repository works, read `CONTRIBUTING.md`.
