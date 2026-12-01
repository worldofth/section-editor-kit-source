# Code Review: slash-command-dispatch — Phase 2: Delete routing protocol

## Summary

Phase 2 retired the inference-layer routing protocol that the Phase 1 dispatch skills supersede. Three sequential deletion-and-rewrite tasks landed cleanly on first iteration each:

- **scd-2-1** deleted the `## Routing Protocol` H2 block (heading + five paragraphs covering the four-case dispatch logic) from `.frameworks/README.md` and trimmed the intro paragraph's "and the routing protocol Claude uses to navigate them" clause.
- **scd-2-2** rewrote `.claude/CLAUDE.md` line 7 from "Read it first to understand the routing protocol before invoking any framework operation." to "Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`."
- **scd-2-3** rewrote the opening paragraphs (line 3) of both `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md`, removing the "`.frameworks/README.md` has pointed here" cross-references and naming `/praxis <route>` and `/discovery <route>` as the dispatch surfaces. The line-5 "Route files are lazily loaded" convention and all catalogue content below it were preserved byte-identically in both files.

The three load-bearing cross-references the spec identified (CLAUDE.md:7 + both `routes.md`:3) plus the `.frameworks/README.md` intro clause are all swept. The two surviving framework `routes.md` opening paragraphs reduce to identical text after applying the declared two-entry substitution table (framework name and dispatch-command form). No deprecated markers, transitional shims, or "previously..." vocabulary survive in any of the four edited files. CLAUDE.md sits at 20 lines (within the 19–23 guardrail).

Phase 2 is the load-bearing pre-requisite for Phase 3 (stale `/route-name` sweep), which assumes the inference-layer dispatch prose is gone so the namespaced `/praxis <route>` and `/discovery <route>` forms become the only valid invocation references in the corpus.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/README.md | `## Routing Protocol` H2 deleted + intro clause trimmed | PASS |
| .claude/CLAUDE.md | line-7 sentence rewrite to slash-command pointer | PASS |
| .frameworks/praxis/routes.md | line-3 opening-paragraph rewrite (cross-reference → dispatch-skill naming) | PASS |
| .frameworks/discovery/routes.md | line-3 opening-paragraph rewrite (parallel to praxis with substitution-table positions only) | PASS |

All other diff entries (task-folder bookkeeping, progress sessions, handoffs, spec.md A2 row update) are administrative and out of scope for code findings.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase (no `.ts`, `.tsx`, `.php` touched) |
| Lint | N/A | markdown-only phase |
| Tests | N/A | markdown-only phase |
| Build | N/A | markdown-only phase |
| Behavioural re-test | DEFERRED | see Appendix A — re-test must run from a fresh Claude Code session; this review runs inside a subagent. All in-deliverable evidence supports an APPROVE-conditional verdict. |
| Cross-reference audit | PASS | see Appendix B — all eight enumerated grep checks pass; broader scan for `dispatch protocol|four-case|routing protocol` across `.frameworks/` and `.claude/CLAUDE.md` returned zero hits. |

`commands.json` validation commands target source code that this phase does not touch. The `validations: []` empty arrays on all three implementation tasks were correct.

## What's Good

