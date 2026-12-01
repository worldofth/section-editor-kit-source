# Review-Fix Result: pds-4.5-review (iteration 1), Phase 4.5: config-editor save preserves unknown top-level keys

```yaml
agent_step: review-fix
task_id: pds-4.5-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all", M1 = route (b); lessons "approve all"; templates "approve all"
path: mixed   # L1, L2, L3 inline; M1 via the Task Creation Path
findings_fixed_inline: [L1, L2, L3]
findings_routed_to_task: {M1: pds-4.5-2}
findings_deferred: []
signoff_items: {avl: accepted-no-change, image_field: accepted-kept}
tasks_created: [pds-4.5-2, pds-4.5-re-review]   # sub-phase 4.5 (no new phase number); total_tasks 35 -> 37
dependency_wiring: "pds-4.5-2 <- pds-4.5-review; pds-4.5-re-review <- pds-4.5-2; pds-5-1 and pds-review-full += pds-4.5-re-review"
register: "[pds-4.5-1 → pds-4.5-review] re-addressed in place to [pds-4.5-1 → pds-4.5-2], still (open), session-024.md:53"
lessons: {new: 1, weight_changes: 0, total_lessons: 93 -> 94}
templates: {recommendations_applied: 3, files_changed: 4}   # review-fix.md, evaluator/prompt.md, phase-review.md, composition-diagram.md
behaviour_change: none   # L2 is a comment and a test rename; L1 docs; L3 register
validation: all-green
git_commits: none   # orchestrator commits both repos
```

## Scope honoured

I applied `handoffs/human-decision-result-1.md` as written and did not re-ask:

- **Decision 1, REQUEST_CHANGES, fix all.** L1, L2 and L3 inline. M1 by route (b): a new fractional task `pds-4.5-2` through the Task Creation Path, with Phase 5 waiting on it.
- **Sign-offs:** AVL accepted, no row changed. The section-editor `Image` field is kept.
- **Decision 2:** the new lesson is applied as written.
- **Decision 3:** Recs 1, 2 and 3 are applied. Rec 1 is also applied to the `pds-4.5-2` task context.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| M1: unknown keys inside a field config are silently deleted on save | Medium | Routed to task **pds-4.5-2** (maker route (b)) | Task context `tasks/pds-4.5-2.md`, folder `tasks/pds-4.5-2/`. The required outcome is the maker's: field-level unknown keys survive verbatim at every nesting depth, in both editors and payload shapes, by writing back only each content entry's `lostValues`, never unconsumed field-form values. Details under § Task Creation. |
| L1: `config-editor.mdx` overpromised "written back unchanged" | Low | Fixed (docs-site) | `docs-site/src/content/docs/defining-sections/config-editor.mdx:49-53` adds: "Two kinds of top-level key are not carried through the editor, so saving removes them from the file: a key whose value is an empty list or map (`[]` or `{}`), and a key named `content` or `_filePath`, the names the editor uses for its own field list and file path." **Field-level wording:** following the decision's option, I left the field-level sentence for pds-4.5-2 to add. The paragraph claims only top-level behaviour, so it is true now and stays true when pds-4.5-2 lands without a rewrite. pds-4.5-2's generator prompt (Step 4) adds the field-level sentence and any sub-object limitation. Traced: empty list or map is `sectionsDataLayer.ts` `reconcileFields()` Step 3 (an empty array is skipped when lostValues are collected; PHP encodes an empty map as `[]`); `content`/`_filePath` is `ConfigTransformer::EDITOR_RESERVED_KEYS`, skipped in `configToEditor()`. |
| L2: comment and test name used the wrong example | Low | Fixed | `ConfigTransformer.php:182-184` now reads "(the post type's schema-valid `sections:` list, a key a later schema adds, a hand-written key)". `ConfigTransformerTest::test_configToEditor_passes_a_section_only_key_through_on_a_post_type` is renamed `test_configToEditor_passes_a_post_type_schema_key_through`. Its inline comment now describes the fixture: `sections` is a schema-valid PostTypeConfig key with no transform and no post-type field, so it passes through like an unknown key. No behaviour change. The renamed test runs by name (`--filter passes_a_post_type_schema_key_through`: OK, 1 test, 3 assertions). The old name survives only in frozen handoffs and the review report. |
| L3: session-024 said the docs edit was uncommitted | Low | Fixed | `progress/session-024.md:39` now reads "(nested repo, committed as docs-site `41e9cb4`)". |

## Task Creation (M1, route (b))

I followed the Task Creation Path of `templates/review/review-fix.md`, mirroring the pds-4-review → pds-4.5-1/pds-4.5-review precedent.

