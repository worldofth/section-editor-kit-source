## What was implemented

Two inline "Learn more" links were added to the two PHP-rendered surfaces the free plugin owns that were named as inline-link targets: the empty-state onboarding panel (`AdminPages::renderEmptyState()`) and the Google Maps settings section description (`Settings::renderSectionDescription()`). Both links route through the ipd-1-1 substrate (`sek_docs_url(\SEK\DocsLinks::x())`) — no hardcoded docs URL was introduced anywhere.

**Target decisions:**

- **Empty state** → `DocsLinks::sekYml()` (`defining-sections/sek-yml`). Read the live docs page (`docs-site/src/content/docs/defining-sections/sek-yml.mdx`, titled "The .sek.yml theme opt-in") against the alternative candidate `DocsLinks::configAndYaml()` (`defining-sections/config-and-yaml`, "Config & YAML reference"). `sek-yml.mdx` is the narrative walkthrough of exactly what the empty-state form does — creating `.sek.yml` with `sections`/`postTypes` keys — and even references "how the Config Editor can bootstrap one" in its own intro. `config-and-yaml.mdx` is the broader section/post-type YAML-authoring reference, one level removed from what this specific screen does. `sekYml()` is the tighter match, so I picked it over the task's second-listed alternative.
- **Google Maps settings** → `DocsLinks::fieldTypeAnchor('map')` (`reference/field-types-catalogue/#map`), per the task's stated primary suggestion — the description is specifically about enabling the `map` field type. This is the same target ipd-2-1 wired for this screen's Help tab; that's expected, not a collision — the Help tab and this inline link are two different UI surfaces on the same screen, both legitimately pointing at the one page that documents the `map` field type.

**Link-label strings** — two new `Strings` methods, both returning `__('Learn more', self::DOMAIN)`: `learnMoreConfigSetupLabel()` (empty state) and `learnMoreMapFieldLabel()` (Google Maps settings). Kept as two distinct methods (not one shared method) per the task's explicit ask for "two new link-label methods," even though the visible text is identical for both — this mirrors the file's own convention of giving each output call site its own translatable string, reserving the "Shared by X and Y" comment pattern for cases where the exact same call site content legitimately repeats.

**Anchor-build shape** — matches the task's prescribed pattern exactly: the surrounding description keeps its own `esc_html()`, then `' <a href="' . esc_url(sek_docs_url(DocsLinks::x())) . '" target="_blank" rel="noopener">' . esc_html(Strings::labelMethod()) . '</a>'` is appended before the closing `</p>`. Both `AdminPages.php` and `Settings.php` are already `namespace SEK;`, so `DocsLinks::x()` is referenced bare (no `\SEK\` prefix needed) — confirmed this is the established in-namespace convention by checking `DocsHelpTabs.php` (ipd-2-1), which references `DocsLinks::configAndYaml()` etc. bare from the same namespace.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — `renderEmptyState()`: appended the `.sek.yml`-docs "Learn more" anchor to the intro paragraph's echo site.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Settings.php` — `renderSectionDescription()`: appended the `map`-field-type-docs "Learn more" anchor to the section description's echo site.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php` — Added a new `// AdminPages.php / Settings.php — inline "Learn more" links (ipd-2-2)` section at the end of the class with `learnMoreConfigSetupLabel()` and `learnMoreMapFieldLabel()`, following the exact `public static function x(): string { return __('literal', self::DOMAIN); }` convention used throughout the file (re-read live per `handoff-runtime-read`, since ipd-2-1's Help-tab additions shifted every line number after the original file I would otherwise have assumed).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — Added `use SEK\DocsLinks;` / `use SEK\Strings;` imports and two new tests: `test_render_empty_state_includes_sek_yml_docs_link` (asserts the empty-state output, reached via the existing unconfigured-`renderSectionsPage()` path, contains an anchor whose href is `sek_docs_url(DocsLinks::sekYml())`, the `target="_blank" rel="noopener"` attributes, and the escaped label) and `test_learn_more_link_labels_use_section_editor_kit_domain` (asserts both new `Strings` methods route through the `gettext` filter with `domain === 'section-editor-kit'`).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/SettingsTest.php` — Added `use SEK\DocsLinks;` / `use SEK\Strings;` imports and `test_render_section_description_includes_map_docs_link` (asserts `renderSectionDescription()`'s output contains an anchor whose href is `sek_docs_url(DocsLinks::fieldTypeAnchor('map'))`, the `target`/`rel` attributes, and the escaped label).

