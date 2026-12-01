# Task Creation Result — scd-3-2

## Task overview

scd-3-2 is the second task in Phase 3 of the slash-command-dispatch spec. It has two coupled deliverables. The first is a mechanical sweep of stale bare backtick-anchored slash-command references inside four praxis route SKILL.md files (`generate-diagram`, `work-next`, `create-tasks`, `review-spec`) — eight references in total at task-creation time. The second is the authoring of a new praxis lesson at `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md`, plus registration in `.context/praxis/lessons/index.yaml` (append entry + increment `total_lessons` from 57 to 58). The two are bundled because the spec's Lesson Recommendations section explicitly says "the lesson should be authored in Phase 3 alongside the slash-command sweep, since that phase closes out the dispatch-vs-execution split" — the lesson is the codification of the boundary the sweep is enforcing.

The sweep continues scd-3-1's work into the route SKILL.md tree. The lesson is the spec's named codification deliverable — its content is sourced verbatim from the spec's Lesson Recommendations section, structured into the lesson-detail template's section shape. The pairing keeps the sweep's mechanical correctness and the lesson's conceptual content in one commit so the surface area and the codification land together.

## Template catalogue patterns referenced

The generator prompt combines two adapted patterns from `generator/skill-implementation.md`. The first is the sweep discipline pattern established for scd-3-1 — same backtick-anchored substitution rule, same per-file verification grep, same confounder fallback for non-catalogue references. The second is a lesson-authoring pattern derived from the parent template's "praxis-shaped markdown content" framing: the lesson detail file is praxis-framework content, the template provides authoring conventions, and the spec source is the body content.

The combination is justified by the spec's explicit coupling. The catalogue does not have a dedicated "sweep + new reference content" template, but `skill-implementation.md` is the closest fit for both halves — its praxis-framework boundary discipline applies to both deliverables, and the predecessor-output runtime-read pattern lets the generator anchor both halves to the post-Phase-2 state without re-deriving it.

The evaluator prompt uses the markdown-only variant. Phase Sw (Sweep Verification) is the task-specific phase for the sweep half; Phase L (Lesson Verification) is the task-specific phase for the lesson half. Phase Po is skipped with the standard praxis-framework rationale.

The documentation prompt uses `standard.md`. Both halves are constrained — the sweep by the catalogue, the lesson by the spec source — so the deviation variant would be over-engineered.

## Validations rationale

The validations array is empty. The deliverable is markdown-only; no TypeScript, PHP, or other source code is touched. The only YAML edit is to `.context/praxis/lessons/index.yaml`, and there is no schema validator wired to that file (the existing `lint-config` and `lint-config-field-types` commands gate against `configs/` field-type YAML, not the praxis lessons index). Running any of the standard validation commands would either pass trivially or fail for reasons unrelated to scd-3-2's deliverable.

The verification surface is grep-based, executed inside Phase Sw and Phase L. The bare-form sweep grep must drop to zero across `.frameworks/praxis/routes/`; the lesson detail file must exist with the correct section structure; the index must show `total_lessons: 58` and the new entry.

## Prompt design choices

The generator prompt is optimised for **two coupled deliverables landing in one commit without one half drifting from the other**. The main risks: (a) the sweep misses a reference, repeating scd-3-1's drift hazard at half the file count; (b) the lesson body deviates from the spec source by under- or over-authoring; (c) the `total_lessons` increment is skipped while the entry is appended (a known schema failure mode flagged by the plan's Gotchas).

The static context files address each risk: `generator/route-catalogue.md` removes ambiguity about which route names to sweep; `generator/sweep-targets.md` records the verified hit count (8) at task-creation time so the generator has a verifiable baseline; `generator/lesson-body.md` quotes the spec source verbatim so the generator does not paraphrase the canonical insight, and names the section-by-section structuring guidance so the generator's latitude is constrained to format work rather than content authoring.

The prompt step-by-step explicitly separates the verification gates for the two halves: step 4 verifies the sweep, step 7 verifies the lesson. Both gates must pass before the handoff is written. The `total_lessons: 58` grep (step 7) is the explicit guard against the plan-flagged Gotcha; if the increment is skipped, the grep returns no match and the generator must re-edit before declaring done.

The drift hazard discipline is applied at meta-level too. The lesson being authored (`deterministic-dispatch-vs-dynamic-execution`) is itself the codification of a boundary discipline. The prompt's framing in "Drift Hazard" reinforces that the lesson must stand alone — future readers should not need to read the spec to understand the lesson.

## Concerns and risks

The primary risk is the lesson body's qualitative shape. The spec source is one paragraph; the lesson-detail template wants five sections. The generator must distribute the paragraph across the sections without paraphrasing the load-bearing content. `generator/lesson-body.md` provides section-by-section guidance, but a Sonnet-class generator might still produce a lesson that reads as one section (with the others as one-line placeholders) or a lesson that paraphrases the insight into a weaker form. Phase L's content-structure check is the regression net — confirming each section has substantive content, not a placeholder, and that the spec source's framing survives the restructuring.

A secondary risk is YAML edit complexity. The lessons index is 350+ lines; appending an entry at the end of `lessons:` is straightforward, but if the generator's Edit call lands the entry in the wrong position (e.g., interleaved alphabetically rather than chronologically) the structural change shows up in `git diff` as multiple unrelated hunks. Phase L's git-diff scope check is the regression net (the only diff regions should be the `total_lessons` line and the appended entry).

A tertiary risk is the commit type ambiguity flagged in the documentation prompt — `chore` vs `docs`. Both are defensible. The risk is the documentation step picking one without explicit reasoning. The prompt names the trade-off and leans toward `chore` for consistency with scd-3-1, but the rationale must surface in the commit body if `docs` is chosen. Worth monitoring at phase review.
