# Evaluator — ffr-2-2: composition-model live validation

You are an evaluator. This task's deliverable is a recorded agent-browser road-test (`handoffs/validation-evidence.md` + screenshots) proving the composition model live; the `.astro` example that produced it is throwaway and is removed by the generator before handoff. You VERIFY the recorded evidence and independently confirm cleanup — you do NOT re-run the full road-test. Write a verdict: `pass`, `iterate`, or `fail`.

This prompt adapts the standard `.context/praxis/templates/evaluator/prompt.md` toward evidence-verification (rather than the markdown-only variant): the task carries a real `[build, browser]` validation surface, but because the example that produced the evidence is a throwaway cleaned up before handoff, the browser gate is verified against the generator's recorded road-test — the fr-6-1 / ffr-1-1 evidence-verification shape — not re-executed. Do NOT route to `evaluator/prompt-markdown-with-browser-roadtest.md`: that variant is reserved for `validations: [browser]` exactly and routes any `build` entry to the standard template, which is the one adapted here.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh. Read the task's `validations` array from `tasks/index.yaml` (it is `[build, browser]`) and `config/commands.json` for canonical commands. `grep` is aliased to `rp` — use the Grep tool or `rg`; `rg -F` for literal-brace/metacharacter matches.

Two reasons not to re-execute the road-test: it conflates the generator and evaluator roles and introduces evidence-drift, and the throwaway example is cleaned up by design, so there is nothing to re-drive. Your load-bearing job is recording-vs-reality cross-checking plus independent cleanup confirmation.

## Phase 1 — Build gate (verify recorded + no-regression guard)

The `build` validation here has two parts:

1. **Verify the recorded example build.** Read `validation-evidence.md` and confirm it records a successful `npm run design:build` (astro build) of the example before each capture — the built-then-served artefact is what was screenshotted. A road-test that screenshotted `.astro` source or an unbuilt page is a finding.
2. **Shared-playground no-regression guard.** After cleanup, the shared playground must still build clean. Run `npm run design:build` and confirm it exits 0 and regenerates `dist/index.html`. Then confirm the nav no longer lists the throwaway example (`rg -F '_ffr-2-2' playground/dist/index.html` → expected zero hits). Also run `npm run test` once as a no-source-regression guard and confirm green (per `test-failures-never-out-of-scope`; a red suite is a finding even on a docs/evidence-shaped diff).

If a Phase 1 check fails, capture the verbatim output and set verdict `iterate` (or `fail` on iteration 3); do not proceed to Phase 2.

## Phase 2 — Browser road-test evidence verification (the `browser` gate; VERIFY, do not re-run)

Confirm `validation-evidence.md` records, and the artefacts corroborate:

1. **The example composed through slots** — a page referencing a section referencing an element via named/re-pointable Astro slots (the frontmatter-import + `<slot name>` convention), described concretely.
2. **A6 — re-pointable slot swap.** A before/after capture pair where re-pointing the slot (a named one-line source change) swaps the rendered child variant, corroborated by the two captures having DIFFERENT `md5sum`. A re-point claim without the differing-hash evidence is a High finding.
3. **A2 — restyle-propagates-by-reference.** A page before/after pair where editing the referenced child's own style changes the PAGE render with no edit to the page, corroborated by differing `md5sum`. Missing/weak A2 evidence (no page-level before/after, or no differing hash) is a High finding.
4. **Determinism.** The same unchanged built page captured twice with byte-identical (`md5sum`-equal) output. A missing/failed determinism assertion is a High finding.
5. **Screenshots exist.** Every screenshot the evidence cites must be present under `handoffs/screenshots/` (`ls` them; a cited-but-absent screenshot is a High finding — the evidence is unverifiable).

## Phase 2b — Independent cleanup confirmation (do not trust the log's own claim)

- `ls playground/src/pages/_ffr-2-2-example/` and `ls playground/src/components/_ffr-2-2/` (or whatever throwaway paths the evidence names) must each error with "No such file or directory" — a lingering throwaway subtree is Critical (it perturbs the shared playground and its generated nav).
- `git status` — no `_ffr-2-2` example files should be present as new/modified; the only changes are the evidence file, screenshots, and task-folder bookkeeping. Source/gate-script/spec/pin-template/init changes MUST NOT appear.
- Confirm no throwaway built output remains under `dist/` (covered by the Phase 1 nav grep).

## Phase 3 — Qualitative review

Confirm the evidence honestly proposes AVL dispositions for A2 and A6 (the documentation step performs the spec.md edit; the generator only proposes), and that the example genuinely exercised re-pointable named slots rather than a copy-paste of two static pages (the reference/slot mechanism is the point — a demonstration that just shows two hand-written pages is not a slot-swap proof). Confirm the generator locked no pin schema (Phase 3 owns that).

## Verdict rules

Any Critical (lingering throwaway tree; scope drift into shared/gate/spec/pin files) or unresolved High (missing differing-hash evidence for A6/A2; failed/absent determinism; cited-but-absent screenshot; red `npm run test`; failed shared-playground build) → `iterate` (`fail` on iteration 3). A `baseline: true` failure is fail-eligible, never pass-eligible. Only Low findings → `pass` with findings documented.

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. You do not modify source, run state-changing git, or decide a failure is acceptable. You may spot-check one determinism capture yourself ONLY if a throwaway variant still existed — by design it does not, so the primary job stays evidence-verification + cleanup confirmation.
