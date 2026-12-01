# A plugin's main file is not always global scope

**What we learned**: A WordPress plugin's main file runs at global scope only on a normal web request, where `wp-settings.php`'s plugin loop `include_once`s it. Under wp-cli (`WP_CLI\Runner::load_wordpress()`), the PHPUnit bootstrap (`_manually_load_plugin()`) and plugin activation (`plugin_sandbox_scrape()`) it is included from inside a function or method. A file-scope `$service = new …` is then a function local, and any `global $service;` reader gets `null`. A typed accessor that returns it (`function sek(): SectionRenderer { global $sectionRenderer; return $sectionRenderer; }`) throws a `TypeError`. Wire services inside one prefixed bootstrap function, publish the instances other code needs through explicit prefixed `$GLOBALS['<prefix>_x']` slots, and pin each accessor with a PHPUnit test. The PHPUnit bootstrap already reproduces the failing load shape, so the test needs no special setup.

**Origin story**: Two independent hits.
- starterkit-themes Phase 7: exercising `DemoImporter` through `wp eval` found `global $configLoader;` resolving to `null`. That produced the `commands.json` `wp-eval-bootstrap-globals` recipe, which at the time recorded a workaround rather than the cause.
- plugin-directory-submission pds-1-review / pds-1.5-1: the review's wp-cli probe found `sek()` throwing `TypeError` under wp-cli and PHPUnit. pds-1.5-1 moved the 17 unprefixed file-scope services into `sek_bootstrap()`, published the renderer as `$GLOBALS['sek_section_renderer']` (mirroring `$GLOBALS['sek_extension_registry']`) and added `tests/BootstrapTest.php`, which failed with 2 `TypeError`s on the pre-fix HEAD. The same change also made `sek()` work during the activation request.

**When it applies**:
- Any plugin or mu-plugin main file that creates services at file scope, or any accessor/helper that reads them with `global $x;`.
- Debugging a "works in the browser, `null`/`TypeError` under wp-cli or PHPUnit" defect: check the include scope before suspecting load order.
- Theme `functions.php` service variables too: wp-cli requires `wp-settings.php` itself from inside a method, so everything it includes runs at function scope there.
- wp.org prefixing work: replacing unprefixed bootstrap globals is also the fix for this defect, so do both in one bootstrap-function refactor.

**Counter-examples**:
- Variables explicitly written to `$GLOBALS['…']` (or declared `global` before assignment) are true globals from any include scope. They are fine, but still need a plugin prefix.
- Constants (`define()`), functions and classes are global regardless of include scope; only variables are affected.

**Validation**: Two independent hits across two specs (starterkit-themes Phase 7; plugin-directory-submission pds-1.5-1, confirmed by the pds-1.5-review wp-cli probe on both sites and `BootstrapTest`). Weight 2 (repeated).