- **Three single-iteration passes with zero deviations.** All three generators landed iter-1; all three evaluators verified iter-1; the documentation step recorded all three without retry. The clean run reflects well-scoped task prompts with clear Sections-To-TOUCH / Sections-NOT-To-TOUCH discipline.
- **Refactors-replace discipline held cleanly across both refactor tasks (scd-2-1, scd-2-2).** No deprecated markers, no struck-through headings, no transitional "previously..." prose, no commented-out copy of the deleted four-case logic, no pointer to the replacement dispatch-skill files by path. The surviving prose in `.frameworks/README.md` and `.claude/CLAUDE.md` describes what IS (the framework registry + the slash-command form), not what WAS (the inference layer).
- **Cross-source-schema-parity discipline held perfectly in scd-2-3.** The two rewritten opening paragraphs reduce to identical text after applying the declared substitution table (two entries: `praxis ↔ discovery` and `` `/praxis <route>` ↔ `/discovery <route>` ``). Independent `diff` re-audit (Appendix B) confirms exactly one differing line per file and all differences fall under the substitution table — zero parity violations.
- **Surviving sections byte-identical.** `## Framework Registry` (with `### praxis` and `### discovery` entries) and `## Framework and Context Convention` in `.frameworks/README.md`; `## Project Pointers`, `### Praxis framework`, `### Tools` in `.claude/CLAUDE.md`; the line-5 "Route files are lazily loaded" sentence and all catalogue H2/H3 structure in both `routes.md` files — verified untouched via `git diff`.
- **Assumption Validation Log updated correctly.** A2 transitioned from `Pending` to `Confirmed` at scd-2-3's documentation step with substantive Outcome prose citing the byte-symmetric parity audit and the `Route files are lazily loaded` verbatim grep returning exactly two hits. A4 remains `Pending` — correctly — because A4's validation surface is the end-of-Phase-2 behavioural re-test, which is Appendix A's deferred check.
- **Discovery's `## Status` H2 was preserved verbatim.** The task-creation-result for scd-2-3 explicitly named `## Status` as out-of-scope because praxis lacks it; the generator correctly left it untouched (line 7 of `discovery/routes.md` post-edit). This is the asymmetry-tolerance discipline working as intended — parity contracts cover only the opening paragraph, not the file as a whole.
- **CLAUDE.md line count discipline held.** Pre-edit 20 lines, post-edit 20 lines. The compound-semicolon-join form scd-2-2's generator chose ("...are listed in `.frameworks/README.md`. Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`.") fits in one line, avoiding any line-count change.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

The diff is clean across all four edited files. The cross-reference audit (Appendix B) returns zero hits for `routing protocol`, `pointed here`, `dispatch protocol`, and `four-case` across `.frameworks/` and `.claude/CLAUDE.md`. The two `routes.md` opening paragraphs are byte-symmetric except for the declared substitution-table positions. CLAUDE.md is within the 19–23 line guardrail. No refactors-replace failures: no deprecated markers, no transitional shims, no commented-out blocks, no "previously..." prose in any of the four edited files. Surviving sections are byte-identical to their pre-edit form (verified via `git diff` showing exactly the expected two hunks in `.frameworks/README.md` — intro clause + H2 deletion — and one hunk each in the other three files).

### Medium (M)

**M1 — `.claude/CLAUDE.md:7` repeats `.frameworks/README.md` twice in one sentence.**

The post-edit line 7 reads "Praxis and any other frameworks configured for this project are indexed in `.frameworks/README.md`. Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`."

The first sentence already names `.frameworks/README.md` as the registry; the semicolon-joined second clause repeats "the available frameworks are listed in `.frameworks/README.md`". The scd-2-2 task-creation-result explicitly flagged this risk ("The new pointer must not duplicate the line-6 sentence ... the generator is free to elide the registry reference if line 6 already names it") and named generator judgement as acceptable, so this is not a contract violation — the prompt allowed it. But the post-edit prose reads slightly verbose, and a tighter form would have been "Praxis and any other frameworks configured for this project are indexed in `.frameworks/README.md`. Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`."

This is a documentation-quality observation, not a finding the review should block on. The verbosity is felt at every session start (CLAUDE.md is auto-loaded) but is one redundant clause, not a structural problem. **Recommend leaving as-is and noting the pattern for future near-empty-file pointer rewrites** — when a predecessor sentence already supplies the registry name, the rewritten pointer should elide the redundant reference. Could be folded into a future prompt-improvement under the refactors-replace lesson if the pattern recurs.

### Low (L)

