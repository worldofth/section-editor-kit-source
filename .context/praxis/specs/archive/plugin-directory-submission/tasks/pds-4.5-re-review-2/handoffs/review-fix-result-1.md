# Review-Fix Result: pds-4.5-re-review-2 (iteration 1), Phase 4.5 second re-review: form-less field types and handle-reference children kept on save

```yaml
agent_step: review-fix
task_id: pds-4.5-re-review-2
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review-2.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all"; "lessons and templates approve"
path: inline   # L1 only; no Task Creation Path
findings_fixed_inline: [L1]
findings_routed_to_task: {}
findings_deferred: []
signoff_items: {avl: accepted-no-change, ui_formless_and_refs: accepted-no-follow-up, d1: maker-agreement-recorded, d2: maker-confirmed, content_editor_change: accepted-no-follow-up}   # index text left to the documentation step (prompt updated)
tasks_created: []   # total_tasks unchanged; tasks/index.yaml not edited
lessons: {sharpened: 1, weight_changes: {}, total_lessons: 94}
templates: {recommendations_applied: 3, files_changed: 5}   # review-fix.md, generator/general.md, documentation/standard.md, review/phase-review.md, composition-diagram.md
behaviour_change: none   # docs sentence only; no plugin or client source touched
validation: all-green
git_commits: none   # orchestrator commits both repos
```

## Scope honoured

I applied `handoffs/human-decision-result-1.md` as written and did not re-ask:

- **Decision 1, REQUEST_CHANGES, fix all:** L1 inline (docs-site). No task needed.
- **Sign-offs:** all five accepted (AVL; the UI for form-less fields and handle references; D1 agreement; D2 confirmed as maker-approved; the content-editor change). I did not edit `tasks/index.yaml`. The documentation prompt now tells that step to record D1/D2 in pds-4.5-3's deviation entries, with flags unchanged.
- **Decision 2:** the lesson sharpening applied as approved, weight unchanged.
- **Decision 3:** Recs 1, 2 and 3 applied.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| L1: `config-editor.mdx` does not say that a form-less field's label, handle and unknown keys are not shown anywhere in the editor | Low | Fixed (docs-site) | `docs-site/src/content/docs/defining-sections/config-editor.mdx:69-78`. The paragraph's first sentence now reads: "…shows as an **Unknown section type** card that names only the field type. The card has no inputs and no **Inactive Fields** panel, so the field's label, handle and any other keys it carries are not shown in the editor, but saving keeps them." This squares it with the field-level Inactive Fields promise at `:54-58`. The rest of the paragraph (Referenced section card, saved unchanged at every depth, edit in YAML) is unchanged. The built page `dist/defining-sections/config-editor/index.html` contains the new sentence. |

## Deferred Findings

None.

## Lesson Changes Applied

- **`lossless-transform-boundaries-pass-unknown-keys-through`:** weight stays 3.
  - Detail file, "When it applies": new bullet. For a client-mounted editor, the save path starts at the client's submit handler, not at the reconcile. A direct-to-handler probe skips pre-submit validators (here `src/components/SaveValidator.tsx`). Exercise them, or run a live save that asserts `notice=saved` or the file mtime before the read-back.
  - Origin story: gains the pds-4.5-3 D1 layer. The direct-handler probe reported a corruption, but in the real UI `SaveValidator` blocked the save.
  - Validation: "five layers (… pds-4.5-3 client submit guard)". The weight note records that it is unchanged at pds-4.5-re-review-2.
  - `index.yaml` summary: carries the submit-guard clause and the pds-4.5-3 D1 origin.
- `total_lessons` stays 94, with 94 entries and 94 detail files. The index parses.

## Template Catalogue Changes Applied

- **Rec 1 (medium), `templates/review/review-fix.md` § Compose Task Folders → Data-loss tasks:** in the entry-class paragraph, after the real-client/emulation sentence, I added the pre-submit-guards sentence. It names `src/components/SaveValidator.tsx`, requires a live save that asserts `notice=saved` or the file mtime before the read-back, and explains that a `ConfigFormHandler::handleSubmission()` probe never meets the guards. Origin cited.
- **Rec 2 (low), `templates/generator/general.md` § How to Work:** a new paragraph, **"Assert the save's success signal before the read-back"**, sits directly after the "`agent-browser` is the browser gate" paragraph. It covers `notice=saved`/notice/mtime, says a blocked submit reads as a passing round trip, and says to take the after-save capture on the notice page. It cites the pds-4.5-3 origin and the evaluator-side counterpart (`evaluator/prompt.md` § Form-Rendering Tasks step 4).
- **Rec 3 (low):** the `echo '--- <name>'` / no-`=====` rule was added in two places:
  - in `templates/documentation/standard.md` § How to Work, before `### Step 1`;
  - as a bullet in `templates/review/phase-review.md` § Search-Tool Discipline.
  
  Both are in positive form and point back to `generator/general.md` § Shell (zsh) hazards.
- **Composition diagram sync:** no template file was added, renamed or removed, and no template's purpose changed. Following the catalogue's per-entry convention, `templates/composition-diagram.md` gains four "As of the pds-4.5-re-review-2 update" notes:
  - on the `generator/general.md` entry (Rec 2);
  - under the `documentation/standard.md` entry (Rec 3);
  - on the `review/phase-review.md` entry (Rec 3);
  - on the Review Pipeline Flow's Review Fix item (Rec 1).
  
  Checklist: every subsection still points to an existing file, and the Template Reference list is unchanged and consistent.

## Downstream prompt update

