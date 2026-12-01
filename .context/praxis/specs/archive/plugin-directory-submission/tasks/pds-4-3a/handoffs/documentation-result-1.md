# Documentation Result: pds-4-3a

session_file: /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-021.md
session_number: 21
session_type: deviation (the generator reported three pre-approved, non-budget-counted deviations D1 to D3)

commit_message: |
  [pds-4-3a]: fix - Store demo-imported image fields as {id,url,alt,thumbnail}

  The demo importer wrote every image field as a bare attachment ID, but the
  editor's ImageField reads only the {id, url, alt, thumbnail} object, so an
  imported Backdrop Image showed "Select Image" in the editor while the
  front end rendered it. Maker decision: the object is the canonical stored
  image shape by design (it keeps templates free of ad-hoc attachment
  lookups), so the importer changes and the field does not.

  DemoImporter::expandLeafValue() case 'image' now calls resolveImageValue(),
  the former gallery-only resolveGalleryItem() renamed and shared by image
  leaves and gallery items. Unresolved values still pass through. Every
  import path (top-level, nested children, tabs, repeaters, starter install)
  reaches it. Tests assert the object through a new AssertsImageObject trait
  and a resolver unit test; StarterSourceRenderTest keeps both render shapes.
  Header comments in the starter hero, the classic and Blade theme blocks,
  the Fieldwork vocabulary and the commented-template convention now state
  the object shape.

  Live check on the free site: a fresh starter install stores the object and
  the editor shows the thumbnail with Change and Remove. Existing dev-site
  showcase data keeps legacy bare IDs until re-imported.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

docs_site_commit_message: |
  docs: describe image field values as the stored object

  handles-and-blade.mdx now says sek_image() takes an image field's stored
  {id, url, alt, thumbnail} object, and your-first-section.mdx says it takes
  image field values rather than attachment ids. Follows the demo importer
  fix in the monorepo (pds-4-3a).

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: "(absent; registered by this step)"
  to: passed
phase_completed: null   # pds-4-3 and pds-4-review remain in Phase 4; current_phase stays 4
next_task: pds-4-3      # unchanged; pds-4-3 stays pending for the maker-directed revise round
deviations_recorded:
  - D1 convention doc corrected (pre_approved true, budget_counted false)
  - D2 shared AssertsImageObject trait + resolver unit test (pre_approved true, budget_counted false)
  - D3 StarterSourceRenderTest relabel (pre_approved true, budget_counted false)
meta_updates: "meta.total_tasks 32 -> 33; deviation_tracking.sanctioned_count 8 -> 11 (pds-4-3a: 3); current_count unchanged (2); tasks_with_deviations unchanged (n = 0 budget-counted)"
bookkeeping_done:
  - "pds-4-3a registered in tasks/index.yaml directly after pds-4-3 with the prescribed field set"
  - "pds-4-review dependencies now [pds-4-1, pds-4-2, pds-4-3, pds-4-3a]"
  - "next_task already pds-4-3; left as is"
diagram_updates: null   # diagrams: []
audit_summary: null

## Assumption Log audit
`rg -n 'Assumption Validation Log' spec.md` returned `52:### Assumption Validation Log`. No row A1 to A7 concerns the importer or stored image shape. No row changed; `spec.md` untouched.

## Coordination notes
Emitted as a line-start token in session-021.md (self-grep `rg -n '^COORDINATION-NOTE \(open\)' progress/session-021.md` returns 1 line): `COORDINATION-NOTE (open): [pds-4-3a → pds-4-3]`. It says the importer fix landed, the revise round retakes screenshot-1 only per `tasks/pds-4-3/handoffs/visual-approval-result-1.md`, the retake needs a fresh starter install (legacy showcase page 4 holds bare IDs), and it cross-references `[pds-2.5-1 → pds-4-3]` as a separate, still-open obligation. No existing register note said screenshot-1 must be retaken after an image fix (the requirement lived only in the frozen visual-approval handoff), so nothing was flipped. Inbound sweep for `→ pds-4-3a]` found none.

## Files written by this step
- progress/session-021.md (new), progress/index.yaml (total_sessions 21, last_session 21, entry 21), tasks/index.yaml (pds-4-3a entry, total_tasks, sanctioned_count, pds-4-review dependencies), handoffs/documentation-result-1.md, handoffs/process-reflection-documentation.md.
- No git command run (read-only `git status` and `git diff` only).

