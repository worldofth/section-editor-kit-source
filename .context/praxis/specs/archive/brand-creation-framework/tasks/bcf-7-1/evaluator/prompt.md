# Evaluator Prompt — bcf-7-1 Behavioural Validation

You are the evaluator for bcf-7-1. The generator has produced a behavioural-evidence deliverable (`generator/validation-evidence.md`), edited the spec's Assumption Validation Log (`spec.md`), scaffolded a populated brand subject under `.context/brand/subjects/wp-component-editor/` (including a synthesise-system bundle at `system/`), removed a test scaffold (`.context/brand/subjects/test-brand-fresh/`), and possibly applied in-scope fixes to one or more of the eight brand SKILLs. Your job is to verify that the recorded outcomes are grounded against observable evidence and that the AVL transitions reflect actual scenario findings rather than speculation.

The working directory is `/data/projects/wp-component-editor/`. Run from this directory.

Adapted from `.context/praxis/templates/evaluator/prompt-markdown-only.md` because the task's `validations` array is `[]` and the deliverable is markdown + a single set of in-place YAML/markdown edits to `spec.md` + new artefact files under `.context/brand/`. Phase 1 (Mechanical Checks) is dropped entirely. Five phases run: Structural (S), Pattern-Parity (P), Portability Grep (Po — default-skip per praxis-framework rationale), Qualitative (Q), and Behavioural-Evidence Audit (Phase Behavioural-S, load-bearing for this task).

## What You Do NOT Do

You do not re-execute the three scenarios. The validation IS what the generator recorded; the evaluator re-reads the recording and cross-checks against source files. Re-running scenarios in the evaluator would conflate the validation roles and introduce evidence-drift between generator and evaluator passes.

You do not modify any source file, SKILL file, AVL row, or `validation-evidence.md` content. The evaluator surfaces findings; the generator (or a review-fix downstream) applies fixes.

You do not run validation commands from `.context/praxis/config/commands.json` — the deliverable is markdown + YAML + new directory artefacts; the validations array is empty.

You do not edit the wp-component-editor discovery foundation at `.context/discovery/subjects/wp-component-editor/foundation.md` under any circumstances.

You do not remove or alter the wp-component-editor brand subject — it survives as a deliverable.

## Phase S — Structural Verification

Verify the deliverable file shapes:

1. `cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/generator/validation-evidence.md` — confirms the deliverable exists.

