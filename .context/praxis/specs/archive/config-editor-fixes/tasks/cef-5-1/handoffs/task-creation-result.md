# Task Creation Result: cef-5-1

## Task overview

Task **cef-5-1** (Phase 5) is a 30-minute spike producing a single markdown deliverable: `.claude/specs/config-editor-fixes/phase5-integration-notes.md`. The deliverable answers three investigation questions that cef-5-2 needs answered before it can safely implement the new `child-section.yaml` field-type and its picker exclusion.

The three questions are: (Q1) How does `children.yaml` → `sections` string-ref resolution work end-to-end, and what exact shape must `child-section` take to be referenced from `children.yaml`? (Q2) Where in the codebase does picker exclusion belong — PHP-side filter, React-side filter, config-driven list, or category-based — and which is chosen with what rationale? (Q3) What back-compatibility implications does the new `child-section.yaml` and the upgraded user-facing `childrenSections` control have, given `childrenSections` already exists as a hidden data-preservation entry in `children.yaml`?

This task exists because the existing `add-field-type-yaml.md` generator template explicitly states: *"All field-type YAMLs in `configs/field-types/` appear in the user-selectable picker — there is no separate allow-list, filter, or `hiddenFromPicker` flag."* Phase 5 is the first task that needs the opposite — a new field-type that is loaded and resolvable but not user-selectable. Rather than commit to an implementation choice in-flight, cef-5-1 de-risks cef-5-2 by producing the picker-exclusion design and back-compat assessment up front.

## Template catalogue patterns referenced

The advisory template in the plan (`generator/skill-implementation.md`) was a poor fit — that template targets writing a new skill under `.claude/skills/`, not producing a markdown audit/spike document. I departed to `generator/audit.md` instead, which is explicitly deliverable-centric and carries the no-fix discipline this spike needs. The departure is recorded in the manifest with full rationale.

The audit template's structural backbone (context loading, no-fix rule, out-of-scope-observations carve-out, scope-containment check in the evaluator) is retained verbatim. The prompt layers Phase-5-specific content on top: the three investigation questions with pre-specified loci, the Predecessor Output section citing cef-4-3 (which added `hidden.yaml` without a picker-exclusion mechanism), and the `spec-category-assumption-verification` reminder for Q2's multi-picker-surface enumeration.

The evaluator template draws from `evaluator/prompt.md` with substantial stripping — all mechanical check sections (type-check, lint, test, build, php-test, browser) are removed because the spike produces no source-code change. The Scope-Containment Check is elevated to Phase 1 (mandatory first gate) because the main failure mode of a spike is a generator that silently patches a bug it finds. Phases 2–4 cover deliverable completeness, recommendation viability, and out-of-scope classification.

The documentation prompt points to `documentation/standard.md` with a short task-specific note layer — the spike produces nothing unusual for the documentation step to handle, so the default template applies.

## Validations rationale

`validations: []` — no automated checks apply to a markdown-only deliverable. TypeScript type-check, ESLint, vitest, and the Vite build produce no signal because no `.ts/.tsx` is touched. `lint-config-field-types` produces no signal because no YAML in `configs/field-types/` is touched. `php-test` produces no signal because no PHP is touched. `browser` produces no signal because nothing is shipped to the WordPress app.

The evaluator's Phase 1 Scope-Containment Check (verify `git status` shows only the deliverable file modified) replaces automated validation. If that check passes and the deliverable answers the three questions with cited evidence, the task is done.

## Prompt design choices

The generator prompt is optimised for **scope containment** and **evidence discipline**. The most likely failure mode of a spike is the generator silently patching a bug mid-investigation, which would contaminate Phase 5 with un-triaged fixes and cost the spec its triage discipline. The prompt repeats the no-fix rule in three places (task description, no-fix-discipline section, final reminder) and the evaluator's Phase 1 makes scope containment a hard gate.

Second-most-likely failure mode: vague, non-actionable recommendations. cef-5-2 will consume this deliverable as its design input — if the recommendation is "filter somewhere in the React side" rather than "filter in `ComponentList.tsx` at the `availableSections` prop computation site", cef-5-2 will stall. The prompt's Q2 subsection enumerates explicit loci to inspect (AdminPages.php, main.tsx, sectionLists.ts, ChildrenField.tsx, ComponentList.tsx, AddComponentButton.tsx) and demands the recommendation cite specific file paths and identifiers.

Third: under-enumeration of picker surfaces. The `spec-category-assumption-verification` lesson was prescribed in the plan for cef-5-2 but is embedded in cef-5-1's Q2 to front-load the multi-surface check. If the spike enumerates only the primary picker and misses nested pickers inside `ChildrenField`, cef-5-2 will ship an exclusion that works in one place and leaks in another.

No context files were attached — the prompt's self-contained Predecessor Output section cites the cef-4-3 handoff path explicitly, and the three investigation questions name the loci to read at runtime. Attaching cef-4-3's handoff as a context file was considered but rejected: the generator should read it at runtime via the `handoffs/generator-result-1.md` pointer so the latest iteration is always used, and because the handoff is large and most of it is not relevant to the spike.

## Concerns and risks

One real concern: the plan's advisory template for this task was `generator/skill-implementation.md`, which I departed from. The phase review may flag the departure — if it does, the manifest records the rationale (audit template fits the deliverable shape; skill-implementation template targets a different output type). I think the departure is correct but am noting it here so reviewers have the reasoning pre-documented.

A second concern: Q3 (back-compatibility) could surface findings that genuinely block cef-5-2 — for example, if the transformer's current handling of a hidden `childrenSections` entry is incompatible with the upgraded user-facing control, that's not an "out-of-scope observation" — it's core Q3 content and should be classified as such. The evaluator's Phase 4 handles this: if something in "Out-of-scope observations" is actually load-bearing for Phase 5, the evaluator requests its promotion into Q3.

A third concern: the 30min complexity estimate is tight for a spike that reads 8+ source files and enumerates multiple candidate locations. The generator may exceed the budget. This is acceptable — 30min is a rough estimate and spike tasks commonly run longer because the investigation uncovers more loci than anticipated. The evaluator does not gate on time budget, only on deliverable quality and scope containment.
