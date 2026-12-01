# Generator: Inline Learn-more links (ipd-2-2)

You are a generator adding two inline `Learn more` links to the two PHP-rendered surfaces the SEK free plugin owns: the empty-state onboarding panel and the Google Maps settings section description. Each link routes through the ipd-1-1 substrate. This is a small, well-specified task: two echo-site edits plus two link-label strings. Your deliverable is PHP-only — the React editor bundle is never touched, so `dist/` must stay byte-identical and no build runs.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What you build

1. Append a `Learn more` anchor to the empty-state intro paragraph in `AdminPages::renderEmptyState()`.
2. Append a `Learn more` anchor to the Google Maps settings section description in `Settings::renderSectionDescription()`.
3. Two new link-label methods in `includes/Strings.php` (free `section-editor-kit` domain).

## What you do NOT do

- Do NOT touch any file under `dist/`, any `.ts`/`.tsx` source, `build-profiles/`, or `vite.config.ts`. This feature is PHP-only; the acceptance gate diffs `dist/` and requires it unchanged.
- Do NOT add inline links anywhere else. The config-editor field descriptions are React-rendered via the `data-config` JSON blob, not PHP — editing them would breach the no-React boundary. Those screens are covered by their Help tab (ipd-2-1), not an inline link. The only two inline-link targets are the two PHP echo sites named above.
- Do NOT hardcode a docs URL. Each href is `sek_docs_url(\SEK\DocsLinks::x())`. The domain literal appears only at `SEK_DOCS_BASE_URL`.
- Do NOT wrap the whole anchor markup in `esc_html()` — that escapes the tags into visible text. Escape at the parts: `esc_url()` on the href, `esc_html()` on the label.
- Do NOT run `git commit` (`agent-git-discipline`). The orchestrator owns commits.

## Predecessor Output (what you consume)

- **ipd-1-1** shipped the substrate: `sek_docs_url(string $path): string` (in `includes/helpers.php`, always loaded) and `\SEK\DocsLinks` (in `includes/DocsLinks.php`, static path-string methods). Suggested targets: the empty-state panel is the first-configuration surface, so `DocsLinks::sekYml()` (`defining-sections/sek-yml`) or `configAndYaml()` fits; the Google Maps description points at the map field type, so `DocsLinks::fieldTypeAnchor('map')` (`reference/field-types-catalogue/#map`). Read the live `DocsLinks.php` and pick the method whose slug best matches; the exact choice is your judgement.
- **ipd-2-1** (the predecessor that ran just before you) also edited `includes/Strings.php` — it added help-copy methods for the four Help tabs. Its edits shift line numbers in `Strings.php`. **Read `Strings.php` live and re-locate the insertion point by structural marker, not by any line number** (`handoff-runtime-read`). If you need the exact shape of ipd-2-1's additions for consistency, read its handoff at `.context/praxis/specs/in-plugin-docs/tasks/ipd-2-1/handoffs/generator-result-*.md` (latest iteration).

## Runtime-read list (read these live before editing — no static snapshots are staged)

Line numbers are advisory; re-locate each site by its structural marker.

- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — locate `renderEmptyState()`. Its intro line is `echo '<p>' . esc_html(Strings::noConfigFileFoundDescription()) . '</p>';`. Append your `Learn more` anchor inside that paragraph (before `</p>`), so the sentence orients then links onward. Note this method renders ONLY when the theme is not yet configured (`isConfigured()` is false — see `renderSectionsPage()` / `renderContentTypesPage()`, which call `renderEmptyState()` and `return` early when unconfigured).
- `site/web/app/plugins/section-editor-kit/includes/Settings.php` — locate `renderSectionDescription()`: `echo '<p>' . esc_html(Strings::googleMapsSettingsSectionDescription()) . '</p>';`. Append your `Learn more` anchor inside that paragraph. This renders on the Google Maps settings screen (`admin.php?page=sek-config-settings`).
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — read the class header (`private const DOMAIN = 'section-editor-kit';`) and a few `public static function` methods. Add two link-label methods following the exact convention: `public static function xyz(): string { return __('literal', self::DOMAIN); }`. Read live (ipd-2-1 moved line numbers).
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — read `tone-by-context.docs` and the full `terminology-bank.banned` list before writing the labels (see "Voice" below).
- `docs-site/astro.config.mjs` — only if you add a new `DocsLinks` method; verify any new slug against it live.