None. Minor wording choices (e.g., scd-2-2 chose "listed" over the prompt's suggested "indexed") were defensible and documented as deviations in the generator handoff. The substitution-table positions in scd-2-3 are byte-clean — no awkward wording asymmetry the substitution table absorbs but reads oddly.

### Process Observations

#### Common Friction Points

Across the nine process reflections (3 generators + 3 evaluators + 3 documentation steps), two friction patterns surfaced. Both are previously-observed patterns, not Phase 2 originals.

- **`rg` exit code 1 collapses parallel Bash calls (scd-2-3 evaluator).** When the evaluator ran two `rg` sentinel checks in parallel and both expected zero matches (exit 1), the shell's non-zero exit caused the sibling parallel call to be cancelled with "Cancelled: parallel tool call errored". The evaluator reran sentinels sequentially to capture both zero-hit confirmations. This is the same pattern Phase 1's review flagged at scd-1-2 (with `&&` chaining instead of parallel Bash). The two manifestations differ in surface (parallel vs `&&`) but share the same root cause: `rg` exit 1 is the *expected* outcome for absence-checks, not an error. The Phase 1 review proposed a one-line evaluator-prompt directive for `&&`-chained zero-hit checks; the same advice generalises to parallel Bash calls.

- **Wildcard-path handoff references force a Glob round-trip (scd-2-2 generator).** `context-references.md` cited the scd-2-1 generator-result file by wildcard (`generator-result-*.md`) rather than the resolved filename (`generator-result-1.md`), forcing a Glob call before the Read. The friction is one extra tool call per successor task; the suggestion is to resolve to the concrete filename at context-authoring time, or to standardise on `generator-result-1.md` as the canonical naming when iter-1 passes.

#### Effective Patterns

- **Sequential predecessor-handoff runtime reads.** scd-2-2's generator read scd-2-1's `generator-result-1.md` before drafting; scd-2-3's generator read both scd-2-1's and scd-2-2's `generator-result-1.md` before drafting. Both confirmed no carry-forward deviations. The `handoff-runtime-read` discipline operationalised cleanly even though it was not in the prescribed `lessons` array for scd-2-2 or scd-2-3 (it was prescribed for scd-1-2 in Phase 1).
- **Draft-praxis-first then mechanically substitute (scd-2-3).** The cross-source-schema-parity authoring workflow held perfectly. The generator drafted the praxis paragraph in full, then substituted token positions to produce the discovery paragraph. The Substitution Table Enumerated subsection in the handoff gave the evaluator's Phase P0 a declared contract to verify against. No parity drift observed.
- **Targeted Edit with old_string as the full deleted section (scd-2-1).** The generator used the full deleted-section text as the `old_string` anchor for the `## Routing Protocol` H2 deletion, ensuring uniqueness without manual line-range arithmetic. Edit succeeded first-try. This is a useful pattern for surgical large-block deletions in markdown — anchor on the unique full content rather than line-range edits.
- **All three documentation steps wrote progress sessions cleanly via the two-step pattern.** Write session `.md` file → Edit `progress/index.yaml` to append entry + increment `total_sessions` + `last_session`. No file-missing errors, no index-yaml drift, no schema mismatches.

#### Prompt Improvement Recommendations

Two prompt-tweak candidates, both Low priority:

- **`templates/evaluator/prompt-markdown-only.md` (or wherever Phase P / S sentinel checks are documented):** Add a one-line directive that absence-checks (`rg` calls where zero hits is the expected outcome) should run sequentially as separate Bash calls, not chained with `&&` (Phase 1 surfaced) and not run in parallel (Phase 2 surfaced). Both manifestations share the `rg` exit-code-1-treated-as-error root cause. The unified advice: "When running absence-check `rg` calls, run each as a separate Bash call. Do not chain with `&&` and do not run in a parallel Bash batch — `rg` returns exit 1 on zero matches, which the shell treats as a failure and which cancels sibling parallel calls or collapses chained command output."

- **`generator/context-references.md` flavour (or any task-creation template that cites predecessor handoffs):** When citing predecessor handoff files, resolve to the concrete filename (e.g., `handoffs/generator-result-1.md`) when iter-1 passed, rather than using a wildcard (`generator-result-*.md`). The wildcard forces a Glob call per successor task; the concrete filename eliminates that round-trip. Alternative: standardise on `generator-result-1.md` as the canonical filename for iter-1 successes and let task-creation cite the concrete name directly.

Neither tweak rises above Low priority. The friction was minor (one extra tool call or one extra Bash split per occurrence) and resolved itself in the moment.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**scd-2-1 — `refactors-replace` (weight 4):**

1. **Prescribed**: `tasks/index.yaml` `lessons: [refactors-replace]` for scd-2-1.
2. **Self-reported**: `generator-result-1.md` Lessons Applied subsection enumerates four shapes the lesson kept out of the diff (no deprecated marker, no transitional shim, no commented-out copy, no fallback prose explaining what the protocol used to do). Progress session 004 narrative names the lesson by weight and articulates the discipline ("The replacement is the Phase 1 dispatch skills — invisible in the diff, authoritative in execution").
3. **Code evidence**: `.frameworks/README.md` post-edit shows exactly two hunks (intro clause + H2 deletion). The surviving prose ("This file is the framework registry.") describes what IS, not what WAS. `rg -ni 'routing protocol|previously|used to|superseded|four-case' .frameworks/README.md` returns zero hits.

**Verdict: prescribed, self-reported, code-confirmed. The lesson was effective.**

**scd-2-2 — `refactors-replace` (weight 4):**

1. **Prescribed**: `tasks/index.yaml` `lessons: [refactors-replace]` for scd-2-2.
2. **Self-reported**: `generator-result-1.md` Lessons Applied subsection enumerates four shapes the lesson kept out of the diff (no transitional-clause "previously..." framing; no reference to the deleted section by struck-through heading, parenthetical, or pointer; no expansion into sub-sections like `### Slash Commands`; no mention of the skill file paths). Progress session 005 narrative restates the discipline ("The new sentence is forward-facing and states what TO DO at invocation time").
3. **Code evidence**: `.claude/CLAUDE.md:7` post-edit reads "Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`." — forward-facing, no transitional vocabulary, no skill-path mention. `rg -ni 'previously|used to|now|instead of|superseded|routing protocol' .claude/CLAUDE.md` returns zero hits.

**Verdict: prescribed, self-reported, code-confirmed. The lesson was effective.**

**scd-2-3 — `cross-source-schema-parity` (weight 5):**

1. **Prescribed**: `tasks/index.yaml` `lessons: [cross-source-schema-parity]` for scd-2-3.
2. **Self-reported**: `generator-result-1.md` includes a "Substitution Table Enumerated" subsection naming the two positions where the two rewritten paragraphs differ, with praxis and discovery values side-by-side; the Acceptance Reasoning section enumerates four verification checks (`rg` for `pointed here`, `rg` for `Route files are lazily loaded`, side-by-side prose comparison, `git diff` body-preservation). Progress session 006 narrative names the lesson by weight and articulates the draft-praxis-first-then-mechanically-substitute workflow that the lesson recommends.
3. **Code evidence**: Independent `diff` between line 3 of both files (Appendix B) shows exactly one differing line, with both differences (framework-name token + dispatch-skill-command form) classifying as expected-substitutions per the declared substitution table. Zero parity violations. `rg -n 'Route files are lazily loaded' .frameworks/` returns exactly two hits (one per framework). `rg -n 'pointed here' .frameworks/` returns zero hits.

**Verdict: prescribed, self-reported, code-confirmed. The lesson was effective at its weight-5 (fundamental) standard.**

### Suggested Actions

**No new lessons recommended.** Phase 2's three prescribed lessons covered the discipline surface completely. The two friction patterns surfaced in process reflections (`rg` exit-code-1 in parallel/chained Bash, and wildcard-handoff-path Glob round-trips) are both prompt-tweak candidates (recorded above under Section 1's Prompt Improvement Recommendations), not lesson candidates. Neither is a recurring authoring failure that lesson-corpus accumulation would prevent — both are template-prompt-level affordances that one-line directives can address.

