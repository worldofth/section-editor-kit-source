# Code Review: frameworks-and-routes - Phase 4: init route

## Summary

Phase 4 produced the two deliverables the spec requires for its Bootstrap route: `frameworks/praxis/routes/init/SKILL.md` (far-4-1, new, 433 lines) and the insertion of a substantive init entry plus Bootstrap group preamble into `frameworks/praxis/routes.md` (far-4-2, two-edit surgical change). Both tasks completed cleanly — far-4-1 in two iterations (one Medium + one Low finding in iteration 1, both resolved in iteration 2) and far-4-2 in a single iteration with zero findings. The SKILL.md is self-contained, project-agnostic, idempotent, and covers the seed-set manifest's 11 directories and 13 files in full. Routes.md now carries a real Bootstrap entry and the group-preamble consistency gap that Phase 3's review (L2) identified is closed.

Independent re-verification at review level confirms: stale-path sweeps return zero functional leaks, project-agnostic grep returns only three expected-and-audited hits (two `npm run` inside `e.g.` placeholders in the scaffolded `commands.json`, one `.claude/` and `Docker, npm` mention inside the "What This Route Does NOT Do" boundary declaration), all 11 directories enumerated in the seed-set manifest appear in Step 2 and Step 4a, all 13 inline file payloads match the manifest's canonical shape, idempotence tests both existence AND non-emptiness, verification step is enumerated (not vague), and the Acceptance Reasoning section in the iteration-2 handoff survives independent re-read.

The F1–F6 focus areas in the review prompt are all clean. The one genuine finding is Medium: `spec.md`'s Assumption Validation Log row for A6 is worded in a way that predates Phase 4 rather than describing Phase 4's validation — it says "Confirmed (user correction) / Confirmed / Pre-implementation / User clarification during Phase 4 / Confirmed" which records *the pre-implementation user confirmation* but not the Phase 4 *implementation* evidence that a scaffolded `context/praxis/config/commands.json` actually exists at that path per init's Step 3 File 13. This is a minor audit-trail hygiene issue, not a blocker.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `frameworks/praxis/routes/init/SKILL.md` | +433 / -0 (new) | PASS |
| `frameworks/praxis/routes.md` | +3 / -1 (Bootstrap preamble + real init entry replacing placeholder) | PASS |

No other files in the repository were touched by Phase 4 implementation commits.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean; no TypeScript source changes in Phase 4 |
| Lint | PASS | `npm run lint` clean |
| Tests | PASS | `npm run test -- --run` — 95 test files, 1596 tests, all passing |
| Build | PASS | `npm run build` produces all expected bundles cleanly |

All four pass. Since Phase 4 only touched markdown files, the pre-existing-baseline question does not arise.

## What's Good

