# Task Creation Result — wpi-3-2

## Task overview

`wpi-3-2` is Phase 3's second and final implementation task in the `wordpress-integrations` spec. It accomplishes two coordinated operations:

1. A **mechanical sweep across six Sage block templates** rewriting every text/textarea/wysiwyg field emission from `{{ $data['handle'] ?? '' }}` (escaped) to `{!! wce_text($data['handle'] ?? '') !!}` (raw, via the new helper from `wpi-3-1`). Five templates are rewritten (15 emission sites total); one — `mass-migration-test.blade.php` — is preserved as a confounder (no paired YAML; synthetic test fixture).

2. An **agent-browser CF7 validation pass** on both the free and premium docker WordPress sites. The scenario pastes `[contact-form-7 id="X"]` into a text, textarea, and wysiwyg field separately, saves the page, and verifies the CF7 `<form>` element renders on the published frontend AND inside the live-preview iframe. Four checkpoint screenshots are captured.

The task closes the spec's Phase 3 acceptance criterion verbatim: "`[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe." Without this task, the helper authored in `wpi-3-1` would sit unused — no Blade template would call it, and the editor would continue to escape shortcodes at output time.

The task depends on `wpi-3-1` (the helper) and `wpi-1-2` (the docker README for CF7 activation flow). Transitively, `wpi-1-1` (the actual CF7 install) is required for the browser test. `wpi-2-1` (`SectionRenderService`) and `wpi-2-2` (REST route) are completed but not consumed — the shortcode-expansion path runs inside Blade templates, not through the render service.

The principal architectural decision the task encodes is **the consolidation of two pre-existing `wp_kses_post()` direct calls into `wce_text()`**. `content-22.blade.php:13` and `kitchen-sink.blade.php:46` currently use `{!! wp_kses_post($data['x'] ?? '') !!}` for wysiwyg-typed fields; the sweep replaces both with `{!! wce_text($data['x'] ?? '') !!}`. The replacement is strictly more permissive (it adds shortcode expansion before kses) without losing the kses gate (the helper internally calls `wp_kses_post` after `do_shortcode`).

## Template catalogue patterns referenced

### Generator: combining `templates/generator/mechanical-sweep.md` + `templates/generator/general.md`

The generator prompt combines two templates because the deliverable has two coordinated operations with distinct disciplines:

- **The sweep is the load-bearing primitive.** `mechanical-sweep.md` provides the frozen-catalogue + frozen-inventory contract (the rewrite rule is pre-authored; the file inventory is pre-authored; neither is re-derived at sweep time). It also provides the per-file grep verification discipline and the full-tree post-sweep grep. This template's structural innovations are exactly what `wpi-3-2` needs.

- **The browser test is the acceptance gate.** `general.md` provides the wider surface for live-site validation: the agent-browser scenario authoring, the Docker preflight, the fallback path via cURL + WP-CLI meta inspection. The mechanical-sweep template alone is markdown-only-oriented and doesn't carry browser-test discipline.

The hybrid framing is unusual for mechanical-sweep tasks (which are typically markdown/YAML-only); the task's Blade-template-edit + browser-test pairing warranted the composition. Future similar tasks (Phase 4's Yoast sweep across React modules with browser validation; Phase 5's TanStack Query migration with per-field browser tests) could codify this composition as a `mechanical-sweep-with-browser-validation` catalogue variant if the pattern recurs.

Adaptations beyond the base templates:

- **Two static-context files** (more than `general.md`'s default of zero, fewer than the mechanical-sweep's typical three+):
  - `generator/predecessor-output.md` — the prospective `wce_text()` contract plus a runtime-verification protocol per the `handoff-runtime-read` lesson. The generator MUST read `wpi-3-1`'s actual handoff before issuing any Blade Edit.
  - `generator/sweep-targets.md` — the frozen file inventory with per-emission-site rows (15 in-scope + ~10 confounders enumerated). Includes the kitchen-sink semantic distinction (debug-display vs content-render), the children-typed shape confirmation per the `sweep-table-in-handoff` refinement, and the URL-confounder enumeration in cta-1 and header-5.

- **Phase A / Phase B prompt structure** — the prompt's body is split into Phase A (the sweep, with per-file edit + verify discipline) and Phase B (the browser validation, with Docker preflight + agent-browser scenarios + fallback path). This is unusual for prompts (most have a flat structure) but the two-operation shape made the split clarifying.