Phase 2 did not surface any new authoring failure modes that the existing lessons corpus does not already cover.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**scd-2-1 — Strip routing protocol from `.frameworks/README.md`:**

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning intended. Two clean hunks (intro clause + H2 deletion), no rephrasing, no scope creep, no parity violation. The Sections-To-TOUCH and Sections-NOT-To-TOUCH discipline gave the evaluator a concrete checklist that scoped the diff exactly.
- **Prompt issues**: None. The generator's process-reflection notes "All context reads resolved first-try" and zero friction patterns. The intro-paragraph clause edit (which the task-creation flagged as easy-to-miss) landed cleanly because it was named explicitly in the prompt.
- **Template catalogue usage**: `generator/skill-implementation.md` with the `praxis-route-update.md`-flavour Sections-To-TOUCH discipline was the right pattern. `evaluator/prompt-markdown-only.md` was the right choice — empty `validations` array, markdown-only deliverable. Phase Po skip with documented rationale matched the established default-skip precedent.
- **Validations accuracy**: `validations: []` was correct. Phase S/P/Q via the markdown-only evaluator covered the verification surface.

**scd-2-2 — Rewrite CLAUDE.md frameworks pointer:**

- **Prompt effectiveness**: The generator produced a coherent single-line rewrite that satisfies all constraints (refactors-replace discipline, line-count guardrail, slash-command invocation form, surviving sections untouched). The one minor concern (M1: `.frameworks/README.md` repeated twice in line 7) was explicitly anticipated by the task-creation handoff as acceptable generator judgement.
- **Prompt issues**: None traceable to prompt design. The wildcard-handoff-path friction (one Glob call) is a `generator/context-references.md` concern, not a scd-2-2-specific issue.
- **Template catalogue usage**: Same templates as scd-2-1 with the line-count guardrail added to the evaluator's structural checks. The 19–23 line bound was a useful concrete constraint that protected CLAUDE.md from accidental bloat at session-start.
- **Validations accuracy**: `validations: []` correct, same rationale as scd-2-1.