- **Disciplined embed-inline execution.** The plan's Phase 4 Gotcha flagged the embed-inline-vs-copy-from-framework question as a real design choice. The generator honoured embed-inline cleanly: all 13 scaffold file payloads are inline code blocks inside SKILL.md's Step 3 with no "copy from `frameworks/praxis/templates/`" or "copy from `.claude/templates/`" directives anywhere. The SKILL.md could execute in a fresh project with only `frameworks/praxis/routes/init/SKILL.md` available — portability promise delivered.
- **Enumerated verification (Step 4).** Step 4a lists all 11 directories individually, Step 4b is a 13-row table (one row per file, with non-empty confirmation criteria), Step 4c names each of the six YAML files for parse-check and `commands.json` for JSON parse-check, Step 4d halts on failure with exact-path reporting. This is an operational realisation of the `acceptance-criteria` lesson — "init ran without errors" is not sufficient to pass, every item must be individually confirmed.
- **Idempotence covers the empty-directory edge case.** Step 1's refusal logic explicitly distinguishes "does not exist" from "exists but contains no entries (is an empty directory)" — both route to Step 2. A bare `mkdir -p context/praxis` before running init does not block the route. This was called out in the seed-set manifest as a polish commitment and is delivered.
- **Refusal message specificity.** The refusal template has a `<entries>` slot for Claude to fill with the actual top-level listing, plus two numbered remedies with concrete commands (`rm -rf context/praxis`, and "write specific missing files by hand using `frameworks/praxis/routes/init/SKILL.md` as your reference — the inline code blocks in Step 3 show the exact content each file should contain"). The iteration-1 ambiguous "seed-set manifest at frameworks/praxis/routes/init/" pointer was fixed in iteration 2.
- **Routes.md entry matches the established shape.** The init entry is a single list item opening with "Scaffolds", covers both lifecycle moments, surfaces the idempotence-guard as a cross-route disambiguation signal ("Refuses if `context/praxis/` is already non-empty, so it is safe to invoke without risk of overwriting existing work"), and ends with eight trigger phrases lifted verbatim from the SKILL.md frontmatter. No format drift from the other 13 entries.
- **Bootstrap group preamble closes a Phase 3 review gap.** Phase 3 review L2 flagged Bootstrap as the only group missing the one-line preamble. far-4-2 added "Routes for establishing the `context/praxis/` tree — either when a project first adopts praxis, or when regenerating the scaffold during framework iteration." This matches the voice and register of the other five preambles (`Routes for …`).
- **Clean execution on both tasks.** Per process-reflection handoffs: generator on far-4-1 reported one meaningful friction pattern on iteration 1 (the file-numbering typo — the same defect the evaluator caught) and zero friction on iteration 2; evaluator reported two tool-friction items total across two iterations; documentation reported zero friction on both tasks. Zero permission-denied events, zero retry-storms.
- **Two-pass acceptance-criteria audit worked.** far-4-1's evaluator Phase D.2 caught exactly the failure mode the pattern exists to catch: the generator's iteration-1 handoff asserted "SKILL.md uses 13 consistently throughout — heading, file numbering (1 of 13 … 13 of 13) …" but the actual `commands.json` heading read "File 12 of 12". The evaluator's independent re-read found the discrepancy; iteration 2 fixed it. The single-pass alternative (trust the handoff) would have shipped the typo.

---

## Section 1: Code Findings

Findings are categorised by severity. The F1–F6 focus areas in the prompt are audited explicitly below where they produce observations, even when the outcome is "no finding", because the prompt asked for an explicit audit.

### Critical (0)

None.

### High (0)

None. Specifically:

- **F1 refusal-message clarity** — clean (`<entries>` slot + two numbered remedies with exact commands). No finding.
- **F2 embed-vs-copy** — clean (all 13 payloads embedded inline; no "copy from `frameworks/praxis/templates/`" or "copy from `.claude/templates/`" directives anywhere). No finding.
- **F3 seed-set completeness** — clean (10 manifest subdirectories + root = 11 directories, present in Step 2 and Step 4a; 12 manifest files + `commands.json` = 13 files, all written with canonical inline content and verified in Step 4b). The manifest's heading count "Files to Write (12)" is a manifest typo; SKILL.md uses 13 consistently after iteration 2, which is the correct count.
- **F6 Phase 5 readiness** — the idempotence check tests both existence AND non-emptiness (Step 1 explicit wording: "or exists but **contains no entries** (is an empty directory): proceed to Step 2"). Directory creation uses `mkdir -p`-compatible language ("If a directory already exists…that is fine — proceed"). No shell-specific heredoc/cat dependencies in the file-authoring step (content is emitted as markdown code blocks that Claude writes). Phase 5 should be able to execute init cleanly and exercise the `rm -rf context/praxis && <run init>` dev-loop case.

### Medium

**M1. Assumption Validation Log row for A6 not updated with Phase 4 implementation evidence.**

`spec.md` line 72 (Assumption Validation Log) records A6 as:

> | A6 | config/commands.json belongs in context/praxis/config/ as project-specific | Confirmed (user correction) | Confirmed | Pre-implementation | User clarification during Phase 4 | Confirmed |

The "Validated When" column says "Pre-implementation" and "Validation Method" says "User clarification during Phase 4". Phase 4 has now produced code evidence of this validation: init's SKILL.md Step 3 File 13 writes `context/praxis/config/commands.json` as the canonical path, and the seed-set manifest lists `context/praxis/config/` in the Directories-to-Create list. The row's wording still describes the pre-implementation conversation, not the implementation evidence that the route actually realises the decision at the expected path.

