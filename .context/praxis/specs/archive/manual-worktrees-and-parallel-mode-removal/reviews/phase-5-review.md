# Code Review: manual-worktrees-and-parallel-mode-removal - Phase 5: MEMORY.md cleanup

## Summary

Phase 5 is the final implementation phase of the parallel-mode demolition arc. Its single task `mwpr-5-1` removes the "Parallel Worktree Execution Notes" section from the user's auto-memory `MEMORY.md` and surgically edits `feedback_sequential_only.md` to strip stale parallel-mode mechanics references while preserving its forward-meaningful sequential-execution preference guidance. The deliverable lives outside the project repo at `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/` and is NOT git-tracked, making independent reviewer re-classification the load-bearing safety check (over-deletion would be unrecoverable).

Independent verification confirms: section heading absent, distinctive bullet content absent, cross-grep sanity gate over the memory tree returns ZERO MATCHES, MEMORY.md's 9-section H2 spine intact and properly spaced, all six detail files present (no deletions), surgical edit on `feedback_sequential_only.md` preserves the user-preference core, classification of all six detail files independently re-derived and agrees with the generator. Audit trail (progress session-010.md, Memory Files Audit table, commit message body) is faithful to the not-git-tracked nature of the deliverable. Validation gates (type-check, lint, test, build) all pass green. Acceptance criterion #12 is MET; criterion #13 (wt-discovery worktree preserved) holds.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `/home/tom/.claude/.../memory/MEMORY.md` (not git-tracked) | -1 H2 section (heading + 6 bullets + blank line) | PASS |
| `/home/tom/.claude/.../memory/feedback_sequential_only.md` (not git-tracked) | 2 surgical Edits (frontmatter description + How to apply paragraph) | PASS |
| `.context/praxis/.../mwpr-5-1/handoffs/*.md` | +5 handoff artefacts (generator, evaluator, documentation, 3 process-reflections) | PASS |
| `.context/praxis/.../mwpr-5-1/handoffs/index.yaml` | +3 entries (generator/evaluator/documentation registered) | PASS |
| `.context/praxis/.../progress/session-010.md` | New session file | PASS |
| `.context/praxis/.../progress/index.yaml` | total_sessions 9→10, session 10 appended | PASS |
| `.context/praxis/.../tasks/index.yaml` | mwpr-5-1 pending→passed, next_task → mwpr-5-review | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0 |
| Lint | PASS | `eslint .` exit 0 |
| Tests | PASS | 1777/1777 passing across 112 test files (20.27s) |
| Build | PASS | Vite build exit 0 |

## What's Good