- **kitchen-sink semantic distinction** — the prompt embeds an explicit Step A5 section explaining the debug-display vs content-render distinction in the kitchen-sink Blade. Without it, a sweep agent could mechanically rewrite every `{{ $data['ksText'] ?? '' }}` in the kitchen-sink Blade and produce a sweep that is uniform but semantically incorrect — the `<pre>` blocks are diagnostic readouts, not content emissions. The inventory enumerates each kitchen-sink site by classification (in-scope / debug-display / structural).

- **Build-step short-circuit** — the prompt explicitly tells the generator NOT to run `npm run build` (the task does not modify `src/`, so the build is unnecessary). Without this short-circuit, a generator following the `general.md` "build before browser test" discipline might burn 60–90 seconds on an unnecessary build. The browser test loads PHP/Blade-rendered HTML directly; no JS bundle rebuild is needed.

- **Browser-test fallback discipline** — per `browser-crash-fallback-via-analysis` lesson, the prompt names the fallback path (WP-CLI meta inspection + cURL the frontend) explicitly. If `agent-browser` fails mid-scenario, the generator doesn't skip — they fall back to evidence-grounded verdict.

- **Three lessons explicitly enumerated with concrete artefacts** — `acceptance-criteria` (the browser test must actually verify shortcode expansion, not just page-loaded; cite the screenshot DOM signature); `live-user-reproductions-belong-to-agent-browser-not-playwright` (agent-browser is the right tool; no Playwright spec authored here); `sweep-table-in-handoff` (the handoff embeds the sweep table with stored-shape-confirmation cites for children-typed sites).

- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/` across the prompt.

### Evaluator: adapting `templates/evaluator/prompt.md` (general evaluator, NOT php-evaluator)

The evaluator uses the general `evaluator/prompt.md` because validations are `[lint-config, browser]` — no PHP test gate (the helper's PHPUnit coverage is `wpi-3-1`'s deliverable; this task touches no PHP), no TS checks, no full build. The `php-evaluator.md` template would be wrong-shaped (it carries Docker preflight + `make test` discipline that doesn't apply here).

Adaptations beyond the general evaluator:

- **Phase 1 strips type-check / lint / test / build** — Check 1.3 lists each explicitly as not-applicable. Only `lint-config` runs in Phase 1.

- **Phase 2 browser dimension is independent re-verification** — the evaluator does NOT re-run the entire generator scenario from scratch (the generator already saved screenshots and pages). Instead, the evaluator:
  - Reads each of the four screenshots and confirms they show CF7 `<form>` rendered content.
  - Independently navigates to each recorded URL via agent-browser and confirms the form is present.
  - Independently inspects the `_wce_data` meta via WP-CLI to confirm the shortcode string is stored.
  - Independently cURLs the frontend to confirm `wpcf7-form` reaches the response body.

  This four-layer independent verification IS the discipline — the generator's claims are not load-bearing; the evaluator's re-runs are.

- **Phase 3 Sweep Verification dimension** (dimension 3.1) is the load-bearing per-file + full-tree grep re-run with expected hit counts pinned to the `sweep-targets.md` inventory. The grep contract is byte-identical across the generator and evaluator; if the evaluator's greps differ from the generator's, that IS the failure mode the discipline catches.

- **Phase 3 dimensions 3.2 – 3.8** tune to the task's specific failure modes: sweep-table audit (per the `sweep-table-in-handoff` lesson), children-typed shape confirmation (per the lesson's refinement), kitchen-sink semantic distinction (the most error-prone non-mechanical judgement in the sweep), helper signature verification (the `handoff-runtime-read` discipline check), lessons applied discipline, Assumption A7 observation, cross-plugin/cross-theme direction.

- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

### Documentation: adapting `templates/documentation/standard.md`

The documentation prompt uses `standard.md` — the task's scope is mechanical and the prompt pins the contracts. The commit type is `feat` (user-visible capability: shortcode pass-through in text-typed fields is now live).

Adaptations beyond `standard.md`:

- **Sweep table verbatim copy** — the prompt directs the agent to copy the generator's "Sweep table" section into the session prose byte-identically. Future maintainers and the phase reviewer read the session to understand what was rewritten and why; paraphrasing loses the audit surface.

- **Browser test verdict capture** — all four checkpoints' outcomes are captured (free-published, free-iframe, premium-published, premium-iframe). If the generator used the cURL / WP-CLI fallback path, capture the fallback evidence.

- **Assumption A7 audit** — Step 3a is non-trivial for this task. The generator's "Assumption A7 observation" is the load-bearing evidence input; the documentation step updates the spec.md log row based on it. The prompt provides the exact wording for both the Confirmed case (zero `do_shortcode` hits in Sage) and the Refined case (hits surface with idempotence rationale).

- **Phase-implementation-complete signalling** — after `wpi-3-2` passes, both Phase 3 implementation tasks are done. The prompt directs the documentation agent to note this in the handoff (the phase is not fully closed until `wpi-3-review` passes, but the implementation is complete and the review is next).

- **Pre-baked commit message body** — the prompt includes a complete commit message body for the passed-case, naming the rewrite rule, the consolidation rationale, the confounder disposition, and the browser-validation outcome. Failure-case alternatives (`fix` for partial sweep + failed verification, `chore` for incomplete sweep) are named.

- **No diagram evaluation** — Step 4 is explicitly skipped. The render-pipeline diagrams are unchanged by this sweep.

## Validations rationale

The task's `validations` array is `[lint-config, browser]`.

- `lint-config` — applies. `npm run lint:config` validates the Blade-paired YAML configs. The sweep does NOT modify any YAML (the YAMLs are read-only inputs), so this is a structural sanity check (catches accidental YAML edits and pre-existing YAML config regressions).

- `browser` — applies. The agent-browser CF7 paste-and-verify scenario IS the spec's acceptance gate per Phase 3's acceptance criterion ("`[shortcode]` renders correctly on the published frontend AND inside the live-preview iframe").

- `type-check`, `lint` (TS), `test` (Vitest), `build` — do NOT apply. No TS / JS source change.

- `php-test` (PHPUnit) — do NOT apply. No PHP source change. The helper's coverage is `wpi-3-1`'s deliverable.

- `build:free`, `build:premium` — do NOT apply. No JS bundle rebuild needed (the browser test loads PHP/Blade output directly).

`.context/praxis/config/commands.json` confirms `lint-config` maps to `npm run lint:config` and the browser test uses the `agent-browser` CLI against the `wordpress.free.*` and `wordpress.premium.*` URLs.

## Prompt design choices

The generator prompt is optimised for six failure modes:

1. **Sweep miss in kitchen-sink** — a sweep agent could mechanically rewrite every `{{ $data['ks*'] ?? '' }}` in `kitchen-sink.blade.php` and produce a uniform but semantically incorrect sweep. The prompt's Step A5 section explains the debug-display vs content-render distinction; `sweep-targets.md` enumerates each kitchen-sink site by classification. The evaluator's dimension 3.4 confirms only line 46 was rewritten and the debug-display sites at 16, 41, 267, 304 were preserved.

2. **Confounder rewrite (URL fields, mass-migration-test, image fields)** — a sweep that doesn't distinguish text-typed fields from URL fields / image fields would produce broken links and broken images. The prompt's `sweep-targets.md` enumerates every confounder; the evaluator's dimension 3.1 runs a confounder verification grep (`rg -Fn "{{ \$data\['.*_url'"`) expecting all URL hits to remain unchanged.

3. **Predecessor reality drift on the helper signature** — if `wpi-3-1` landed a deviation (e.g., a different filter name), a sweep using the prospective contract would produce broken Blade output at every site. The prompt's "Predecessor Output" section directs the runtime-read; the static-context `generator/predecessor-output.md` carries the prospective contract AND the verification protocol. The evaluator's dimension 3.5 confirms the runtime-read was performed.

4. **Inadequate browser-test verification** — per the `acceptance-criteria` lesson, the browser test must actually verify shortcode expansion, not just a render-passed smoke check. The prompt enumerates the specific DOM signature to verify (`<form class="wpcf7-form"`) and requires four screenshots (free-published, free-iframe, premium-published, premium-iframe). The evaluator's Phase 2 independently re-verifies each via agent-browser + WP-CLI meta + cURL.

5. **Build step burn** — without the explicit short-circuit ("you do NOT need to run `npm run build`"), a generator following the `general.md` build-before-browser discipline could burn 60–90 seconds on an unnecessary build. The prompt names this preemptively.

6. **Wrong tool choice (Playwright instead of agent-browser)** — per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson, the validation surface is live docker sites, which Playwright cannot reach cleanly (no synthetic-fixture surface that mirrors the live content). The prompt's Boundaries section explicitly forbids authoring a Playwright spec; the Lessons Applied section cites the lesson as the tool-choice rationale.

The Boundaries section explicitly lists what the generator MUST NOT touch: PHP files, TS/React files, YAML configs (read-only inputs), premium plugin, Assumption Log, git state, `npm run build` invocations, `make test` invocations, Playwright spec authoring, sub-agents.

The Predecessor Output section is the load-bearing handshake — the runtime-read protocol is what protects against `wpi-3-1`-landed deviations from breaking the sweep.

Static context files placed in the task folder:

- `generator/predecessor-output.md` (prospective `wce_text` contract + runtime-verification protocol; rationale: the contract is needed for the sweep's rewrite rule, but the prospective-vs-landed gap is real)
- `generator/sweep-targets.md` (the frozen inventory; rationale: 15 in-scope rewrites across six files, plus ~10 confounders, plus the kitchen-sink semantic distinction — too much to enumerate inline in the prompt without bloating it)

No evaluator-side static context files (the evaluator reads the generator's handoff + `sweep-targets.md` directly for the re-verification).

## Concerns and risks

The principal risk is **kitchen-sink semantic violation**. The kitchen-sink Blade has the most confounders (4 debug-display sites that look mechanically identical to in-scope sites). A sweep generator who reads the inventory but doesn't internalise the `<pre>` distinction could rewrite the debug-display sites and break the diagnostic purpose of the template. The mitigation: the prompt's Step A5 is explicit and the evaluator's dimension 3.4 enforces it via line-targeted greps.

A secondary risk is **predecessor reality drift on the filter name**. `wpce_text_value` (consumer-facing prefix) vs `wce_text_value` (internal prefix) is a typo trap. If `wpi-3-1`'s actual handoff reveals a typo'd filter name, the sweep adapts at runtime — but downstream consumers (Phase 4 Yoast, Phase 6 premium shortcode field) that hook `wpce_text_value` would never fire. The mitigation: the prompt's runtime-read protocol + the evaluator's helper-signature verification (dimension 3.5) catch the drift early.

A tertiary risk is **agent-browser environmental fragility**. Live docker sites can be flaky during agent-browser sessions (snapshot refs go stale after scroll, login redirects can be slow, CF7 form ID discovery requires WP-CLI). The mitigation: the prompt's Step B6 fallback path (cURL + WP-CLI meta inspection) preserves evidence-grounded verification even when the browser environment fails; the evaluator's Phase 2 independent re-verification re-runs the agent-browser checks plus the cURL + WP-CLI checks anyway.

A quaternary risk is **`wp_kses_post` aggressiveness against real CF7 output** (the spec's documented gotcha for Phase 3). The CF7 6.x rendered HTML includes some attributes that `wp_kses_post` may strip. The PHPUnit unit test in `wpi-3-1`'s `HelpersTest` uses a synthetic minimal `<form>` shape; the real CF7 form-survival check is THIS task's browser validation. If kses proves too aggressive in the live test, the browser scenario will fail (the form will not render correctly), and the iteration loop will diagnose. The fallback: swap to a more permissive filter (`wp_kses_post` → `wp_kses` with an explicit allowlist) OR document the trust-model trade-off and ship without the kses gate (the trust model is "editors with `edit_posts` are trusted with HTML in these fields"). This adaptation, if needed, is a budget-counted deviation.

A quinary risk is **multi-occurrence-on-one-line shapes in Blade** that the inventory doesn't pre-annotate. The `sweep-targets.md` inventory assumes each emission site is on its own line (the Blade convention). If a generator finds a line like `<h2>{{ $data['heading'] }}</h2><p>{{ $data['description'] }}</p>` (two emissions on one line), the per-file grep contract would return 1 for that line (rg counts lines, not instances); the sweep would need to apply two Edits to handle both. The mitigation: the mechanical-sweep template's `rg -c` line-count caveat is in the prompt's Search-Tool Discipline section; the inventory's per-emission-site rows make multi-on-one-line shapes visible at sweep-targets-read time. None of the inventory's enumerated sites have this shape, but the discipline holds.

Risk overall is low-to-moderate. The sweep discipline is dense (frozen inventory + per-file grep + full-tree grep + sweep table audit). The browser-test discipline has multiple layers (screenshot + agent-browser + WP-CLI meta + cURL). The phase review (`wpi-3-review`) does the architectural sanity-check at the boundary AND independently re-verifies the browser scenario as a closure gate.
