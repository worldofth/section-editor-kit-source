# Session 033: pds-review-full (Full-spec review of plugin-directory-submission)

## Summary

The full-spec review of Phases 1 to 5 recommended REQUEST_CHANGES, and the maker chose REQUEST_CHANGES on Decision 1 ("yes happy with the recomendations; 1 sure lets fix in this spec; 2 sure; 3 inline; 4 b; 5 approve lessons and templates"). Review-fix then applied the whole scope: it created a phase-998 closure-fix task for the one High finding, flipped the coordination-note register to closed or merged, made the Assumption Validation Log terminal, wrote `follow-up.md`, edited go-live's `project-plan.md` directly, fixed the four documentary Lows inline together with the stale readme and docs clauses, and fixed the non-object JSON TypeError in product code with a PHPUnit lock. Every gate review-fix owed ran green.

The spec is closure-clean on the register, the AVL and the deferral record. It is not yet closable: the High finding H1 (Tailwind's automatic source detection makes the shipped free ZIP depend on `.context/` and nested-repo prose) is routed to the new tasks `pds-998-1` and `pds-998-review`, and `pds-final` now waits on `pds-998-review`. The product is green at HEAD; the only open defect is the reproducibility of the release artifact, which must be fixed before go-live's first public ZIP.

## Review findings

| Id | Severity | Finding | Disposition |
|---|---|---|---|
| H1 | High | Tailwind v4 auto source detection reads `.context/`, other tracked prose and the `.ignore`-re-included nested repos, so the shipped CSS and the free ZIP sha256 move when praxis text adds a utility-shaped string (cause of `ae9b91ab` to `8b92dce8`: `.focus\:not-sr-only:focus` from `go-live/project-plan.md:382`) | Deferred to task: `pds-998-1` (fix) and `pds-998-review` (re-proof and browser spot-check) |
| M1 | Medium | The future wp.org-submission items have no durable home; Tier A re-derive step missing from go-live | Fixed: `follow-up.md` written; go-live `project-plan.md` edited (gl-5-2 Tier A step, gl-final citation) |
| M2 | Medium | Register not closure-clean (18 notes, 97 open copies) | Fixed: 97 copies flipped (90 merged, 7 closed); four closure tokens below; ownership bullet appended after `spec.md:184` |
| M3 | Medium | AVL A3 and A5 read `Pending`; A1 and A7 pointed at the superseded Phase 6 | Fixed: appendix C.1 to C.4 texts applied verbatim |
| M4 | Medium | `readme.txt:61` and three docs pages stale since pds-5-2 (`DISALLOW_FILE_MODS` shows a notice, not the setup form) | Fixed: one qualifying clause per surface |
| L1 | Low | `project-plan.md` Phase 6 has no supersession banner | Fixed: banner line added; the 1.2.0 text untouched |
| L2 | Low | Non-object JSON body raises a TypeError in `ConfigFormHandler::handleSubmission()` | Fixed: `is_array` guard reusing `invalidJsonData`, plus a data-provider PHPUnit test (free suite 849 to 853) |
| L3 | Low | Deviation-ledger metadata drift in `tasks/index.yaml` | Fixed: band comment updated, `tasks_with_deviations` rule defined and re-derived (13 tasks, 34 entries); `current_count` 6 and `sanctioned_count` 14 re-verified |
| L4 | Low | `pcp-report.md` section 9 stale rows | Fixed: one dated closure note appended; table not rewritten |
| L5 | Low | Marketing "YAML file plus a Blade template" framing at four section components | Deferred to go-live gl-4-1 scope (copy approval gate), recorded in the go-live closure token item (4) and `follow-up.md` G-4 |

### Phase 999 analyses

- **A, acceptance criteria.** None Unmet. Met: 1, 2a, 2d, 3 (browser evidence historical), 4 (flag-free green belongs to go-live gl-1-2), 5a, 5b, 5d, 6. Superseded with owners: 2b to go-live gl-1-2, 2c to go-live gl-7-3, 5c to the future wp.org-submission spec (follow-up.md F-S2), 7a to go-live gl-5-2, 7b to the future wp.org-submission spec (F-S1).
- **G, closure re-proof at HEAD `c0ac9950`.** No `UNRUN` row. ZIP sha256 `8b92dce852f183f2860b6b18802416f7605918697621e2228157ed9f51dcb7a5` (baseline `ae9b91ab…ef71`; the move is H1, stable on a repeat run); `check:package -- --allow-placeholder-urls` exit 0; flag-free `check:package` exit 1 on `placeholder-urls` only (the expected red, owned by gl-1-2); `make plugin-check` exit 0 with gate 0/0/0 and teardown verified in-container; PHPUnit free 849 and premium 317; `make check-pot` clean; Vitest 2272; type-check and lint clean; both builds; `check:wporg-assets` fresh; Playwright 25 passed plus 2 skipped (free) and 33 (premium); the four docs gates green.
- **H, supersession integrity.** Every Phase 6 item has a verified owner except three gaps the review closed through M1 and M3 (Contributors, the Tier A step, the reviewer notes), plus the L1 banner.
- **Out-of-pipeline commits.** The product sweep found none untagged. `31a93f9d [gl]` was reviewed and is accurate apart from M1 and L1; `54182e62`, `c0ac9950` and the four earlier `[ce]` commits are scaffolding; docs-site `b2f1d58` shows no drift; no `[gl-*]` product commit exists.
- **B, dual-write.** All ten canonical phase reviews exist and are non-empty; Phase 6 has none by design.
- **C, AVL audit.** A2, A4 and A6 were already terminal; A1, A3, A5 and A7 resolved as described under Remediation.
- **D, register sweep.** 18 notes, 97 open copies, resolved under Coordination notes at closure.
- **E, untokenized caveats.** Each now has a home in `follow-up.md`: `Tested up to` at submission (F-S6), the `composer.json` and non-Packagist `sek-core` reviewer note and the third-party vendor account (F-S4), the Sage-shaped setup-form defaults (P-7), and the rest as the review's appendix E lists.
- **F, `follow-up.md`.** Written, with the maker's modifications.

## Human decisions

Verbatim: "yes happy with the recomendations; 1 sure lets fix in this spec; 2 sure; 3 inline; 4 b; 5 approve lessons and templates".

**Decision 1 (code findings): REQUEST_CHANGES.** H1 fixed in this spec through the Task Creation Path; M1 to M4 and L1 to L4 through review-fix; L2 inline (answer 3); L5 to go-live gl-4-1.

**Decision 2 (lessons): approve all five.** **Decision 3 (template catalogue): approve all seven.** The Customisation Frequency "incorporate" candidates were not separately approved and were not applied.

### Closure sign-offs

1. **AVL (sign-off 1):** appendix C.1 to C.4 texts accepted verbatim, with `follow-up.md` written.
2. **Seven review-addressed notes (sign-off 2):** form-handle keys and children-stub behaviour closed by this review; sub-object keys, relative `svgPath`, Multiple switch display, English labels and file-mod consistency deferred to the product backlog token; `svgPath` additionally handed to go-live gl-4-5. Fix now: none.
3. **Closure tokens (sign-off 3):** appendix D tokens approved with the go-live token amended (Tier A step now in gl-5-2's plan; items 4 and 5 added), a fourth token for `pds-998-1`, and the ownership sentence after `spec.md:184` approved with line 184 byte-for-byte.
4. **go-live inbound pointer (sign-off 4):** replaced by direct edits to go-live's `project-plan.md`; no entry added to `go-live/spec.md`.
5. **`follow-up.md` (sign-off 5):** approved with modifications (G-3 without the marketing sentence, kit svgPath noted in G-2 and P-2, P-6 removed, browser waiver in Process Notes, date 2026-10-13).
6. **Browser spot-check (sign-off 6):** waived at this gate; moved into `pds-998-review` (agent-browser on the free dev site, load-only, the starter install screen and the config editor, after the Tailwind source change, no saves). The waiver is recorded in `follow-up.md` Process Notes.
7. **Unrun gates (sign-off 7):** none.

## Remediation applied

### Monorepo

Product source (outside `.context/`):

- `site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php` (L2: after the `json_last_error()` check, a non-array body redirects with `invalidJsonData` and returns before `editorToConfig()`; no new translatable string, `.pot` unchanged).
- `site/web/app/plugins/section-editor-kit/tests/ConfigFormHandlerTest.php` (L2: new data-provider test for `5`, `null`, a string and `true`, asserting the redirect, the exact message and that `writeFile` is never called).
- `site/web/app/plugins/section-editor-kit/readme.txt` (M4: line 61 now says that under `DISALLOW_FILE_MODS` a notice to add `.sek.yml` by hand replaces the form).
- Praxis framework files under `.frameworks/praxis/` (create-next-tasks, create-tasks and manage-tasks routes; manifest-schema and task-folder-schema references), from the template catalogue changes.

This spec's tree (`.context/praxis/specs/plugin-directory-submission/`):

- `spec.md`: AVL rows A1, A3, A5 and A7 rewritten with the appendix C texts; A7's backticked citation of the pds-5-2 to pds-6-3 note is byte-for-byte unchanged; the ownership bullet appended after line 184 (line 184 untouched). The diff shows exactly five hunks.
- `project-plan.md` (L1 banner), `pcp-report.md` (L4 closure note), `follow-up.md` (new), `tasks/index.yaml` (phase 998 with two tasks, `total_tasks` 39 to 41, `pds-final` dependencies, L3 ledger fix), `tasks/pds-998-1.md` (new context file).
- Register flips in sessions 005, 007, 009, 012, 015, 017, 018, 020, 023, 025, 026, 027, 028, 029, 031 and 032: state-token changes only, 97 copies. Review-fix flipped every copy of the 18 notes by origin tag and `file:line` per its note-flips table; 90 became merged-into-session-033 and 7 became closed-by-this-review.

Other `.context` paths: `.context/praxis/specs/go-live/project-plan.md` (gl-5-2 Tier A bullet, gl-final citation and flip duty, gl-4-1 Blade-framing copy scope and context files, gl-4-5 kit svgPath replacement and context files; go-live has no task folders yet, so no prompt needed the same addition); five lesson changes (new `build-input-set-is-what-the-toolchain-reads`, two facets on `enumerate-then-reconcile-for-completeness-contracts`, weight changes on `lossless-transform-boundaries-pass-unknown-keys-through` and `spec-trajectory-decisions-in-spec-durable-records`); and the seven template catalogue changes (new `templates/shared/shell-hazards.md` and `templates/base/human-gate-pipeline.yaml`, plus edits across the create-next-tasks route, generator, evaluator, documentation, review templates and `composition-diagram.md`).

### docs-site (nested repo, committed by the orchestrator as `[pds-review-full]: docs - qualify setup-form claims under DISALLOW_FILE_MODS`)

- `src/content/docs/getting-started/demo-sections.mdx`
- `src/content/docs/defining-sections/config-editor.mdx`
- `src/content/docs/defining-sections/sek-yml.mdx`

## Deferrals

`follow-up.md` is the deferral record. It holds the go-live traceability items (G-1 to G-4), the future wp.org-submission items (F-S1 to F-S6), the product backlog (P-1 to P-5 and P-7, with P-6 a "removed: fixed inline" stub) and the Process Notes including the browser spot-check waiver.

## Follow-on tasks

Review-fix created two tasks in new phase 998. `pds-998-1` (opus, 4hr, advisory template `generator/node-build-script.md`) restricts Tailwind's sources to an explicit set, widens `package:free`'s release-input snapshot with `vite-plugins` and any other real input, diffs the old and new selector sets, proves sha stability across a throwaway `.context` edit and adds a cheap Vitest lock. `pds-998-review` (opus, review) must re-run the closure re-proof gate set in the same order and strictly sequentially, re-baseline the ZIP sha256, run the moved browser spot-check and confirm the `pds-998-1` token is closed. `pds-final` depends on `[pds-review-full, pds-998-review]`. Task folders are authored by create-next-tasks from `tasks/pds-998-1.md`.

## Lessons applied

`test-failures-never-out-of-scope` (every gate review-fix owed was run and fixed in scope), `flip-avl-row-at-validating-phase-not-closure`, `enumerate-then-reconcile-for-completeness-contracts` (the register reconciliation lands in this greppable session), `spec-trajectory-decisions-in-spec-durable-records`, `agent-git-discipline` and `nested-repo-extraction-inheritance-breaks`. The new lesson `build-input-set-is-what-the-toolchain-reads` was created by review-fix from H1 and is prescribed on both phase-998 tasks.

## Validation

Closure re-proof at HEAD `c0ac9950` is summarised under Phase 999 analyses (review run, 0 unrun). Review-fix then re-ran the gate set itself, strictly sequentially, after its product edits; all exit codes were 0.

| Gate | Result |
|---|---|
| `make test` | free 853 tests, 8258 assertions, 1 pre-existing skip (849 plus 4 new data-provider cases); premium 317 tests |
| `make check-pot` | both `.pot` up to date |
| `docs-build`, `docs-test`, `docs-type-check`, `docs-check-field-reference` | 34 pages; 101 tests; 0 errors; 43 fragments up to date |
| `npm run type-check`, `lint`, `test -- --run` | clean; clean; 137 files, 2272 tests |
| `npm run package:free` | 411 files, 474 entries, `Version: 1.2.0`, sha256 `1a669ee5bf4477cde0525d1fb1fee01875fe0562828ee490747c603967750067` (expected move from `8b92dce8…`: the readme edit; `pds-998-review` re-baselines it) |
| `check:package -- --allow-placeholder-urls` | every rule PASS; BYPASSED list exactly `section-editor-kit.php:31` |
| `make plugin-check` | exit 0; Pass A and A_repo 0 items; gate 0/0/0; third-party 490/490; smoke done; teardown verified in-container (files and DB) |
| `build:free`, `build:premium` | both green, bundle names unchanged |
| Playwright spot-checks | free 25 passed and 2 skipped; premium 33 passed |

The flag-free `check:package` stays expected-red on `placeholder-urls` only, owned by go-live gl-1-2. The admin browser evidence (agent-browser) still predates pds-5-2 and is owed by `pds-998-review`.

## Coordination notes at closure

Under the closure register model, review-fix flipped every copy of the 18 notes (97 copies), and the four closure tokens in the next section carry the live state. Where each note went:

- Merged into the go-live token: the pds-4-2 to pds-6-1 links note (`session-032.md:107`), the pds-3-2 to pds-6-1 placeholder-urls note (`:109`), the pds-2-2 to pds-6-4 ZIP-integrity note (`:110`), the pds-2-2 to pds-6-2 prefix-inventory note (`:111`), the ms-6-2 README note (`:113`), the pds-1-review to pds-6-2 rationale note (`:114`), the pds-3-review to pds-6-1 release:free note (`:115`) and the pds-3-review to pds-6-2 pro-minus-free note (`:116`).
- Merged into the future wp.org-submission token: the pds-4-2 to pds-6-2 Contributors note (`:108`), the pds-2-5 to pds-6-3 page.php note (`:112`) and the pds-5-2 to pds-6-3 A7 note (`:117`).
- Merged into the product backlog token: the pds-4.5-2 sub-object note (`:118`), the pds-4-review svgPath note (`:120`), the pds-4.5-3 Multiple-switch note (`:121`), the pds-5-2 English-labels note (`:123`) and the pds-5-2 file-mod note (`:124`).
- Closed by this review: the pds-4.5-2 form-handle keys note (`:119`) and the pds-4.5-3 children-stub note (`:122`).

The `spec.md:184` line is a citation of marketing-site's live copy and was left byte-for-byte; go-live gl-4-5 closes that copy. `follow-up.md` is the deferral record for the merged notes. The fourth token (H1) is separate: `pds-998-1`'s documentation step flips it to closed when the fix lands, and go-live's gl-final or the task landing the last go-live item flips the go-live token.

## Closure tokens

COORDINATION-NOTE (closed: go-live gl-5-2a): [pds-4-2, pds-3-2, pds-3-review, pds-2-2, pds-1-review, ms-6-2, pds-4-review, pds-review-full → go-live] Phase 6 items absorbed by go-live (plugin-directory-submission spec.md § Supersession of Phase 6; go-live D1), plus two closure additions: (1) gl-1-2: readme.txt docs and marketing links at the six anchors the pds-4-2 note lists, the SEK_DOCS_BASE_URL and Plugin URI swap so check:package's placeholder-urls passes with no flag, and a root release:free script (package:free then check:package, no flag); (2) gl-4-5: the kit README wp.org-placeholder swap (retargeted to the GitHub release) and the kit ZIP regeneration, whose unzip check confirms starterkit/app/filters.php carries the sek/render_mode opt-in (this spec's [ms-6-2] copies are closed by this merge; gl-4-5 closes marketing-site's own copy); (3) gl-5-2: release-wporg-svn.md carries the sek_ prefix-rationale table with all four theme-facing functions including sek_render_sections(), and release-free.md's shared section carries the Tier A step, re-deriving pro-minus-free identifiers by pds-1-2's method at each release where Pro gained features and reviewing new names into TIER_A_IDENTIFIERS in scripts/check-package.mjs (now in go-live's plan, added to gl-5-2 by pds-review-full review-fix); (4) gl-4-1: reword the marketing-site "YAML file plus a Blade template" framing at MechanismGrid.astro:37, MechanismSpine.astro:60, ArticleReadingBody.astro:38 and CompareMatrix.astro:89 under its copy approval gate (pds-review-full L5); (5) gl-4-5: replace the kit themes' relative svgPath (icons/feature-icons.svg) in starterkit-classic and starterkit hero.yaml:14 and feature-highlights.yaml:34 with a working path before the kit ZIP is regenerated, so the first public kit does not ship a 404ing icon. Close when all five have landed: the go-live task that lands the last of them, or gl-final, flips this token to (closed: go-live <task id>); see follow-up.md. (resolved: item (3), the last to land, landed in go-live gl-5-2a, release-wporg-svn.md Block J)
COORDINATION-NOTE (closed: go-live gl-final): [pds-4-2, pds-2-5, pds-5-2 → future wp.org-submission spec] Phase 6 submission items with no go-live task (plugin-directory-submission spec.md § Supersession of Phase 6): (1) readme.txt Contributors: tomhopkins is unconfirmed until the wp.org account exists; confirm or correct it before the ZIP upload and re-package; (2) A3: the guarded page.php edit has PHPUnit evidence only; the wp.org human review decides it, and on rejection the offer is removed from StarterInstaller::plan() (template-only, no other rework; decision point in go-live gl-5-2's release-wporg-svn.md); (3) A7: whether the reviewer accepts the un-minified dist/ JavaScript (minify: false, no source maps) as guideline #4 human-readable code; plus the runbook and review loop, A5's sites-live precondition and Tested up to at submission, listed in follow-up.md. Close when the future wp.org-submission spec is created (its create-spec flips this token to (closed: <spec name>)) or when go-live gl-final writes that spec's follow-up stub and the stub references plugin-directory-submission/follow-up.md (gl-final flips it to (closed: go-live gl-final)); see follow-up.md.
COORDINATION-NOTE (open): [pds-4.5-2, pds-4-review, pds-4.5-3, pds-5-2 → product backlog (follow-up.md)] Product decisions deferred at closure, each a follow-up.md item: (1) the config editor drops unknown keys inside a field's options map and validation rules (showWhen and adornment are additionalProperties: false in the schema), stated in config-editor.mdx; (2) a relative svgPath such as icons/feature-icons.svg is fetched relative to wp-admin and 404s; the starter-kit themes' hero and feature-highlights YAML use it and ship in go-live's kit ZIP; (3) the children form's Multiple switch shows off for a field stored with multiple: true (display only); (4) the config editor's field labels and descriptions in includes/AdminPages.php renderEditorPage() are bare English literals; (5) wp_is_file_mod_allowed() gates the starter install and the manual setup form but not ConfigFileManager writes or StarterInstaller::uninstall(). Close when a spec takes any item up: its create-spec flips this token to (closed: <spec name>) and the untaken items stay listed in follow-up.md; see follow-up.md.
COORDINATION-NOTE (closed: pds-998-1): [pds-review-full → pds-998-1] H1 closure fix (tasks/pds-998-1.md): Tailwind v4's automatic source detection makes the shipped free and premium admin CSS, and so the free ZIP sha256, depend on .context/ praxis prose and the .ignore-re-included docs-site and marketing-site repos (a go-live plan edit added .focus\:not-sr-only:focus to the shipped CSS); restrict src/index.css to an explicit source set, add vite-plugins and any other real build input to package:free's SOURCE_STATUS_PATHS, diff the old and new selector sets against src/, both plugins' PHP and starter/, and prove the sha is stable across a throwaway .context edit; pds-998-review re-runs the closure re-proof gate set and the browser spot-check moved from pds-review-full. Close when the fix lands: pds-998-1's documentation step flips this token to (closed: pds-998-1). — resolved: src/index.css pinned with source(none) + @source "../src"; SOURCE_STATUS_PATHS widened to 13 paths incl. vite-plugins; sha stable across .context and nested-repo probes
