# Review-Fix Result: pds-4.5-re-review (iteration 1), Phase 4.5 re-review: field-level unknown keys preserved on save

```yaml
agent_step: review-fix
task_id: pds-4.5-re-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all", M1 = route (b); "lessons and templates approve"
path: mixed   # L1, L2 inline (plus notes 3/4 re-addressed); M1 via the Task Creation Path
findings_fixed_inline: [L1, L2]
findings_routed_to_task: {M1: pds-4.5-3}
findings_deferred: []
signoff_items: {avl: accepted-no-change, field_level_orphans_ui: accepted, d1: maker-confirmed}   # D1 index text left to the documentation step (prompt updated)
tasks_created: [pds-4.5-3, pds-4.5-re-review-2]   # sub-phase 4.5 (no new phase number); total_tasks 37 -> 39
dependency_wiring: "pds-4.5-3 <- pds-4.5-re-review; pds-4.5-re-review-2 <- pds-4.5-3; pds-5-1 and pds-review-full += pds-4.5-re-review-2"
register: "session-026 notes 3 and 4 re-addressed in place [pds-4.5-2 → pds-review-full] -> [pds-4.5-2 → pds-4.5-3], still (open), probe evidence replaces 'code trace not run'"
lessons: {sharpened: 2, weight_changes: {lossless-transform-boundaries-pass-unknown-keys-through: "2 -> 3"}, total_lessons: 94}
templates: {recommendations_applied: 3, files_changed: 4}   # review-fix.md, documentation/standard.md, generator/general.md, composition-diagram.md
behaviour_change: none   # L1 docs, L2 session record; no plugin or client source touched
authoring_time_finding: "real-client trace: a form-less field nested in a repeater/tab/inline-section field list is dropped outright by the client children branch (recorded in pds-4.5-3 as cause 3 / probe C3, reproduce-first)"
validation: all-green
git_commits: none   # orchestrator commits both repos
```

## Scope honoured

I applied `handoffs/human-decision-result-1.md` as written and did not re-ask:

- **Decision 1, REQUEST_CHANGES, fix all.** L1 and L2 inline, plus the re-routing of session-026 notes 3 and 4. M1 by route (b): new task `pds-4.5-3` (both the PHP lost-stub half and the client handle-reference half) through the Task Creation Path, then `pds-4.5-re-review-2`, with Phase 5 waiting.
- **Sign-offs:** AVL accepted, no row changed. Field-level orphans in the UI accepted. D1 confirmed as maker-approved; `pre_approved: false` and `budget_counted: true` stay. I did not edit the D1 text in `tasks/index.yaml`; the documentation prompt now tells that step to record the confirmation there.
- **Decision 2:** both lesson edits applied as approved.
- **Decision 3:** Recs 1, 2 and 3 applied. Rec 1 is also applied to the `pds-4.5-3` task context.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| M1: a mounted Save Config corrupts form-less field types and deletes a children field's handle-reference `sections:` | Medium | Routed to task **pds-4.5-3** (maker route (b)) | Task context `tasks/pds-4.5-3.md`, folder `tasks/pds-4.5-3/`. Both halves are in scope: the PHP stub rule in `transformFieldEntryToConfig()`, and the client children branch keeping handle-reference items. Details under § Task Creation. |
| L1: field-level exception list in `config-editor.mdx` incomplete | Low | Fixed (docs-site) | `docs-site/src/content/docs/defining-sections/config-editor.mdx:59-65`. The exception sentence now also names the editor marker names (`id`, `_id`, `_inline`, `__kind`, `lostValues`, `_filePath` or `$sekWrapper`; I added `$sekWrapper` because it is in `ENTRY_EDITOR_MARKERS`, `ConfigTransformer.php:106`, alongside the six the decision named). It adds: "A field-level key whose value is an empty map (`{}`) is kept, but saving writes it back as an empty list (`[]`)." The wording does not mention form-less types or handle-reference children, so it stays true after pds-4.5-3. pds-4.5-3 checks the page and adds a sentence only if what the author sees needs saying. |
| L2: two session-026 statements do not match the record | Low | Fixed | `progress/session-026.md:38` now reads "(nested repo, committed as docs-site `07527e1`)". The Live check paragraph gains a statement that the two PNGs are byte-identical (sha256 `67bbaffb…`, 179735 bytes, 1440×3590; I re-hashed them). It says the generator handoff does not record how the second file was produced, so it is either a copy or a capture of an identical render. The pair is to be read as one capture of the editor state, which is the same before and after the save, and the save itself is established by the YAML read-back and the state dumps. |
| Notes 3 and 4 (session-026) | (register) | Re-addressed | `[pds-4.5-2 → pds-review-full]` children handle-reference sections and form-less field types are now `[pds-4.5-2 → pds-4.5-3]`, still `(open)`. They were re-addressed in place, following the session-024 precedent. "code trace not run" is replaced with the re-review's probe evidence (§ M1, Appendix A.3 cells, including the fact that `type:` is deleted too). A re-address clause names this review-fix and says pds-4.5-3's documentation step closes them. The section's lead-in sentence and self-grep line note the new owners. The open-token count stays at 4 (`rg -c '^COORDINATION-NOTE \(open\):'` returns 4). These were the only token copies in `progress/` and `spec.md`. |

