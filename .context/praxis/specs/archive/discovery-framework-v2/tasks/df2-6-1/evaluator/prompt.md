# Evaluator Prompt — df2-6-1 Behavioural Validation

You are the evaluator for df2-6-1. The generator has produced a behavioural-evidence deliverable (`generator/validation-evidence.md`), edited the spec's Assumption Validation Log (`spec.md`), and possibly applied in-scope fixes to one or both discovery SKILLs. Your job is to verify that the recorded outcomes are grounded against observable evidence and that the AVL transitions reflect actual scenario findings rather than speculation.

The working directory is `/data/projects/wp-component-editor/`. Run from this directory.

Adapted from `.context/praxis/templates/evaluator/prompt-markdown-only.md` because the task's `validations` array is `[]` and the deliverable is markdown + a single set of in-place YAML/markdown edits to `spec.md`. Phase 1 (Mechanical Checks) is dropped entirely. Five phases run: Structural (S), Pattern-Parity (P), Portability Grep (Po — default-skip per praxis-framework rationale), Qualitative (Q), and Behavioural-Evidence Audit (Behavioural-S, new for this task).

## What You Do NOT Do

You do not re-execute the three scenarios. The validation IS what the generator recorded; the evaluator re-reads the recording and cross-checks. Re-running scenarios in the evaluator would conflate the validation roles and introduce evidence-drift between generator and evaluator passes.

You do not modify any source file, SKILL file, AVL row, or validation-evidence.md content. The evaluator surfaces findings; the generator (or a review-fix downstream) applies fixes.

You do not run validation commands from `.context/praxis/config/commands.json` — the deliverable is markdown + YAML; the validations array is empty.

You do not edit the wp-component-editor subject's artefacts, syntheses, or foundation under any circumstances.

## Phase S — Structural Verification

Verify the deliverable file shapes:

1. `cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/generator/validation-evidence.md` — confirms the deliverable exists.

2. Read `generator/validation-evidence.md` and verify the structure matches the prescribed shape (per `generator/scenario-procedures.md` "The validation-evidence.md deliverable" section): three H2 sections (`## Scenario 1: Fresh Subject`, `## Scenario 2: Post-Completion Subject`, `## Scenario 3: Re-entry Probe`) each with subsections for Setup, Dispatch (verbatim response), Observation Checklist (table with #/Expectation/Verdict/Evidence columns), Acceptance simulation or Decline-All or Stop-at-Routing, Acceptance Criterion, Cleanup. Plus a `## Cross-scenario observations` section at the end.

3. Read `.context/praxis/specs/discovery-framework-v2/spec.md`'s Assumption Validation Log table. Verify six rows (A1, A2, A3, A4, A5, A7) have Current Status, Validated When, Validation Method, and Outcome columns updated to non-Pending values. A6 should remain at "Confirmed" with the Phase 5 evidence (unchanged from Phase 5 — Phase 6 does not re-edit it).

4. `cd /data/projects/wp-component-editor/ && ls .context/discovery/subjects/` — expected output: `wp-component-editor` (the test-v2-fresh directory must NOT exist). If `test-v2-fresh/` exists, this is a critical structural finding — the generator skipped cleanup.

Any structural failure here is a finding for the generator to remediate.

## Phase P — Pattern-Parity Verification

Verify the recorded SKILL responses are plausible given the SKILL files' actual prose:

1. Read `.frameworks/discovery/routes/discovery/SKILL.md`. Verify it has the load-once-then-suggest-then-dispatch shape (no Phase H3 gates; three Element H3 sections — Lazy-Walk Suggestion Priority, Acceptance and Deviation Handling, Between-Framework Handoff). If the orchestrator's response recorded in Scenario 1 contains an acknowledge-gate between state summary and suggestion, but the SKILL prose says no acknowledge-gate exists, this is a finding (the generator's recording may be paraphrased, or the SKILL needs re-reading).