`tasks/pds-4.5-re-review-2/documentation/prompt.md` already expected `current_phase: 5` and `next_task: pds-5-1` on pass. That holds: no task was created, and `pds-5-1` depends on `pds-4.5-re-review-2` (checked in `tasks/index.yaml`). I left that bullet as it was and corrected or added the following:

- **Sign-off points:** five, not two. Each is listed with its recorded answer.
- **pds-4.5-3 deviations in `tasks/index.yaml`:**
  - D1's rationale is to record the maker's agreement (`pre_approved: true`, `budget_counted: false` stay).
  - D2's notes are to read "confirmed as maker-approved at pds-4.5-re-review-2" (`pre_approved: false`, `budget_counted: true` stay).
- **Record correction:** record the M1 top-level "silent corruption" as in fact a blocked save (SaveValidator).
- **Coordination notes:**
  - Both `[pds-4.5-3 → pds-review-full]` notes stay open and are re-carried.
  - The content-editor note gains a clause that the maker accepted the change (sign-off 5), so the closure review only confirms and closes it.
  - Review-fix created no new note.
- **Nested-repo edit:** names `config-editor.mdx` explicitly, to be recorded by its commit.

## Validation

All gates ran from `/data/projects/wp-component-editor/`, one at a time from one script (`scratchpad/gates/run.sh`). Each gate was redirected to its own log and its exit code read directly.

| Gate | Result |
|---|---|
| `make isAccessible SITE=free` / `SITE=premium` | 0 / 0 |
| `make test` | 0. Free `Tests: 844, Assertions: 8191, Skipped: 1`; premium `OK (317 tests, 1659 assertions)` |
| `make check-pot` | 0 |
| `npm run type-check` / `npm run lint` | 0 / 0 |
| `npm run test -- --run` | 0: 137 files, 2260 tests |
| `npm run build:free` / `npm run build:premium` | 0 / 0 |
| docs-site `npm test` | 0: 3 files, 101 tests (voice and em-dash gates included) |
| docs-site `npm run type-check` | 0: 0 errors, 0 warnings |
| docs-site `npm run check:field-reference` | 0: 43 fragments up to date |
| docs-site `npm run build` | 0: 34 pages; the built config-editor page contains the new sentence |
| `lessons/index.yaml` parse | 94 entries = `total_lessons` 94 = 94 detail files |
| `git status --porcelain -- site/web/app/themes/` | empty |

**Gates not re-run:** plugin and client source did not change, so I did not re-run the Playwright projects, `package:free` or `check:package`. The review ran them green on the current source at HEAD `cd6d29d5`, and nothing since touches a runtime surface. No post-closure-audit runtime change applies.

**`git status --porcelain` (monorepo)** shows only intended changes:

- **Modified:** `lessons/index.yaml`, the lesson detail file, the 5 template files and `tasks/pds-4.5-re-review-2/documentation/prompt.md`.
- **New:** this handoff.
- **Pre-existing orchestrator and review files:** `handoffs/index.yaml` (modified), and the untracked report, review handoff and human-decision handoff. I did not touch them.

**`git -C docs-site status --porcelain`** shows only `src/content/docs/defining-sections/config-editor.mdx`.

## Files changed

**Monorepo:**

- `.context/praxis/lessons/index.yaml`
- `.context/praxis/lessons/lossless-transform-boundaries-pass-unknown-keys-through.md`
- `.context/praxis/templates/review/review-fix.md`
- `.context/praxis/templates/generator/general.md`
- `.context/praxis/templates/documentation/standard.md`
- `.context/praxis/templates/review/phase-review.md`
- `.context/praxis/templates/composition-diagram.md`
- `.context/praxis/specs/plugin-directory-submission/tasks/pds-4.5-re-review-2/documentation/prompt.md`
- this handoff

**docs-site** (nested repo): `src/content/docs/defining-sections/config-editor.mdx` (L1).

No progress session was written here, following the pds-4.5-review and pds-4.5-re-review precedent; the documentation step writes it.

## Notes for the documentation step and the orchestrator

**Proposed commits.** The orchestrator commits after the documentation step. Each message ends with the `Co-Authored-By` trailer.

- **Monorepo:** `[pds-4.5-re-review-2]: fix - Sharpen the transform-boundary lesson and three templates with the client submit guard`. Body:
  - lesson `lossless-transform-boundaries-pass-unknown-keys-through`: the save path starts at the client's pre-submit guards (weight stays 3);
  - Rec 1, review-fix data-loss rule: name the pre-submit guards and require a live save that asserts its success signal;
  - Rec 2, generator: assert `notice=saved`/mtime before the read-back;
  - Rec 3: the `=====` separator rule in the documentation and phase-review templates;
  - catalogue notes;
  - the documentation prompt: five sign-offs and D1/D2 recording.

  The documentation step may fold this into its `[pds-4.5-re-review-2]: chore - Mark Phase 4.5 re-review 2 passed, record session-NNN` commit instead, per its template.
- **docs-site:** `[pds-4.5-re-review-2]: docs - Say a form-less field's card shows no keys but saving keeps them`. Body: L1. The Unknown section type card names only the field type, and has no inputs and no Inactive Fields panel. The field's label, handle and other keys are not shown in the editor, but saving keeps them.

**Task status and phase:**

- L1 is fixed and nothing is deferred, so `task_status_intent` is `passed`.
- Phase 4.5 completes: `current_phase` → `5`, and `next_task` → `pds-5-1` by the priority order.

**Re-review:** none is needed. The review recommended APPROVE whether or not L1 was fixed, and the fix is one docs sentence that does not touch the save path.
