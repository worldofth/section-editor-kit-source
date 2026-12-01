=== Section Editor Kit ===
Contributors: tomhopkins
Tags: sections, page editor, live preview, yaml, classic themes
Requires at least: 6.7
Tested up to: 7.1
Requires PHP: 8.2
Stable tag: 1.0.1
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Define sections in your theme's YAML config, compose pages from them in the admin with a live preview, and render them with your theme's templates.

== Description ==

Section Editor Kit (SEK) is a section system for classic WordPress themes. A developer defines each section type once, as a YAML config file in the theme with a PHP template beside it. Editors compose pages from that bounded set of sections and edit their values in the WordPress admin, with a live preview of the page as they work.

The work divides three ways, and each part lives where it can be reviewed and kept:

* **Config lives in the theme.** A `.sek.yml` file in the theme root names a folder of section configs and a folder of post type configs. A section config lists the section's fields. A post type config lists the sections that post type can use. Because these are files in the theme, they are versioned and reviewed with the rest of its code.
* **Content is stored as JSON in post meta.** A page's sections and their values are saved in the `_sekeditor_data` post meta field. When a user without the `unfiltered_html` capability saves, each value is sanitized for its field type, the same line WordPress draws for post content.
* **The theme owns the markup.** Each section renders through its own template in the theme, and a page template prints the page's sections with the `sekeditor_render_sections()` template tag. SEK provides the editor and the render step; the HTML is the theme's.

When a post type has a SEK config, the SEK editor replaces WordPress's editor on that post type's edit screen. A post type without a config keeps its usual editor.

Field types include text, rich text, numbers, dates and times, links, images, files, galleries, embeds, menus, posts, terms, users, repeaters, tabs, and Google Maps address, location, and map fields. Copying a section puts it on your section clipboard, so you can add it to another page.

= Classic themes only =

SEK targets classic themes, which render pages through PHP template files. Block themes are not supported.

= See it working first =

On a classic theme with no SEK config, the Sections screen offers **Install demo sections**: two example sections, a page template, and a demo page. Nothing is written to the theme until you confirm a screen that lists every change, and the demo can be removed again. Installation below says exactly what it writes.

= Documentation =

