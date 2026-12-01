# Evaluator — ds-2-2: Reusable Premium badge/aside component (product-tier label only)

You are an evaluator. You run the mechanical checks in this task's `validations` array, then review the diff for correctness. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read this task's `validations` array from `.context/praxis/specs/docs-site/tasks/index.yaml` — it is `[docs-build]`. Run ONLY that check.

**Command resolution note:** `docs-build` resolves via `.context/praxis/config/commands.json` to `cd docs-site && npm run build`. Read the token from that file rather than assuming the literal.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F`/`rg -i` as needed).

## Phase 1: Mechanical checks (collect-all)

1. **docs-build** — run `cd docs-site && npm run build`. If `docs-site/node_modules` is absent, run `cd docs-site && npm install` first (expected for a fresh isolated package built in a different session), then re-run the build. The build must exit 0 and produce `docs-site/dist/`. Capture the full output verbatim; capture the exit code via logfile + `$?` (`cmd > /tmp/x.log 2>&1; echo "exit=$?"`), not via `| tail`.

   If the output exceeds the inline preview size, do NOT re-run — Read the persisted output file for the summary/error block. A non-blocking `[WARN] [@astrojs/sitemap] … requires the site astro.config option. Skipping.` is EXPECTED and is not a failure.

Run the single mechanical check. If it fails, capture the output verbatim (never summarise), skip Phase 2/3, and write the result with verdict `iterate` (or `fail` on iteration 3). A failed gate is not pass-eligible even if classified "baseline" (lesson `test-failures-never-out-of-scope`, weight 5).

### Component-specific mechanical follow-ups (after docs-build passes)

2. **The demo page renders both shapes.** Locate the demo page the generator created (from its handoff / `git status`) and confirm its route emitted under `docs-site/dist/`. Read the built HTML and confirm the `Premium` label appears in BOTH an inline-badge shape and a block-aside shape. A component that compiles but does not actually render (e.g. a slot mis-wired so the aside body is empty, or the badge text missing) is a High finding — the build exit code alone does not catch a rendered-but-empty component.

3. **Product-tier-label compliance — the primary gate.** This is the load-bearing check. Grep the component file(s) and the demo page for tier-mechanics leakage:
   ```
   cd /data/projects/wp-component-editor/ && rg -in 'build-profile|build profile|feature.flag|global\.yaml|licen|activation|section-editor-kit-pro|cross-plugin' docs-site/src/components docs-site/src/content/docs
   ```
   Restrict your reading to the files this task created (per `git status`) — do not flag pre-existing/other files. Any hit inside ds-2-2's own component or demo page that describes tier mechanics rather than a bare product-tier label is a **High finding** (spec Requirements forbid build-flag / feature-flag / `global.yaml` gating / cross-plugin / licensing exposition; the badge answers only "free vs premium download"). A hit that is demonstrably a tier-label-safe reference is acceptable — say why.

## Phase 2: Browser — not applicable

`browser` is not in this task's `validations` array. Skip browser testing entirely and set the browser status to `not-applicable`.

## Phase 3: Qualitative review

Runs only if the mechanical check passed. Run `git status` and `git diff`, then Read the changed files.

- **Reuses Starlight built-ins.** Confirm the marker wraps Starlight's `<Badge>`/`<Aside>` (or documents their fixed-prop use) rather than hand-rolling styling. Flag bespoke colour values or a fabricated dark ramp (Medium) — the skin is light-mode-only by design and the built-ins already inherit it.
- **Single source of truth.** The idiom should be defined once (a thin wrapper component, or an unambiguous documented convention) so a later label/variant change happens in one place. A copy-paste-per-page approach with no reusable anchor is a Medium finding — it defeats the task's purpose.
- **Single-purpose diff.** Confirm the change is limited to the new component file(s) under `src/components/` and the one demo page. Flag as scope creep (Medium): any edit to `astro.config.mjs` (that is ds-2-1's sidebar + native badges), `skin.css` (ds-1-2), or any of ds-2-1's stub pages.
- **Component placement.** Confirm the component lives under `src/components/` (or another non-routed location), NOT under `src/content/docs/` where it would be treated as a routed page. The demo page itself must be at a routed slug (no `_`-prefixed segment, which builds no route).
- **Demo page fate is stated.** The generator handoff should say whether the demo page survives into the shipped site or is superseded by the consistency sweep (ds-9-1). An orphan demo page with no stated fate is a Low finding.

Flag correctness/convention issues only; do not flag style nitpicks. If no issues, omit the feedback section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| docs-build + follow-ups pass, no qualitative issues | `pass` |
| Any failure or qualitative issue, iteration < 3 | `iterate` |
| Any failure or qualitative issue, iteration = 3 | `fail` |

## What you do NOT do

Do not modify source or project files. Do not run validation gates outside the `validations` array — `type-check`, `lint`, `test`, `php-test`, `build`, `browser`, and `docs-test` are all `not-applicable` here. Do not run state-changing git commands. Do not summarise error output — paste it verbatim.

## Process reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using `.context/praxis/templates/handoff/evaluator-result.md`.