## Task Creation (M1, route (b))

I followed the Task Creation Path of `templates/review/review-fix.md`, mirroring the pds-4.5-review → pds-4.5-2 / pds-4.5-re-review precedent.

**Authoring-time probe (Rec 1 applied at task creation).** I ran the real `reconcileSections()` through `jiti` from the session scratchpad (`scratchpad/probe/p.mjs`), with the free field-type YAMLs as `sectionLists.fieldTypes`. Results:

- A top-level `auto-uuid` entry becomes the stub `{handle: 'auto-uuid', lostValues: {label, handle}}`. This matches the review.
- A `children` entry with `childrenSections: [{_id, sectionHandle}]` comes back with `childrenSections: []`. This matches the review.
- **New:** a `repeater` whose `fields` held a `text` and an `auto-uuid` entry came back with `fields: [text]` only. The nested form-less field is **dropped outright**, not stubbed. Nested field lists (a repeater's, a tab's and an inline section's `fields`) are `type: children` form fields with `sections: "fieldTypes"`, so they go through the same children branch, and that branch has no stub path.

This is M1's defect class at nested depth. The review's top-level seeds did not reach it. It is recorded in the task context as cause 3 and probe C3, to reproduce before any fix. The client fix covers it: unmatched children items are kept as stubs, sharing `reconcileSections()`'s code. If C3 does not reproduce, the generator records that and drops that part.

**Created:**

- **`tasks/pds-4.5-3.md`** (task context). It holds:
  - the maker's decision verbatim;
  - the review's probe table, and the three causes (PHP flat fallback, client handle-reference drop, nested form-less drop);
  - the required outcome in seven points: the stub rule, the flat fallback's fate (replace or narrow it, with the caller named), the children-branch rule including `preserveLostValues === false`, the migration runner, the UI not breaking, the leak direction, precedence;
  - **a probe domain per approved Rec 1:** entry class {form-less F, handle-ref R, mixed M, control K} × depth {top-level, repeater, tabs → tab, children inline} × shape {wrapped, flat mounted, flat unmounted} × editor {section, post type}, plus cells C1–C5, L1 (leak scan), L2 (a stub carrying editor values) and R1 (the 45-file corpus);
  - the mounted payloads produced by the real client code (the `jiti` recipe);
  - the guards that skip a class, named: the schema guard's `isset($forms[...])` and its inline-only children sample, and the PHP mirror's loud failure and children drop;
  - docs, files, patterns and out of scope.
- **`tasks/pds-4.5-3/`**, base `standard-pipeline.yaml`:
  - `index.yaml`: generator opus, evaluator sonnet, documentation sonnet.
  - `manifest.yaml`: generator `general.md`, evaluator `prompt.md`, documentation `standard.md`, with 12 customisations.
  - `generator/prompt.md`:
    - Step 0: reproduce first with the real client.
    - Step 1: the PHP stub rule, replacing the flat fallback, the children branch, the migration runner, the UI, no leak.
    - Step 2: tests in both languages. The schema guard and `EmulatesFieldEntryReconcile` are extended and the mirror is proven equal to the client. A real-YAML round-trip case. Separate reversion proofs for PHP and TypeScript. `type-check` right after each `.ts` test (Rec 3).
    - Step 3: the live save under the pds-4-3 bracket, with before and after screenshots hash-compared (the capture-evidence lesson edit).
    - Step 4: docs, only if needed.
    - Step 5: all gates, with both Playwright projects in sequence.
  - `evaluator/prompt.md`: the full gate set, the evaluator's own real-client probe, guard coverage, content-editing no-regression, the corpus, the reversion check, the UI claim, verified live evidence with hashes, docs truth and scope.
  - `documentation/prompt.md`: closes both `[pds-4.5-2 → pds-4.5-3]` notes at every copy (expect two copies each: session-026 and this re-review's documentation session). Expects `next_task: pds-4.5-re-review-2`. Uses the nested-repo commit wording (Rec 2).
  - `handoffs/index.yaml` (`entries: []`) and `handoffs/task-creation-result.md`.
- **`tasks/pds-4.5-re-review-2/`**, base `review-pipeline.yaml`, mirroring pds-4.5-re-review:
  - `index.yaml`: review opus, then `type: human` human-decision, then optional review-fix (opus), then documentation (sonnet).
  - `manifest.yaml`.
  - `review/prompt.md`: re-review mode, writing `reviews/phase-4.5-re-review-2.md`, with the diff scoped to the commits after `29f6cb94` and docs-site `07527e1`. It verifies M1, L1, L2 and the note re-address. It checks both boundaries, the entry-class domain with the real client code, the nested-drop trace, guard coverage, corpus, test strength, live evidence with hashes, all gates plus packaging and docs, the two lesson and three template edits, and the register.
  - `review/human-decision.md`: sign-offs for AVL, and for what the author sees for form-less fields and handle-reference children.
  - `review/review-fix.md`: names both boundaries.
  - `documentation/prompt.md`: on pass, advance to Phase 5 and expect `pds-5-1`.
  - `handoffs/index.yaml` (`entries: []`) and `handoffs/task-creation-result.md`.
- **`tasks/index.yaml`:**
  - `pds-4.5-3` (pending, deps `[pds-4.5-re-review]`, validations `[php-test, type-check, lint, test, build:free, build:premium, check-pot, browser]`, six lessons) and `pds-4.5-re-review-2` (pending, deps `[pds-4.5-3]`) are appended after pds-4.5-re-review.
  - `pds-5-1` deps now include `pds-4.5-re-review-2`; so do `pds-review-full`'s.
  - `meta.total_tasks` goes from 37 to 39, which equals the 39 entries. All ids are unique, every dependency resolves, and every folder exists (checked by script).
  - `meta.phases` is unchanged.
  - `next_task` and `current_phase` are unchanged (`pds-4.5-re-review`, `4.5`); they are left for the documentation step.

**Downstream prompt adjusted:** `tasks/pds-4.5-re-review/documentation/prompt.md` expected `current_phase: 5` and `next_task: pds-5-1`. It now says:

- `current_phase` stays `4.5`, and `next_task` should be `pds-4.5-3`;
- re-carry the two re-addressed notes as `[pds-4.5-2 → pds-4.5-3]`;
- record D1's maker confirmation in `pds-4.5-2`'s deviation entry, with flags and counters unchanged;
- record the L1 docs-site edit by its commit, never as uncommitted.

## Lesson Changes Applied

- **`lossless-transform-boundaries-pass-unknown-keys-through`:** weight 2 → 3.
  - The detail file's "When it applies" gains the entry-class bullet: form-matched, form-less/lost-stub and reference-shaped entries; mounted payloads from the real client code or a proven-equal emulation; a guard that skips a class is blind there.
  - The origin story gains the pds-4.5-re-review layer.
  - Validation now reads "four layers … weight 3 (raised from 2 at pds-4.5-re-review)".
  - The index summary carries the entry-class clause and the new origin.
- **`capture-evidence-verified-not-re-run-for-asset-gates`:** no weight change.
  - The detail file's "When it applies" gains the bullet: hash-compare before and after captures; byte-identical files must be explained or reduced to one.
  - It adds a third origin (pds-4.5-2 / pds-4.5-re-review L2).
  - The index summary carries the same clause.
- `total_lessons` stays 94, with 94 entries and 94 detail files. The index parses.

## Template Catalogue Changes Applied

- **Rec 1 (medium):** in `templates/review/review-fix.md` § Compose Task Folders → "Data-loss tasks", a second paragraph says:
  - enumerate the client's entry classes per nested list (form-matched, form-less → lost-value stubs, reference-shaped);
  - produce the mounted payloads with the real client code (the `jiti` recipe fed by `renderEditPage()`'s `data-config`/`data-field-types`) or an emulation a test proves equal;
  - name any class a round-trip guard skips.

  The origin is cited. It is applied to `tasks/pds-4.5-3.md`.
- **Rec 2 (low):** `templates/documentation/standard.md` § Step 1 gains "Record a nested-repo edit by its commit, not as 'uncommitted'". It uses the "(nested repo, committed by the orchestrator as `[<task-id>]: docs - <subject>`)" form, with the origin. It is applied in the pds-4.5-3, pds-4.5-re-review and pds-4.5-re-review-2 documentation prompts.
- **Rec 3 (low):** `templates/generator/general.md` § Shell (zsh) hazards gains the bullet "Run `npm run type-check` right after writing or editing a `.ts`/`.tsx` test, before any build or live step", with the reason and the pds-4.5-2 origin. It is cited in the pds-4.5-3 generator prompt.
- **Composition diagram sync:** no template file was added, renamed or removed, and no template's purpose changed. Following the catalogue's per-entry convention, `templates/composition-diagram.md` gains three "As of the pds-4.5-re-review update" notes:
  - on the `generator/general.md` entry (Rec 3);
  - under the `documentation/standard.md` entry (Rec 2);
  - on the Review Pipeline Flow's Review Fix item (Rec 1).

  Checklist: every subsection still points to an existing file, and the Template Reference list is unchanged and consistent.

## Validation

All gates ran from `/data/projects/wp-component-editor/` one at a time, with output redirected to a log and the exit code read directly. Logs are in the session scratchpad under `gates/`, and the docs logs under `docs-*.log`.

| Gate | Result |
|---|---|
| `make isAccessible SITE=free` / `SITE=premium` | 0 / 0 |
| `make test` | 0. Free `Tests: 835, Assertions: 6260, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`. Unchanged from the review. |
| `make check-pot` | 0 |
| `npm run type-check` / `npm run lint` | 0 / 0 |
| `npm run test -- --run` | 0: 136 files, 2250 tests |
| `npm run build:free` / `npm run build:premium` | 0 / 0 |
| docs-site `npm test` | 0: 3 files, 101 tests (voice and em-dash gates included) |
| docs-site `npm run type-check` | 0: 0 errors, 0 warnings, 0 hints |
| docs-site `npm run check:field-reference` | 0: 43 fragments up to date |
| docs-site `npm run build` | 0: 34 pages; the built `config-editor/index.html` contains the new sentence (`sekWrapper` found) |
| YAML parse | `tasks/index.yaml` (39/39, all deps resolve, all folders exist), `lessons/index.yaml` (94/94), both new `index.yaml` and `manifest.yaml` files |
| `git status --porcelain -- site/web/app/themes/` | empty |

Plugin and client source did not change: L1 is docs and L2 is a session record. Per the review-fix prompt, the Playwright projects and the packaging gates were therefore not re-run. pds-4.5-3 runs Playwright, and pds-4.5-re-review-2 runs Playwright and packaging after the source changes.

`git status --porcelain` shows only intended changes:

- **Modified:** the 3 lesson files, `session-026.md`, `tasks/index.yaml`, `tasks/pds-4.5-re-review/documentation/prompt.md`, and the 4 template files.
- **New:** `tasks/pds-4.5-3.md`, `tasks/pds-4.5-3/`, `tasks/pds-4.5-re-review-2/` and this handoff.
- **Pre-existing orchestrator and review files:** `handoffs/index.yaml` (modified), and the untracked report, review handoff and human-decision handoff. I did not touch them.

`git -C docs-site status --porcelain` shows only `src/content/docs/defining-sections/config-editor.mdx`. `docs-site/dist` and the plugin `dist` were rebuilt by the gates and are gitignored.

## Files changed

**Monorepo:**

- Lessons:
  - `.context/praxis/lessons/index.yaml`
  - `.context/praxis/lessons/lossless-transform-boundaries-pass-unknown-keys-through.md`
  - `.context/praxis/lessons/capture-evidence-verified-not-re-run-for-asset-gates.md`
- Templates:
  - `.context/praxis/templates/review/review-fix.md`
  - `.context/praxis/templates/documentation/standard.md`
  - `.context/praxis/templates/generator/general.md`
  - `.context/praxis/templates/composition-diagram.md`
- Spec:
  - `progress/session-026.md` (L2, notes 3 and 4)
  - `tasks/index.yaml`
  - `tasks/pds-4.5-re-review/documentation/prompt.md`
  - `tasks/pds-4.5-3.md` (new)
  - `tasks/pds-4.5-3/**` (new)
  - `tasks/pds-4.5-re-review-2/**` (new)
  - this handoff

**docs-site** (nested repo): `src/content/docs/defining-sections/config-editor.mdx` (L1).

No progress session was written here, following the pds-4.5-review precedent; the documentation step writes it.

## Notes for the documentation step and the orchestrator

- **Proposed commits.** The orchestrator commits, after the documentation step adds its session. End each with the `Co-Authored-By` trailer.
  - **Monorepo:** `[pds-4.5-re-review]: fix - Extend the field-level docs record, sharpen two lessons and three templates, create pds-4.5-3 and pds-4.5-re-review-2`. Body:
    - L2: session-026 names docs-site `07527e1` and explains the byte-identical PNGs;
    - notes 3 and 4 re-addressed to `pds-4.5-3` with the probe evidence;
    - lesson edits: `lossless-transform-boundaries-pass-unknown-keys-through` (entry classes, weight 2→3) and `capture-evidence-verified-not-re-run-for-asset-gates` (hash-compare captures);
    - template Recs 1–3 plus their catalogue notes;
    - M1 route (b) as pds-4.5-3 (PHP lost stub plus client handle-reference and nested items) and pds-4.5-re-review-2, with pds-5-1 waiting on it.

    The documentation step may fold this into its `[pds-4.5-re-review]: chore - Mark Phase 4.5 re-review passed, record session-NNN` commit instead, per its template.
  - **docs-site:** `[pds-4.5-re-review]: docs - Name the editor marker keys and the empty-map rule for field-level keys`. Body: L1, the marker names `id`, `_id`, `_inline`, `__kind`, `lostValues`, `_filePath`, `$sekWrapper`, and a field-level `{}` written back as `[]`.
- **Task status and next task.**
  - M1 is remediated by task creation, and L1 and L2 inline, so `task_status_intent` for pds-4.5-re-review is `passed`.
  - `current_phase` stays `4.5`, and `next_task` should be `pds-4.5-3`. The documentation prompt was updated to say so.
- **Register.**
  - Re-carry the two `[pds-4.5-2 → pds-4.5-3]` notes as open, together with the two `[pds-4.5-2 → pds-review-full]` notes and the 15 standing notes per the review's Appendix D.
  - No note was closed in this step.
- **D1:** record the maker's confirmation in `pds-4.5-2`'s deviation entry in `tasks/index.yaml`, keeping its flags and counters unchanged.
- **Authoring-time finding for the maker's visibility:** the nested form-less drop (cause 3) widens M1 beyond the review's top-level table. It is inside the approved route (b) scope, because it is the same entry class at a deeper level, and Rec 1 requires every depth. It is recorded in the pds-4.5-3 task context as reproduce-first.
- **Re-review:** built in as `pds-4.5-re-review-2`, which runs after pds-4.5-3.
