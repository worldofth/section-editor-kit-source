# Review Prompt — e2e-8-review

This prompt adapts `.context/praxis/templates/review/phase-review.md` for the Phase 8 review. Phase 8 is the final implementation phase before Phase 999 (full-spec review + admin closure). Phase 8 is documentation + lessons capture: e2e-8-1 authored 5–8 new lesson detail files, updated `.context/praxis/lessons/index.yaml`, audited the spec's Assumption Validation Log (A2 / A8 / A10), and applied defer-with-rationale to optional run-e2e route reference docs.

## Your Task

Review Phase 8's single implementation task (`e2e-8-1`) and the resulting state of the lessons corpus and the spec's Assumption Validation Log. Use the parent template's three-section spine (Section 1: Code Findings / Section 2: Lesson Recommendations / Section 3: Template Catalogue Recommendations) plus a Phase 8-specific appendix focused on:

1. **Lesson-quality audit** — verify each new lesson follows the six-section structure from `templates/lesson-detail.md`, carries handoff-path citations in its Origin story section, and is meaningfully distinct from existing lessons (no duplicates; no fold-in candidates that should have been folded).
2. **Assumption Validation Log audit verification** — A2 / A8 / A10 in `spec.md` reflect the audit decisions the generator documented in its handoff Acceptance Reasoning section, with Validated When / Validation Method / Outcome populated where status changed.
3. **Phase 7.6 carry-forward closure verification** — the three carry-forwards (pa-8.5-2 verify-or-retire, A2+A8 audit, review-driven phase carve-out lesson candidate) explicitly addressed in the generator's handoff with one of: folded-into-lesson-X, deferred-to-Phase-9-with-rationale, no-op-with-rationale.
4. **Defer-with-rationale audit** — optional run-e2e reference docs (`report-shape.md`, `cleanup-contract.md`, `docker-preflight.md`) addressed in the generator handoff Files Changed section: either deferred (the orchestrator default) with rationale, or authored with explicit override rationale. Silent omission is a finding.
5. **Diagram no-op vs update audit** — the `architecture/overall-architecture.md` decision is documented (no-op with rationale OR updated with five-layer testing-ecology row). Silent omission is a finding.

## Read first

