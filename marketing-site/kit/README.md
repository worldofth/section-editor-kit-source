# Section Editor Kit - starter kit

This ZIP bundles two WordPress themes that both ship the same thirteen
sections, built two different ways: `starterkit/` (Sage, Blade templates)
and `starterkit-classic/` (plain PHP, no Composer). Pick one theme, install
it, and install the SEK plugin alongside it - the theme ships the sections'
templates and configuration; the plugin is the editor and the render engine
that reads them.

## Before you start: install the SEK plugin

This kit is two themes, not a plugin. A theme from this kit will not render
any sections until the SEK plugin itself is installed and active, separately,
on your WordPress site.

Download the plugin from its GitHub release:

```
https://github.com/worldofth/section-editor-kit/releases/latest/download/section-editor-kit.zip
```

On the release page, use the `section-editor-kit.zip` file listed under
**Assets**, not "Source code (zip)". The automatic source archive unpacks to a
folder named `section-editor-kit-<version>/`, which is the wrong folder name
for a WordPress plugin. The step-by-step version is on the docs Download page:
`https://docs.sectioneditorkit.com/getting-started/download/`.

Install it the way you install any WordPress plugin (`Plugins` > `Add Plugin` >
`Upload Plugin`, or unzip it into `wp-content/plugins/` directly), then
activate it. Until the plugin is active, either theme in this kit still
activates, but no sections appear. The theme shows an admin notice with the
download link, and shows a "needs Section Editor Kit" message where the
sections would be.

## Pick a theme

### `starterkit` (Sage, Blade)

For developers already building WordPress themes with Sage, or who want that
workflow for this project: Blade templates, Composer-managed dependencies, a
Vite asset pipeline.

### `starterkit-classic` (plain PHP)

The same thirteen sections, rendered through plain WordPress template PHP: no
Composer, no Blade, no build step required to run. Pick this one if you want
to open a template file and read exactly what it does, or your project does
not use Sage.

Neither is the "better" theme: pick the one that matches how you already
build, or the one you want to learn from.

## Install: `starterkit` (Sage, Blade)

1. Copy the `starterkit/` folder into your site's `wp-content/themes/`
   directory.
2. From inside that copied folder, run `composer install`. The theme's
   `functions.php` loads Sage's Acorn framework through Composer's
   autoloader and will not boot without it (you will see a fatal error
   naming the missing autoloader until this step runs).
3. In wp-admin, go to `Appearance` > `Themes` and activate `Starterkit`.

The compiled front-end assets (`public/build/`) ship already built in this
ZIP, so the theme renders immediately after activation: no `npm` step is
required just to run it. The theme's own `package.json` (Vite, Tailwind) is
included for when you want to edit the source and rebuild those assets
yourself.

## Install: `starterkit-classic` (plain PHP)

1. Copy the `starterkit-classic/` folder into your site's
   `wp-content/themes/` directory.
2. In wp-admin, go to `Appearance` > `Themes` and activate
   `Starterkit Classic`.

That's the whole install. The theme ships its compiled CSS and JS
(`public/css/app.css`, `public/js/app.js`) already built, so there is no
Composer step and no build step: it runs as-is.

## See the sections with real content

Both themes ship their section definitions and templates, but a freshly
activated theme with no page built yet is an empty canvas. To see the
sections composed onto one real page, with copy, a demo author, and images
in place:

1. In wp-admin, open SEK's `Config Editor` menu, then its `Sections` screen.
2. Find the `Demo content` panel and select `Import demo content`.

This seeds a page named "Fieldwork," along with the posts, tags, and demo
author its sections reference. The images this import seeds are bundled
with the SEK plugin itself, not with this kit: that is why they only appear
once the plugin's importer has run, not before, and why this kit's download
stays lean without them.

## License

This kit (`starterkit/`, `starterkit-classic/`, and this README) is
MIT-licensed: use it, change it, and ship it in client work, including
commercially, as long as the copyright and licence notice stays with it.
The kit is meant to be taken apart and rebuilt; MIT is the licence that lets
you do that.

The SEK plugin is a separate download, licensed under the GPL, as WordPress
plugins are. This kit does not bundle the plugin and does not install it for
you: the plugin is downloaded and licensed on its own, from its GitHub releases.