**Created:**

- **`tasks/pds-4.5-2.md`** (task context). It holds:
  - the maker's decision verbatim;
  - the traced defect, with the load-side and save-side whitelists named;
  - the client-side fact that each content entry already carries its own `lostValues` in both top-level shapes;
  - the required outcome in five points;
  - a **probe table per approved Rec 1**: P1–P4 load at top-level, repeater, tabs → tab and children-inline depth; S1–S4 save for wrapped, flat mounted, flat unmounted and nested; L1 and L2 leak probes; R1 the 45-file corpus no-regression;
  - sub-object probes (options map, validation rule, showWhen, adornment, children inline-section keys);
  - the named editor-only key set;
  - the docs edit, the files, the patterns and the out-of-scope list.
- **`tasks/pds-4.5-2/`**, base `standard-pipeline.yaml`:
  - `index.yaml`: generator opus, evaluator sonnet, documentation sonnet.
  - `manifest.yaml`: generator `general.md`, evaluator `prompt.md`, documentation `standard.md`, with ten customisations.
  - `generator/prompt.md`: Step 0 is reproduce-first, running every probe through the real save path with the fully qualified `\SEK\` classes and the `eval-file` scope note (the Rec 2 content). Step 1 fixes the root cause:
    - write back each entry's `lostValues`, recursively;
    - never unconsumed `values`;
    - a recorded rule for form handles that land in `lostValues` (probe L2);
    - load-side delivery that works unmounted;
    - precedence;
    - sub-objects as probe-and-decide;
    - both editors.

    Step 2 is tests with a reversion proof. Step 3 is the live save under the pds-4-3 bracket, including `wp option delete sek_starter_install`. Step 4 is the docs sentence and the four docs gates. Step 5 is all gates, with both Playwright projects run in sequence.
  - `evaluator/prompt.md`: the full gate set plus the docs gates. The evaluator runs its own probes, including the leak direction, and checks the boundary, the form-handle rule, the sub-object outcomes, the corpus, test strength, docs truth, the live evidence (verified, not re-run), the restored state and scope.
  - `documentation/prompt.md`: closes `[pds-4.5-1 → pds-4.5-2]` and emits `[pds-4.5-2 → pds-review-full]` for each recorded limitation. Commit prefixes go in both repos.
  - `handoffs/index.yaml` (`entries: []`) and `handoffs/task-creation-result.md`.
- **`tasks/pds-4.5-re-review/`**, base `review-pipeline.yaml`, mirroring pds-4.5-review:
  - `index.yaml`: review opus, then `type: human` human-decision, then optional review-fix (opus), then documentation (sonnet).
  - `manifest.yaml`.
  - `review/prompt.md`: phase-review in re-review mode, writing `reviews/phase-4.5-re-review.md`. The diff is scoped to the commits after `302abf75` and docs-site `41e9cb4`. It verifies M1/L1/L2/L3, enumerates the field-level preservation domain (shape × editor × depth × key class), and covers the leak direction, the form-handle rule, sub-objects, the corpus, test strength, live evidence, all gates plus packaging and docs, the lesson and template edits, and the register.
  - `review/human-decision.md`: sign-offs for AVL and for field-level orphans in the UI.
  - `review/review-fix.md`.
  - `documentation/prompt.md`: on pass, advance to Phase 5 and expect `pds-5-1`.
  - `handoffs/index.yaml` (`entries: []`) and `handoffs/task-creation-result.md`.
- **`tasks/index.yaml`:**
  - `pds-4.5-2` (pending, deps `[pds-4.5-review]`) and `pds-4.5-re-review` (pending, deps `[pds-4.5-2]`) are appended after pds-4.5-review.
  - `pds-5-1` deps are now `[pds-3-review, pds-4-review, pds-4.5-review, pds-4.5-re-review]`.
  - `pds-review-full` deps now include `pds-4.5-re-review`.
  - `meta.total_tasks` goes from 35 to 37, which equals the 37 entries. Every dependency resolves, and every folder exists.
  - `meta.phases` is unchanged: both tasks sit in the existing phase 4.5.
  - `next_task` and `current_phase` are unchanged (`pds-4.5-review`, `4.5`), left for the documentation step.

**Dependency wiring choice (the decision allowed "a pds-4.5-2 re-review or the existing phase gate").** I chose a re-review task.

- The literal alternative was to add pds-4.5-2 to `pds-4.5-review`'s own `dependencies`. pds-4.5-review is mid-pipeline, and its documentation step runs right after this step. That option would either record a passed review with a pending dependency, or hold the review open across a whole implementation task.
- The review-fix template requires every sub-phase to end with a review.
- A recursive fix on a shared save path also needs its own reversion proof and review.
- With the re-review, the graph stays acyclic. pds-5-1 waits transitively on pds-4.5-2 through `pds-4.5-re-review`, so the Phase 4.5 boundary cannot be crossed until pds-4.5-2 passes and is reviewed.

**Downstream prompt adjusted:** `tasks/pds-4.5-review/documentation/prompt.md` expected `next_task: pds-5-1` and `current_phase: 5`. It now says that `current_phase` stays `4.5` and to expect `pds-4.5-2`. It also tells the step to re-carry the re-addressed note as open, owned by pds-4.5-2.

**Register:** `[pds-4.5-1 → pds-4.5-review]` at `session-024.md:53` (its only copy in `progress/` or `spec.md`) is re-addressed in place to `[pds-4.5-1 → pds-4.5-2]` and stays `(open)`. The body is verbatim, with a clause appended: "Re-addressed by the pds-4.5-review review-fix from `pds-4.5-review` to `pds-4.5-2` … pds-4.5-2's documentation step closes this note." This follows the session-013 L9 in-place re-address precedent and the owner self-check rule (the owner must be a not-yet-run task).

## Lesson Changes Applied

- **New:** `lessons/lossless-transform-boundaries-pass-unknown-keys-through.md` was written first. `lessons/index.yaml` then got the appended entry (weight 2, category architecture, summary per Section 2), and `total_lessons` went from 93 to 94. The index parses: 94 entries.
- No weight changes, as the review recommended.

## Template Catalogue Changes Applied

- **Rec 1 (medium):** `templates/review/review-fix.md` § Task Creation Path → Compose Task Folders gains a "Data-loss tasks: probe both transform directions and every payload shape" subsection, after Task Context File. The task context lists the load and the save transform, each with every payload shape (flat and wrapped, top level and nested), as concrete input/expected probes to reproduce before any edit. It also names the editor-only keys that must never reach disk. The subsection cites the new lesson. It was applied to `tasks/pds-4.5-2.md` in this same pass.
- **Rec 2 (low):** `templates/evaluator/prompt.md` § Multi-Statement Docker-Side PHP Readback gains a "Name the class fully qualified, and mind `eval-file` scope" paragraph. Rec 2 named § Error Capture "unless a probe-specific heading exists", and this is that probe heading. The paragraph says:
  - task prompts name the fully qualified class (`\SEK\ConfigTransformer`; `namespace SEK;`, `SEK\Migrations`);
  - evaluators read the `namespace` line instead of guessing;
  - see `config/commands.json` → `wp-eval-bootstrap-globals`;
  - `eval-file` top-level variables are function-scoped, so use `$GLOBALS` or parameters.
- **Rec 3 (low):** `templates/review/phase-review.md` Context Loading item 9 gains a "Superseded re-carry copies are dispositioned once" sub-bullet. It says to disposition a note once, against its newest re-carry, and to name the older copies together in one line.
- **Composition diagram sync:** no template file was added, renamed or removed, and no template's purpose changed. Following the catalogue's own convention of recording updates per entry, `templates/composition-diagram.md` gains three "As of the pds-4.5-review update" notes:
  - a bullet in the `evaluator/prompt.md` subsection (Rec 2);
  - a sentence on the `review/phase-review.md` entry (Rec 3);
  - a sentence on the Review Pipeline Flow's Review Fix item (Rec 1).

  Checklist: every subsection still points to an existing file, and the Template Reference list is unchanged and consistent.

## Validation

All gates ran from `/data/projects/wp-component-editor/` one at a time, with output redirected to a log and the exit code read directly. Logs are in the session scratchpad under `gates/`.

| Gate | Result |
|---|---|
| `make isAccessible SITE=free` / `SITE=premium` | 0 / 0 |
| `make test` | 0. Free `Tests: 817, Assertions: 4751, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`. Unchanged from the review, because the rename keeps the count. |
| Renamed test by name (`phpunit --testdox --filter passes_a_post_type_schema_key_through`, free php-cli) | 0, `OK (1 test, 3 assertions)` |
| `make check-pot` | 0 (no string changed) |
| `npm run type-check` / `npm run lint` | 0 / 0 |
| `npm run test -- --run` | 0: 136 files, 2247 tests |
| `npm run build:free` / `npm run build:premium` | 0 / 0; no tracked change |
| Playwright `spot-check-free` (`--output=test-results/pds-4.5-review-fix/free`) | 0: 25 passed, 2 skipped |
| Playwright `spot-check-premium` (`--output=test-results/pds-4.5-review-fix/premium`), run after free exited | 0: 33 passed |
| `npm run package:free` | 0: 410 files, 473 zip entries, sha256 `92197e92…`; `php -l` 31/31 clean; release-input git status unchanged |
| `npm run check:package` | 1 (expected): FAIL only `placeholder-urls`, at `section-editor-kit.php:31` (`SEK_DOCS_BASE_URL`); source-parity and freshness PASS |
| `npm run check:package -- --allow-placeholder-urls` | 0: `OK (placeholder-urls BYPASSED, not releasable)`, BYPASSED list `:31` only |
| docs-site `npm test` | 0: 3 files, 101 tests (voice and em-dash gates included; `rg -c '—'` on the page finds 0) |
| docs-site `npm run type-check` | 0: 0 errors, 0 warnings |
| docs-site `npm run check:field-reference` | 0: 43 fragments up to date |
| docs-site `npm run build` | 0: 34 pages; the built `config-editor/index.html` holds the new sentence |
| YAML parse | `tasks/index.yaml` (37/37, all deps resolve), `lessons/index.yaml` (94/94) |
| `git status --porcelain -- site/web/app/themes/` | empty |

Plugin source changed (a comment in `ConfigTransformer.php`, plus a test file), so the full gate set above was re-run, including both Playwright projects and the packaging gates. No residual gate list is handed on.

## Files changed

**Monorepo:**

- Plugin:
  - `site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php` (L2 comment)
  - `site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php` (L2 rename and comment)
- Lessons:
  - `.context/praxis/lessons/index.yaml`
  - `.context/praxis/lessons/lossless-transform-boundaries-pass-unknown-keys-through.md` (new)
- Templates:
  - `.context/praxis/templates/review/review-fix.md`
  - `.context/praxis/templates/evaluator/prompt.md`
  - `.context/praxis/templates/review/phase-review.md`
  - `.context/praxis/templates/composition-diagram.md`
- Spec:
  - `progress/session-024.md` (L3 and the note re-address)
  - `tasks/index.yaml`
  - `tasks/pds-4.5-review/documentation/prompt.md`
  - `tasks/pds-4.5-2.md` (new)
  - `tasks/pds-4.5-2/**` (new)
  - `tasks/pds-4.5-re-review/**` (new)
  - this handoff

**docs-site** (nested repo): `src/content/docs/defining-sections/config-editor.mdx` (L1).

Not touched by me:

- `tasks/pds-4.5-review/handoffs/index.yaml`, the orchestrator's pre-existing edit;
- the untracked review report and the review and human-decision handoffs.

`build/section-editor-kit/`, `plugins/section-editor-kit/dist` and `test-results/` were regenerated by the gates and are gitignored. No progress session was written here, following the pds-4-review precedent; the documentation step writes it (`type: review-fix`).

## Notes for the documentation step and the orchestrator

- **Proposed commits** (the orchestrator commits; do not commit before the documentation step adds its session):
  - **Monorepo:** `[pds-4.5-review]: fix - Correct the passthrough comment and test name, add the transform-boundary lesson and three template rules, create pds-4.5-2 and pds-4.5-re-review`. Body: L2 comment and rename (no behaviour change); L3 session line; `[pds-4.5-1 → pds-4.5-review]` re-addressed to `pds-4.5-2`; the new lesson `lossless-transform-boundaries-pass-unknown-keys-through`; template Recs 1–3 plus their catalogue notes; M1 route (b) as pds-4.5-2 plus pds-4.5-re-review, with pds-5-1 waiting on the re-review. The documentation step may fold this into its `[pds-4.5-review]: chore - Mark Phase 4.5 review passed, record session-NNN` commit instead, per its template.
  - **docs-site:** `[pds-4.5-review]: docs - State which top-level keys the config editor does not keep`. Body: the L1 sentence on empty list or map values and on keys named `content` or `_filePath`; the field-level wording is left to pds-4.5-2.
  - End each with the `Co-Authored-By` trailer.
- **Task status and next task:** M1 is remediated by task creation, and L1–L3 inline, so `task_status_intent` for pds-4.5-review is `passed`. `current_phase` stays `4.5`. Expect `next_task: pds-4.5-2` (the documentation prompt was updated to say so).
- **Register:**
  - Re-carry `[pds-4.5-1 → pds-4.5-2]` as open. pds-4.5-2's documentation step closes it.
  - Re-carry the other 15 open notes per the review's Appendix D.
  - No note was closed in this step.
- **Re-review:** built in as `pds-4.5-re-review`, which runs after pds-4.5-2.