**scd-2-3 — Rewrite framework `routes.md` opening paragraphs:**

- **Prompt effectiveness**: The cross-source-schema-parity discipline held with zero parity drift. The Substitution Table Enumerated handoff-shape requirement landed cleanly — the generator produced exactly the expected enumeration, and the evaluator's Phase P0 used it as the declared contract. The Sections-NOT-To-TOUCH discipline correctly protected discovery's `## Status` H2 from being treated as a parity violation to "fix".
- **Prompt issues**: None. The `rg`-exit-code-1-in-parallel friction at the evaluator step was a Bash-shell concern, not a prompt-design concern; it generalises across all absence-check evaluators rather than being specific to this task.
- **Template catalogue usage**: `generator/skill-implementation.md` combined with the cross-source-schema-parity three-layer discipline (prompt directive + substitution table enumeration + evaluator confirmatory diff) was the right pattern for the lockstep edit. The Phase P upgrade from single-source frontmatter parity to cross-source byte-symmetric parity except for the named substitution table is the right shape for the parallel-files edit.
- **Validations accuracy**: `validations: []` correct. Phase P's cross-source diff walk was the load-bearing structural backstop and it caught zero parity violations.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| scd-2-1 | templates/base/standard-pipeline.yaml | 6 (skill-implementation adapted to delete-and-rewrite shape with Sections-To-TOUCH/NOT-To-TOUCH discipline; markdown-only evaluator; Phase Po skip with documented rationale; refactors-replace lesson embedded; working-directory placeholder substituted; generator/context-references.md added) | None — pipeline structure followed verbatim |
| scd-2-2 | templates/base/standard-pipeline.yaml | 7 (skill-implementation adapted to sentence-rewrite shape; markdown-only evaluator; Phase Po skip with documented rationale; refactors-replace lesson embedded; CLAUDE.md line-count guardrail added; wd placeholder; context-references.md added) | None — pipeline structure followed verbatim |
| scd-2-3 | templates/base/standard-pipeline.yaml | 8 (skill-implementation combining praxis-route-update flavour with cross-source-schema-parity discipline; markdown-only evaluator with Phase P upgraded to cross-source byte-symmetric parity; Phase Po skip with documented rationale; cross-source-schema-parity lesson embedded with three-layer defence; handoff-shape requirement for Substitution Table Enumerated subsection; wd placeholder; context-references.md added) | None — pipeline structure followed verbatim |

### Pattern Observations

