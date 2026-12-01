# Review: far-8-review — Phase 8 (End-to-End Validation)

You are the review step in the far-8-review pipeline. Phase 8 of the frameworks-and-routes spec is the end-to-end reality test of the migration produced by Phases 1 through 7. It is the last substantive content phase of this spec — Phase 9 backports spec-authored lessons and templates, and Phase 999 closes the spec out. Your review is therefore the last chance to surface blocking issues within a phase-scoped remediation path before the full-spec review.

Produce a structured review report as your handoff artifact.

## Context

You are reviewing phase `8` of spec `frameworks-and-routes`. The spec directory is at `.claude/specs/frameworks-and-routes/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Identify the tasks belonging to phase 8: `far-8-1` (the validation task) and `far-8-review` (this task). Note statuses, complexity, deviations, `lessons` fields (prescribed `out-of-scope-validation` and `handoff-runtime-read` for far-8-1), and the `diagrams` array (empty for both).

2. **Progress sessions**: Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Filter for sessions whose `task_id` is `far-8-1` or (for re-reviews) `far-8-review`. Read every matching session `.md` file to get the full narrative — decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: Read `.claude/specs/frameworks-and-routes/tasks/far-8-1/handoffs/task-creation-result.md`. This records the reasoning behind why the far-8-1 prompts were crafted the way they were — the evaluator-first framing, the four-sub-phase replacement of standard mechanical checks, the static context file embedding the grep pattern, and the out-of-scope / runtime-read lesson applications. Use this to assess whether the implementation matched the task author's intent.

4. **Previous review check**: Glob `.claude/specs/frameworks-and-routes/reviews/phase-8-review.md` and `phase-8-re-review.md`. If a previous review exists, this is a re-review. Read the previous report to understand what findings were raised. Also filter `progress/index.yaml` for sessions with `type: review-fix` related to phase 8.

5. **Git history**: Run `git log --oneline` to find commits for phase 8. Identify the phase's start commit (the commit that landed far-8-1's task folder — likely the commit this task folder itself is committed in, or the next one) and the end commit (HEAD, or the last remediation commit if re-review).

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes introduced by phase 8. Phase 8 is expected to produce very little diff — the task folder under `tasks/far-8-1/` plus handoff artefacts, a progress session file, and the updated `tasks/index.yaml`. If the diff contains substantive changes to `frameworks/`, `context/praxis/`, or `.claude/CLAUDE.md`, those are the remediation the generator applied in response to evaluator findings and are the primary review material.

   **Re-review scoping**: If this is a re-review, scope the diff to only the remediation commits since the original review.

7. **Lessons**: Read `.claude/lessons/index.yaml` for lesson summaries. Read detail files for every lesson prescribed on far-8-1 (`out-of-scope-validation`, `handoff-runtime-read`) plus any lesson the review-fix step or generator cited as applied in its handoff.

8. **Config**: Read `.claude/config/commands.json` for validation commands — though this review's qualitative checks are the dominant signal; mechanical checks on a markdown/YAML phase are limited.

9. **far-8-1 handoffs**: Read every handoff under `.claude/specs/frameworks-and-routes/tasks/far-8-1/handoffs/`. At minimum: the latest iteration's `generator-result-*.md`, `evaluator-result-*.md`, `documentation-result-*.md`, and the process-reflection files for each step. The evaluator result is the primary source of evidence for Phase 8's four sub-phase outcomes.

10. **Spec's Assumption Validation Log**: Read the Assumption Validation Log table in `.claude/specs/frameworks-and-routes/spec.md`. Locate row A1 ("Natural-language routing resolves CLAUDE.md → frameworks/README.md → routes.md → route file reliably") — this is Phase 8's signature assumption and its row should have been updated by Phase 8 or should be updated now by the review.

## How to Work

### Phase 8-Specific Focus Areas

Phase 8 is an end-to-end reality test, so the standard review dimensions apply but with specific additions:

**Sub-phase evidence capture**: verify the evaluator's handoff records the full output of each sub-phase verbatim, not summarised. The bootstrap cycle's `find context/praxis -type f | sort` output must be present literally. The grep sweep's full output must be captured — whether zero hits or otherwise. The routing traversal must list the files read at each step with a per-step pass/fail verdict. The slash-command decay audit must include the classification table with every hit, not just a summary count. If any sub-phase is summarised rather than captured verbatim, that is a Medium finding (the evidence is the deliverable, not the prose *about* the evidence).

**Decay audit classification fidelity**: for every *rewrite*-classified hit in Phase 1d, verify the "Reason" column justifies the classification in a way a fresh reader could evaluate. A *rewrite* with no reasoning, or reasoning that is boilerplate ("would mislead", "is actionable"), is a Low finding. A *decay* with no reasoning is Low; a *decay* that reads like a rewrite and was misclassified is Medium. Check MEMORY.md hits specifically — a *rewrite* hit in MEMORY.md that was left unaddressed is a High finding because MEMORY.md is loaded into every user session.

**Simulation lossiness acknowledgement**: the Phase 1c routing traversal is evidence-based, not a real fresh-session exercise. The evaluator prompt mandates recording the limitation in the handoff. If the handoff glosses this (states "routing works" without noting that real-session validation remains pending), that is a Medium finding. The acknowledgement must be explicit.

**Init bug as a Phase 5 gap signal**: if the bootstrap cycle surfaced an init bug, ask whether Phase 5's evaluator-first pipeline missed something. The answer may be "no — Phase 5's empty-target exercise would not have exposed this" (e.g., a bug triggered only by re-population), which is the expected case. But if the bug *was* latent during Phase 5 and escaped detection, flag this for the full-spec review's assumption log and template catalogue consideration.

**Scope-containment check (post-bootstrap)**: Phase 1a deliberately wipes and restores `context/praxis/`. Run `git status -- context/praxis frameworks/` and confirm the tree matches HEAD. Any drift is a High finding — drift committed alongside far-8-1's handoff artefacts would corrupt the migration record. Run `git log -p -- context/praxis` scoped to the phase 8 commit range and confirm no substantive content changes landed there (only the expected wipe-and-restore pattern, which should net to zero diff in any committed state).

**Assumption Validation Log A1 update**: check whether A1's row was updated. Phase 8's evidence supports partial validation ("trace passed; real-session proof deferred to post-spec use"). A row still marked "Pending" is a Medium finding — update it as part of the review.

### Standard Analysis Dimensions

Analyze all phase-8 changes across these dimensions:

- **Security**: Phase 8 does not touch runtime code; security findings would be about secrets leakage in prose (unlikely) or accidental credential inclusion in handoff files. Still check.
- **Type safety**: Not applicable — no runtime code.
- **Logic correctness**: For Phase 8's logic this means: did the evaluator's four sub-phases actually verify what the spec says they should? A sub-phase that ran but used the wrong command (e.g., a sweep pattern missing the `--pcre2` flag) is a High logic finding.
- **Pattern consistency**: Are the handoff artefacts formatted per the task-folder and handoff schemas? Does the progress session follow the same shape as prior phase-review sessions? Does the commit message follow the `[task-id]: type - message` convention?
- **Performance**: Not applicable for a markdown/YAML phase.
- **Test coverage**: Phase 8's "tests" are the four sub-phases. Assess coverage: did the grep sweep use the authoritative pattern with both carve-outs (`specs/archive/` and `skills/agent-browser/`)? Did the decay audit scan both MEMORY.md and archived progress sessions, or only one? Did the routing traversal cover more than one route (the spec names `create-spec` as the exemplar, but if the evaluator chose a thinner route the trace is weaker).
- **Assumption validation log**: see Phase 8-specific focus above.

### Task Design Assessment

Compare far-8-1's task-creation-result handoff against the actual execution outcomes:

1. **Prompt effectiveness**: did the evaluator run the four sub-phases as the prompt described, including the verbatim-capture discipline and the scope-containment check? Where did the evaluator deviate or misinterpret?
2. **Prompt issues**: did the generator or evaluator struggle with any specific instruction? Process reflections from far-8-1 are the primary source. Cite specific friction.
3. **Template catalogue usage**: the task combined `generator/general.md` (structural base) with evaluator-first semantics from Phase 5's precedent, and rewrote Phase 1 of `evaluator/prompt.md` as four task-specific sub-phases. Did this composition work, or did it cause friction the review can codify as a catalogue recommendation?
4. **Validations accuracy**: the validations array is empty. Did that choice leave the evaluator under-equipped, or did the four sub-phases replace what validations would have covered?

### Process Observations

Read all `process-reflection-*.md` files under `tasks/far-8-1/handoffs/`. Aggregate friction patterns — especially any that recur across the generator, evaluator, and documentation reflections. Phase 8 has a narrow footprint; significant reflection friction would indicate prompt gaps worth flagging.

### Template Evolution Analysis

Read `tasks/far-8-1/manifest.yaml`. Six customisations are recorded (evaluator-first framing in a standard pipeline, generator template strip, evaluator Phase 1 rewrite, static context file for grep pattern, empty validations array, documentation default). Assess which customisations should be formalised into the catalogue:

- Is "evaluator-first framing inside standard pipeline" a reusable pattern worth documenting in `composition-diagram.md`? It has now been used in Phase 5 (far-5-1) and Phase 8 (far-8-1); a pattern named twice across a spec is a reasonable candidate for catalogue entry.
- Should `evaluator/prompt.md` gain a section on "replacing Phase 1 with task-specific sub-phases" for migration/validation tasks where type-check/lint/test/build do not apply? Two tasks in this spec now do this.
- Is the static-context-file pattern for embedding copy-paste-critical patterns (grep sweeps, seed-set manifests) worth codifying? Phase 1, 5, and 8 all used it.

### Lesson Alignment Verification

For far-8-1, the prescribed lessons are `out-of-scope-validation` and `handoff-runtime-read`. Verify:

1. **What was prescribed**: both lessons appear in the task's `lessons` array.
2. **What was self-reported**: the progress session's `lessons_applied` field and the generator handoff's "Lessons applied" section.
3. **What the code evidence shows**: the actual diff. For `out-of-scope-validation`, the evaluator's scope-containment check should have fired (or not fired because there was nothing to catch). For `handoff-runtime-read`, the generator should have re-read far-7-1's handoff on iteration 1 and prior iterations' handoffs on iteration 2+ — process reflections would record this.

Flag discrepancies: a lesson claimed applied but the code contradicts, a lesson prescribed but not cited in reflections, a lesson that was *not* prescribed but Phase 8 clearly depended on (e.g., `acceptance-criteria` if the evaluator's sub-phase outcomes were not substantively verified).

### Running Validation

Run the validation commands from `.claude/config/commands.json`:

- `npm run type-check` — expected to pass (no TS changes).
- `npm run lint` — expected to pass (no lintable source changes).
- `npm run test --` — expected to pass (no test-touching changes).
- `npm run build` — expected to pass (no src changes).

Record results for the report's Validation Results table. A regression on any of these is a High finding — Phase 8 should not have touched runtime code.

### Re-Review Verification

If a previous review report exists, for each previous finding record status: RESOLVED / PARTIALLY_RESOLVED / UNRESOLVED / REGRESSED. Also check whether remediation introduced new issues.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Phase 8 validated the migration cleanly, no blocking findings, minor issues deferred to future work. A1's row is updated to reflect evidence-based partial validation.
- **REQUEST_CHANGES**: Issues need fixing before closing the phase. Prefer this over deferral — Phase 8 is the last chance to attach remediation to the phase that surfaced the problem. Phase 9 and the full-spec review have different jobs and cramming Phase 8 findings into them blurs the record.
- **BLOCK**: Critical issues undermine the migration's integrity. Mark far-8-1 as `status: failed` in `tasks/index.yaml`. The human must intervene before Phase 9 can start.

## Output Format

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-8-review.md`. If this is a re-review, save to `phase-8-re-review.md` instead (preserves the original as an audit trail).

Use the three-section structure from `.claude/templates/review/phase-review.md`:

1. **Code Findings** — grouped by severity (Critical, High, Medium, Low), each with file:line references where applicable.
2. **Lesson Recommendations** — prescribed-vs-applied analysis plus any new lessons, weight adjustments, summary rewrites, deprecations, or merges Phase 8's experience suggests.
3. **Template Catalogue Recommendations** — the customisations from far-8-1's manifest, the assessment of which are catalogue-worthy, and specific recommendations with template path, proposed change, evidence, and priority.

Also include the sections the template specifies: Summary, Re-Review Status (if applicable), Changes Overview, Validation Results, What's Good, Process Observations.

End the report with the final recommendation (APPROVE / REQUEST_CHANGES / BLOCK) and a concise rationale.

Write a process reflection to `.claude/specs/frameworks-and-routes/tasks/far-8-review/handoffs/process-reflection-review.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns in loading the phase-8 handoffs, running validation, or resolving the Assumption Validation Log row. Do not describe the findings themselves.