Guides and reference live on [the SEK documentation site](https://docs.sectioneditorkit.com/). The project's home page is [the SEK website](https://www.sectioneditorkit.com).

== Installation ==

1. Install Section Editor Kit from the Plugins screen in your WordPress admin, or upload the plugin ZIP file there.
2. Activate it. SEK needs WordPress 6.7 or later, PHP 8.2 or later, and a classic theme.
3. Open **Config Editor → Sections** in the admin menu.

While the active theme has no SEK config, that screen shows the setup: a card to install the demo sections, and a form to configure the theme by hand.

= Install the demo sections =

Select **Review the changes** on the **Install demo sections** card. The confirmation screen names the theme and lists every change. Nothing is written until you select **Confirm and install**.

The install writes these files into the theme:

* `.sek.yml`, the SEK config, which points at the `sections` and `post-types` folders
* `sections/sek-hero.yaml` and `sections/sek-hero.php`, a hero section
* `sections/sek-feature-highlights.yaml` and `sections/sek-feature-highlights.php`, a feature highlights section
* `post-types/page.yaml`, which lets pages use both sections
* `sek-starter-template.php`, a page template named SEK Starter that prints the page's sections

It also creates a published page titled "SEK starter" that uses the SEK Starter template, and adds the page's hero image to the Media Library from a file bundled with the plugin.

When the theme's `page.php` has exactly one plain `the_content();` call, the screen also offers an unticked option to edit `page.php` so your other pages can show SEK sections. Ticking it saves the original file as `page.php.sek-backup` before the edit.

Under a child theme, the files go into the parent theme, which is where SEK reads its config. Apart from the optional `page.php` edit above, the install never overwrites an existing file. If any step fails, the install is rolled back, and a notice lists any file that could not be removed.

The install is not offered where it cannot write safely: for example, when WordPress cannot write to the theme folder directly (a read-only folder), when `DISALLOW_FILE_MODS` is set, when the active theme is a block theme, or when a file it would write already exists. The screen then lists the reasons and shows the manual setup form instead (or, when `DISALLOW_FILE_MODS` is set, a notice to add `.sek.yml` to the theme by hand).

For a walkthrough of the demo, see [the demo sections guide](https://docs.sectioneditorkit.com/getting-started/demo-sections/).

To remove the demo, select **Remove demo install** on the Sections screen and confirm. Removal deletes each file the install wrote while its contents still match what was written, removes the folders it created once they are empty, restores `page.php` from its backup if the install edited it, and deletes the demo page and its image. A file you have edited since the install (including an edited `page.php`) is kept, and the notice after removal lists it.

= Configure a theme by hand =

1. On the setup screen, enter the folders for your section configs and post type configs, relative to the theme root, and select **Create Configuration**. SEK writes `.sek.yml` into the theme and creates both folders.
2. Add a section type with **Add New** on the Sections screen. Its config is saved as a YAML file in your sections folder. Write the section's PHP template in the theme, at the path the config names.
3. Add a post type config on the **Post Types** screen, listing the sections that post type can use.
4. In the theme template that renders those posts, print the sections with `echo sekeditor_render_sections();`.

For more detail, see [the install guide](https://docs.sectioneditorkit.com/getting-started/install/#plugin-only-path), [the `.sek.yml` reference](https://docs.sectioneditorkit.com/reference/sek-yml/), [building your first section](https://docs.sectioneditorkit.com/getting-started/your-first-section/), and [the `sekeditor_render_sections()` guide](https://docs.sectioneditorkit.com/defining-sections/render-sections-template-tag/).

== Frequently Asked Questions ==

= Does it work with block themes? =

No. SEK renders sections through PHP templates: a theme template prints them with `sekeditor_render_sections()`, and in the default render mode the live preview renders a page through the theme's PHP templates (the page's assigned page template, then `page.php`, `singular.php`, or `index.php`). A block theme builds its pages from HTML templates instead, so there is no PHP template to print the sections. The demo install checks for this: a theme with a `templates/index.html` or `block-templates/index.html` file is treated as a block theme, and the install is not offered.

= What does the demo install change in my theme? =

It adds seven files to the theme: `.sek.yml`, two section configs with their templates, a post type config, and the SEK Starter page template. It changes no existing file unless you tick the optional `page.php` edit. It also creates one page and one Media Library image. The confirmation screen lists all of it before anything is written, and **Remove demo install** reverses it. Installation above has the details.

= Can my theme use Blade templates? =

Yes. SEK renders plain PHP templates by default. A Sage or Acorn theme with Blade templates opts in by returning `'sage'` from the `sekeditor/render_mode` filter:

`add_filter('sekeditor/render_mode', fn () => 'sage');`

[The render pipeline guide](https://docs.sectioneditorkit.com/defining-sections/render-pipeline/#classic-php-vs-blade) compares classic PHP and Blade rendering.

= Does the plugin rate-limit requests? =

No, and that is deliberate. On an uncached WordPress site, an application-level request throttle has to keep its counters somewhere, usually `wp_options` or a transient. That turns a CPU-bound traffic spike into a flood of database writes instead of stopping it.

Volumetric and network-level denial-of-service protection (traffic floods, connection exhaustion, and credential-stuffing bursts) belongs at the host and the edge. Your host, CDN, WAF, or reverse proxy is the right place to absorb and throttle that traffic, not plugin PHP.

The bounds the plugin applies itself are small and specific. The section clipboard keeps at most 50 entries per user: copying another section removes that user's oldest entry. Reading a user's clipboard returns at most 100 rows.

= Does it send data anywhere? =

In two cases. After you add a Google Maps API key, the address, location, and map fields send data to Google. When an editor enters a URL in an embed field, the editor previews it through WordPress's own oEmbed service, the one WordPress's editor uses for embeds: the site's server sends the URL to the embed's provider, such as YouTube or Vimeo, and the preview loads the provider's player in the admin. External services below says what is sent and when. Apart from these, the plugin's PHP code makes no remote requests, and the admin fonts and the demo image are files bundled with the plugin.

== Screenshots ==

1. The demo page in the SEK editor: its hero and feature highlights sections on the left, and the live preview on the right.
2. The demo install's confirmation screen, which lists every file it will write into the theme before anything changes.
3. The demo page on the front end of a classic theme, rendered through the SEK Starter page template.
4. The config editor open on the hero section's config, where its fields are defined.

== Changelog ==

= 1.0.1 =

* Renamed the plugin's PHP functions, hooks, constants, options, post meta keys, REST routes and script and style handles from `sek` to `sekeditor`. If your theme calls `sek()` or `sek_render_sections()`, change those calls to `sekeditor()` and `sekeditor_render_sections()`. There is no compatibility layer, so the old names stop working, and anything saved under the old names is not carried over.
* Copies installed from the GitHub release now find later updates through WordPress. This starts with 1.0.1, so a 1.0.0 copy needs one manual update.
* Fixed the Yoast SEO integration: the plugin now registers with Yoast on a normal page load, which means Yoast's analysis sees the sections' rendered content instead of ignoring it.

= 1.0.0 =

The first public release.

== Upgrade Notice ==

= 1.0.1 =

Renames the plugin's functions and hooks from `sek` to `sekeditor`, with no compatibility layer. Update any theme code that calls `sek()` or `sek_render_sections()` before updating.

== External services ==

SEK can connect to the Google Maps Platform, a service provided by Google, for its address, location, and map fields. Nothing connects until a site administrator saves a Google Maps API key under **Config Editor → Google Maps**. Without a key, those fields show a notice in place of the map, and nothing is loaded from Google.

With a key saved, the Maps JavaScript API is loaded from `maps.googleapis.com` in the WordPress admin, when the SEK editor shows an address, location, or map field. The plugin loads nothing from Google on the front end of the site.

What is sent to Google, and when:

* Loading the API sends the site's API key. Showing a map sends a Map ID: the one saved in the same settings, or Google's demo Map ID when none is saved. Like any request from a browser, these requests also carry the editor's IP address and browser details.
* Typing into an address or location field sends the typed text, and any countries the field is limited to, to suggest matching places. Choosing a suggestion sends that place's ID to look up its address and coordinates.
* Placing or moving the pin in a location field, or in a map field set to look up addresses, sends the pin's coordinates to find the nearest address.

Google Maps Platform terms of service: [https://cloud.google.com/maps-platform/terms](https://cloud.google.com/maps-platform/terms)

Google privacy policy: [https://policies.google.com/privacy](https://policies.google.com/privacy)

The options for the map field are listed in [the field types catalogue](https://docs.sectioneditorkit.com/reference/field-types-catalogue/#map).

SEK's embed field previews an embed through WordPress's built-in oEmbed service, the same service WordPress's editor uses for embeds. The embed's provider is whichever site the URL points to, such as YouTube or Vimeo. Nothing is sent until an editor types or pastes a URL into an embed field in the SEK editor. Opening a page that already has an embed sends nothing.

* When the editor pauses typing, the SEK editor asks the site's own oEmbed endpoint for a preview of the URL in the field. The site's server then sends that URL to the provider's oEmbed service, or, for a site WordPress does not already know as a provider, requests the page at that URL to find its embed details. WordPress keeps a successful answer for a day, so the same URL is not requested again in that time.
* The preview then shows the provider's player in the WordPress admin, so the editor's browser loads it from the provider. Like any request from a browser, this carries the editor's IP address and browser details.

Each embed provider's own terms of service and privacy policy apply to these requests.