- **No customisation candidates for promotion to default pipeline.** Each task's customisations were specific to its file-edit shape (delete-and-rewrite vs sentence-rewrite vs lockstep-rewrite). None of the customisations is a generalisable pattern that 2+ tasks would benefit from; the granularity is correctly task-specific.
- **No context removal candidates.** Each task's `generator/context-references.md` cited a minimal load-bearing set (the file being edited + the spec + the project plan + the predecessor handoff + the relevant lesson detail file). No over-loaded reads observed.
- **The "Substitution Table Enumerated" handoff-shape requirement is the operative-but-codified element worth flagging.** scd-2-3's manifest customisation list calls it out explicitly: "Generator prompt explicitly requires the handoff's Lessons Applied section to include a 'Substitution Table Enumerated' subsection ... missing enumeration is a Task Authoring Failure and blocks P2." This pattern (declared-contract subsection in the handoff that the evaluator's Phase P0 reads as the parity contract) is the structural protection that made the cross-source parity audit mechanical rather than judgement-laden. It is already codified in the cross-source-schema-parity lesson's discipline section; no template-catalogue evolution is needed to surface it further.
- **No handoff format candidates.** All handoffs (generator-result, evaluator-result, documentation-result, process-reflection × 3 per task = 9 reflections) were parseable and produced sufficient context for downstream steps.

### Specific Recommendations

**None — Phase 2 did not surface catalogue-evolution candidates.**

The three tasks applied known-good template customisations (markdown-only evaluator, Phase Po skip, Sections-To-TOUCH/NOT-To-TOUCH discipline, cross-source-schema-parity three-layer defence). The two minor prompt-tweak candidates noted in Section 1's Prompt Improvement Recommendations (parallel-Bash `rg`-exit-1 directive and wildcard-handoff-path resolution) are below the threshold for catalogue evolution — they are one-line clarifications that fit naturally into existing template prompts.

---

## Phase 2-Specific Analyses

### Appendix A — Behavioural Re-Test Verification

The five Phase 1 invocations must continue to succeed after the Phase 2 deletions. This review runs inside a subagent and cannot exercise the slash-command dispatch surface from a fresh Claude Code session; the role of this appendix is to verify that the post-Phase-2 file state structurally supports each invocation's expected behaviour. The human-decision step is the surface where actual re-test outcomes are recorded.

