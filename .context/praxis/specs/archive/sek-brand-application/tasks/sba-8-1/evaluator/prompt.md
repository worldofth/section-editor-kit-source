# Evaluator Prompt — sba-8-1: Live-Render Brand Review

You are the evaluator for sba-8-1. Read `.context/praxis/templates/evaluator/prompt.md` now, in full — it owns the phase structure (Phase 1 mechanical checks, Phase 2 browser testing, Phase 3 qualitative review), the working-directory discipline, the verdict rules (`pass` / `iterate` / `fail`; a failed check is never `pass`-eligible, `baseline` is descriptive metadata only), the verbatim-error-capture requirement, the logfile-and-`$?` exit-code discipline, the "what you do NOT do" boundaries, and the output format. This prompt layers the sba-8-1 specifics.

Working directory: `/data/projects/wp-component-editor/`. You are evaluating the audit deliverable `brand-verification.md` and the generator's screenshot evidence — the PRE-write state. The maker-approved brand-file edits are applied by a later write-back step and re-checked at sba-8-review; you do not gate them here.

## What This Task Actually Delivers

This is an audit that produces one markdown deliverable plus screenshots and PROPOSES brand-file write-backs without applying them. There is no TypeScript/PHP diff. So:

- **Phase 1 (Mechanical Checks): there is no code to type-check/lint/test/build.** The task's `validations` array is `[browser]`. State this explicitly; do not fabricate a mechanical gate. The one mechanical gate that IS load-bearing is the scope check below.
- **Scope containment gate (treat as Phase 1 weight).** Run `git status --porcelain` and confirm the working tree shows ONLY the deliverable `.context/praxis/specs/sek-brand-application/brand-verification.md` and task-folder artefacts (`tasks/sba-8-1/handoffs/**`, including `handoffs/screenshots/**`). Then run `git diff -- .context/brand/` and confirm it is EMPTY — every brand file is byte-identical to HEAD. A non-empty brand diff at this step means the audit applied a write-back it was told only to propose: that is a `fail`, not an `iterate`. Capture the exact output.

## Phase 2 — Browser Testing (validations: [browser])

The deliverable's verdicts are only as good as the live evidence behind them. Independently corroborate, via agent-browser against the docker sites (`wp-login-flow` in `.context/praxis/config/commands.json`; premium `sek.dev.tom-hopkins.com`, free `free.sek.dev.tom-hopkins.com`, admin/admin), a REPRESENTATIVE subset — you are not re-running the whole pass, you are confirming the generator's evidence is genuine and its verdicts hold:

- Load the page editor and confirm the cream field + edge treatment render; confirm the add-section modal reads "Add a section"; confirm a focused input shows the lavender ring.
- Confirm at least one admin island and one Bitter-titled PHP admin page render as the report claims.
- Spot-check the amber-by-absence claim on one surface the report cites (no ambient amber/orange).

Follow the agent-browser disciplines (`snapshot -i` then `@ref`; `agent-browser close` before restarting; scope wysiwyg snapshots with `-s '#wp-wysiwyg-{editor-id}-wrap'`). If a page crashes, `browser-crash-fallback-via-analysis` applies to you too — record it and fall back; a crashed corroboration surface is not a pass-blocker if the generator's evidence for it is sound. Verify bundle freshness only if a surface looks stale (`dist/assets/` newer than the Phase 5–7 source edits).

## Phase 3 — Qualitative Review (two-pass audit of the deliverable)

This is the gate. Run a two-pass audit of `brand-verification.md`:

- **Pass 1 — substantiveness.** Confirm all four verdict sections exist and are substantive (temperature-coordinate reading with an app-scoped verdict and stated partiality; amber-by-absence with a resolved/tripwire verdict; the four-principles field-edge verdicts each Satisfied/Not-satisfied with evidence; the one-primary-per-surface audit), the Proposed brand-file write-backs section exists, and every verdict cites named screenshot evidence tagged DOM/computed-style vs code-analysis fallback. A verdict asserted without evidence is a finding.
- **Pass 2 — independent verification.** Re-read the deliverable against the screenshots (Read the images) and against the brand sources (`system/index.md` four principles + spectra; `syntheses/system.md` "Tensions held"). Confirm each verdict is defensible from the evidence shown, not just asserted. Then verify the **Proposed write-backs are well-formed**: each names a target file + section, quotes the CURRENT text verbatim (open `syntheses/system.md` and `system/index.md` and confirm the quoted current text matches the file byte-for-byte — a stale quote means the write-back step would fail to find its anchor), and gives an exact replacement + rationale. A "no change needed / confirmed as committed" outcome for temperature or amber is valid and must NOT be treated as an incomplete deliverable — confirmation is a legitimate verdict.

Also confirm the hand-forwarded Phase 7 observations (the blocking `cannotSaveAlert`, the `scopeHandleErrorMessage` idiom maker-call) appear in the deliverable's Out-of-scope observations so the maker sees them at the gate.

Do not judge whether the maker WILL approve the write-backs — that is the human-decision step. Your job is that the report is honest, evidence-grounded, complete, and its proposed edits are anchored to real current text.

## Boundaries

You do not fix the deliverable. You do not apply or approve brand write-backs. You do not run git staging/commits. If the deliverable is thin, unevidenced, or a proposed write-back's current-text quote is stale, return `iterate` with the specific findings so the generator re-runs. On the third failing evaluation, `fail`.

## Output Format

Return the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`: the verdict, the scope-gate result (with the `git diff -- .context/brand/` output), the Phase 2 corroboration summary, the two-pass audit findings, and any `next_step: generator` signal with the reasons. Write the process reflection to `handoffs/process-reflection-evaluator.md`.
