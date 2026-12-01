# Task Creation Result — pds-2-1

## Task overview

pds-2-1 opens Phase 2 (First-run install) by authoring the content the install will later write into a theme. That content is a self-contained "mini-theme" tree inside the free plugin. It holds two classic sections, `sek-hero` and `sek-feature-highlights` (D5, icons dropped). Their templates depend on nothing outside the plugin and are styled by scoped `sek-starter-` CSS. Alongside them sit a config root, a flat `page.yaml` post-type config, and a `starter-demo.json` fixture. The task also extends `lint:config` to the new tree, adds a PHPUnit render test, and records the D3 architecture wording in `spec.md`. pds-2-3 (installer) and pds-2-4 (demo importer) consume the tree; pds-2-2 makes classic the default render mode it relies on.

## Template catalogue patterns referenced

The generator adapts `generator/general.md`. The task is YAML config, plain-PHP templates and a PHPUnit test, with no React and no replacement refactor. The prompt uses general.md's runtime-read-list shape (empty `context` array, sites located by identifier). It also borrows the stored-shape clause of lesson `sweep-table-in-handoff`: the template's image handling must match what the editor actually stores. The evaluator adapts `evaluator/php-evaluator.md`. It keeps the template's PHP review dimensions, with escaping weighted heavily because these templates will run on arbitrary themes. It adds bespoke self-containment, Plugin Check, fixture-integrity and spec-record checks. Documentation uses `documentation/deviation.md`, because styling and copy carry design latitude.

## Validations rationale

`[php-test, lint-config, check-pot]`, all present in `commands.json`. `php-test` runs the new `StarterSourceRenderTest` and guards the `ConfigLoader` change across both suites. `lint-config` is the schema gate for the new section and post-type YAML; the task extends its script so it actually covers them. `check-pot` was added beyond the plan, because `make make-pot` scans the whole plugin directory. The prompt forbids gettext in the starter templates, and the `.pot` gate makes that rule mechanical. TypeScript checks and `browser` are excluded: no TS changes, and nothing renders on the site until pds-2-3/2-5 wire the install.

## Prompt design choices

Task-creation verification changed the plan in four places. First, and most consequential: the plan's `starter/.sek.yml` is a hidden file, and Plugin Check's `plugin_repo` `hidden_files` check fired on dotfiles in the pds-1-1 baseline (B004 ERROR, B044 WARNING). That would put an unremovable finding in the shipped artifact. The maker chose `starter/sek.yml` plus an optional `ConfigLoader` config-filename argument, recorded in `spec.md` by the generator. Second, the showcase fixture nests its envelopes under `page_tabs.content_tab.content[]`; the starter fixture is deliberately flat to mirror the flat `page.yaml`. Third, the only image field left after dropping icons is the hero backdrop, so `@@att:hero` is the sole token. Fourth, the plan's `ClassicModeSectionRenderService` double cannot be reused from another test file, so the test forces classic mode through the real `sek/render_mode` filter. That form remains valid after pds-2-2's default flip.

The prompt is optimised for two failure modes. One is a theme dependency slipping into a template, guarded by the helper/token sweep and the class-prefix audit. The other is an unescaped or wrongly-shaped value on an unknown theme, guarded by escaping review and stored-shape confirmation. The Plugin Check Pass S re-run guards the new shipped PHP against introducing findings Phase 5 would have to clear.

## Concerns and risks

The image-value shape is the main unknown. The theme's `sek_resolve_attachment_id()` suggests more than one stored shape. The generator must read the source rather than guess, and the evaluator opens the same source. CSS quality on unknown themes cannot be judged in PHPUnit; the visual check happens in pds-2-5's browser pass (A4). Adding a constructor argument to `ConfigLoader` touches a class every request uses. The default argument keeps behaviour identical, and the full suite is the guard.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The output policy is now explicit (H1). The source templates echo sek_text() raw on purpose (wpi-6-4: save-time SectionDataSanitizer kses; render-time escaping would break shortcode output), and Plugin Check scans starter/. So each raw sek_text() sink and the $sekAttr echo carry a line-scoped OutputNotEscaped annotation whose reason the generator must first confirm against SectionDataSanitizer, escaping instead if the sanitiser does not cover a field. Everything else is escaped at output. The evaluator's High rule was aligned with this, and it now checks the annotation table and the sanitiser claim. The ConfigLoader caller sweep regex was corrected (L1) with a positive control.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The H1 annotation reason was corrected (N1). SectionDataSanitizer::neutralizeLeaf() applies wp_kses_post only to wysiwyg and textarea; text and link sub-fields get sanitize_text_field. PostMeta::save() skips the sanitiser for users with unfiltered_html. The annotation reason is therefore type-specific and names the unfiltered_html trust model. Every sek_text() sink, text fields included, stays raw, because escaping would break shortcode expansion. The generator lists each sink with its field type and neutraliser, and the evaluator checks each one against neutralizeLeaf(). Wrapping a sek_text() sink is now a finding.

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The hero padding description now matches the source: a <style> block with an id selector and a 768px media query, rooted in the starter as .sek-starter-hero#<id>, with escaped values; the evaluator's scoped-CSS rule accepts that root. The starter copies reword the sources' '(wp_kses_post)' header to the type-specific statement, so the header agrees with the annotations.

## Fourth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The output-policy escaping line now limits esc_attr() to attributes and inline style attributes, and defers the hero's <style>-block padding to the Styling bullet's style-context rule. The evaluator's line was aligned, so a correct esc_html() in the style block is not flagged.