| # | Invocation | Expected behaviour | Post-Phase-2 in-deliverable evidence | Predicted-regression mode |
|---|---|---|---|---|
| 1 | `/praxis create-spec` (fresh session) | Phase 1 dialogue of create-spec begins, no inference-layer interference. | `.claude/skills/praxis.md` Dispatch branch (lines 6–18) untouched by Phase 2. Resolves `<arg1>` to `.frameworks/praxis/routes/<route>/SKILL.md` and reads it directly. Anti-inference bold-block at lines 16–18 ("Do not preload additional context. / Do not summarise the route file. / Do not insert clarifying questions...") survives verbatim. No Phase 2 edit touched `.claude/skills/praxis.md`. The deleted `.frameworks/README.md` "## Routing Protocol" prose was the predicted source of inference-layer interference; its absence post-Phase-2 should reduce, not increase, predicted interference. | A4 (unforeseen reference inside `.frameworks/praxis/routes/create-spec/SKILL.md` to the deleted protocol prose). Phase 3 scd-3-2 will sweep route SKILL.md files; until then, an `rg` in route SKILL.md files of "routing protocol" / "pointed here" / "four-case" is an open A4 risk. (Out-of-scope for Phase 2 review's scope but worth flagging for the human re-test.) |
| 2 | `/discovery discovery wp-component-editor` (fresh session) | Discovery orchestrator runs against the subject; no praxis routing leakage. | `.claude/skills/discovery.md` Dispatch branch (lines 6–18) untouched by Phase 2. Path resolution points at the discovery tree (`/.frameworks/discovery/routes/<arg1>/SKILL.md`). `.frameworks/discovery/routes.md` post-edit line 3 names `/discovery <route>` as the dispatch surface, no cross-reference to `.frameworks/README.md` or "pointed here". No Phase 2 edit affected discovery's catalogue body. | A4 (discovery side): unforeseen reference inside `.frameworks/discovery/routes/discovery/SKILL.md` to deleted protocol prose. Phase 3 scd-3-3 sweeps discovery refusal-message examples; until then, the same A4 risk applies. |
| 3 | `/praxis` alone (fresh session) | Praxis route catalogue is presented and Claude asks which route to invoke. | `.frameworks/praxis/routes.md` line 5 "Route files are lazily loaded. Do not pre-load them. Read a route file only when you have identified which route the user is invoking." survives verbatim (`rg -n 'Route files are lazily loaded' .frameworks/praxis/routes.md` returns line 5). Catalogue H2 structure (Authoring / Execution / Audit / Maintenance / Reflection / Diagrams / Bootstrap) below line 5 is byte-identical to pre-edit form per `git diff` showing exactly one changed line (line 3). The rewritten line 3 names `/praxis <route>` as the dispatch surface but does not disrupt the H2/H3 catalogue layout the empty-arg fallback reads. | A2 (now Confirmed) — the rewritten opening paragraph was specifically audited for catalogue-layout disruption and passed. |
| 4 | `/discovery` alone (fresh session) | Discovery route catalogue is presented and Claude asks which route to invoke. | Same as row 3 for `.frameworks/discovery/routes.md`. Line 5 survives verbatim; catalogue H2s (Status / Bootstrap / Workshop / Evolution / Synthesis) below line 5 byte-identical. Discovery's `## Status` H2 (which praxis does not have) explicitly preserved by scd-2-3's Sections-NOT-To-TOUCH discipline. | A2 (now Confirmed) — same audit applied to discovery side. |
| 5 | `/praxis fubar` (fresh session) | Fail-fast: catalogue presented + `fubar` reported as invalid; no autocomplete. | `.claude/skills/praxis.md` Unknown Route branch (lines 28–35) untouched by Phase 2. Explicit guards at lines 34–35: "Stop. Do not autocomplete to the closest match. Do not silently fall back to any other route." | Regression in the dispatch skill itself — Phase 2 did not edit the skills, so structural regression is structurally impossible. Confirmed by `git diff 197b6cdb..HEAD -- .claude/skills/` returning empty. |

**Verdict for Appendix A:** Every predicted-regression mode the re-test plan names has corresponding in-deliverable evidence that the post-Phase-2 file state preserves the structural protection. The dispatch skills are byte-identical to their Phase 1 deliverable state (no Phase 2 edit touched them). The catalogue layouts that empty-arg fallback reads are byte-identical below line 5 (verified via `git diff`). The line-5 "Route files are lazily loaded" sentence is preserved in both files. The behavioural re-test cannot be exercised from inside this review subagent; the human-decision step is the surface where the re-test must run.

**Predicted-failure-mode surface for the human-decision step:** Rows 1–2 share an open A4 risk — Phase 3 has not yet swept the individual `routes/<route>/SKILL.md` files for stale `routing protocol` / `pointed here` references. Any survival of those references inside an individual route file would be Phase 3 scope, not a Phase 2 regression. Phase 2's scope is limited to the four enumerated files (`.frameworks/README.md`, `.claude/CLAUDE.md`, both `routes.md`), and within that scope the broader scan (Appendix B's `rg -ni 'dispatch protocol|four-case|routing protocol'` across `.frameworks/`) returned zero hits.

If any of rows 1–5 fails despite this in-deliverable evidence, the failure indicates either (a) an A4 invalidation that surfaces inside an individual route SKILL.md file (which is Phase 3 scope), or (b) a harness-layer dispatch issue unrelated to Phase 2's edits (which would be a Phase 1 finding revisited). Neither would be a Phase 2 regression in the strict sense.

### Appendix B — Three Cross-Reference Audit

Eight enumerated grep checks from the prompt, plus the broader-scan addendum:

| Check | Expected | Actual | Pass/Fail |
|---|---|---|---|
| `rg -ni 'routing protocol' .frameworks/README.md .claude/CLAUDE.md .frameworks/praxis/routes.md .frameworks/discovery/routes.md` | zero hits | zero hits | PASS |
| `rg -n 'pointed here' .frameworks/` | zero hits | zero hits | PASS |
| `rg -n 'Route files are lazily loaded' .frameworks/` | exactly two hits (one per framework) | two hits (`.frameworks/praxis/routes.md:5` and `.frameworks/discovery/routes.md:5`) | PASS |
| `rg -n '/praxis' .claude/CLAUDE.md` | at least one hit | one hit at line 7 | PASS |
| `rg -n '/discovery' .claude/CLAUDE.md` | at least one hit | one hit at line 7 | PASS |
| `rg -n '^## Framework Registry' .frameworks/README.md` | one hit | one hit at line 5 | PASS |
| `rg -n '^## Framework and Context Convention' .frameworks/README.md` | one hit | one hit at line 21 | PASS |
| `wc -l .claude/CLAUDE.md` | between 19 and 23 inclusive | 20 | PASS |