This is a documentation-hygiene finding with low operational impact (the code is correct; only the log narration lags). The prompt's "Standard Methodology Reminder" specifically calls this out: *"if this phase validated (or invalidated) any assumption listed in spec.md's Assumption Validation Log, confirm the log has been updated. An unchanged 'Pending' row for a now-validated assumption is a finding"*. A6 is not "Pending" — it is already "Confirmed" — so the finding is weaker than a missing-update finding, but the outcome text does not reference the Phase 4 implementation evidence that operationalises the assumption.

Proposed remediation (optional): append "; implemented in Phase 4 (init writes `context/praxis/config/commands.json` per seed-set manifest)." to the Outcome column, or add a second validation row if the user prefers to keep the pre-implementation confirmation and implementation evidence as separate log lines. One-line edit.

### Low (0)

None. The two Low findings from far-4-1 iteration 1 (commands.json heading typo, ambiguous refusal-remedy pointer) are both resolved in iteration 2 and verified by the iteration-2 evaluator. Phase 3 review L2 (missing Bootstrap preamble) is resolved by far-4-2. No new Low findings surface on independent re-read.

### Process Observations

#### Common Friction Points

Reading across the six process-reflection handoffs in Phase 4 (generator / evaluator / documentation × far-4-1 and far-4-2):

- **Manifest heading count vs item count mismatch caused one rework cycle.** The generator on far-4-1 iteration 1 trusted the manifest heading "Files to Write (12)" rather than counting the 13 items actually listed, which produced twelve "N of 12" heading labels plus one "13 of 12" — corrected partway but left one "12 of 12" behind. The evaluator Phase D.2 caught it in iteration 1. The generator's own iteration-1 reflection flags this as a suggestion: *"For tasks that embed a count from a source document, the prompt should explicitly say 'count the items in the list rather than trusting the heading'"*. This is a real pattern worth codifying if it recurs. Single data point so far.
- **No other systemic friction.** Reads on both tasks batched cleanly in parallel; grep commands returned expected output first try; Edit/Write operations succeeded on first attempt in all six reflections; no permission-denied events; no tool-output-parsing struggles.

#### Effective Patterns

- **Parallel context-read batching.** Every reflection flagged the same effective pattern: batch all independent reads into one or two parallel tool calls rather than serialising them. Phase 4's reads were well-suited to this (each reflection names 3–6 files read in a single batch).
- **Targeted rg patterns with `-n` for line numbers.** The evaluator's iteration-2 suggestion explicitly notes this: "Targeted rg pattern `File 1[23] of 1[23]|File 12 of 12|File 13 of 13` confirmed the heading fix on first invocation." Pattern-based verification beats serial file reads when the check is "does this specific string appear anywhere?"
- **Runtime-read of predecessor handoffs.** far-4-2's generator honoured the `handoff-runtime-read` directive cleanly — it read `tasks/far-4-1/handoffs/index.yaml` first to confirm iteration 2 was authoritative, then consumed `generator-result-2.md` rather than iteration 1's handoff. No drift. The documentation reflection notes the index read "unambiguously confirmed iteration 2 as authoritative before consuming generator-result-2.md." This is the lesson working as intended.
- **Fast-path for targeted-fix iterations.** The evaluator's iteration-2 suggestion on far-4-1 proposes a template refinement: *"For targeted-fix iterations (where the generator made only 1-2 specified changes), the evaluator prompt could include a fast-path section: 'If iteration N addresses only the findings from iteration N-1, verify only those specific changes plus run the Phase A and C.2 sweeps. Re-verify all other phases only if structural changes were made.'"* The evaluator self-organised into this fast-path even without the prompt directing it, and the iteration-2 pass was notably lighter (two targeted checks + re-run of two sweeps). Worth codifying.

#### Prompt Improvement Recommendations