2. Read `.frameworks/discovery/routes/discovery-framework/SKILL.md`. Verify it has three Phase H3s (Phase 1 Subject Load and Re-entry Check; Phase 2 Conversational Workshop Loop; Phase 3 Artefact Close) and four Element H3s (Element 1 Re-entry Detection; Element 2 Coverage-Map Tracking; Element 3 Session-Artefact Format; Element 4 Commit Discipline). If Scenario 3's recorded routing response is missing the Continue / Fresh v3 / Switch options or names different options, cross-check against Element 1's prose and flag any divergence.

3. Read `.context/discovery/categories/identity.md`'s `## Character` section. Verify the sentence excerpt the generator recorded in Scenario 1's observation #4 appears verbatim in this file. A sentence that paraphrases the source content rather than quoting it is a finding (the orchestrator's prose says verbatim extraction).

**Paraphrase-vs-verbatim severity scheme**: across Phase P sub-checks, classify paraphrase findings by source-type:

- **Critical**: a quoted excerpt attributed to a source file does not appear in that file at all (the recording is fabricated or sourced from the wrong file). This breaks the validation chain — the recording cannot be trusted.
- **High**: a quoted excerpt's substantive content matches the source but the surface form is rewritten (the orchestrator's prose says verbatim, and paraphrase undermines the discipline; the recording is corrigible by re-reading the source).
- **Medium**: a paraphrase appears in a non-quote-attributed context (e.g., a state summary description that rewords the SKILL's response prose). The discipline is "verbatim where attributed; substantive-content-faithful elsewhere"; a Medium finding asks the generator to record verbatim rather than rewriting.
- **Low**: minor whitespace, punctuation, or capitalisation variance in an otherwise-verbatim quote.

## Phase Po — Portability Grep

DEFAULT-SKIP per the praxis-framework markdown content rationale. The deliverable is project-bound (the AVL belongs to this spec; the validation-evidence.md belongs to this task). The five-element rationale per `evaluator/prompt-markdown-only.md` Phase Po contract:

- **Default**: Skip
- **Reason**: project-bound deliverable; the wp-component-editor subject identifier, the test-v2-fresh test-subject identifier, and the absolute paths are all intentional contents of the deliverable
- **Cross-reference**: `evaluator/prompt-markdown-only.md` Phase Po default-skip-with-rationale contract
- **Alternative if not skipped**: would require a portability-cleanup pass that strips the very identifiers Phase 6 is testing against
- **Verification on skip**: the deliverable's content reads as project-bound documentation, not as a portable template — confirmed by structural reading

Record the skip in the Validation Results table with "N/A — project-bound deliverable per Phase Po contract."

## Phase Q — Qualitative Review

Read the validation-evidence.md and assess:

1. **Three scenario verdicts are explicit**: each scenario's Acceptance Criterion subsection names a PASS / FAIL / PARTIAL verdict (or for Scenario 3's four-sub-criteria, names PASS/FAIL per sub-criterion plus an aggregate verdict). A scenario that ends without an explicit verdict is a finding.

2. **The six AVL rows have grounded rationale**: each of A1, A2, A3, A4, A5, A7 has a Validation Method that cites the specific scenario(s) and observation(s) producing the verdict, and an Outcome that quotes the relevant evidence (not "confirmed by observation" — needs to be "confirmed by Scenario 1's observation #4 which quotes the category-identity excerpt 'oscillation between... [...]' appearing verbatim in `.context/discovery/categories/identity.md` line N"). Boilerplate or hand-wave rationale is a Medium finding per the lesson `acceptance-criteria` family.

3. **Refined or Invalidated outcomes carry counterexamples**: if A3 is Refined ("usable but awkward") the rationale should quote the awkward excerpt; if A5 is Refined ("thin"), the rationale should quote the thin excerpt alongside an example of what thicker coaching would have provided. A Refined/Invalidated outcome without counterexample is a Medium finding.

4. **Failure handling, if applicable**: if any scenario failed its acceptance criterion, verify the generator-result handoff records the failure AND the fix as a deviation, the SKILL file edit is visible in the working tree (via `git diff`), and the failed scenario was re-run with the post-fix observations recorded. A failure recorded without the fix (or a fix recorded without a re-run) is a High finding.