## Deviations

None. Both echo sites, both `DocsLinks` targets (one exactly as suggested, one chosen after comparing the two suggested alternatives and picking the tighter match), the anchor-build pattern, and the Strings-method convention all followed the task as specified.

## Coordination notes

`Strings.php` was also touched by ipd-2-1 (the immediately preceding task in this phase), which appended a `DocsHelpTabs.php` section to the end of the class. Per `handoff-runtime-read`, I re-read the live file rather than trusting the task prompt's advisory line numbers, and appended my new section after ipd-2-1's, so both additions coexist append-only with no overlap. No other in-flight task touches `AdminPages.php`, `Settings.php`, or the two test files this task edited.

## Acceptance Reasoning

**`make test` (both suites)**: ran clean via `make test`. Free suite: 586 tests, 1842 assertions, 1 pre-existing skip, 0 failures (up from ipd-2-1's baseline of 583 — the 3 new tests in this task account for the delta). Premium suite: 262 tests, 1349 assertions, 0 failures.

**`dist/` untouched**: `git diff --stat -- '**/dist'` returns empty. `git status --short` shows only the five PHP files listed above (all modified, none new, no `dist/` entries).

**No hardcoded docs URL literals**: both new echo-site edits and both new `Strings` methods use `sek_docs_url(DocsLinks::x())` exclusively; no literal URL or path string was written into either `AdminPages.php` or `Settings.php`.

**Voice/em-dash grep**: `rg -n $'—'` (literal U+2014 in the pattern, per `detector-must-not-contain-its-own-token` — this was a one-off manual verification grep, not a committed detector) across the five changed files finds em dashes only inside pre-existing PHP comments/docblocks and my own new section-header comment (`// AdminPages.php / Settings.php — inline "Learn more" links (ipd-2-2)`, styled identically to the file's established comment convention, e.g. ipd-2-1's `// DocsHelpTabs.php — Help tab titles...`) and my own test docblocks — never inside a translated `__()` literal. Both new `Strings` methods return the literal `'Learn more'`, which contains no em dash. A banned-terminology grep (`solution|page builder|component|block|content type|seamless|frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever|custom`, case-insensitive) against `Strings.php` returns zero matches.

**Config-enablement note for the browser gate** (per the `config-enablement` lesson): `renderEmptyState()` only renders when `ConfigFileManager::isConfigured()` is false — i.e. the active theme has no `.sek.yml`. My PHPUnit test sidesteps this by mocking `isConfigured()` to return `false` and calling the public `renderSectionsPage()` entry point directly (matching the codebase's existing `test_render_empty_state_outputs_creation_form` pattern). A live browser check of the empty-state "Learn more" link therefore needs an actual unconfigured theme/site reachable at `admin.php?page=sek-config` — not a config-registry fallback key. The Google Maps settings screen (`admin.php?page=sek-config-settings`) has no such enablement precondition; it renders unconditionally once the option page is registered.

## Lessons applied

- **`handoff-runtime-read`** — re-read `Strings.php`, `AdminPages.php`, and `Settings.php` live before editing rather than trusting the task prompt's advisory line numbers; ipd-2-1's `DocsHelpTabs.php` section shifted `Strings.php`'s line numbers, exactly as the task warned.
- **`config-enablement`** — noted above in Acceptance Reasoning: flagged that the empty-state's live/browser verification needs a real unconfigured theme reachable at `admin.php?page=sek-config`, not a fallback key, so the evaluator's browser phase navigates correctly.
- **`detector-must-not-contain-its-own-token`** — the confirmatory em-dash grep I ran used the literal `—` character via a `$'—'`-quoted shell argument for a one-off manual verification, not a committed in-suite detector; no em dash literal was written into any PHP source string added by this task.
- **`agent-git-discipline`** — no `git commit` was run; all changes are left staged/unstaged for the orchestrator.
- **`premium-suite-default-test`** — ran `make test` verbatim (both suites unconditionally), not a free-only subset.
- **`test-failures-never-out-of-scope`** — both suites are fully green; nothing was passed with a caveat.