1. `.context/praxis/templates/review/phase-review.md` — the canonical phase-review methodology. This task adapts that template; read it in full to understand the methodology before writing.
2. `.context/praxis/specs/automated-e2e-tests/spec.md` — find rows A2 (~line 64), A8 (~line 70), A10 (~line 72) and verify their current state against the audit decisions in e2e-8-1's handoff.
3. `.context/praxis/specs/automated-e2e-tests/project-plan.md` — Phase 8 section (lines 333–362) for the planned task descriptions and lesson-prescription guidance.
4. `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.6-review.md` — the parent review whose three carry-forwards Phase 8 is responsible for addressing. Verify each is addressed.
5. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` — read sessions related to Phase 8.
6. `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` — verify e2e-8-1 has `status: passed` and the Phase 7.6 review-fix carry-forwards in `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` are addressed.
7. **All Phase 8 implementation handoffs** — read every generator-result + evaluator-result + documentation-result + process-reflection under `tasks/e2e-8-1/handoffs/`.
8. **The Phase 8 deliverable** — every new lesson detail file under `.context/praxis/lessons/` (compare with the pre-Phase-8 baseline of 47 lessons; the new ones are at the end of the index file). Also re-read `.context/praxis/lessons/index.yaml` to verify shape parity.
9. **The lessons-candidate briefing** — `.context/praxis/specs/automated-e2e-tests/tasks/e2e-8-1/generator/lessons-candidate-briefing.md` — to compare the orchestrator's pre-task recommendations against what the generator actually authored.

## Validation dispatch (dispatch yourself, don't infer from handoffs)

Per the parent template's review methodology, the reviewer runs an **independent validation pass**. Do not rely on the evaluator's Phase A or e2e-8-1's handoff Acceptance Reasoning — your job is to re-verify each load-bearing claim from a clean slate. The Phase 8 deliverable is markdown/YAML only, so the validation surface is structural rather than runtime, but the surface is **broad** (5–8 new lesson files × six required sections × two-source parity, plus three spec.md row updates, plus three carry-forward addressings, plus three defer/diagram decisions).

Read e2e-8-1's handoff Files Changed section first to discover the names of the new lesson files. Substitute those names for `{id-N}` in the commands below.

### Step 1 — Quantitative parity (counts agree across three sources)

```
cd /data/projects/wp-component-editor && ls .context/praxis/lessons/*.md | wc -l
cd /data/projects/wp-component-editor && head -1 .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor && rg -c "^  - id: " .context/praxis/lessons/index.yaml
```

Expected: all three values agree at `47 + N` where N is the count of new lessons e2e-8-1 authored. Mismatch is a Critical finding (cross-source-schema-parity broken at index level).

### Step 2 — Per-lesson six-section conformance

For EACH new lesson detail file, run:

```
cd /data/projects/wp-component-editor && rg -n "^# |^\*\*What we learned\*\*|^\*\*Origin story\*\*|^\*\*When it applies\*\*|^\*\*Counter-examples\*\*|^\*\*Validation\*\*" .context/praxis/lessons/{id-N}.md
```

Expected: exactly six matches per file, in order. A missing section is a Critical finding (structural conformance broken). An empty section (`**What we learned**: TBD`) is also a finding — read the line content, not just the heading presence.

### Step 3 — Per-lesson handoff-path citation

For EACH new lesson detail file, run:

```
cd /data/projects/wp-component-editor && rg -n "tasks/e2e-" .context/praxis/lessons/{id-N}.md
cd /data/projects/wp-component-editor && rg -n "handoffs/" .context/praxis/lessons/{id-N}.md
```

Expected: at least one match per command per file. Zero matches means the lesson lacks audit-trail evidence — a High finding (the Origin story section is uncited). Spot-check 2–3 cited paths via `ls` to confirm they resolve (e.g., `cd /data/projects/wp-component-editor && ls .context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-3/handoffs/generator-result-1.md`).

### Step 4 — Per-lesson cross-source-schema-parity (id, category, weight, file)

For EACH new lesson, run:

```
cd /data/projects/wp-component-editor && rg -A 4 "^  - id: {id-N}$" .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor && rg "^title: |^# " .context/praxis/lessons/{id-N}.md
```

Verify byte-identical agreement on:
- `id`: index entry's `id:` field MUST equal the detail file's filename stem (without `.md`)
- `file`: index entry's `file:` field MUST equal `{id-N}.md`
- `category`: index entry's `category:` field MUST be one of [platform, architecture, testing, process, react]
- `weight`: index entry's `weight:` field MUST be an integer in [1, 5]
- The detail file's h1 should align in spirit with the index `summary` (slug-form parity not required, but topic alignment is — drift is a High finding)

### Step 5 — Spec.md Assumption Validation Log row updates

```
cd /data/projects/wp-component-editor && git diff .context/praxis/specs/automated-e2e-tests/spec.md
```

Expected: only the A2 (~line 64), A8 (~line 70), and A10 (~line 72) rows are modified. Specifically:
- Initial Status column (column 3) MUST be unchanged for all three rows (modifying Initial Status is a Critical finding — only Current Status / Validated When / Validation Method / Outcome may change)
- Other rows in the table MUST be unchanged
- Sections of spec.md outside the Assumption Validation Log MUST be unchanged

For each of A2, A8, A10:
- If the row was modified, verify Current Status reflects e2e-8-1's documented decision (read the handoff Acceptance Reasoning for the claimed decision and compare)
- If the row was NOT modified despite e2e-8-1's handoff claiming an update, that is a Critical finding (the audit was not applied to spec.md — Step 3a in the documentation prompt is load-bearing precisely to catch this)

### Step 6 — Phase 7.6 carry-forward closure

Read e2e-8-1's handoff Acceptance Reasoning section. For each of the three Phase 7.6 carry-forwards (per `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` lines 153–163), grep the handoff for explicit addressing:

```
cd /data/projects/wp-component-editor && rg -n "pa-8\.5-2|pa 8\.5 2|A2|A8|review-driven phase carve-out|review.driven.phase.carve.out" .context/praxis/specs/automated-e2e-tests/tasks/e2e-8-1/handoffs/generator-result-1.md
```

Expected: each of the three carry-forwards is named explicitly with one of: folded-into-lesson-X, deferred-to-Phase-9-with-rationale, no-op-with-rationale. Silent omission of any of the three is a Critical finding.

### Step 7 — Optional reference docs decision audit

```
cd /data/projects/wp-component-editor && ls .frameworks/praxis/routes/run-e2e/
cd /data/projects/wp-component-editor && rg -n "report-shape|cleanup-contract|docker-preflight" .context/praxis/specs/automated-e2e-tests/tasks/e2e-8-1/handoffs/generator-result-1.md
```

Expected: the directory contains `SKILL.md` (pre-existing) plus optionally any of `report-shape.md`, `cleanup-contract.md`, `docker-preflight.md` IF the generator overrode the defer recommendation. The handoff Files Changed section MUST list each of the three candidates with either defer rationale OR override rationale + path. Silent omission is a Medium finding.

### Step 8 — Diagram no-op vs update audit

```
cd /data/projects/wp-component-editor && git diff .context/praxis/diagrams/architecture/overall-architecture.md
```

Expected: either an empty diff with the documentation handoff explicitly recording a no-op decision with rationale (per documentation/standard.md Step 4), OR a non-empty diff with the documentation handoff documenting the update. Silent no-op (no decision recorded) is a Medium finding.

If counts diverge, shape is broken, or any of the per-lesson / per-row / per-carry-forward / per-decision verifications fail, capture the evidence verbatim and surface as a finding in Section 1.

## Phase 8-Specific Findings to Look For

The parent template's Section 1 (Code Findings) uses C/H/M/L severity. Phase 8 specific concerns:

### Lesson-quality scrutiny

For each new lesson detail file:

- **Six-section conformance** (Critical if missing): every file MUST have h1 + What we learned + Origin story + When it applies + Counter-examples + Validation. A missing section is structural failure.
- **Handoff-path citation in Origin story** (High if missing): every file's Origin story MUST cite at least one specific Phase 1–7.6 task ID and at least one specific handoff path. Lessons without handoff citations have no audit trail to evidence.
- **Faithful index summary** (High if drift): the index entry's `summary:` field MUST condense the detail file's "What we learned" + "When it applies" content. A summary that drifts (different concept name, different scope claim) is a finding.
- **Cross-source-schema-parity** (Critical if mismatch): the detail file's filename, the index entry's `id:` field, and the index entry's `file:` field MUST agree byte-identical. The category and weight MUST agree between detail file content and index entry.
- **Distinct from existing lessons** (Medium if duplicate): if a new lesson largely re-states an existing lesson's content, flag as a fold-in candidate that should have folded. The briefing already flagged candidates 4, 6, 7 as fold-in case-by-case decisions; verify the generator's case-by-case judgement holds (e.g., if candidate 4 was authored separately, reading both `out-of-scope-validation.md` and the new file should show meaningfully different content, not paraphrase).

### Assumption Validation Log audit verification

- Read spec.md row A2 (~line 64): Current Status reflects e2e-8-1's audit decision. Default per briefing was Pending-with-Phase-9-carry-forward; if the generator chose differently, Validated When + Validation Method + Outcome must be populated.
- Read spec.md row A8 (~line 70): same discipline.
- Read spec.md row A10 (~line 72): the row should reflect the Phase 7.6 e2e-7.6-3 verdict (Invalidated with C5 architectural pre-emption finding) AND any e2e-8-1 carry-forward annotation (e.g., "deferred to Phase 9 architectural review").
- If any row was NOT updated despite e2e-8-1 claiming an update in its handoff Acceptance Reasoning, that is a Critical finding (the audit was not applied to spec.md — Step 3a in the documentation prompt is load-bearing precisely to catch this).
- If Initial Status (column 3) was modified, that is a Critical finding (the audit may only update Current Status / Validated When / Validation Method / Outcome).

### Phase 7.6 carry-forward closure verification

Per `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` "Phase 8 Task References" section (lines 153–163), three carry-forwards were named for Phase 8:

1. **Verify or retire pa-8.5-2 as a regression candidate** (carry-forward of C1 / A10): e2e-8-1's handoff Acceptance Reasoning should address this with one of: folded into Candidate 5 (kitchen-sink chain-coverage gap as honest audit verdict) lesson, deferred to Phase 9 with rationale, or retired as a regression candidate with rationale.
2. **A2 + A8 carry-forward audit** (M3): addressed via the spec.md row updates verified above.
3. **Review-driven phase carve-out pattern** (M4): optional Candidate 9 — either authored as a new lesson, deferred to a future phase, or no-op with rationale.

Each MUST be explicitly addressed. Silent omission is a Critical finding.

### Defer-with-rationale audit

Run `cd /data/projects/wp-component-editor && ls .frameworks/praxis/routes/run-e2e/`. Expected:

- `SKILL.md` (the canonical, pre-existing)
- Optionally `report-shape.md`, `cleanup-contract.md`, `docker-preflight.md` IF the generator overrode the orchestrator's defer recommendation

If any of the three optional reference docs IS present, verify e2e-8-1's handoff Files Changed section names it with override rationale. If any is absent, verify the handoff names it with defer rationale. Silent omission of any of the three (no decision recorded either way) is a Medium finding.

### Diagram no-op vs update audit

Run `cd /data/projects/wp-component-editor && git diff .context/praxis/diagrams/architecture/overall-architecture.md`. If the diff is non-empty, the generator updated the diagram — verify the documentation step recorded the update in its handoff. If the diff is empty, the generator chose no-op — verify the documentation step recorded the no-op decision with rationale per Step 4 (Diagram Evaluation). Silent no-op (no decision recorded) is a Medium finding.

### Quantitative checks

```
# Lesson count delta
cd /data/projects/wp-component-editor && head -1 .context/praxis/lessons/index.yaml
# Expected: total_lessons: 52..55 (47 + 5..8 new)
```

```
# Spec.md drift scope
cd /data/projects/wp-component-editor && git diff .context/praxis/specs/automated-e2e-tests/spec.md
# Expected: only A2/A8/A10 row content modified; no other sections touched
```

```
# Tasks/index.yaml updates
cd /data/projects/wp-component-editor && rg -n "^current_phase:|^next_task:" .context/praxis/specs/automated-e2e-tests/tasks/index.yaml
# Expected after e2e-8-1 documentation step: current_phase: 8, next_task: e2e-8-review
# Expected after this review's documentation step: current_phase: 999, next_task: e2e-review-full
```

## Section 2 — Lesson Recommendations

Per the base template's three-section spine, Section 2 captures any new lesson candidates the review surfaces. Phase 8's whole purpose was lesson capture, so this section is most likely "No new lessons recommended — Phase 8 e2e-8-1 was the lesson-capture phase". A valid Section 2 is "No new lessons recommended" — the section heading must still appear with that content (per the base template's "Empty subsections still keep their headings" discipline).

If the review surfaces a NEW lesson candidate Phase 8 missed (e.g., the generator surfaced a meta-pattern about lesson authoring itself that wasn't in the briefing), name it here.

## Section 3 — Template Catalogue Recommendations

Recommendations for the template catalogue based on Phase 8's experience. Likely candidates:
- The orchestrator-supplied research briefing pattern (`generator/lessons-candidate-briefing.md`) — if it worked well, propose codifying as a template-catalogue pattern for future lessons-capture tasks.
- The defer-with-rationale discipline for optional deliverables — if the generator's Files Changed section made it auditable, propose a catalogue note.

A valid Section 3 is "No template catalogue recommendations" if Phase 8 produced no template-relevant insights. Section heading must appear with that content.

## Output Format

Per the base template's structural contract, the report MUST contain:

```
## Section 1: Code Findings
{categorised findings with C/H/M/L severity, structured by the parent template}

## Section 2: Lesson Recommendations
{new lesson candidates surfaced by this review, OR "No new lessons recommended" with rationale}

## Section 3: Template Catalogue Recommendations
{template improvements observed from Phase 8's experience, OR "No template catalogue recommendations" with rationale}

## Phase 8-Specific Analyses
{the appendix items above: A2/A8/A10 audit verification, Phase 7.6 carry-forward closure, defer audit, diagram audit}

## Recommendation
{APPROVE | REQUEST_CHANGES (with specific scope) | BLOCK (with specific scope)}
```

The three-section spine is the structural contract; the Phase 8-Specific Analyses appendix layers on top, between Section 3 and the Recommendation. Phase 4's review prompt is the canonical worked example of this pattern.

## Default Recommendation

- **APPROVE** — all acceptance criteria met; lessons authored cleanly; A2/A8/A10 audited; carry-forwards addressed; defers documented.
- **REQUEST_CHANGES** — inline-fixable findings (missing six-section content in a lesson; cross-source-schema-parity drift between detail and index; A2/A8/A10 row not updated; Phase 7.6 carry-forward not addressed; defer/diagram decisions silent without rationale). Specify exact files and exact fixes in the recommendation.
- **BLOCK** — Phase 8 produced findings that warrant Phase 9 escalation rather than inline fix. Reserve for genuine architectural questions (e.g., A10 / C5 surfaces a deeper issue Phase 8's documentation cannot address, and Phase 9 full-spec review is the right home). BLOCK is rare in Phase 8; the default is REQUEST_CHANGES inline.

## Dual-Write Discipline

After completing the review, write the review report to BOTH:

1. `.context/praxis/specs/automated-e2e-tests/reviews/phase-8-review.md` — the canonical reviews/ directory location
2. `handoffs/review-result-1.md` — the per-task handoff path

The dual-write discipline was codified by e2e-7.6-review after Phase 7.5 review's missing-doc gap. Both paths must contain identical content (or near-identical — the handoff version may include a brief one-line header).

## Process Reflection

After writing both review file copies, write a brief process reflection to `handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (handoff loading, lesson detail file scanning, briefing-vs-actual comparisons). Do not describe what you found — that belongs in the review report.

## What you do NOT do

- You do NOT modify any source code, lesson detail files, index.yaml, or spec.md. Findings only.
- You do NOT scaffold a Phase 8.5 carve-out. Phase 7.6 review-fix forbade this; project-memory codifies it.
- You do NOT autonomously invoke create-tasks for Phase 9. Phase 9 is conversational task creation; flag to the human via the BLOCK recommendation if architectural questions warrant it.
- You do NOT run `git add` or `git commit`. The orchestrator owns commits.