- **Count-from-list directive in generator/skill-implementation.md (or its customisation layer).** Add a short note: "When the task embeds a count from a source document (e.g., 'Files to Write (N)'), verify the count by counting the items in the list rather than trusting the heading — manifest/index headings and their item lists can drift." Evidence: far-4-1 iteration-1 generator reflection, single data point. Priority: low (single occurrence, but cheap directive). If a second spec's generator hits the same pattern, promote.
- **Fast-path-for-targeted-fix-iterations block in evaluator/prompt.md.** Add an optional section at the start of the evaluator prompt: "If this is iteration N>1 and the generator's iteration-N handoff states the changes are targeted fixes addressing iteration N-1's specified findings (no structural changes), verify only those specific changes plus re-run the mechanical sweeps (Phase A stale-path grep, any confirmatory project-agnostic grep). Re-verify all phases only if structural changes were made or if the targeted-fix claim appears dubious." Evidence: far-4-1 iteration-2 evaluator reflection. Priority: low — the evaluator self-organised into the shape, but baking it into the prompt would save thinking-time on future iteration-2 passes.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`acceptance-criteria` (weight 4, prescribed for far-4-1):**

- **Prescribed**: Yes (`tasks/index.yaml`, `far-4-1.lessons`).
- **Self-reported**: far-4-1's iteration-1 generator handoff has a substantive "Acceptance Reasoning" section mapping each seed-set directory (11 rows) and each seed-set file (13 rows) to the specific verification check in SKILL.md that confirms it, plus an explicit idempotence note covering both existence AND non-emptiness with the empty-directory edge case quoted verbatim. Iteration 2's handoff confirms "the same seed-set mapping from iteration 1 holds unchanged" and adds a targeted note that the heading fix restores consistency — appropriate for a targeted-fix iteration.
- **Independent verification (this review)**: The iteration-2 SKILL.md's Step 4 (verification) structurally covers every item the handoff claims. 11 enumerated directories in 4a, 13-row file table in 4b, named YAML parse check for 6 files + JSON parse check for `commands.json` in 4c, halt-on-failure with exact-path reporting in 4d. The handoff's directory-to-check and file-to-check mappings hold on independent re-read.

**Verdict**: APPLIED CORRECTLY. Lesson's intent — "acceptance criteria must actually verify the stated goal" — is operationalised not by paraphrasing the lesson into the SKILL.md but by designing the verification step as structurally enumerable (not vague), the idempotence check as covering both existence AND non-emptiness (not existence-only), and the handoff's Acceptance Reasoning as independently auditable (mapping each manifest item to a specific check number and row). The Phase D two-pass audit in the evaluator caught exactly the failure mode the two-pass pattern exists to catch — iteration 1's handoff assertion "1 of 13 … 13 of 13 throughout" was falsified by the "File 12 of 12" heading typo. Iteration 2 aligned the handoff claim with the file content.

**`handoff-runtime-read` (weight 2, implicitly prescribed via runtime-read directive for far-4-2):**

