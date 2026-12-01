# Task Creation Result — pds-4.5-2

Created by the pds-4.5-review review-fix step (Task Creation Path of `templates/review/review-fix.md`) from finding **M1** of `reviews/phase-4.5-review.md`, on the maker's decision (`tasks/pds-4.5-review/handoffs/human-decision-result-1.md`): REQUEST_CHANGES "code fix all", M1 route **(b)**, fix in code now, with Phase 5 waiting on it.

## Task overview

pds-4.5-1 made the config editor's save keep every top-level key it has no field for. The same whitelist sits inside each field's config: `buildFieldValues()` (load) and `transformFieldEntryToConfig()` (save) drop any field-config key they do not know, at every nesting depth, with no Inactive Fields entry and no message (review probe F1). pds-4.5-2 makes a field-level unknown key survive Save Config verbatim at every depth, in both editors and both payload shapes, by writing back each content entry's `lostValues` and never its unconsumed form values, so editor-only handles do not leak into the YAML. Task context: `tasks/pds-4.5-2.md`.

## Why this shape (one task, then a re-review)

- It is task-sized, as the reviewer said: a recursive change across the load and save transforms with its own reversion proof, new tests at several depths, a live check and a docs edit. That is above the inline-fix threshold (new test coverage, more than a correction).
- It joins sub-phase 4.5 (it is the same defect class one level down), so no new sub-phase number is needed. Sub-phase 4.5's own review (pds-4.5-review) has already run, and every sub-phase must end with a review, so `pds-4.5-re-review` closes the sub-phase again after pds-4.5-2 (phase-review.md's re-review mode, report `reviews/phase-4.5-re-review.md`).
- Dependencies mirror the pds-4-review → pds-4.5-1 precedent: the fix task depends on the review whose review-fix created it (`pds-4.5-2` ← `pds-4.5-review`), its review depends on it (`pds-4.5-re-review` ← `pds-4.5-2`), and Phase 5 waits on the closing review (`pds-5-1` ← `pds-4.5-re-review`, transitively on pds-4.5-2). `pds-review-full` also lists `pds-4.5-re-review`.

## Template catalogue patterns referenced

- Base `standard-pipeline.yaml`.
- Generator `generator/general.md`: a PHP transform fix with PHPUnit and Vitest coverage, no React component authoring.
- Evaluator `evaluator/prompt.md` (unified), including its new "Name the class fully qualified, and mind `eval-file` scope" note (pds-4.5-review Rec 2, applied in this same review-fix).
- Documentation `documentation/standard.md`, with `deviation.md` if the generator records one.
- **pds-4.5-review Rec 1 applied to the task context** (approved in this same review-fix; now in `review-fix.md` § Compose Task Folders → "Data-loss tasks"): the context lists probes for the load and the save transform, each with every payload shape (wrapped, flat mounted, flat unmounted) at top level and nested depth (repeater, tabs/tab, children inline section), two leak probes, the corpus no-regression round trip, and the named editor-only key set.
- The live check reuses pds-4-3's state bracket exactly as pds-4.5-1 ran it, including `wp option delete sek_starter_install`.

## Validations rationale

`[php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]`. The fix touches the PHP save and load transforms, with Vitest cases for the client half. `browser` maps to the live save check and both Playwright projects, run one after the other. `check-pot` guards any new `__()` string. The docs gates run because the generator edits `config-editor.mdx`.

## Prompt design choices

- The outcome is fixed by the maker: write back only entry `lostValues`, recursively; never unconsumed form values.
- The load-side delivery is left to the generator but must work for the unmounted flat payload; the context suggests delivering untransformed field keys in the entry's `lostValues`.
- **Risk named as probe L2:** reconcile can put editor form handles into an entry's `lostValues` (the dotted tabs-loss keys; option handles orphaned by a field-type change). Writing those back would leak a form handle as a field-config key. The generator must decide, test and record how YAML-origin orphans are told apart.
- Sub-object keys (options map, validation rule, showWhen, adornment, a children inline section's own keys) are outside "a field entry's `lostValues`". They are probe-and-decide: preserve if the same mechanism covers them, otherwise a stated limitation in the docs and a `[pds-4.5-2 → pds-review-full]` note, never silently undocumented.
- The docs field-level sentence is this task's, because the pds-4.5-review review-fix wrote the L1 wording so that it stays true now and does not need rewriting (the decision's option of leaving the field-level sentence to pds-4.5-2).

Models: generator opus, evaluator sonnet, documentation sonnet (it closes `[pds-4.5-1 → pds-4.5-2]` and may emit `[pds-4.5-2 → pds-review-full]`).

## Concerns and risks

- **Leak direction.** The pds-4.5-1 top-level rule writes unconsumed `values` back. Copying that rule to field level would leak every form handle; the prompt states the opposite rule explicitly.
- **Phase 5 delay.** Accepted by the maker.
- **Packaging gates.** Plugin source changes again after pds-4.5-review's `package:free`/`check:package` runs; `pds-4.5-re-review` re-runs them.
