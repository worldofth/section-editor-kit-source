# Evaluator — rsh-5-2: Starter-kit template escaping sweep (three themes, two dialects)

You are an evaluator. You run the mechanical PHP gate, an agent-browser spot-check, and a qualitative review of the sweep in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array (in `.context/praxis/specs/rest-security-hardening/tasks/index.yaml`) is `[php-test, browser]`. Run BOTH. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript/JSX is touched — assumption A5; these are Blade/PHP template edits). Record the not-applicable checks as such, do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All idempotent. Keep the stack UP after this phase — you need it for the browser spot-check. If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). Both free and premium PHPUnit suites run unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` — lesson `premium-suite-default-test`). This is a **non-regression** gate: template edits could touch a block that a PHPUnit render test exercises. Both suites must be green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5): a failing check, even one classified pre-existing, is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3). Green is green, red is red, no yellow. Capture any failure verbatim. If `make test` fails, skip the browser phase and the qualitative review and write the result.

## Phase 2 — Browser spot-check (`browser`)

Use **agent-browser**, NOT Playwright (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4). Follow `browser-testing.wp-login-flow` and the agent-browser patterns in `.context/praxis/config/commands.json` (quote query-string admin URLs; screenshots need `--full <absolute-path>`; seed `_sek_data` per `classic-theme-testing.sek-data-manual-seed` — full `{id, handle, templatePath, values}` envelope, plain JSON string, `content_tab` tab key). Verify, on at least one Blade block AND one classic-PHP block:

- A `javascript:` URL stored in a url field does NOT render as a clickable script `href` (the `esc_url` neutralized it — inspect the rendered `href` attribute, do not just eyeball the page).
- A stored color renders as a bounded, valid style value — no attribute breakout, no arbitrary CSS injection.
- A raw wysiwyg / `sek_text` site STILL renders legitimate rich content (and a shortcode/CF7 form still materializes) — proving the intentional sinks were NOT over-escaped. This is the regression check that the sweep did not break `wpi-6-4`.

Close the agent-browser session (`agent-browser close`) when done. If the site cannot be driven (crash, environment failure), fall back to code analysis + rendered-markup inspection per lesson `browser-crash-fallback-via-analysis` and record the fallback explicitly — do not silently skip the browser contract. Set `browser` to `passed`/`failed` per outcome.

## Phase 3 — Qualitative review

Review the `git diff` and the handoff's reconciliation sweep table.

- **Completeness across all three themes and both dialects (the primary gate).** Independently re-run the enumeration — `rg -n 'sek_text|href=|src=|style=' ` over each sweep root (sage `resources/views/blocks/*.blade.php`, starterkit `resources/views/blocks/*.blade.php`, starterkit-classic `blocks/*.php`) plus `esc_html(` inside href/src in the classic theme — and confirm EVERY match appears as a row in the handoff's sweep table with a disposition. A sweep that covered only the Blade themes, or only the plan's named files, and omitted the starterkit-classic PHP tree is a completeness finding (lesson `enumerate-then-reconcile-for-completeness-contracts`: the plan's inventory is a floor; the classic tree was never in it). Confirm the table uses the pinned header verbatim (`| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |`).
- **Correct fixes, dialect-aware.** Confirm url-in-href/src is wrapped in `esc_url()` in both dialects — including the classic theme's `esc_html($url)`→`esc_url($url)` anti-pattern correction. Confirm color-in-`style` uses `sanitize_hex_color` (or a justified `esc_attr` where the value is not a bare hex). A url-in-href still using bare `{{ }}` (Blade) or `esc_html` (classic) is a finding.
- **Intentional sinks left intact (the wpi-6-4 guard).** Confirm every `{!! sek_text(...) !!}` / `<?= sek_text(...) ?>` sink is STILL raw (no kses/esc_html added) and carries the save-sanitizer-backstopped comment. Any kses/escaping added around a `sek_text` sink is a correctness finding — it re-introduces the CF7/shortcode-breaking `wpi-6-4` bug. Confirm `helpers.php` `sek_text()` is byte-unchanged.
- **@foreach shape confirmation.** For any row where the generator classified a `@foreach`/loop variable as safe, confirm the handoff's "Source-of-truth checked" column names the React field component consulted (SectionsField.tsx / ChildrenField.tsx / repeater / compound-field component). A loop-var classified safe on Blade/PHP static analysis alone, without a React-component check, is a finding (cef-7-4 precedent — a wrong shape crashed a later verification pass).
- **No scope creep.** Only theme template files should change (+ the handoff). No `helpers.php` edit, no plugin PHP, no `.ts`/`.tsx` (A5), no Playwright spec, no markup/class restructuring beyond the escaping wrap. A silent React edit is a Critical finding.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build` = `not-applicable`; `test` and `browser` per outcome), verbatim error output for any failure, qualitative feedback (especially: did the sweep reconcile the classic-PHP tree and catch the `esc_html`-in-href anti-pattern; are the intentional sinks intact), and the verdict. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
