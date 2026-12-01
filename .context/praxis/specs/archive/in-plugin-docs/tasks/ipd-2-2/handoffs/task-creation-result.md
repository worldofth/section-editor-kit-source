# Task Creation Result: ipd-2-2

## Task overview

`ipd-2-2` is the second content task of Phase 2. It adds two inline `Learn more` links to the two PHP-rendered surfaces the free plugin owns: the empty-state onboarding panel (`AdminPages::renderEmptyState()`) and the Google Maps settings section description (`Settings::renderSectionDescription()`). Each link routes through the ipd-1-1 substrate. The deliverable is two small echo-site edits plus two new link-label `Strings` methods and their test coverage. It is PHP-only; `dist/` must stay byte-identical.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` for two surgical PHP echo-site edits — the "static context declined for canonical project files" runtime-read arrangement again, since the two edit sites, `Strings.php`, the voice source, and the slug source are all canonical files. The evaluator adapts `evaluator/prompt.md` to the PHP + browser surface. The documentation step uses `documentation/standard.md` rather than the deviation variant, because the two edits are well-specified with clear constraints and no design latitude — there is no anticipated plan divergence.

## Validations rationale

`validations: [php-test, browser]`. `php-test` covers the render assertions (the anchors appear in the echoed output with the substrate-built hrefs). `browser` is included because both links are user-facing, but with an important nuance carried into the evaluator: the empty-state panel renders only on an unconfigured theme (`isConfigured()` false), so the browser step must reach an unconfigured site/theme or fall back to the PHPUnit render path, per `config-enablement`. The Google Maps settings screen always renders and is the reliable browser signal. `type-check`, `lint`, `test` (JS), and `build` are omitted (no TypeScript). The `dist/`-unchanged, no-hardcoded-URL, escaping, and voice-ban criteria are bespoke evaluator gates.

## Prompt design choices

The generator prompt names the two echo sites by their structural markers (the `renderEmptyState()` intro `<p>` and the `renderSectionDescription()` `<p>`) and gives the exact anchor-build pattern: `esc_url()` on the href, `esc_html()` on the label, never wrapping the whole markup in a single `esc_html()`. It flags that `ipd-2-1` — the immediate predecessor — also edits `Strings.php`, so the generator must re-read that file live and re-locate the insertion point by marker rather than a task-creation-time line number (`handoff-runtime-read`); it points at ipd-2-1's generator handoff for the exact shape of its additions. Suggested `DocsLinks` targets are given (getting-started/`.sek.yml` for the empty state, the `map` field type for Google Maps) with the choice left to the generator's judgement against the live registry.

The evaluator prompt handles the empty-state's config-enablement nuance explicitly, directing the executor to confirm the target theme is unconfigured before navigating and to state honestly when the live render was reached via the PHPUnit path — never to report a false pass against a configured screen that never hits the empty-state branch. Its voice grep encodes the em dash by codepoint.

Context files: none staged (canonical files, runtime-read).

## Concerns and risks

The main risk is the empty-state browser check: if the default site's theme is already configured, the empty-state branch never renders, and a careless evaluator could either burn cycles or false-pass against a configured screen. The prompt and evaluator both address this with the config-enablement discipline and a PHPUnit-render fallback. A secondary risk is `Strings.php` line-number drift from ipd-2-1's edits, mitigated by the explicit `handoff-runtime-read` instruction. Voice-ban compliance on the two short labels is low-risk but still gated. The task is otherwise small and low-risk.