**Broader scan addendum:**

| Check | Expected | Actual | Pass/Fail |
|---|---|---|---|
| `rg -ni 'dispatch protocol\|four-case\|routing protocol' .frameworks/` | zero hits | zero hits | PASS |
| `rg -ni 'dispatch protocol\|four-case\|routing protocol' .claude/CLAUDE.md` | zero hits | zero hits | PASS |

The broader scan confirms zero A4 invalidations inside `.frameworks/` for the inference-layer vocabulary the spec specifically named. This is the catch for an unforeseen reference the spec did not anticipate; the absence of hits is the in-deliverable evidence that Phase 2's deletion scope was complete for the inference-layer prose.

**Cross-source parity walk for scd-2-3** (`diff <(sed -n '3p' .frameworks/praxis/routes.md) <(sed -n '3p' .frameworks/discovery/routes.md)`):

```
1c1
< This file is the praxis route index. The `/praxis <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.
---
> This file is the discovery route index. The `/discovery <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.
```

Walk per token-position difference:

| Hunk | Classification | Notes |
|---|---|---|
| `the praxis route index` ↔ `the discovery route index` | Expected substitution | Framework-name token position 1 — the opening identification clause |
| `` `/praxis <route>` `` ↔ `` `/discovery <route>` `` | Expected substitution | Dispatch-skill-command form, position 2 — the dispatch-skill-naming clause |

All other prose is byte-identical between the two files: "dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue.", individual-route-files clause, clarifying-question clause. **Re-audit verdict: all differences classify as expected substitutions per the declared substitution table. Zero parity violations.**

The scd-2-3 evaluator's Phase P parity claim is independently confirmed.

---

## Recommendation: APPROVE

Phase 2's deliverables sweep all three load-bearing cross-references the spec identified (`.claude/CLAUDE.md:7`, `.frameworks/praxis/routes.md:3`, `.frameworks/discovery/routes.md:3`) plus the `.frameworks/README.md` intro-paragraph clause that named the protocol. The broader-scan audit confirms zero surviving inference-layer vocabulary inside `.frameworks/` or `.claude/CLAUDE.md`. The cross-source parity between the two `routes.md` opening paragraphs holds — both reduce to identical text under the declared two-entry substitution table.

Caveats and follow-up:

1. **The behavioural re-test in Appendix A has not been run.** This review runs inside a subagent and cannot exercise the slash-command dispatch surface from a fresh Claude Code session. The re-test is the operational validation surface for assumption A4 ("No protocol dependencies beyond the three load-bearing cross-references"), and the human-decision step is the surface where it must run. The APPROVE verdict is conditional on the re-test passing when run from a fresh session. If any of the five invocations exhibits a regression despite the in-deliverable evidence being present (Appendix A's evidence column documents the structural protection for each row), the verdict should be revisited and A4 transitioned from `Pending` to `Invalidated`.

2. **A4 remains at `Pending`** correctly — its validation surface is the end-of-Phase-2 behavioural re-test, not the documentation steps' file-state recording. A2 transitioned from `Pending` to `Confirmed` at scd-2-3's documentation step with substantive Outcome prose; this is the correct audit-trail discipline.

3. **One Medium finding (M1).** `.claude/CLAUDE.md:7` repeats `.frameworks/README.md` twice in one sentence (verbose but allowed by the prompt). Not a blocker for Phase 2 closure; recorded as a pattern observation for future near-empty-file pointer rewrites.

4. **Two Low-priority prompt-tweak candidates** for the template catalogue (parallel-Bash `rg`-exit-1 directive and wildcard-handoff-path resolution). Both fold cleanly into existing templates without catalogue restructuring.

5. **No code findings at Critical or High severity.** No new lessons recommended. No catalogue-evolution candidates. Phase 2 is a clean baseline for Phase 3 (stale `/route-name` sweep) to proceed against.

All three implementation tasks were single-iteration successes with zero deviations. The work is ready for the Phase 3 deletion-and-rewrite-residue sweep, pending the human-decision step's behavioural re-test outcome.
