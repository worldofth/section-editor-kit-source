# Code Review: frameworks-and-routes — Phase 8: End-to-End Validation

## Summary

Phase 8 is the reality-test phase of the frameworks-and-routes migration. far-8-1 exercised the combined output of Phases 1–7 through four concrete sub-phases: a bootstrap cycle (wipe `context/praxis/`, re-run init, verify idempotence, restore), an authoritative grep sweep for residual `.claude/...` paths, an evidence-based routing traversal for a spec-creation prompt, and a slash-command decay audit across MEMORY.md and archived progress sessions.

All four sub-phases PASSED cleanly on iteration 1. The evaluator surfaced one Medium finding (Q1 — three stale `.claude/` path pointers in user-scoped `~/.claude/projects/.../memory/MEMORY.md`, out of scope for the frameworks-and-routes spec). The human orchestrator applied the three-line MEMORY.md fix out-of-band with user approval, which the documentation step recorded in session-018. The repository working tree is clean; the bootstrap wipe-and-restore netted to zero diff in `context/praxis/` and `frameworks/`.

Assumption A1 ("Natural-language routing resolves CLAUDE.md → frameworks/README.md → routes.md → route file reliably") is updated by this review from "Pending" to "Partially validated (Phase 8)", with the evidence-based-vs-live-session caveat recorded in the Outcome column. The full fresh-session proof belongs to post-spec use or a future exercise; that scoping is acknowledged and appropriate.