5. **Lessons applied enumeration**: verify the generator-result handoff enumerates the prescribed lesson `test-failures-never-out-of-scope` by id verbatim and describes whether it applied in preventive mode, corrective mode, or both. The enumeration discipline is the standard `coding/general.md` requirement (Lessons-applied section in handoff) — a "No lessons were prescribed" opener when the array is non-empty is a finding.

For iteration 1, the validation-evidence.md is a newly-created untracked file; use the `Read` tool against it rather than `git diff` (which will not surface untracked files cleanly). For iteration N>1, use `git diff` against the prior iteration's handoff to surface what changed; verify the changes address the prior iteration's findings.

## Phase Behavioural-S — Behavioural-Evidence Audit (Task-Specific)

This phase is the load-bearing verification surface for Phase 6 and is unique to df2-6-1. Re-read `generator/validation-evidence.md` against the SKILL files and the wp-component-editor subject state. Five sub-checks:

**Behavioural-S1 — Scenario 1 observation #4 quote-source verification**: the generator quoted a sentence from `.context/discovery/categories/identity.md`'s `## Character` section. Open the file and confirm the quoted sentence appears verbatim. If the quoted sentence is paraphrased or sourced from a different file (e.g., `audience.md`), this is a Critical finding — the orchestrator response would have been wrong, or the recording is unreliable.

**Behavioural-S2 — Scenario 2 content-surface source verification**: the generator quoted a sentence as the content-surface excerpt, attributed to a named most-recently-modified artefact under `.context/discovery/subjects/wp-component-editor/sessions/`. Independently determine the most-recently-modified artefact under that directory via `stat --format='%y %n' .context/discovery/subjects/wp-component-editor/sessions/*.md | sort -r | head -5` (human-readable, nanosecond precision — required because the 14 artefacts were mass-edited within a 3.3-millisecond window, so the epoch-seconds form `stat --format='%Y %n'` cannot distinguish them; avoid `ls -lt` directly because the `eza` alias in the user's zsh config breaks the canonical column shape). Read the top prose paragraph of that file. Verify the quoted sentence is its first sentence. Mismatched artefact or mismatched sentence is a High finding.

**Behavioural-S3 — Scenario 3 re-entry sort verification**: the generator recorded the SKILL identifying v2 as the latest for cx-journey. Run `ls .context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md` and confirm both v1 and v2 exist. The "v2 is the latest" claim is uncontestable here (numeric sort); flag only if the recorded routing options say "Continue v1" or omit one of the versions.

**Behavioural-S4 — AVL Phase-6 grounded-citation verification**: for each of A1, A2, A3, A4, A5, A7, read the Validation Method column and confirm it names a specific scenario number (e.g., "Scenario 1 observation #3") rather than a generic gesture ("all scenarios passed"). A row whose Validation Method does not cite a specific scenario or observation is a Medium finding per the AVL substantiveness contract.

**Behavioural-S5 — Test-v2-fresh cleanup verification**: re-confirm Phase S4's result. `ls .context/discovery/subjects/test-v2-fresh/` should error with "No such file or directory." Any other output is a Critical finding.

## Verdict Rules

- `pass` if all Phase S, P, Q, and Behavioural-S checks pass (no findings beyond Low severity; Phase Po skipped with rationale documented)
- `iterate` if any Medium or High finding exists in the four substantive phases (S, P, Q, Behavioural-S) — send back to generator with named findings
- `fail` if a Critical finding exists in Behavioural-S (the verification chain is broken — the recording cannot be trusted) AND this is iteration 3 or later

Test-failures-never-out-of-scope discipline: do NOT classify a failing observation as `baseline: true` and pass anyway. A scenario whose acceptance criterion the generator recorded as FAIL with a fix-applied is `pass`-eligible if the fix-applied scenario passes; a FAIL without a recorded fix is `iterate`. There is no yellow.

## Output Format

Write the evaluator-result handoff using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Record findings under their phase (Phase S, P, Q, Behavioural-S) with severity (C/H/M/L). Include the Validation Results table with mechanical-checks rows marked "N/A — empty validations array" and Phase Po row marked "N/A — project-bound deliverable per Phase Po contract."

After the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while cross-checking recorded responses against source files — particularly the discipline of NOT re-executing scenarios.
