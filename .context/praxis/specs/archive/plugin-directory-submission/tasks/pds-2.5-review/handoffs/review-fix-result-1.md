# Review-Fix Result: pds-2.5-review (iteration 1), Phase 2.5: docs-site render default, template tag and first-run install pages

```yaml
agent_step: review-fix
task_id: pds-2.5-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-2.5-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all" / "lessons and templates approve"; screenshot owner pds-4-3; marketing report-only
path: inline (all eight findings; prose + record edits, plus one comment-only plugin docblock)
findings_fixed: [M1, M2, M3, M4, L1, L2, L3, L4]
findings_deferred: []
signoff_items_done: [avl-accepted (no change), screenshot-owner-pds-4-3 (token + plan addendum + validations), marketing-report-only (no edit)]
tasks_created: []
lessons: {new: 1, weight_changes: 0, total_lessons: 90 -> 91}
templates: {recommendations_applied: 4, files_changed: 7}   # 2 pipeline YAMLs, create-next-tasks SKILL, product-docs-content, evaluator/prompt, composition-diagram (+ this task's index/manifest model raise)
behaviour_change: none   # helpers.php change is docblock-only (git diff -w shows only ` * ` lines)
validation: all-green   # 4 docs gates + full monorepo gate set (helpers.php touched)
git_commits: none   # orchestrator commits both repos
```

## Scope honoured

I applied the scope recorded in `handoffs/human-decision-result-1.md` and did not re-ask the human:

- **Decision 1:** REQUEST_CHANGES, "fix all": M1 to M4 and L1 to L4.
- **M2:** the optional `helpers.php:124-126` docblock alignment was done (comment-only).
- **Sign-off points:**
  - AVL: accepted, no row changed.
  - Screenshot owner: **pds-4-3**, with a scope addendum.
  - Marketing site: report only, nothing edited.
