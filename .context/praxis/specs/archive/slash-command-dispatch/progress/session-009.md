## Session 9 - 2026-05-21T00:15:00Z

### Task: scd-3-2 - Sweep praxis route SKILL.md files and author dispatch-vs-execution lesson
**Status**: passed
**Complexity**: 30min

### What was done

The documentation step recorded the completion of a two-coupled mechanical deliverable: a sweep of stale bare backtick-anchored slash-command references across four praxis route SKILL.md files (generate-diagram, work-next, create-tasks, review-spec), and the authoring of a new praxis lesson codifying the dispatch boundary those rewrites enforce.

Nine slash-command references were rewritten across the four files. The generator's handoff documented a minor deviation: line 281 of `work-next/SKILL.md` contained two separate bare backtick-anchored `/work-next` references on one line (the "stoppers" clause and the "user invokes" clause), not two distinct lines as the task-creation snapshot had implied. Both references were rewritten via two separate Edit calls, uncovered by the post-edit per-file re-verify grep per the cross-spec-test-helper-duplication-silent-drift lesson. Total rewritten: 9 references.

**Files changed (in-repo):**

- `.frameworks/praxis/routes/generate-diagram/SKILL.md` — 3 references rewritten (lines 6, 87, 137: two `/mermaid-diagram` and one `/create-spec`)
- `.frameworks/praxis/routes/work-next/SKILL.md` — 3 references rewritten (line 281 contained two bare `/work-next` occurrences; line 304 contained one `/work-next`)
- `.frameworks/praxis/routes/create-tasks/SKILL.md` — 1 reference rewritten (line 245: `/create-next-task`)
- `.frameworks/praxis/routes/review-spec/SKILL.md` — 2 references rewritten (line 76: `/create-plan` and `/create-tasks`; line 77: `/mermaid-diagram`)
- `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` — NEW lesson detail file authored
- `.context/praxis/lessons/index.yaml` — New lesson entry appended; `total_lessons` incremented from 57 to 58

The lesson was authored following the spec's Lesson Recommendations section and registered in the lessons index. The title is "Deterministic dispatch vs dynamic execution" and it opens with the canonical one-liner: "Slash-command dispatch is deterministic; route execution is dynamic." The lesson body sources all content from the spec's verbatim guidance, following the five-section template (What we learned / Origin story / When it applies / Counter-examples / Validation). The Origin story names all three phases of the slash-command-dispatch spec as the implementation arc. The Validation section cites sessions 001–008 and justifies weight 3 (established) on the grounds that the discipline is broader than a single observation. The index entry was appended with `id: deterministic-dispatch-vs-dynamic-execution`, `weight: 3`, `category: platform`, and the prescribed summary.

A final post-sweep bare-form grep confirmed zero hits for all 15 praxis route names across the four modified files, verifying the sweep is complete.

### Decisions Made

- Chose `chore` as the commit type because the deliverable shape is mechanical maintenance (the sweep is purely textual substitution) and reference-content authoring (the new lesson is documentation). While `docs` is defensible (since `.context/praxis/lessons/` is documentation), `chore` is consistent with scd-3-1 and better reflects that the primary shape is the sweep rather than the lesson-authoring work.
- Lesson authoring was treated as a scripted mechanical task, not a contemplative composition: all content was sourced verbatim from the spec's Lesson Recommendations section. The lesson body follows the established template (five sections, all present) and fits the weight-3 (established) profile because the dispatch discipline generalises beyond this single spec and applies to any framework surface where the user names the operation explicitly.

### Validations

- Type-check: not-applicable (markdown-only change)
- Lint: not-applicable (markdown-only change)
- Tests: not-applicable (markdown-only change)
- Build: not-applicable (markdown-only change)

### Issues encountered and fixed

The evaluator noted one minor tool-friction pattern: `rg -c` counts lines, not match instances. Line 281 of `work-next/SKILL.md` contains two `/praxis work-next` references after the sweep, but `rg -c` returns 2 (counting lines 281 and 304, not the two references on line 281). This was resolved by cross-referencing the generator's Deviations section, which clearly documented that 9 total references across 2 lines for work-next is correct and within the ±1 tolerance check. No implementation error — only a clarification that the sweep metrics use different counting semantics (instances vs. lines) and must be read coherently when assessing parity.

### Learnings

- The per-file re-verify grep discipline (from cross-spec-test-helper-duplication-silent-drift) is essential for catching multi-occurrence lines that a snapshot-time count may not individually enumerate. The generator's discipline of re-verifying after each file edit caught the second `/work-next` reference on line 281 that would have been invisible to the task-creation snapshot.
- Lesson authoring at the mechanical level (sourcing content verbatim from the spec) is a natural fit for non-contemplative, spec-driven documentation steps. When the spec names specific content (e.g., "Lesson Recommendations" section), the documentation step can follow a direct lookup-and-write pattern without additional research or composition work.

### Lessons Applied

`cross-spec-test-helper-duplication-silent-drift` — Applied informally via the drift-hazard discipline: each file was re-verified with a per-file grep after editing, catching the second bare `/work-next` reference on line 281 that the task-creation snapshot had not individually enumerated. Without the per-file re-verify step, that reference would have been missed, and the sweep would have been incomplete despite the overall count appearing correct on final verification.

### Assumption Log audit

The spec's Assumption Validation Log (rows A1–A5) was reviewed. Row A2 ("`routes.md` files survive with only the line-3 cross-reference rewrite") was confirmed in scd-3-1 and is not re-validated by scd-3-2. Rows A1, A3, A4, A5 remain pending validation in Phase 1 behavioural test (A1, A3, A5) and Phase 2 deletion pass (A4). scd-3-2 is not the primary validation surface for any row and produces no new evidence that would warrant status updates to the log.

### Next action

Task scd-3-2 is complete. The next task in the queue is scd-3-3 (Sweep discovery refusal-message examples), which depends on scd-3-2's completion.