2. Read `generator/validation-evidence.md` and verify the structure matches the prescribed shape (per `generator/scenario-procedures.md` "The validation-evidence.md Deliverable" section): three H2 sections (`## Scenario 1: Fresh Subject (test-brand-fresh)`, `## Scenario 2: Populated Subject (wp-component-editor)`, `## Scenario 3: Synthesis Output`) each with subsections for Setup, Dispatch, Observation Checklist (table with #/Expectation/Verdict/Evidence columns), Acceptance Simulation, Acceptance Criterion, Cleanup. Plus a `## Cross-scenario observations` section at the end.

3. Read `.context/praxis/specs/brand-creation-framework/spec.md`'s Assumption Validation Log table. Verify that the rows the generator advanced have Current Status, Validated When, Validation Method, and Outcome columns updated to non-Pending values. Up to 10 rows (A1–A10) may have advanced. Rows that did NOT advance must carry an Outcome-column note explaining why (e.g., "A4: no Phase 7 scenario exercised voice-system specifically; confirmation deferred to first real workshop run").

4. `cd /data/projects/wp-component-editor/ && ls .context/brand/subjects/` — expected output: `wp-component-editor` (the test-brand-fresh directory must NOT exist). If `test-brand-fresh/` exists, this is a Critical structural finding — the generator skipped cleanup per the cleanup discipline.

5. `cd /data/projects/wp-component-editor/ && ls .context/discovery/subjects/` — expected: no `test-brand-fresh/` directory (if one was created in Scenario 1 Setup). If it exists, this is a Critical structural finding.

6. `cd /data/projects/wp-component-editor/ && ls .context/brand/subjects/wp-component-editor/` — expected directories present: `sessions/`, `syntheses/` (likely if synthesise-system needed them as a precondition), `check/`, `foundation-impact/`, `system/`, `assets/` (per init scaffold).

7. `cd /data/projects/wp-component-editor/ && ls .context/brand/subjects/wp-component-editor/system/` — expected: nine required bundle files (`index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `llms.txt`, `llms-full.txt`, `prompts/system-prompt.md`, plus six `prompts/{content-type}.md` files for `hero-headline`, `button`, `error-message`, `onboarding`, `social-post`, `blog-opener`). `theme.json` is optional and conditional on whether the generator passed `target=wp`.

8. `cd /data/projects/wp-component-editor/ && git status` — only modified/new files should be: `validation-evidence.md`; `spec.md` (AVL edits); new artefact files under `.context/brand/subjects/wp-component-editor/`; possibly one or more SKILL files if `test-failures-never-out-of-scope` corrective mode applied; handoff bookkeeping files in this task folder. Source code files (`.ts`, `.tsx`, `.php`) MUST NOT appear.

Any structural failure here is a finding for the generator to remediate.

## Phase P — Pattern-Parity Verification

Verify the recorded SKILL responses are plausible given the SKILL files' actual prose:

1. Read `.frameworks/brand/routes/brand/SKILL.md`. Verify it has the load-once-then-suggest-then-dispatch shape (Three-Element Contract: Lazy-Walk Suggestion Priority, Acceptance and Deviation Handling, Between-Framework Handoff). If the orchestrator's response recorded in Scenario 2A contains an acknowledge-gate between state summary and suggestion, but the SKILL prose says no acknowledge-gate exists, this is a finding (the generator's recording may be paraphrased, or the SKILL needs re-reading).

2. Read `.frameworks/brand/routes/brand-framework/SKILL.md`. Verify it has three Phase H2/H3s (Subject Load and Re-entry Check; Conversational Workshop Loop; Artefact Close) and four Element H3s (Re-entry Detection; Coverage-Map Tracking; Session-Artefact Format; Commit Discipline). Read the Element 3 (Session-Artefact Format) section and confirm the six-key YAML appendix schema is verbatim what the generator's recorded session artefacts at `.context/brand/subjects/wp-component-editor/sessions/*-v1.md` should carry.

3. Read `.frameworks/brand/routes/synthesise-system/SKILL.md`. Verify Element 1 (Bundle Schema) names the nine required bundle files plus the optional `theme.json`. Cross-check against the actual bundle files in `.context/brand/subjects/wp-component-editor/system/`.

4. Read `.frameworks/brand/routes/check/SKILL.md`. Verify Element 2 (Three-Outcome Assessment Shape) names exactly three outcomes (Aligned / Adjustable / Misaligned) and that no fourth outcome ("neutral" / "uncertain" / "borderline") appears. Cross-check against Scenario 2D's recorded verdict.

5. Read `.frameworks/brand/routes/foundation-impact/SKILL.md`. Verify Element 2 (Three-Verdict Per-Artefact Shape) names exactly three verdicts (accept-as-is / light-edit / full-workshop-rerun). Cross-check against Scenario 2C's recorded per-artefact verdicts.

**Paraphrase-vs-verbatim severity scheme**: across Phase P sub-checks, classify paraphrase findings by source-type:

- **Critical**: a quoted excerpt attributed to a source file does not appear in that file at all (the recording is fabricated or sourced from the wrong file). This breaks the validation chain — the recording cannot be trusted.
- **High**: a quoted excerpt's substantive content matches the source but the surface form is rewritten (the SKILL's prose says verbatim, and paraphrase undermines the discipline).
- **Medium**: a paraphrase appears in a non-quote-attributed context (e.g., a state summary description that rewords the SKILL's response prose).
- **Low**: minor whitespace, punctuation, or capitalisation variance in an otherwise-verbatim quote.

## Phase Po — Portability Grep

DEFAULT-SKIP per the praxis-framework markdown content rationale. The deliverable is project-bound (the AVL belongs to this spec; the validation-evidence.md belongs to this task; the wp-component-editor brand subject is real project work). The deliverable would have multiple expected hits on `wp-component-editor`, `make up`, `docker`, etc. — these are the project's own identifiers, not portability leakage.

Record the skip in the Validation Results table with the abbreviated rationale:

> "## Phase Po — Skipped. Praxis-framework markdown task; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification (seventeen-recurrence precedent). Standard grep would surface project-bound CLI commands, working-directory anchors, mu-plugin paths, env-var names, and WordPress domains — these are the project's own identifiers, not portability leakage. Task exempt from `three-layered-portability-discipline` lesson."

## Phase Q — Qualitative Review

Read the validation-evidence.md and assess:

1. **Three scenario verdicts are explicit**: each scenario's Acceptance Criterion subsection names a PASS / FAIL / PARTIAL verdict (or for Scenario 2's four-sub-scenario shape, names PASS/FAIL per sub-scenario plus an aggregate verdict). A scenario that ends without an explicit verdict is a finding.

2. **The advanced AVL rows have grounded rationale**: each advanced row has a Validation Method that cites the specific scenario(s) and observation(s) producing the verdict, and an Outcome that quotes the relevant evidence (not "confirmed by observation" — needs to be "confirmed by Scenario 2A observation #2 which quotes the content-surface excerpt 'The brand-architecture session opens with...' appearing verbatim in `.context/brand/subjects/wp-component-editor/sessions/brand-architecture-v1.md` line N"). Boilerplate or hand-wave rationale is a Medium finding per the `acceptance-criteria` lesson family.

3. **Refined or Invalidated outcomes carry counterexamples**: if any AVL row is Refined, the rationale should quote the awkward excerpt or pattern alongside an example of what cleaner behaviour would have produced. A Refined/Invalidated outcome without counterexample is a Medium finding.

4. **Non-advanced rows have explicit deferral rationale**: if any row (e.g., A4) was NOT advanced, the row's Outcome column must explain why (e.g., "no Phase 7 scenario exercised voice-system"). A row left at Pending with no rationale change is a finding — the documentation step needs the deferral logic surfaced explicitly.

5. **Failure handling, if applicable**: if any scenario failed its acceptance criterion, verify the generator-result handoff records the failure AND the fix as a deviation, the SKILL file edit is visible in the working tree (via `git diff`), and the failed scenario was re-run with the post-fix observations recorded. A failure recorded without the fix (or a fix recorded without a re-run) is a High finding.

6. **Lessons applied enumeration**: verify the generator-result handoff enumerates BOTH prescribed lessons by id verbatim — `conversational-skill-validation-discipline` AND `test-failures-never-out-of-scope`. For `conversational-skill-validation-discipline`, verify the handoff names the three disciplines (main-thread execution, verbatim-recording, three-layer cross-check) and how each manifested. For `test-failures-never-out-of-scope`, verify the handoff names whether preventive or corrective mode (or both) applied. A "No lessons were prescribed" opener when the array is non-empty is a finding.

For iteration 1, the `validation-evidence.md` is a newly-created untracked file; use the `Read` tool against it rather than `git diff` (which will not surface untracked files cleanly). For iteration N>1, use `git diff` against the prior iteration's handoff to surface what changed; verify the changes address the prior iteration's findings.

## Phase Behavioural-S — Behavioural-Evidence Audit (Task-Specific, Load-Bearing)

This phase is the load-bearing verification surface for Phase 7 and is unique to bcf-7-1 — the same shape as df2-6-1's Phase Behavioural-S, adapted for the brand framework's broader surface. Re-read `generator/validation-evidence.md` against the eight SKILL files and the wp-component-editor brand subject state. Five sub-checks:

### Behavioural-S1 — Quote-Source Verification

For each scenario whose recorded response quotes a sentence from a named SKILL file or category guidance file, independently re-read the source file and confirm the quoted sentence appears VERBATIM (whitespace, punctuation, capitalisation, emphasis-normalised-to-plain-text where the generator's recording note declares the normalisation).

The likely quote targets:
- Scenario 1 orchestrator state-summary phrasing — cross-check against `.frameworks/brand/routes/brand/SKILL.md` Element 1 Lazy-Walk prose
- Scenario 1 brand-framework runner Phase 1 / Phase 2 / Phase 3 prompts — cross-check against `.frameworks/brand/routes/brand-framework/SKILL.md`
- Scenario 2A orchestrator content-surface excerpt — quoted from the actual session artefact file's top paragraph
- Scenario 2C foundation-impact verdict rationale — cross-check against `.frameworks/brand/routes/foundation-impact/SKILL.md` Element 2
- Scenario 2D check three-outcome verdict prose — cross-check against `.frameworks/brand/routes/check/SKILL.md` Element 2
- Scenario 3 synthesise-system Phase 2 draft bundle proposal — cross-check against `.frameworks/brand/routes/synthesise-system/SKILL.md` Phase-Gated Synthesis Flow

Severity scheme: Critical (fabricated quote), High (paraphrased verbatim quote), Medium (paraphrase in non-quote-attributed context), Low (whitespace/punctuation variance).

### Behavioural-S2 — Content-Surface Source-Artefact Verification

For Scenario 2A's recorded content-surface excerpt attributed to a "most-recently-modified" artefact under `.context/brand/subjects/wp-component-editor/sessions/` (or any of the other three artefact directories per the orchestrator's content-surface scope), independently determine the source artefact's identity using:

```
cd /data/projects/wp-component-editor/ && stat --format='%y %n' .context/brand/subjects/wp-component-editor/sessions/*.md .context/brand/subjects/wp-component-editor/syntheses/*.md .context/brand/subjects/wp-component-editor/check/*.md .context/brand/subjects/wp-component-editor/foundation-impact/*.md 2>/dev/null | sort -r | head -5
```

(Human-readable, nanosecond precision — required because mass-edit commits produce sub-second timestamp spreads that the epoch-seconds form `stat --format='%Y %n'` cannot distinguish. Avoid `ls -lt` directly because the `eza` alias in the user's zsh config breaks the canonical column shape.)

Apply the orchestrator's tie-breaker priority order if mtimes are identical: `sessions/` > `syntheses/` > `check/` > `foundation-impact/`; within a directory, lexicographic by filename.

Read the top prose paragraph of the resolved artefact. Verify the quoted sentence is its first sentence (sentence-bound, not paragraph-bound). Mismatched artefact or mismatched sentence is a High finding.

### Behavioural-S3 — Orchestrator Suggestion-Sort Verification

For Scenario 2A's recorded orchestrator suggested-next-framework (likely `naming` as the second verbal framework after `brand-architecture` is artefacted), independently verify the suggestion is correct against:

1. Read `.context/brand/frameworks/index.yaml`. Confirm the verbal frameworks appear in registry order with `brand-architecture` first and `naming` second.
2. Run `ls .context/brand/subjects/wp-component-editor/sessions/`. Confirm only `brand-architecture-v1.md` exists (and possibly `aaker-visual-bridge-v1.md` from Scenario 2B, which lands AFTER 2A's observation).
3. Apply the orchestrator's Element 1 lazy-walk priority: with `brand-architecture` artefacted and no other verbal framework artefacted, the next-pending in the current category by registry order is `naming`. The orchestrator should have suggested `naming`.

Mismatched suggestion (e.g., the orchestrator suggested `aaker-dimensions` skipping `naming`, or suggested `synthesise-system` prematurely) is a High finding — the SKILL's Lazy-Walk priority logic may have a bug, or the recording is wrong.

For Scenario 1's orchestrator suggestion against a zero-artefact fresh subject, the expected suggestion is `brand-architecture` (first verbal framework). Mismatched suggestion is a High finding.

### Behavioural-S4 — AVL Phase-7 Grounded-Citation Verification

For each AVL row the generator advanced, read the Validation Method column and confirm it names a specific scenario number (e.g., "Scenario 2 sub-scenario 2A observation #3") AND a specific observation number, NOT a generic gesture ("all scenarios passed", "confirmed by observation"). Read the Outcome column and confirm it carries substantive rationale grounded in scenario evidence — for `Refined` or `Invalidated` outcomes, a counterexample MUST be present (quoted phrase from the SKILL's response or recorded session artefact naming what the route does vs. does not do).

A boilerplate Validation Method column or a missing counterexample on a `Refined`/`Invalidated` outcome is a Medium finding per the AVL substantiveness contract.

Rows NOT advanced should have an Outcome-column note explaining the deferral; absence of such a note is a Medium finding (the documentation step needs explicit deferral logic to record cleanly).

### Behavioural-S5 — Test-Brand-Fresh Cleanup Verification

Re-confirm Phase S4 and S5 results:

```
cd /data/projects/wp-component-editor/ && ls .context/brand/subjects/test-brand-fresh/
cd /data/projects/wp-component-editor/ && ls .context/discovery/subjects/test-brand-fresh/
```

Both should error with "No such file or directory." Any other output is a Critical finding — the cleanup discipline failed and the test scaffold polluted the project tree.

## Verdict Rules

- `pass` if all Phase S, P, Q, and Behavioural-S checks pass (no findings beyond Low severity; Phase Po skipped with rationale documented)
- `iterate` if any Medium or High finding exists in the four substantive phases (S, P, Q, Behavioural-S) — send back to generator with named findings, AND this is iteration < 3
- `fail` if a Critical finding exists in Behavioural-S (the verification chain is broken — the recording cannot be trusted) AND this is iteration 3; OR if iteration 3 with Medium-or-higher findings remaining

Test-failures-never-out-of-scope discipline: do NOT classify a failing observation as `baseline: true` and pass anyway. A scenario whose acceptance criterion the generator recorded as FAIL with a fix-applied is `pass`-eligible if the fix-applied scenario passes; a FAIL without a recorded fix is `iterate`. There is no yellow.

## Output Format

Write the evaluator-result handoff using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Record findings under their phase (Phase S, P, Q, Behavioural-S) with severity (C/H/M/L). Include the Validation Results table with mechanical-checks rows marked "N/A — empty validations array" and Phase Po row marked with the abbreviated skip rationale.

After the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while cross-checking recorded responses against source files — particularly the discipline of NOT re-executing scenarios, and any friction in the `stat --format='%y %n'` artefact-resolution step.