## Staging lists (verified against `git status --porcelain` in both repos and the generator's files-changed list)

files_to_stage:
  # source
  - site/web/app/plugins/section-editor-kit/includes/DemoImporter.php
  - site/web/app/plugins/section-editor-kit/starter/sections/sek-hero.php
  # tests
  - site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php
  - site/web/app/plugins/section-editor-kit/tests/DemoImporterClassicThemeTest.php
  - site/web/app/plugins/section-editor-kit/tests/StarterDemoImporterTest.php
  - site/web/app/plugins/section-editor-kit/tests/StarterSourceRenderTest.php
  - site/web/app/plugins/section-editor-kit/tests/Support/AssertsImageObject.php
  # theme header comments
  - site/web/app/themes/starterkit-classic/blocks/hero.php
  - site/web/app/themes/starterkit-classic/blocks/showreel.php
  - site/web/app/themes/starterkit-classic/blocks/team.php
  - site/web/app/themes/starterkit-classic/blocks/testimonial.php
  - site/web/app/themes/starterkit/resources/views/blocks/hero.blade.php
  - site/web/app/themes/starterkit/resources/views/blocks/showreel.blade.php
  - site/web/app/themes/starterkit/resources/views/blocks/team.blade.php
  - site/web/app/themes/starterkit/resources/views/blocks/testimonial.blade.php
  # vocabulary and conventions docs
  - .context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md
  - .context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md
  # spec bookkeeping
  - .context/praxis/specs/plugin-directory-submission/tasks/index.yaml
  - .context/praxis/specs/plugin-directory-submission/progress/index.yaml
  - .context/praxis/specs/plugin-directory-submission/progress/session-021.md
  # the whole task folder (untracked; includes generator/evaluator/documentation prompts, handoffs/*.md, index.yaml, the two live-*.png, live-state-*.txt, live-state-dump.php, process reflections, this file)
  - .context/praxis/specs/plugin-directory-submission/tasks/pds-4-3a/

docs_site_files_to_stage:   # nested repo /data/projects/wp-component-editor/docs-site, paths relative to it
  - src/content/docs/core-concepts/handles-and-blade.mdx
  - src/content/docs/getting-started/your-first-section.mdx

## Staging verification
- Monorepo `git status --porcelain` shows 20 modified plus untracked entries. pds-4-3a owns 17 of the modified/new code and doc files above (2 source, 5 test files incl. the new trait, 8 theme comments, 2 docs), plus tasks/index.yaml, progress/index.yaml, progress/session-021.md and the tasks/pds-4-3a/ folder. All of them match the generator's files-changed list exactly.
  - Count: tracked `site/` files modified = 14 (DemoImporter, sek-hero, 4 tests, 8 theme blocks), `git diff --stat` +107/-31; the new trait is untracked; plus the 2 starterkit-themes docs. That is 14 + 1 + 2 = 17 code and doc files.
- NOT pds-4-3a (leave unstaged for pds-4-3's own commit): `.context/praxis/config/commands.json`, `package.json`, `package-lock.json`, `scripts/build-wporg-assets.mjs`, `wporg-assets/`, `.context/praxis/specs/plugin-directory-submission/tasks/pds-4-3/**` (its `handoffs/index.yaml` modification and the untracked generator, evaluator, visual-approval and process-reflection files).
- docs-site `git status --porcelain`: modified `src/assets/screenshots/manifest.yaml`, `handles-and-blade.mdx`, `demo-sections.mdx`, `your-first-section.mdx`; untracked `src/assets/screenshots/first-run-install-confirmation.png`. pds-4-3a owns only `handles-and-blade.mdx` and `your-first-section.mdx` (their diffs contain just the two attachment-id wording changes, confirmed). `manifest.yaml`, `demo-sections.mdx` and the PNG belong to pds-4-3 (the `[pds-2.5-1 → pds-4-3]` docs shot); leave them unstaged.
- Files touched by BOTH tasks: none among the staged paths. `tasks/index.yaml` and `progress/index.yaml` were unmodified in git before this step (pds-4-3 has not edited them), so including them is clean. `pds-4-3/handoffs/index.yaml` is pds-4-3's only and is excluded.
- Gitignored artifacts the generator regenerated (`npm run package:free` output, build bundles) are not in `git status` and need no staging.