The only process-design observation worth flagging to the full-spec review is the pipeline-order inversion for far-8-1: `index.yaml` placed the generator first, but the prompts were written in evaluator-first semantics. The generator discovered the inversion by reading the handoffs directory, pivoted, and ran the four sub-phases directly. No correctness impact — the evaluator re-ran the same sub-phases as its primary role — but it produced duplicated work and surfaces a catalogue gap around evaluator-first framing inside the standard pipeline.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/specs/frameworks-and-routes/progress/index.yaml` | +14/-1 | PASS — one new session-018 entry, counters incremented, standard shape |
| `.claude/specs/frameworks-and-routes/progress/session-018.md` | +74/-0 | PASS — comprehensive, sub-phase table matches evaluator evidence, out-of-band remediation explicitly recorded |
| `.claude/specs/frameworks-and-routes/tasks/far-8-1/handoffs/generator-result-1.md` | +140/-0 | PASS — captures sub-phase outputs verbatim, flags pipeline-order inversion as out-of-scope observation |
| `.claude/specs/frameworks-and-routes/tasks/far-8-1/handoffs/evaluator-result-1.md` | +441/-0 | PASS — verbatim capture of all four sub-phases, exhaustive decay-audit classification table, explicit simulation-lossiness note in Phase 1c |
| `.claude/specs/frameworks-and-routes/tasks/far-8-1/handoffs/documentation-result-1.md` | +43/-0 | PASS — records the out-of-band MEMORY.md fix and session bookkeeping honestly |
| `.claude/specs/frameworks-and-routes/tasks/far-8-1/handoffs/index.yaml` | +19/-6 | PASS — standard handoff index entries for generator, evaluator, and process reflections |
| `.claude/specs/frameworks-and-routes/tasks/far-8-1/handoffs/process-reflection-*.md` | +50/-0 (three files) | PASS — useful friction signals, actionable suggestions |
| `.claude/specs/frameworks-and-routes/tasks/index.yaml` | +5/-3 | PASS — `current_phase: 8`, `next_task: far-8-review`, `far-8-1.status: passed` |
| `.claude/specs/frameworks-and-routes/spec.md` (this review) | +1/-1 row | PASS — A1 row updated per review prompt |

No source files, no `frameworks/`, and no `context/praxis/` drift. Phase 8's footprint is confined to spec-internal bookkeeping plus the one row-edit of `spec.md` performed during this review.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (`tsc -b --noEmit`) — clean |
| Lint | PASS | `npm run lint` (`eslint .`) — clean |
| Tests | PASS | 95 test files, 1596/1596 passing |
| Build | PASS | `npm run build` — built in 2.67s, all chunks produced |

No regressions. Phase 8 touched no runtime code, as expected.

## What's Good

- **Verbatim evidence discipline held**. The evaluator handoff captures each sub-phase's outputs literally: `find context/praxis -type f | sort` output, full rg sweep output, the post-init directory tree, the full init refusal message, and an exhaustive classification table for the decay audit. Nothing was summarised in a way that loses auditability.
- **Scope-containment check fired and passed**. `git status --short` at the end of evaluator Phase 3 confirmed only task-folder files were modified — no source drift from the bootstrap wipe-and-restore. The defence-in-depth design worked as intended.
- **Simulation lossiness was explicitly acknowledged**. Phase 1c's handoff states the routing exercise is an evidence-based trace, not a live fresh-session test, and names post-spec use as the locus of final proof. This is the correct posture — it prevents over-claiming while still recording substantive structural verification.
- **The one sweep hit was correctly disagreed-with, not fixed**. The generator applied the `out-of-scope-validation` lesson and re-read the Phase 1 generator handoff (per `handoff-runtime-read`) before classifying the `skill-implementation.md:33` hit as a documented intentional preserve. This is lesson-driven behaviour working as designed.
- **The out-of-band MEMORY.md remediation was recorded honestly**. The documentation step did not try to absorb the fix into far-8-1's task scope (MEMORY.md is user auto-memory, not spec-scoped content). The session narrative names the remediation as out-of-band with user approval, preserving the audit trail.
- **Decay audit has zero rewrite classifications**. The prompt's expected-case prediction ("most hits are decay, some are n/a, rewrite should be rare") held. No actionable misleading slash-command instructions remain in MEMORY.md or archived progress sessions.
- **Bootstrap idempotence verified by behaviour, not assertion**. The re-run produced a refusal message with the specific details SKILL.md Step 1 mandates (actual entries listed, two remedies named, "no files written" statement) — not just "refused gracefully". The idempotence check is substantive.

---

## Section 1: Code Findings

Phase 8 produced very few substantive changes outside the task folder; most "findings" are observations about process design rather than defects in content. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Pipeline-order inversion in far-8-1/index.yaml (resolved in this phase; recorded for the catalogue)**

`far-8-1/index.yaml` placed the generator as pipeline step 1 and the evaluator as step 2 (the standard-pipeline default). The generator prompt and the task-creation-result handoff both describe an evaluator-first framing: the evaluator runs the four sub-phases, the generator no-ops or remediates conditionally. The generator discovered the inversion at runtime (handoffs directory contained only `task-creation-result.md`), pivoted by re-reading the evaluator prompt, and ran the sub-phases directly. The evaluator then re-ran the same sub-phases.

Correctness impact: none. Both agents produced the same verdict (PASS) and the handoffs are coherent. Efficiency impact: the four sub-phases were executed twice — once by the generator and once by the evaluator. Not blocking for Phase 8 closure.

This is surfaced as a Medium finding but **does not require a phase-8 remediation commit**. The finding is a process-catalogue signal, not a content defect. The fix belongs to the template catalogue (see Section 3, Recommendation R1 — formalise "evaluator-first framing inside standard pipeline" so future tasks either use `base/evaluator-first-pipeline.yaml` or explicitly reorder the steps in `index.yaml`).

Evidence:
- `tasks/far-8-1/handoffs/generator-result-1.md` explicit note: "the `index.yaml` for far-8-1 places the generator as step 1 and the evaluator as step 2, which is the inverse of the evaluator-first framing described in the task-creation-result"
- `tasks/far-8-1/handoffs/process-reflection-generator.md` tool_friction entry: "Evaluator-result handoff missing on iteration 1 — pipeline order inversion" (count: 1) with a specific prompt-improvement suggestion
- `tasks/far-8-1/handoffs/task-creation-result.md`: "the evaluator runs its four-sub-phase assessment first, the generator's prompt frames it as a conditional remediator … the standard pipeline was kept and the evaluator-first semantics were expressed inside the prompts"

### Low (L)

**L1 — `out-of-scope-validation` lesson text may be slightly overstretched by this task's usage**

The `out-of-scope-validation` lesson's primary frame is "if a test is blocked by something out of scope, the test FAILS — don't pass with caveat." Phase 8 applied it differently: as a boundary enforcer for "don't fix what's pre-documented as intentional" (the `skill-implementation.md:33` sweep hit). Both usages are defensible — the lesson's Reinforcement section already covers adjacent boundary-enforcement — but the phase applied the lesson as "check documented preserves before acting" which is closer to `handoff-runtime-read`'s territory than the lesson's core "don't pass with caveat" framing.

Not a content defect. Surfaces a Lesson Recommendations action (see Section 2): consider a summary-rewrite or a second lesson (`documented-preserves-are-not-findings`) to carry the specific "pre-documented intentional preserve" pattern without overloading `out-of-scope-validation`.

**L2 — Session-018 phrasing glosses the cross-task sub-phase re-execution**

`progress/session-018.md` does not call out that Phase 8's sub-phases were executed twice (once by the generator, once by the evaluator) as a result of the pipeline-order inversion. The session records "four sub-phases passed cleanly on iteration 1" without noting the duplication. For the full-spec review's process-observation aggregation this matters; for Phase 8 closure it does not.

Not blocking. If the orchestrator wants to amend session-018 with a one-line note ("generator ran sub-phases due to pipeline-order inversion; evaluator re-ran them authoritatively") that would improve the progress trail, but this is an optional polish, not a required fix.

### Process Observations

#### Common Friction Points

1. **Pipeline-order semantics are implicit rather than machine-enforced**. Both the generator and the evaluator reflected on the mismatch between the prompts' evaluator-first framing and `index.yaml`'s generator-first ordering. The generator discovered it at runtime; the evaluator did not encounter it directly but inherited a generator handoff that was effectively a full sub-phase pass. This pattern appears a second time in the spec (Phase 5 also used evaluator-first framing inside the standard pipeline but in that case the pipeline steps were reordered explicitly).

2. **Large rg output exceeds inline preview and requires a file-save + Read roundtrip**. Both the generator and the evaluator reported this (counts: 1 each) for the decay-audit command (40.7 KB of output). Both completed the audit successfully, but the second Read call was pure friction. The evaluator's suggestion — note in the task prompt that the rg output may be truncated and instruct reading from the saved path — is a clean, low-cost prompt fix.

3. **`git clean -fd` permission denial during bootstrap restore**. The evaluator's chained restore command (`git checkout HEAD -- context/praxis && git clean -fd context/praxis`) had the clean half denied by the permission system because the agent had written untracked files during init. The checkout half alone was sufficient because the init seed set is a strict subset of the HEAD tree, but the evaluator had to verify via `git status` rather than relying on the clean step. Useful signal for the init route's `Restore` section and for future bootstrap-style evaluator prompts: document the "checkout alone is sufficient when the init seed is a subset of HEAD" property and direct the agent to confirm via `git status` rather than trusting `git clean`.

4. **System-reminder notification noise during wipe-and-restore**. The generator's reflection notes 8 "modified" notifications fired during `git checkout HEAD -- context/praxis` (the scaffold files being overwritten by the richer HEAD content). Not a correctness issue, but it introduces cognitive friction during verification. No prompt fix available for this one — it is a harness-level observation.

#### Effective Patterns

- Both generator and evaluator ran the primary `rg --pcre2` sweep correctly first attempt. The static-context file (`generator/phase-8-expected-surface.md`) embedding the authoritative pattern worked as designed.
- Both agents reached the four anchor routing files on first attempt. The path discipline established by earlier phases carried forward cleanly.
- The documentation step had zero friction: three Edit calls, one Write, no retries. The simple `last_session + 1` calculation and the template-matching session structure are well-sized for a haiku agent.
- Reading prior-phase handoffs to resolve the sweep hit was a single-call lookup. The handoff-as-runtime-context pattern is working.

#### Prompt Improvement Recommendations

1. **`generator/prompt.md` (far-8-1) — add iteration-1 fallback when no evaluator-result exists**. One-sentence addition after the "Read the evaluator-result handoff from the current iteration" instruction: "If no evaluator-result handoff exists yet (iteration 1 in a generator-first pipeline), run the four sub-phases directly as described in the evaluator prompt." Source: `process-reflection-generator.md` suggestions list. This is a targeted patch that unblocks the next time a similar inversion occurs.

2. **`generator/phase-8-expected-surface.md` — annotate the decay-audit rg command with output-size guidance**. Add a bracketed note after the command: "[Output may exceed 40 KB on projects with large archived-spec corpora. If the tool returns a saved-file path, read the full file rather than relying on the inline preview.]" Sources: both generator and evaluator process reflections.

3. **`evaluator/prompt.md` (far-8-1) — document the `git clean -fd` permission constraint and the fallback verification path**. Add to the Phase 1a Step 5 (restore) instruction: "The `git clean -fd` portion of the restore command may be denied by agent permission policy when the agent itself created untracked files. Because the init seed set is a strict subset of the HEAD tree, `git checkout HEAD -- context/praxis` alone is sufficient — verify cleanliness via `git status -- context/praxis` rather than relying on `git clean`." Source: `process-reflection-evaluator.md`.

These are all Phase-8-specific files and the spec is still active; they can be applied in Phase 9 or carried as advisory notes for post-spec template backporting.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**far-8-1 prescribed**: `out-of-scope-validation`, `handoff-runtime-read`.

**Generator self-reported (generator-result-1.md "Lessons applied")**:
- `out-of-scope-validation`: applied to the `skill-implementation.md:33` sweep hit — checked documented preserves (Phase 1 handoffs) before treating as a leak.
- `handoff-runtime-read`: applied by re-reading Phase 1's generator-result-1.md before classifying the sweep hit.

**Documentation self-reported (session-018.md)**: Both lessons applied, consistent with generator narrative.

**Code evidence**:
- No remediation commits were produced by the generator; the working tree remained clean after Phase 1a restoration. This is consistent with both lessons being applied as boundary enforcers (prevented false fixes) rather than as directives for content changes.
- The generator's process reflection confirms the `Read .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-1.md` call happened and immediately surfaced the documented-preserve classification. `handoff-runtime-read` is genuinely applied.
- `out-of-scope-validation` is applied in a broader "don't fix what's pre-documented as intentional" sense than the lesson's core "don't pass a blocked test as PASS" framing. Defensible but slightly overloaded (see L1 above).

**Verdict**: Both prescribed lessons were genuinely applied. No contradictions between prescription, self-report, and code evidence.

### Suggested Actions

**A1 — Summary rewrite candidate for `out-of-scope-validation`** (Low priority)

The current summary is focused on "blocked tests must FAIL, not pass-with-caveat." Phase 8 used the lesson as "don't remediate what prior phases documented as intentional." Both are valid boundary behaviours, but the summary does not gesture at the second usage. Options:

- Rewrite the summary to cover both: "Do not paper over blockers (pass-with-caveat) and do not remediate past documented intentional preserves — both are silent-deviation failures."
- Keep the summary focused on the primary case and split off a new lesson (`documented-preserves-are-not-findings`, weight 2) carrying the secondary usage.

Neither option is strictly required. The phase did not misapply the lesson; the finding is about lesson-library coherence rather than Phase 8 behaviour. Deferred to post-spec `compact-lessons`.

**A2 — No weight adjustment recommended for Phase 8's prescribed lessons**

`handoff-runtime-read` (weight 2) was applied once in Phase 8 and once in Phase 4 generators earlier in this spec — a third application would meet the promotion-to-3 threshold, but it has only been cited once this phase. Hold at 2 for now.

`out-of-scope-validation` (weight 4, core) was applied usefully in Phase 8 as a boundary enforcer. Core weight is appropriate; no change.

**A3 — No new lessons required specifically from Phase 8's evidence**

Phase 8 is a reality-test phase; it does not itself generate new cross-cutting lessons. The process-design observation about the pipeline-order inversion belongs to the template catalogue (Section 3), not the lessons library — lessons capture cross-spec patterns while the inversion is a one-template-composition issue.

**A4 — No deprecations or merges suggested by Phase 8's evidence**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**far-8-1 task design assessment**:

- **Prompt effectiveness**: High. The four-sub-phase structure, the evaluator-first framing, and the explicit no-op path in the generator prompt all worked as designed. The generator produced a no-op handoff (correct); the evaluator produced a complete four-sub-phase verdict with verbatim evidence (correct); the documentation step cleanly recorded the session plus the out-of-band MEMORY.md fix.

- **Prompt issues**: One specific friction, already captured above — the evaluator-first prompt framing combined with a generator-first pipeline order in `index.yaml` created a runtime discovery moment. The generator handled it gracefully (re-read the evaluator prompt and ran the sub-phases) but this is recoverable-by-context rather than recoverable-by-design. A catalogue entry formalising the pattern would prevent the next occurrence.

- **Template catalogue usage**: The composition pulled from three places — structural backbone from `generator/general.md` with task-specific sections stripped, evaluator-first framing borrowed from Phase 5's far-5-1, and Phase 1 of `evaluator/prompt.md` rewritten as four task-specific sub-phases. This composition worked but required bespoke authoring per the six-entry customisations list in the manifest. The customisations are substantial enough that two of them (evaluator-first framing inside standard pipeline; Phase 1 sub-phase replacement for migration/validation tasks) meet the "named twice across a spec" threshold and become catalogue candidates.

- **Validations accuracy**: The empty validations array was correct. The four sub-phases replaced what the standard validations would have covered, and the validations array is the wrong home for bespoke, spec-specific checks. No changes suggested.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| far-8-1 | `templates/base/standard-pipeline.yaml` | 6 | (1) evaluator-first semantics embedded in prompts; (2) generator template stripped of runtime-code sections; (3) evaluator Phase 1 rewritten as four task-specific sub-phases, Phase 2 browser-testing stripped; (4) static context file `generator/phase-8-expected-surface.md` embedding seed-set manifest + grep pattern; (5) empty validations array; (6) documentation template left as `standard.md` default |
| far-8-review (this task) | `templates/base/single-step.yaml` (implicit — review pipelines are single-agent) | 0 substantive deviations from `review/phase-review.md` | Prompt adds Phase-8-specific focus areas (sub-phase evidence capture, decay-audit classification fidelity, simulation-lossiness acknowledgement, scope-containment, assumption-log A1 update). These are additions, not replacements — the core template structure is preserved. |

### Pattern Observations

- **Customisation candidates** (templates/prompts needed customisation in 2+ tasks across this spec):
  - **Evaluator-first framing inside standard pipeline**: used in Phase 5 (far-5-1) and Phase 8 (far-8-1). Named twice in one spec → meets the "pattern, not accident" threshold. Candidate for catalogue entry (see R1 below).
  - **Phase 1 mechanical-check replacement with task-specific sub-phases**: used in Phase 5 (empty-target exercise) and Phase 8 (four-sub-phase validation). Also named twice → candidate (see R2).
  - **Static context file for copy-paste-critical patterns (grep sweeps, seed-set manifests)**: used in Phase 1, Phase 5, and Phase 8. Three times → strong candidate (see R3).

- **Context removal candidates**: None. The context files in far-8-1 (`phase-8-expected-surface.md`) were used by both the generator and the evaluator.

- **Optional step candidates**: None identified at this phase. The documentation step ran successfully; the generator step was technically a no-op but deliberately kept as non-optional to ensure the four sub-phases re-ran under evaluator discipline if the evaluator had not already run them.

- **Handoff format candidates**: None. Handoff artefacts were parseable by downstream agents (documentation consumed both generator and evaluator results without friction).

### Specific Recommendations

**Recommendation R1 — Formalise "evaluator-first framing inside standard pipeline" as a catalogue entry** (priority: medium)

- **Template**: `.claude/templates/composition-diagram.md` (catalogue index) and a new `.claude/templates/base/evaluator-first-pipeline.yaml` variant.
- **Change**: Document the pattern explicitly: a standard pipeline where the evaluator runs first and the generator is a conditional remediator. Specify two implementations: (a) use a variant `base/evaluator-first-pipeline.yaml` that places the evaluator as step 1 in the pipeline definition; or (b) keep the standard pipeline but explicitly reorder steps in the task's `index.yaml` (`pipeline: [evaluator, generator, documentation]`). Add a third alternative: "If keeping generator-first ordering, the generator prompt must include an iteration-1 fallback explicitly stating that the four-sub-phase evaluator work happens generator-side when no evaluator-result exists yet."
- **Evidence**: far-5-1 and far-8-1 both used evaluator-first semantics in prompts; far-8-1's `index.yaml` placed the generator first, causing the runtime discovery moment captured in `process-reflection-generator.md`.
- **Rationale**: The pattern has recurred twice in one spec. Without catalogue codification, future tasks will re-derive the composition and re-encounter the inversion risk.

**Recommendation R2 — Add a section to `evaluator/prompt.md` on Phase 1 replacement for migration/validation tasks** (priority: medium)

- **Template**: `.claude/templates/evaluator/prompt.md`.
- **Change**: Add a subsection titled "Phase 1 replacement for migration/validation tasks" after the standard Phase 1 (type-check, lint, test, build) section. Describe the substitution: "For tasks where type-check / lint / test / build do not apply (e.g., markdown/YAML migration surface, init-route validation, end-to-end trace), replace Phase 1 mechanical checks with 2–4 task-specific sub-phases. Each sub-phase must include: a concrete runbook with exact commands, a findings format (verdict + verbatim evidence, not summary), and an explicit simulation-lossiness or scope-containment acknowledgement where applicable."
- **Evidence**: far-5-1 and far-8-1 both performed this substitution. Both produced clean, verifiable evaluator handoffs, but the substitution pattern was re-derived each time.
- **Rationale**: Two tasks is the threshold for catalogue uplift. The substitution is structural and well-understood — codifying it removes authoring friction and reduces the risk of a third task doing it inconsistently.

**Recommendation R3 — Add static-context-file guidance for copy-paste-critical patterns** (priority: medium)

- **Template**: `.claude/templates/generator/general.md` (or a new dedicated context-authoring guide).
- **Change**: Add a section titled "When to create a static context file": "If a task prompt references a regex, seed-set manifest, directory map, or other copy-paste-critical literal that is more than 2 lines or contains metacharacters, extract it into a static context file under the task's `generator/` (or `evaluator/`) directory and reference by path. Prompt prose is transcription-lossy for PCRE patterns, sha256 hashes, and structured manifests; a static file carries signal the prose alone cannot."
- **Evidence**: Phase 1 used a static context file for the 12-family rewrite pattern; Phase 5 used one for the seed-set manifest; Phase 8 used `generator/phase-8-expected-surface.md` for the authoritative grep pattern and the seed-set shape. Three tasks in one spec.
- **Rationale**: The pattern has recurred three times without a catalogue entry. Codifying it both shortens future authoring and prevents the class of bug where a prompt-embedded PCRE loses its negative look-ahead in transit.

**Recommendation R4 — Add iteration-1 fallback guidance to `generator/general.md`** (priority: low)

- **Template**: `.claude/templates/generator/general.md`.
- **Change**: In the "Read the evaluator-result handoff from the current iteration" section, add: "If no evaluator-result handoff exists yet (iteration 1 in a generator-first pipeline with evaluator-first semantics, or any case where the evaluator step has not produced output), fall back to running the checks described in the evaluator prompt directly before proceeding with remediation. Record this fallback path in Deviations."
- **Evidence**: `tasks/far-8-1/handoffs/process-reflection-generator.md` flags this as the top friction item of the phase.
- **Rationale**: Low priority because R1 (explicit pipeline-order guidance) would obviate the need if adopted. Keep as fallback hardening in case R1 is not acted on.

---

## Recommendation: APPROVE

**Rationale**: Phase 8 validated the migration cleanly. All four mechanical sub-phases passed with verbatim evidence. The scope-containment check confirmed zero drift in `frameworks/` or `context/praxis/`. The single Medium finding (Q1 — MEMORY.md stale paths) was out of spec scope, was remediated out-of-band with user approval, and is honestly recorded in session-018. The simulation-lossiness of the Phase 1c routing traversal is explicitly acknowledged and appropriately limits the A1 claim to "Partially validated" rather than "Validated". All validation commands (type-check, lint, tests, build) pass.

The pipeline-order inversion in `far-8-1/index.yaml` (M1) and the `out-of-scope-validation` lesson overload observation (L1) are process-catalogue signals, not Phase 8 content defects. They belong to Section 3 (Template Catalogue Recommendations) and can be actioned in Phase 9 or as post-spec template backports — neither requires a Phase 8 remediation commit.

**Assumption Validation Log update applied during review**: A1 advanced from "Pending" to "Partially validated (Phase 8)" with the evidence-based-vs-live-session caveat recorded in the Outcome column. This edit lands in `.claude/specs/frameworks-and-routes/spec.md` as part of the review step.

Phase 8 is complete. Phase 9 (backport spec-authored lessons and templates) can proceed.