- **Decision 2:** new lesson `trace-docs-claims-per-execution-path`.
- **Decision 3:** Section 3 Recommendations 1 to 4.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| M1: the no-opt-in error message is said to name the template path on every path | Medium | Fixed | `render-pipeline.mdx` "Classic PHP vs Blade": every section the plugin renders becomes the `sek-preview-error` div with "Template render failed". This holds on live preview updates, `sek_render_sections()` and the `render-content` REST route. Only the two server-rendered paths (template tag, REST) name the unresolvable path; a live preview update shows the bare text. Re-traced: `PreviewController.php:610-614` (bare), `SectionRenderService.php:280` and `:688` (with message). |
| M2: "any template that calls the tag previews live" | Medium | Fixed | `render-sections-template-tag.mdx` § Live preview now lists the fixed candidate set the full-page preview renders. Classic pages: the assigned page template, then `page.php`, `singular.php`, `index.php`. Classic other post types: `single.php`, `singular.php`, `index.php`. Blade: the `page`/`single` view, then `singular`, then `index`, with no page templates. It also says that `front-page.php`, `page-{slug}.php`, `home.php` and `single-{type}.php` are never what the preview renders, and gives the remedy (also call the tag from `page.php`, or assign a page template that calls it). Re-traced: `PreviewController::renderClassicTemplate()` `:502-519`, `renderTemplate()` `:412-416`, `src/preview/preview.ts:50,194,263`. **Docblock aligned (comment-only):** `site/web/app/plugins/section-editor-kit/includes/helpers.php`, `sek_render_sections()` docblock, now states the same candidate list instead of "any template". For consistency, `demo-sections.mdx` § "The demo page on the front end" now says the preview updates live *because the preview renders the page's assigned template*, and links § Live preview. |
| M3: the Sage hand-setup path omits the `sek/render_mode` opt-in | Medium | Fixed | `getting-started/install.mdx` step 4 has a new paragraph. It gives the plain-PHP default and the Sage/Acorn opt-in `add_filter('sek/render_mode', fn () => 'sage');` (usually `app/filters.php`), says what happens without it (the plugin's renders come out as error boxes), and links `/defining-sections/render-pipeline/#classic-php-vs-blade`. `getting-started/your-first-section.mdx` has a one-line note under the Blade tab with the same filter and link. |
| M4: the deferred-screenshot note is not in the register and has no owner task | Medium | Fixed | `progress/session-014.md` § Deferred Tokens: the bullet is replaced by a line-start token, `COORDINATION-NOTE (open): [pds-2.5-1 → pds-4-3] docs-site getting-started/demo-sections.mdx — prose-only; no first-run install screenshot … (deferred: pds-4-3 scope addendum; …)`. The section now explains the re-emission. Self-grep: `rg -c 'COORDINATION-NOTE \(open\): \[pds-2.5-1' progress/session-014.md` → **1** (line 71). The owner now has scope (see Sign-off items). |
| L1: "everything it wrote is undone" stated unconditionally | Low | Fixed | `demo-sections.mdx` adds "If the undo itself cannot finish, the notice lists the files still in the theme so you can delete them from the theme folder." (matches `starterUndoIncompleteNotice`). |
| L2: only the fresh-state card is described | Low | Fixed | `demo-sections.mdx` § Where the card appears has a new paragraph on the kept-files state. Card titled **Demo sections**, the exact `starterKeptFilesCardDescription` text, and **Remove demo install** in place of **Review the changes** (`AdminPages::renderStarterInstallCard()`). The "demo is already installed" blocker bullet now also describes the kept-files variant (`starterBlockerAlreadyInstalledKeptFiles`, paraphrased like the sibling bullets). |
| L3: "no editor markup" on the live page | Low | Fixed | `render-sections-template-tag.mdx`: "…so the live page carries no `data-section-id` markers." |
| L4: four record errors in session-014 plus the index omission | Low | Fixed | `progress/session-014.md`: (a) the open-note sweep line now says 11 distinct open notes and enumerates them: 8 Phase 1, `session-009.md:78`, `:80`, `session-012.md:73`. Numbered-list copies are noted as re-carry lists, with a correction marker. (b) "50 claims" → "20 claim rows". (c) The AVL table splits A1, A2, A4 (Confirmed; A1 closed-with-deferral) from A3 (Pending, pds-6-3). (d) `verify-framework-specifics-against-installed-source` is added to § Lessons Applied and to `progress/index.yaml` session 14 `lessons_applied`. |

### Sign-off items

| Item | Status | Notes |
|---|---|---|
| AVL | Accepted | No row validates in 2.5; `spec.md` untouched. |
| Screenshot owner: pds-4-3 | Done | `project-plan.md` § pds-4-3 has a "Scope addendum" bullet. It covers one docs-sized capture of the install confirmation screen on the same agent-browser run, a `docs-site/src/assets/screenshots/manifest.yaml` record, the embed on `getting-started/demo-sections.mdx` (nested repo, its own commit), the four docs gates joining validation, and ownership of the `[pds-2.5-1 → pds-4-3]` token, flipped in place. pds-4-3 has no task folder yet, so the plan is where create-next-tasks will read it. `tasks/index.yaml` pds-4-3 `validations` gains `docs-build, docs-test, docs-type-check, docs-check-field-reference`, with a comment. YAML parses (32 tasks, `total_tasks` 32). |
| Marketing site | Report only | Not edited. The "a YAML file plus a Blade template" framing at `marketing-site/src/components/sections/MechanismGrid.astro:37`, `MechanismSpine.astro:60`, `ArticleReadingBody.astro:38` (plus `CompareMatrix.astro:89` "Blade templates") stays recorded in the human-decision handoff for the human. |

## Deferred Findings

None.

## Lesson Changes Applied

- **New `trace-docs-claims-per-execution-path`** (weight 3, category process). I wrote the detail file `.context/praxis/lessons/trace-docs-claims-per-execution-path.md` first, then appended the index entry. The lesson: trace a runtime-behaviour docs claim on every path that reaches it, and treat a docblock as a claim. A quantified claim needs its domain enumerated, and the producing `file:line` is cited. Origin: M1 and M2.
- `total_lessons` 90 → 91; entry count 91; YAML parses. No weight changes, deprecations or merges (per Section 2).

## Template Catalogue Changes Applied

1. **Rec 1 (high): documentation-step model rule.**
   - Pipeline YAMLs: a comment on `step: documentation` in `templates/base/standard-pipeline.yaml`, and on the `documentation` step in `templates/base/review-pipeline.yaml`. Haiku is the default only for documentation steps that do no register work. Task creation raises the step to `sonnet` whenever the task closes, re-addresses or emits `COORDINATION-NOTE` tokens, or edits the AVL. The comment carries the evidence (pds-1.5-1, pds-2-2, pds-2.5-1 vs pds-2-5).
   - Mirrored in `.frameworks/praxis/routes/create-next-tasks/SKILL.md`, in both the implementation-task model sentence and the review-task model list.
   - **Applied to this task:** `tasks/pds-2.5-review/index.yaml` documentation `model: haiku` → `sonnet`, with a comment. Its step re-carries the register, including the new token. `manifest.yaml` records the raise.
2. **Rec 2 (medium):** `templates/generator/product-docs-content.md` Discipline 3 has a **per-path clause** for documented behaviour. It covers: trace each entry point; state the common truth or the path difference; a docblock or prompt-supplied claim gets verified against executing code; enumerate the domain of an "any/every/each" claim; cite the producing `file:line` per path. It cites the lesson.
3. **Rec 3 (medium):** `templates/evaluator/prompt.md` has a new `### Docs Truthfulness Audit (product-docs tasks)` subsection, after Positive-Confirmation Count Sweeps. It requires:
   - executing-code citation (a docblock-only row is UNVERIFIED);
   - every path traced;
   - quantified domains enumerated with a member count;
   - the voice-rulebook path (`.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`);
   - an audience sweep beside the old-statement sweep, each with a positive control.
4. **Rec 4 (low):** `templates/generator/product-docs-content.md` § How to Work has an "Index large source files before reading them" line (over about 500 lines: `rg -n 'function ' <file>` first, then ranges).

- **Composition diagram sync:** `templates/composition-diagram.md` updated with three changes:
  - a pds-2.5-review paragraph in the `generator/product-docs-content.md` subsection (Recs 2 and 4);
  - a pds-2.5-review bullet in the `evaluator/prompt.md` subsection (Rec 3);
  - a "Documentation-step model rule" paragraph under `## Documentation Templates` (Rec 1).

  No template file was added, renamed or removed, so the Template Reference list is unchanged.

## Changed files

### docs-site (nested repo; needs its own commit)

- `docs-site/src/content/docs/defining-sections/render-pipeline.mdx` (M1)
- `docs-site/src/content/docs/defining-sections/render-sections-template-tag.mdx` (M2, L3)
- `docs-site/src/content/docs/getting-started/demo-sections.mdx` (L1, L2, M2 consistency sentence)
- `docs-site/src/content/docs/getting-started/install.mdx` (M3)
- `docs-site/src/content/docs/getting-started/your-first-section.mdx` (M3)

`git -C docs-site diff --stat`: 5 files, +55/-9.

### Monorepo

- `site/web/app/plugins/section-editor-kit/includes/helpers.php`: M2 docblock, comment-only.
- `.context/praxis/specs/plugin-directory-submission/progress/session-014.md`: M4, L4a to L4d.
- `.context/praxis/specs/plugin-directory-submission/progress/index.yaml`: L4d.
- `.context/praxis/specs/plugin-directory-submission/project-plan.md`: pds-4-3 scope addendum.
- `.context/praxis/specs/plugin-directory-submission/tasks/index.yaml`: pds-4-3 docs-gate validations.
- `.context/praxis/specs/plugin-directory-submission/tasks/pds-2.5-review/index.yaml` and `manifest.yaml`: documentation model raised to sonnet (Rec 1).
- `.context/praxis/lessons/trace-docs-claims-per-execution-path.md` (new) and `.context/praxis/lessons/index.yaml`.
- `.context/praxis/templates/base/standard-pipeline.yaml`, `.context/praxis/templates/base/review-pipeline.yaml`, `.context/praxis/templates/generator/product-docs-content.md`, `.context/praxis/templates/evaluator/prompt.md`, `.context/praxis/templates/composition-diagram.md`.
- `.frameworks/praxis/routes/create-next-tasks/SKILL.md`.
- This handoff. `handoffs/index.yaml` was not touched (orchestrator / documentation step).

## Validation

| Gate | Result |
|---|---|
| docs-build (`cd docs-site && npm run build`) | exit 0; 34 pages. Built anchors resolve: `#live-preview` on the tag page, `#removing-the-demo-install` on demo-sections, and `classic-php-vs-blade` linked from install, your-first-section and demo-sections built HTML (1 each). |
| docs-test (`npm test`) | exit 0; 3 files, 101/101 |
| docs-type-check (`npm run type-check`) | exit 0; 0 errors / 0 warnings / 0 hints |
| docs-check-field-reference | exit 0; 43 fragments up to date |
| Stale-default sweep | `rg -n -i "default[^.]*'sage'\|fn \(\) => 'classic'" docs-site/src/content/docs` → no output, exit 1. Positive control `rg -n render_mode docs-site/src/content/docs` → `render-pipeline.mdx:66,72`, `your-first-section.mdx:120`, `install.mdx:96`. |
| Audience sweep (Rec 3 shape) | Pages that state or link the opt-in: `render-pipeline`, `render-sections-template-tag`, `install`, `your-first-section`, `demo-sections`. Other `sage\|acorn` hits are substring false positives ("usage", "message") or pages the review dispositioned out of scope as file-layout pages (`handles-and-blade`, `sek-yml`, `config-and-yaml`, `cli`, `reference/cli`). |
| Voice self-check (changed pages) | `rg -c '—'` → 0 on all five pages. A banned-term word grep over the added lines → exit 1 (0 hits). |
| Monorepo diff-name sweep | `git diff --name-only \| rg -v '^\.context/\|^\.frameworks/'` → `site/web/app/plugins/section-editor-kit/includes/helpers.php` only, so the full gate set was run. `git diff -w` of that file shows only docblock (` * `) lines; `php -l` in `sek_free_php_cli` is clean. |
| `make test` | exit 0. Free `Tests: 798, Assertions: 4523, Skipped: 1` (pre-existing skip); premium `OK (317 tests, 1659 assertions)`. |
| `make check-pot` | exit 0; both `.pot` files up to date. |
| `npm run type-check` / `lint` / `test` | exit 0 / 0 / 0 (135 files, 2123 tests) |
| `npm run build:free` / `build:premium` | exit 0 / 0; no tracked `dist/` change (`git status` shows only `helpers.php` outside `.context/`/`.frameworks/`). |
| Register self-grep | `rg -c 'COORDINATION-NOTE \(open\): \[pds-2.5-1' progress/session-014.md` → 1. |
| YAML parses | `lessons/index.yaml` (91/91), `progress/index.yaml`, `tasks/index.yaml` (32), both base pipelines, the pds-2.5-review index and manifest. |

## Notes for the documentation step

- **Commits (orchestrator):** two repos.
  - docs-site: the five pages above. Suggested subject: `[pds-2.5-review]: fix - Correct preview and error-message scope, add Sage opt-in and demo edge states`.
  - Monorepo: `helpers.php` docblock plus the `.context/`/`.frameworks/` changes.
- **No progress session was written here** (precedent: pds-2-review, pds-1.5-review). The documentation step writes it (`type: review-fix`) with the table above, the lesson and template changes, and the register dispositions below.
- **Register for the session:**
  - New open token `session-014.md:71` `[pds-2.5-1 → pds-4-3]`, owned by pds-4-3.
  - Re-carry unchanged: `session-009.md:78` (→ pds-6-4), `:80` (→ pds-6-2), `session-012.md:73` (→ pds-6-3), and the eight Phase 1 notes. That makes 12 distinct open notes.
  - Nothing closed in this step.
- This task's documentation step now runs on `sonnet` (Rec 1).
- **Observation (no action, out of approved scope):** `core-concepts/handles-and-blade.mdx:77-95` shows the Blade contract "rendered in a Sage theme" without mentioning the opt-in. The review dispositioned it out of scope as a file-layout page, and the pages that set up a theme now carry the opt-in. A future docs pass could add a link to § Classic PHP vs Blade there.
- **Re-review:** the template recommends a phase re-review after fixes. Every fix here is prose or a record, and all gates are green, so a re-review is at the orchestrator's discretion.