- **Prescribed**: Not formally in `tasks/index.yaml` (far-4-2's `lessons` array is empty) but embedded as a "Sequencing pre-check" directive in the task prompt, per the task-creation-result handoff.
- **Self-reported**: far-4-2's generator handoff notes: "The prompt explicitly instructed reading the latest `generator-result-{N}.md` when far-4-1's iteration count is greater than 1. The index.yaml confirmed iteration 2 was authoritative. `generator-result-2.md` was read; the key payload was the SKILL.md frontmatter description field, which had been updated in iteration 2 to fix the refusal remedy pointer. The routes.md entry uses the iteration-2-confirmed frontmatter trigger phrases verbatim."
- **Independent verification**: The routes.md init entry's trigger phrases match the iteration-2 SKILL.md frontmatter description exactly ("init", "bootstrap praxis", "scaffold context", "set up praxis in this project", "create context/praxis", "initialise praxis", "initialize praxis", "run init"). No drift. The progress session records `handoff-runtime-read` in `lessons_applied` despite the formal task `lessons` field being empty, which is the correct self-reporting shape for an implicitly-applied lesson.

**Verdict**: APPLIED CORRECTLY. The lesson's intent — "re-read predecessor handoffs at runtime; task-prompt line numbers go stale across sequential edits" — was directly observable in far-4-2's workflow. The runtime read of `tasks/far-4-1/handoffs/index.yaml` plus consumption of `generator-result-2.md` (not iteration 1's handoff) is the lesson in action.

### Suggested Actions

**No new lessons recommended from Phase 4 alone.** The patterns worth watching from process reflections (count-from-list discipline; fast-path for targeted-fix iterations) are single-data-point and should be revisited if they recur in Phase 5, Phase 6, or Phase 7. Promoting either to a weight-1 lesson on a single occurrence is premature.

**Weight adjustments: none recommended.**

- `acceptance-criteria` (weight 4) was prescribed for Phase 3 and Phase 4, applied correctly in both. Weight 4 is already at the higher end of the scale; no adjustment needed. A second successful application is evidence for keeping the weight, not increasing it.
- `handoff-runtime-read` (weight 2) was applied implicitly in far-4-2 and worked. Still single-spec application in this codebase; weight 2 remains appropriate.
- `two-pass-acceptance-audit` (weight 1) and `three-layered-portability-discipline` (weight 1) were introduced during Phase 3/Phase 4 and both are weight-1 (emerging). Phase 4 is the second application point for both. Normally a second successful application would warrant a weight bump from 1 to 2; both lessons already list Phase 4's application in their validation narrative. The weights can stay at 1 until a second spec confirms the pattern, per the lesson's own validation notes ("Promoting from emerging once a second framework or scaffold task in this or a future spec exhibits the same pattern"). **No change recommended now.**

**Summary rewrites**: none needed. The existing summaries are clear.

**Deprecation suggestions**: none.

**Merge suggestions**: none. The closest candidates are `acceptance-criteria` and `two-pass-acceptance-audit`, but they sit at different altitudes — `acceptance-criteria` is the principle, `two-pass-acceptance-audit` is a specific evaluator design pattern that applies the principle to markdown/YAML deliverables. Keeping them separate preserves the distinction.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**far-4-1 (generator/skill-implementation.md adapted):**

- **Prompt effectiveness**: High. The generator produced what the task-creation reasoning intended: a self-contained SKILL.md with inline scaffold content, idempotence covering both existence and non-emptiness, enumerated verification, and an Acceptance Reasoning section mapping seed-set items to verification checks. The two iteration-1 findings (heading typo, refusal pointer ambiguity) were both cosmetic-level — neither called into question the prompt's design. Iteration 2 resolved both with targeted Edit calls.
- **Prompt issues**: One pattern traceable to prompt structure — the heading typo arose from the generator trusting the manifest heading ("Files to Write (12)") rather than counting the list items. This is a single-data-point observation; see Process Observations above.
- **Template catalogue usage**: `generator/skill-implementation.md` was the right choice for route-authoring. The adaptation work is documented in the manifest's customisations: stripped TypeScript code references, substituted seed-set authoring contract, added static context (`seed-set-manifest.md`), added three quality-bar constraints (project-agnostic, polish commitments, self-containment), prescribed `acceptance-criteria` lesson with task-specific application. This is the **second** use of `skill-implementation.md` in the spec (Phase 3 was the first). Both adaptations stripped broadly similar sections (YAML-frontmatter conventions, skill-or-agent framing) and substituted task-specific structural contracts. If Phase 7 (frameworks/README.md authoring, the next `skill-implementation.md` reuse in this spec) exhibits the same adaptation shape, the `generator/infrastructure-index.md` catalogue entry Phase 3's review flagged becomes triply-confirmed and promotable. Until Phase 7, this remains a doubly-confirmed signal.
- **Validations accuracy**: Empty array is correct — no type-check/lint/test/build applies to markdown authoring; Phase 5 is the real execution test. The evaluator's four-phase qualitative assessment (stale-path, structural, project-agnostic, two-pass acceptance) is appropriate and caught what it should.

**far-4-2 (generator/general.md adapted):**

- **Prompt effectiveness**: High. Single-iteration pass with zero findings. The generator performed both specified edits (placeholder replaced, Bootstrap group preamble added) and nothing else. "What NOT to Change" discipline held — no scope creep into the other 13 entries, other five group preambles, or the file preamble paragraph.
- **Prompt issues**: None traceable. The runtime-read directive for both files worked.
- **Template catalogue usage**: `generator/general.md` is the right choice for a surgical two-edit markdown change. This is the second use of `general.md` in this spec (Phase 1 was the first); the adaptation work is minimal, as expected — the manifest's customisations are one entry noting "adapted lightly". No catalogue signal from Phase 4 here beyond confirming `general.md` remains the right default for small markdown edits.
- **Validations accuracy**: Empty array is correct.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| far-4-1 | templates/base/standard-pipeline.yaml | 5 | `skill-implementation.md` stripped TypeScript refs and substituted seed-set contract; heavy adaptation of `evaluator/prompt.md` (stripped mechanical checks, substituted four-phase qualitative assessment); authored static context `seed-set-manifest.md`; embedded the embed-inline-vs-copy decision explicitly; prescribed `acceptance-criteria` with task-specific application |
| far-4-2 | templates/base/standard-pipeline.yaml | 3 | `general.md` adapted lightly (task-specific substitutions + runtime-read directive); stripped mechanical checks from evaluator; no static context (runtime-read was sufficient) |

### Pattern Observations

**Customisation candidates** (templates that needed customisation in 2+ tasks this phase, or across Phase 3 + Phase 4):

- **`generator/skill-implementation.md` for infrastructure-index authoring** — doubly confirmed (Phase 3 far-3-1 + Phase 4 far-4-1). Both adaptations strip the YAML-frontmatter-conventions and skill-or-agent-file framing sections, and substitute task-specific structural contracts (routes.md shape; init seed-set contract). This is the Phase 3 review's P3-2 signal carried forward. Still needs Phase 7 as the third data point before promotion. **No action now.**
- **`evaluator/prompt.md` heavy-adaptation for markdown-only tasks** — triply confirmed (Phase 1 far-1-1 + Phase 2 far-2-1 + Phase 3 far-3-1 + Phase 4 far-4-1 + Phase 4 far-4-2). Every phase's evaluator strips the mechanical checks (type-check/lint/test/build/browser) and substitutes task-specific qualitative phases. Phase 4 adds the two-pass acceptance-criteria audit (Phase D) which was Phase 3's contribution. This is evidence-rich enough to promote to a dedicated `evaluator/markdown-authoring.md` or `evaluator/qualitative.md` catalogue entry. Deferring to Phase 5 or Phase 7 review for the formal recommendation since Phase 5 (evaluator-first pipeline for init execution) may exhibit a different evaluator shape and inform the catalogue entry's scope.

**Context removal candidates** (context files in 2+ task folders that were never used):

- None identified in Phase 4. Both far-4-1 and far-4-2 made use of their prescribed context files per the reflections.

**Optional step candidates** (pipeline steps skipped in 2+ tasks):

- None. Both tasks ran the full standard pipeline (generator → evaluator → documentation).

**Handoff format candidates** (handoff formats that caused downstream problems):

- None identified in Phase 4. The runtime-read of the handoff `index.yaml` by far-4-2's generator worked, and the two-pass acceptance-criteria audit's handoff-shape (Acceptance Reasoning section with enumerated mapping tables) survived independent re-read. Both shapes are proven on this phase.

### Specific Recommendations

**Recommendation P4-1** (priority: low, deferred)
- **Template**: (candidate) `frameworks/praxis/templates/generator/infrastructure-index.md` — a new catalogue entry for authoring praxis-infrastructure-index files (routes.md, frameworks/README.md, and similar).
- **Change**: Watch Phase 7 (frameworks/README.md authoring) for the same strip+substitute adaptation pattern that Phase 3 and Phase 4 exhibited. If Phase 7 makes the same adaptations (strip YAML-frontmatter-conventions and skill-or-agent framing; substitute a task-specific structural contract), promote the pattern to a dedicated catalogue entry at that time.
- **Evidence**: Phase 3 far-3-1 (routes.md authoring) and Phase 4 far-4-1 (init route authoring) both adapted `skill-implementation.md` the same way. Phase 3's review flagged this as single-data-point then; Phase 4 makes it double. Phase 7 would be third confirmation.
- **Rationale**: A dedicated template would capture the adaptation work once, and future praxis-infrastructure-authoring tasks would start from a closer starting point than `skill-implementation.md`. Do not act until Phase 7 confirms — a single-data-point promotion in Phase 4 alone is premature.

**Recommendation P4-2** (priority: low, deferred)
- **Template**: (candidate) `frameworks/praxis/templates/evaluator/qualitative.md` or `evaluator/markdown-authoring.md` — a new evaluator catalogue entry for tasks whose deliverable is markdown/YAML with no runtime tests.
- **Change**: Every phase in this spec (Phases 1–4, five task-specific evaluator prompts) strips the four mechanical checks from `evaluator/prompt.md` and substitutes task-specific qualitative phases. Phase 4 adds the Phase D two-pass acceptance-criteria audit. By Phase 8, this will be eight or more confirmations of the same adaptation. A dedicated `evaluator/qualitative.md` catalogue entry would capture the stripped-mechanical-checks + qualitative-phases shape as the default, with a "pass-1 handoff substance + pass-2 independent file re-read" section for tasks using `acceptance-criteria`.
- **Evidence**: Phases 1, 2, 3, 4 × evaluator manifests. Repeatedly-confirmed pattern.
- **Rationale**: Defer formal recommendation to the Phase 5 or Phase 7 review to also observe how the evaluator-first pipeline (Phase 5's `far-5-1`) shapes its evaluator prompt, which may or may not fit the same catalogue entry.

**Recommendation P4-3** (priority: low)
- **Template**: `frameworks/praxis/templates/generator/skill-implementation.md` or a customisation note in its "Suited for" list.
- **Change**: Add a small note to the template: "When the task embeds a count from a source document (e.g., 'Files to Write (N)'), verify the count by independently counting the list items rather than trusting the heading."
- **Evidence**: far-4-1 iteration-1 generator reflection (the heading-typo rework cycle).
- **Rationale**: Single-data-point evidence, low cost to add. If the directive survives a second spec's reuse without being needed, it can be stripped.

**Recommendation P4-4** (priority: low)
- **Template**: `frameworks/praxis/templates/evaluator/prompt.md` or any future `evaluator/qualitative.md`.
- **Change**: Add an optional fast-path block: "If this is iteration N>1 and the generator's iteration-N handoff reports the changes are targeted fixes addressing iteration N-1's specified findings (no structural changes), verify only those specific changes plus re-run the mechanical sweeps from earlier iterations. Re-verify all phases only if structural changes were made or if the targeted-fix claim appears dubious."
- **Evidence**: far-4-1 iteration-2 evaluator reflection. The evaluator self-organised into this shape; codifying would make it repeatable.
- **Rationale**: Small edit; no cost to baseline. If a second spec's iteration-2 evaluator ignores the block because the iteration involved structural changes, the block's "only if structural changes were made" clause protects against false-positive application.

### Phase 1/2/3 Review Carry-Over

- **Phase 1 M1/M2/M3**: All out-of-scope for Phase 4 task shape (no sweep tables, no `.claude/worktrees/` prose, no aggregate manifest file counts that could mismatch). Not applicable.
- **Phase 2 M1/M2**: Not applicable (no sweep table in Phase 4). M2 (Assumption Validation Log update) — see M1 above; Phase 4's A6 row could be refined to reflect implementation evidence, though the finding is weaker than Phase 2's case because A6 is already marked Confirmed rather than Pending.
- **Phase 3 L1 (evaluator prompt "Expected: exactly 13" self-contradiction)**: Phase 4 tasks did not inherit that specific evaluator prompt; Phase 4's evaluator prompts are task-specific (four-phase for far-4-1, three-phase for far-4-2). Not carried over. If the human-decision gate for Phase 3 chose to fix the phrasing in place, that should be spot-checked separately; Phase 4 does not interact.
- **Phase 3 L2 (Bootstrap group missing preamble)**: RESOLVED. far-4-2 added "Routes for establishing the `context/praxis/` tree — either when a project first adopts praxis, or when regenerating the scaffold during framework iteration." The preamble matches the voice of the other five groups.
- **Phase 3 P3-2 signal (`generator/infrastructure-index.md` catalogue entry)**: Second data point now. Deferred to Phase 7 for third confirmation; see P4-1 above.

---

## Recommendation: APPROVE

Phase 4 is sound. Both deliverables are correct, auditable, project-agnostic, and structurally consistent with the spec's intent. The embed-inline architectural decision was honoured; the idempotence contract covers both edge cases; the refusal message is specific with actionable remedies; the verification step is enumerated; the routes.md entry matches the established format and closes Phase 3 review's L2 preamble gap.

The one Medium finding (M1, Assumption Validation Log row A6 narration) is documentation hygiene and does not block Phase 5 from executing init. Address at the human-decision gate or defer as the user prefers; either is fine.

No Critical, High, or Low findings. No lesson violations. No unresolved prompt-level issues. The two-pass acceptance-criteria audit worked end-to-end — it caught a real defect in iteration 1 and confirmed iteration 2's fix at review level. The `acceptance-criteria` prescription produced a SKILL.md whose verification step operationalises "init produced the documented seed set exactly" rather than the weaker "init ran without errors".

**Rationale for APPROVE (not REQUEST_CHANGES)**: The Medium is a narration-tone edit on a row already marked Confirmed, not a gap in the audit trail. The spec.md log contract is satisfied functionally; the refinement is cosmetic. All substantive gates — stale-path cleanliness, seed-set completeness, project-agnostic discipline, idempotence correctness, acceptance-criteria application, verification enumeration — pass on independent re-read.

**Next step**: proceed to the human-decision step for Phase 4. The reviewer's recommendation is APPROVE with the M1 refinement as an optional polish item.

## Items for human-decision gate

The human's decision at the human-decision step should rule on:

1. **M1 remediation**: Whether to refine `spec.md`'s A6 row Outcome column to reference Phase 4 implementation evidence (init writes `context/praxis/config/commands.json` per seed-set manifest), or leave as-is since the assumption is already marked Confirmed. Recommendation: one-line edit appending "; implemented in Phase 4 (init writes `context/praxis/config/commands.json` at the documented path per seed-set manifest)." No structural change to the row. Priority: low.
2. **P4-1 deferral acknowledgement**: Acknowledge that the `generator/infrastructure-index.md` catalogue signal is now doubly confirmed (Phase 3 + Phase 4) and Phase 7 is the pending third-confirmation point. No action now. Recommendation: note in the Phase 4 human-decision record so Phase 7's task author can check whether they make the same adaptations; if so, promote at that time.
3. **P4-2 deferral acknowledgement**: Acknowledge that `evaluator/qualitative.md` (or `evaluator/markdown-authoring.md`) is evidence-rich but defer formal recommendation to Phase 5 or Phase 7 review to observe the evaluator-first pipeline shape. No action now.
4. **P4-3 / P4-4 (optional small prompt improvements)**: Whether to apply the single-data-point count-from-list directive and the fast-path-for-targeted-fix-iterations block to `skill-implementation.md` and `evaluator/prompt.md` now, or wait for second-occurrence evidence. Both are low-cost; either is defensible. Recommendation: add both, but as the user prefers — single-data-point prompt additions can sit comfortably if they survive peer review in the next spec that reuses those templates.
5. **Post-Review Checklist (from MEMORY.md)**: Commit this review report file (`phase-4-review.md`) as part of Phase 4 closure. MEMORY.md notes this is forgotten in ~80% of cases historically — the orchestrator should stage and commit after the human-decision gate closes.
6. **Progress session for review fixes (from MEMORY.md)**: If M1 or P4-3 / P4-4 are acted on, record a progress session via `/manage-progress` with `type: review-fix`.