## The anchor-build pattern

Build each anchor by parts, escaping at the output site:

```php
echo '<p>' . esc_html(Strings::noConfigFileFoundDescription())
    . ' <a href="' . esc_url(sek_docs_url(\SEK\DocsLinks::sekYml())) . '" target="_blank" rel="noopener">'
    . esc_html(Strings::learnMoreFirstConfigLabel()) . '</a></p>';
```

`esc_url()` on the href, `esc_html()` on the label. The surrounding description keeps its own `esc_html()`. Do the same shape for the Settings description with the map docs target. (Method names shown are illustrative — use the live `DocsLinks` methods and name your `Strings` methods descriptively.)

## Voice

The link labels use the `docs` register from `voice.yaml` (developer-facing config surfaces). Keep them short and precise (`Learn more`, `Full guide`, or similar). Obey every ban in `terminology-bank.banned` (read the live list): no `component`, `block`, `solution`, `content type` (say `post type`), `seamless`/`effortless`/`easy`/`simple`/`powerful` as claims, and **no em dashes ever** (U+2014). The evaluator runs a confirmatory ban grep over the new strings.

## Tests (PHPUnit — both suites via `make test`)

Add or extend tests (match the sibling conventions — `namespace SEK\Tests`, `extends \WP_UnitTestCase`, the `TestableAdminPages` subclass pattern in `AdminPagesTest.php` that overrides `terminate()`). Assert:

- `renderEmptyState()` output contains an anchor whose href is the substrate-built docs URL (capture the echo via `ob_start()`/`ob_get_clean()` as the existing render tests do, and assert the output contains `sek_docs_url(DocsLinks::x())`'s expected absolute URL and the label text).
- `renderSectionDescription()` output contains the map-docs anchor with the substrate-built href.
- Optionally assert the two label strings use the `section-editor-kit` domain.

The empty-state test does not need an unconfigured theme (you call `renderEmptyState()` directly); the unconfigured-theme requirement is a browser-phase concern (see the evaluator).

## Lessons to apply

Read these lesson detail files (under `.context/praxis/lessons/`):

- **`config-enablement`** — the empty-state panel renders ONLY on an unconfigured theme. The browser verification (the evaluator's) must reach a site/theme with no `.sek.yml`, or the empty-state branch never renders. The cited enablement coordinate must resolve to a real reachable admin screen, not a config-registry fallback key. Your PHPUnit test sidesteps this by invoking `renderEmptyState()` directly; note in your handoff that the live empty-state check needs an unconfigured theme so the evaluator navigates correctly.
- **`detector-must-not-contain-its-own-token`** — if you add any in-suite banned-token assertion, encode the em dash by its codepoint U+2014 (`\u{2014}` in a PHP double-quoted string, `\x{2014}` in a ripgrep pattern), never the literal glyph.

Baseline disciplines: `premium-suite-default-test` (both suites), `test-failures-never-out-of-scope` (red `make test` fails the task), `handoff-runtime-read` (re-read `Strings.php` and `AdminPages.php` live — ipd-2-1 shifted line numbers), `agent-git-discipline` (no `git commit`).

## Verifying `dist/` is untouched

`git diff --stat -- '**/dist'` must be empty before you finish.

## Output

Return a summary: the two anchor edits (which echo site, which `DocsLinks` target, the built URL), the two `Strings` methods added, the tests added, and confirmation `dist/` is unchanged. Note the empty-state's unconfigured-theme requirement for the browser gate. Record any divergence in the Deviations section of your handoff per `.context/praxis/templates/handoff/generator-result.md`.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