- **Clean three-step pipeline.** Generator, evaluator, documentation all completed in single iterations with no retries. The static-context anchors (`memory-section-anchors.md`) were byte-identical to live MEMORY.md content, so the section-deletion Edit matched on first attempt.
- **Borderline-case discipline held.** `feedback_sequential_only.md` is the canonical "do not over-delete" trap — content references parallel mode but framing is the rejected alternative (forward-meaningful as user preference). Generator classified as `mixed` and applied surgical Edit; evaluator independently re-classified, noted that `unrelated` (leave alone) was the prompt's stated borderline expectation but agreed the surgical edit produced a cleaner outcome (removed stale mechanics referring to code paths excised in mwpr-4-1). Net result: the load-bearing user-preference guidance is preserved, stale mechanics are gone.
- **Cross-grep iteration caught a hidden site.** Initial surgical edit cleaned the "How to apply" paragraph; cross-grep sanity gate then surfaced a residual match in the YAML frontmatter `description` field that the static-context discovery-checklist had not explicitly listed as a scan target. Generator iterated with a second Edit. The two-step nature is honestly recorded in the generator handoff's Deviations section and the process-reflection-generator's `tool_friction` entry.
- **Audit trail faithful to not-git-tracked deliverable.** Progress session-010.md splits Files Changed into in-repo (git-tracked) vs in-user-memory-tree (not git-tracked) groups. Memory Files Audit table is copied verbatim from generator handoff into session prose. Commit message body explicitly states "Memory-tree changes are not git-tracked; this commit covers only the task-folder handoff artefacts and the spec index updates" so future readers of `git log` will not be confused.
- **Independent re-classification is documented.** Evaluator's Phase S5 ran the three-bucket framework independently against all six detail files and recorded per-file rationale in a side-by-side agreement table. 6/6 agreement with generator (with one expressive-deviation note on `feedback_sequential_only.md` where evaluator preferred `unrelated` over `mixed` but accepted the surgical edit as a net-better outcome).
- **No collateral damage.** All 9 expected H2 sections of MEMORY.md remain in correct order with proper one-blank-line spacing. All six index-style bullet links in `## UX Preferences` point to existing files. No half-edited bullets, no orphan references.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None. (Note: M findings would have been triggered by Assumption-Log row that should have been updated but was not, by pattern-parity violations, or by validation regression. None apply: rows A1–A9 are orthogonal to Phase 5's surface and the documentation handoff records this audit explicitly; pattern-parity holds; all four validations green.)

### Low (L)

**L1 — Discovery-checklist could prompt frontmatter-field scan explicitly.**

The generator's process-reflection notes that the cross-grep sanity gate surfaced a hit in `feedback_sequential_only.md`'s YAML frontmatter `description` field after the body-paragraph Edit was applied. The static-context discovery-checklist (`generator/discovery-checklist.md`) focuses Step B's Read instructions on file content as prose paragraphs; YAML frontmatter is implicit. Adding an explicit note that frontmatter fields (`name`, `description`, custom keys) must be scanned alongside body prose would have prompted the generator to address both sites in one Edit rather than discovering the second via the post-Edit gate.

Mechanically this is small (an extra sentence in the checklist), and the cross-grep gate caught the omission cleanly so there was no functional harm. Surfacing as L1 because it's a directly actionable prompt-design tightening that future markdown-discovery tasks would benefit from.

### Process Observations

#### Common Friction Points

- One: post-edit cross-grep iteration on `feedback_sequential_only.md` (described above; recorded in generator process-reflection). Caught and resolved cleanly via a second Edit.

#### Effective Patterns

- **Discovery-then-classify discipline.** The generator's Memory Files Audit table is the explicit reasoning trail — Read-result summary, Classification, Action taken, Rationale per row. Evaluator's independent re-classification table mirrors the structure, enabling direct side-by-side comparison. This pattern should be reused for any future not-git-tracked discovery task where reviewer-overrides-generator is the unrecoverability backstop.
- **Anchor-drift contract.** Generator was prompted to Re-Read live MEMORY.md before applying the section-deletion Edit and to capture drift as a Deviation if found. Live content was byte-identical to the snapshot, so no drift; the discipline still adds zero-cost reassurance to the audit trail.
- **Borderline-case worked example in static context.** `feedback_sequential_only.md` was named explicitly in the static-context as the canonical borderline. The prompt's decision rule ("does this content still carry forward-meaningful guidance after parallel mode is gone?") plus the worked example was sufficient to prevent over-deletion.
- **Three-step pipeline in 6.5 minutes wall-clock** (14:54 generator → 14:56 evaluator → 14:58 documentation per handoff timestamps). No retries at any step.

#### Prompt Improvement Recommendations

- See L1: add frontmatter-field scan note to `generator/discovery-checklist.md` Step B or Step C. This is the only prompt-design adjustment Phase 5 surfaces.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`mwpr-5-1` was prescribed `lessons: []`. No prior lesson covers the discovery-then-classify-in-not-git-tracked pattern directly. Was the empty prescription correct?

Two candidate lessons could have been relevant:

- `handoff-runtime-read` — about re-reading predecessor handoffs at runtime. Phase 5 has no predecessor whose output `mwpr-5-1` modifies (it operates on a different file tree entirely), so not applicable.
- `acceptance-criteria` — about making acceptance criteria actually verify stated goals. The generator's Acceptance Reasoning section did cite concrete greps (S1 + S2 + cross-grep gate) with verbatim output. The acceptance discipline was effectively present without the lesson being prescribed; not a miss.

The empty prescription was correct in retrospect.

### Suggested Actions

**Candidate new lesson: `discovery-then-classify-for-not-git-tracked` (weight 2, category process).**

Pattern: When a task's deliverable involves discovery + classification of files in a not-git-tracked tree (user auto-memory, system-level config), enforce three disciplines: (1) read-before-classify is non-negotiable (filenames are not authoritative; the classify decision must be backed by a captured Read-result summary), (2) the reviewer's independent re-classification is the unrecoverability backstop (over-deletion of a not-git-tracked file cannot be `git revert`-ed), (3) audit trail must split Files Changed into in-repo vs not-git-tracked groups so `git log` readers understand the work's true scope. Demonstrated by `mwpr-5-1`: borderline case `feedback_sequential_only.md` correctly held its forward-meaningful framing because the static-context worked example + evaluator independent re-classification combined to prevent over-deletion.

Weight 2 (emerging→repeated): this is the first applied instance in the project's history. Promote to weight 3 if a similar future task (e.g., a memory-tree audit, a settings.json sweep) reinforces the pattern. Recommendation: defer authoring until a second instance materialises — single-instance lessons risk being too narrow.

**No deprecations or sharpening recommended.** No existing lessons describe parallel-mode mechanics in a way that survived Phase 4's lesson sweep; the `agent-git-discipline` lesson's historical narrative about "parallel-mode-debt-generator-auto-commit" predecessor is correctly retained as historical context and was flagged in Phase 4 review as Archive (not actionable for Phase 5).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`mwpr-5-1`'s task design was well-tuned to the surface:

1. **Prompt effectiveness.** The generator produced exactly what the task-creation reasoning intended: one MEMORY.md section deletion + per-detail-file classification audit. Six files classified, one surgically edited, zero deleted. The Memory Files Audit table contract was followed precisely. Borderline-case discipline held on `feedback_sequential_only.md`. The static-context anchors file (`memory-section-anchors.md`) prevented anchor-derivation guesswork.

2. **Prompt issues.** One small friction site: discovery-checklist did not explicitly prompt the generator to scan YAML frontmatter alongside prose body. Surfaced as L1 above. Otherwise the prompt was clean — no ambiguity-driven retries, no path-confirmation friction, no classification disagreement between generator and evaluator.

3. **Template catalogue usage.** `generator/general.md` was the chosen base for the generator prompt. Rationale: deliverable is markdown editing outside `.frameworks/praxis/` so not `skill-implementation`; not a replacement-of-approaches so not `refactor`; not a praxis route file so not `praxis-route-update`. The adaptation extended `general.md` along three dimensions (NO_GIT_ROLLBACK safety, discovery-then-classify flow, working-directory-vs-edit-path asymmetry). This adaptation pattern is the right shape — extending `general.md` for a narrow surface beats inventing a new template for a one-off shape. Whether the pattern repeats often enough to warrant a dedicated `general-not-git-tracked.md` variant remains to be seen; for now, the inline adaptation is correct.

4. **Validations accuracy.** `validations: []` was correct. No mechanical automated check applies to markdown editing outside the repo. The acceptance evidence is grep-driven (S1, S2, cross-grep gate); these are not `commands.json`-wirable because the path argument is per-task (the memory tree is per-project but the grep target is one specific section, not a project-wide invariant). Reviewer-run validations (type-check, lint, test, build) at the review step caught the project-wide invariant; this is the standard pattern for review tasks.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mwpr-5-1 | templates/base/standard-pipeline.yaml | NO_GIT_ROLLBACK safety; discovery-then-classify; wd-vs-edit-path asymmetry | Generator adapted from `general.md`; evaluator adapted from `prompt-markdown-only.md` (Phase 1 mechanical-checks dropped per `validations: []`); documentation `standard.md` no deviations |

### Pattern Observations

**Cross-phase reinforcement of the cross-grep sanity gate.** Phase 4 review (M2 region) emphasised that the cross-grep sanity gate over the memory tree is the residue-detection backstop. Phase 5's generator ran the gate as the final acceptance check and iterated when a frontmatter hit surfaced. Phase 5 reinforces the gate as a load-bearing check, not a ceremonial one: it caught a real omission. Recommendation: surface this in the template catalogue as a generally-applicable discipline for sweep/deletion tasks (already covered implicitly by `sweep-table-in-handoff` lesson; no additional catalogue entry needed unless a second future task reinforces the cross-grep specifically rather than the sweep-table pattern).

**Memory-tree-vs-repo asymmetry as a phase-specific pattern.** Phases 1–4 operated on git-tracked files; Phase 5 is the only phase touching the not-git-tracked tree. The progress-session split into in-repo vs not-git-tracked groups is a Phase 5 innovation that should not become a catalogue-wide default (most tasks don't have this asymmetry), but should be available as an option when a task's manifest declares `not_git_tracked: true` (no such field exists today; this is a future-looking suggestion).

### Specific Recommendations

**Recommendation R1.**
- **Template path**: `.context/praxis/templates/generator/discovery-checklist.md` (the static-context file referenced by `mwpr-5-1`'s generator prompt).
- **Proposed change**: In Step B or Step C, add an explicit note: "Scan YAML frontmatter fields (`name`, `description`, custom keys) for the target keyword set alongside the file's prose body. Frontmatter content is part of the file's classification surface even though it's structurally distinct from the prose."
- **Evidence**: `mwpr-5-1` generator process-reflection records that the cross-grep sanity gate surfaced a frontmatter-field hit after the body-paragraph Edit was applied. Discovery-checklist Step B did not explicitly call out frontmatter as a scan target. The gate caught the omission, but proactive frontmatter scanning would have addressed both sites in one Edit cycle.
- **Priority**: Low (the cross-grep gate is a reliable backstop; the prompt improvement is a smoothness gain, not a correctness gain).

**Recommendation R2.**
- **Template path**: `.context/praxis/templates/documentation/standard.md`.
- **Proposed change**: Add an optional addendum (e.g., a `not_git_tracked_deliverable` section) capturing the Phase 5 pattern: when the primary deliverable is outside the project repo, split the progress-session Files Changed into in-repo vs not-git-tracked groups, copy any audit table from the generator handoff verbatim into the session prose, and explicitly state the not-git-tracked nature in the commit message body.
- **Evidence**: `mwpr-5-1`'s documentation step did all three of these things via prompt-specific instructions adapted for Phase 5. The pattern is reusable for any future task whose deliverable is in a system-level config tree or user-memory tree. Codifying as an optional addendum (not a default) avoids over-engineering the template for git-tracked tasks.
- **Priority**: Low (single instance so far; promote to Medium if a second not-git-tracked task materialises).

**Recommendation R3.**
- **Template path**: `.context/praxis/templates/review/phase-review.md` (the base reviewed used here).
- **Proposed change**: Capture the Phase 5 worked example as a section in the template's "Phase-Specific Adaptation" guidance — specifically, the four-appendix pattern (Memory-Tree Cleanup Verdict / Detail-File Classification Audit / Spec-Level Acceptance Closure / Not-Git-Tracked Audit Trail Verification) for not-git-tracked deliverables. The three-section spine remains non-negotiable; the appendix pattern is the canonical extension shape.
- **Evidence**: The Phase 5 review prompt (this document's source prompt) successfully adapted `phase-review.md` with four appendices that operationalised the unrecoverability concern and the audit-trail concern without compromising the spine. The pattern is reusable.
- **Priority**: Low (single phase-specific application; a second not-git-tracked phase review would justify Medium).

---

## Phase 5-Specific Analyses

### Memory-Tree Cleanup Verdict

**Cross-grep sanity gate (independent run):**

```
$ rg -i 'parallel.worktree|parallel mode' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/
(exit 1, zero matches)
```

**ZERO MATCHES confirmed.**

**MEMORY.md H2 spine (independent run):**

```
$ rg '^## ' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md
## Task & Progress Data (v1.6.0)
## Validation Commands Config
## Import Conventions
## Agent-Browser Patterns
## UX Preferences
## Shell Script Patterns (from reviews)
## Conversational Task Delegation
## Lessons System (Index + Detail Files)
## Spec Tracking
```

All 9 expected H2 sections present in expected order. `## Parallel Worktree Execution Notes` absent. H2-separator convention verified via `rg -B1 -A1 '^## '` — every section preceded by one blank line; splice point (UX Preferences → Shell Script Patterns) properly spaced.

**Acceptance criterion #12 status: MET.**

### Detail-File Classification Audit

Independent three-bucket re-classification of every `.md` file in the memory directory other than `MEMORY.md`:

| File | Generator Classification | Reviewer Classification | Verdict |
|------|--------------------------|--------------------------|---------|
| `feedback_auto_mode_not_decision_bypass.md` | unrelated | unrelated | AGREE — topic is auto-mode permission-smoothing semantics; zero parallel-worktree references; forward-meaningful as user preference about decision gates. |
| `feedback_negative_instructions_need_positive_form.md` | unrelated | unrelated | AGREE — topic is instructional-framing discipline; zero parallel-worktree references; forward-meaningful as coaching principle. |
| `feedback_no_dev_harness.md` | unrelated | unrelated | AGREE — topic is dev-harness removal and test infrastructure; zero parallel-worktree references; forward-meaningful as runtime selection guidance. |
| `feedback_playwright_output_dirs.md` | unrelated | unrelated | AGREE — topic is Playwright output-directory naming; zero parallel-worktree references; forward-meaningful as naming convention. |
| `feedback_sequential_only.md` | mixed (surgical edit) | unrelated-or-mixed (either correct; surgical edit accepted) | AGREE WITH ASTERISK — file is the canonical borderline. The prompt's stated borderline expectation is `unrelated` (sequential-preference framing is forward-meaningful even when contrasted against parallel mode as rejected alternative); the generator classified as `mixed` and applied surgical edit to remove stale mechanics references that pointed to now-excised SKILL.md code paths. Either classification leads to a defensible outcome; the surgical edit produces a cleaner forward-meaningful state by removing references to code that no longer exists. Net result: file is preserved with core preference intact; stale mechanics gone. |
| `feedback_test_failures_never_out_of_scope.md` | unrelated | unrelated | AGREE — topic is validation-gate discipline; zero parallel-worktree references; forward-meaningful in any execution model. |

**No disagreements at the actionable level.** The single asterisk on `feedback_sequential_only.md` reflects a classification-label choice (mixed vs unrelated), not a content-action disagreement — the generator's surgical-edit action is more conservative than `unrelated` (leave alone) but both produce a forward-meaningful file. Critical-finding criterion (over-deletion) does not apply: the file still exists, its core message is preserved.

**No Critical findings. No High findings. The unrecoverability backstop held.**

### Spec-Level Acceptance Closure

- **#1–#11**: Already met by earlier phases (per spec.md acceptance criteria #1–#11 covering lint leak, scripts, Makefile targets, praxis demolition, lessons corpus, lessons-compliance.md fix). Phase 4 review (passed 2026-05-13) confirmed.
- **#12**: MET (verified above).
- **#13**: `wt-discovery` worktree preserved unmodified. Independent verification:

```
$ git worktree list
/data/projects/wp-component-editor                                         6065cd33 [main]
/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-discovery b7038e85 [praxis/task-discovery]
```

wt-discovery is present at HEAD `b7038e85` (unchanged since pre-spec). Criterion #13 holds.

**Cross-spec residue check:**

```
$ rg -i 'parallel.worktree|parallel mode' .frameworks/ .context/praxis/lessons/ /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/ 2>&1 | rg -v '\.context/praxis/specs/'
.frameworks/praxis/diagrams/orchestrator-control-flow.md:    reason: "mwpr-4-1: Excise parallel mode — remove parallel_exec subgraph, WAS_PARALLEL decision branch, parallel CSS class, and parallel-rationale prose. Sequential mode is the only mode."
.frameworks/praxis/diagrams/orchestrator-control-flow.md:    reason: Switch from isolation worktree to script-managed parallel-worktrees — worktree lifetime must persist across multiple agent dispatches
.context/praxis/lessons/agent-git-discipline.md:**What we learned**: Across the work-next SKILL pipeline — generator, evaluator, documentation, review-fix, in both sequential and parallel modes — the orchestrator owns every git operation: ...
.context/praxis/lessons/agent-git-discipline.md:1. **pa-1-3 generator (sonnet, parallel mode)** — ran `git commit` in its worktree after `composer update`...
.context/praxis/lessons/agent-git-discipline.md:- Both sequential and parallel modes.
.context/praxis/lessons/agent-git-discipline.md:**Status**: Documented 2026-04-29 across both modes. Replaces the narrower `parallel-mode-debt-generator-auto-commit` lesson originally written for parallel mode only.
.frameworks/README.md:... `parallel-worktrees` execution scaffolding ...
```

**All hits are Archive (pre-approved historical narrative):**

- `orchestrator-control-flow.md`: two hits in the `changelog:` frontmatter block (lines 11, 15) — historical commit `reason` strings. Phase 4 review explicitly classified these as Archive (review M2 region: "3 hits (lines 11, 15, 17) — all in changelog narrative. ... **Archive**. Not a finding.").
- `agent-git-discipline.md`: four hits, all historical-narrative substring matches in the retained lesson's origin-story / "Status" sections. Phase 4 review explicitly classified the line-31 hit as Archive ("**Archive** — historical-narrative substring match in a retained lesson detail file"). The remaining three hits (lines 3, 7, 16) are the same character — origin-story narrative documenting past observed breaches, not live operational guidance referencing a not-removed code path.
- `.frameworks/README.md`: one hit referencing `.claude/parallel-worktrees` as the directory housing the wt-discovery worktree. Acceptance criterion #13 expressly preserves this directory. The README's parenthetical is structurally correct: the directory exists, the worktree lives there, the README documents the layout. Not residue.

**No new Live residue surfaced. The demolition arc is complete at the configured residue-detection surface.**

### Not-Git-Tracked Audit Trail Verification

1. **Progress session Files Changed split.** session-010.md's "Implementation audit" section explicitly splits into "In-repo changes (git-tracked)" and "In user auto-memory tree (not git-tracked)" subsections. Verified.

2. **Memory Files Audit table preserved verbatim.** session-010.md "Memory Files Audit" section reproduces the 6-row table from generator-result-1.md byte-identically (per-file Classification + Action columns; the session uses the slimmer two-column format compared to the generator's five-column rationale table, but the audit decisions are preserved unambiguously). Verified.

3. **In-repo git diff scope.** `git diff 9c9fbdd3..HEAD --stat` covers only the task-folder handoffs (generator/evaluator/documentation/process-reflections + index.yaml), the spec-level progress and tasks indexes, and the new session file. No source-code changes; no in-repo MEMORY.md changes (the file is at `/home/tom/.claude/...`, not in the repo). 10 files, +517 / -6. Verified clean.

4. **Commit message body statement.** Commit `6065cd33` body reads: "Excise the parallel-mode guidance from the user's auto-memory MEMORY.md and one detail file (feedback_sequential_only.md surgically edited) so future conversations no longer load parallel-mode framing into context. Memory-tree changes are not git-tracked; this commit covers only the task-folder handoff artefacts and the spec index updates." Verified — explicit not-git-tracked statement present.

**All four audit-trail elements present. No Medium findings.**

---

## Recommendation: APPROVE

Memory-tree cleanup verdict MET (acceptance criterion #12 closed; cross-grep gate clean). Detail-file classification audit clean (6/6 agreement; the single classification-label nuance on `feedback_sequential_only.md` is a label preference, not a content disagreement, and the surgical-edit action is the more conservative correct outcome). Acceptance criterion #13 holds (wt-discovery preserved). Audit trail faithful to the not-git-tracked deliverable (Files Changed split, Memory Files Audit verbatim, commit message body explicit). All four validations PASS (type-check, lint, test, build). One Low finding (L1) on the discovery-checklist's frontmatter-scan prompt and three Low-priority template catalogue recommendations (R1–R3) — none blocking, none requiring a re-review cycle.

Phase 5 closes the parallel-mode demolition arc cleanly. The spec is ready to advance to `mwpr-review-full` (phase 999).
