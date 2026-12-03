## Session 15 - 2026-11-25T16:36:00Z REVIEW-FIX SESSION

### Task: psl-2-review - Phase 2 review — Prefix rename
**Status**: passed
**Complexity**: 1hr -> actual: one review, one human decision, one inline review-fix pass, plus the orchestrator's main-thread Mermaid renders (L7)

Format followed: `documentation/review.md` (review type `phase-review`, phase 2). Prior handoffs read: `review-result-1.md`, `human-decision-result-1.md`, `review-fix-result-1.md` and `l7-render-result.md`. Report: `.context/praxis/specs/public-source-launch/reviews/phase-2-review.md`.

### Summary

The Phase 2 review returned REQUEST_CHANGES with no Critical findings: one High (H1), one Medium (M1) and eight Low (L1 to L8). The rename itself was sound, with every gate re-run green at the evaluators' counts and hashes, free and Pro agreeing on every renamed name, and both sites round-tripping their data. The maker answered "code fix all / lessons and templates approve", and the review-fix step fixed every finding inline (L7 was closed by the orchestrator's renders). Nothing was deferred or skipped, no phase 2.5 was created, the phase is clean, and Phase 3 can start at `psl-3-1`.

### Review findings

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| H1 | High | The allowlist rule `dev-environment-variables` (`\bSEK_E2E_\w+`) hid the e2e mu-plugin's PHP constant `SEK_E2E_FIXTURES_DIR` and class `SEK_E2E_Post_Search_Handler`, which are not environment variables | Fixed by rename to `SEKEDITOR_E2E_FIXTURES_DIR` (5 sites; the review counted 4 and missed the `global-setup.ts:140` comment) and `SEKEDITOR_E2E_Post_Search_Handler` (3 sites). Two mapping rows added, the rule narrowed, `reconciliation.md` hand-edited with a dated paragraph, a new test case in `check-prefix-sweep.test.ts`, with a mutant that failed 3 tests and a positive control (8 hits at HEAD, 0 in the working tree). Both Playwright projects pass. |
| M1 | Medium | `commands.json` `docker-db-query.fallback-2-mysql-direct` sent agents to `MYSQL_DATABASE` (`wordpress_free` / `wordpress_premium`), unused leftovers; the sites read `DB_NAME=*_showcase` | Fixed: new `which-database` key, `fallback-1` note, rewritten `fallback-2`, new `backup-before-write` key; probed live before writing |
| L1 | Low | A3 needed a fourth limit (Plugin Check adopts any repeated stem of 4 or more characters as a valid prefix) | Fixed: `spec.md` A3 row, status stays `Refined` |
| L2 | Low | `commands.json` `notes.plugin-check` still said `sek_` | Fixed: now `sekeditor_`, matching `scripts/plugin-check.sh:75` |
| L3 | Low | `notes.check-prefix` described the pre-closure state | Fixed: state sentences, `js-yaml`, the checker's exports and the `rg -P` limit |
| L4 | Low | Two free docblocks named the "SEK namespace" | Fixed: `helpers.php:5`, `SectionDataSanitizer.php:37` |
| L5 | Low | Nine live instruction lines in templates and lessons used old identifiers | Fixed, plus same-class lines the review's count missed (see Remediation) |
| L6 | Low | `reconciliation-flow.md` and `recursive-nesting.md` read `implemented` while naming `wce-*` files | Fixed: front matter only, `status: outdated` |
| L7 | Low | Four fence-edited diagrams were never rendered | Closed by the orchestrator: `l7-render-result.md`, all four exit 0 |
| L8 | Low | `tasks/psl-2-2/handoffs/documentation-result-1.md` was never written | Fixed: reconstruction written and labelled as such |

Observations O1 to O7 were recorded with no action except O1 (the Yoast bridge), which the human routed to Phase 3 (see Human decisions and Coordination Notes). O7's deviation trigger fired (four Phase 2 tasks with deviations) and `meta.deviation_tracking` reconciles at 7 counted and 7 sanctioned, so no re-plan was needed.

### Human decisions

The maker's reply, verbatim: "code fix all / lessons and templates approve" (the transcript form is "code fix all" then "lessons and templates approve").

**Decision 1 (code): REQUEST_CHANGES, fix all, no opt-outs.** H1, M1 and L1 to L8 were all routed to review-fix, with L7 to the orchestrator.

**Phase 2 sign-off points.** The maker answered "code fix all" to the presented sign-off points, which carried the orchestrator's recommendation on each. Recorded from `human-decision-result-1.md`:

1. **A3's status:** agree, `Refined`, with L1's fourth limit added. Follow-up created: none beyond the L1 row edit (applied). Phase 3 watches that the V artefact stays the only first-party item and that planted controls use distinct stems.
2. **H1:** rename the two e2e identifiers, add the two mapping rows and narrow the `dev-environment-variables` rule; the allowlist opt-out is not taken. Follow-up: none (applied).
3. **Template, framework and lesson residue:** rewrite the nine live-instruction lines (L5), keep every dated origin story, the `.frameworks` go-live example and lesson origin stories as history; the optional `prompt-markdown-only.md:274` update is included. Follow-up: the template `wce-config*` slug residue the review-fix step noticed (see the psl-6-4 note below).
4. **Pre-brand diagram residue (five diagrams):** keep them `outdated` for this spec and send the rewrite of all five to the backlog via `[psl-2-review → psl-6-4 (follow-up.md)]`, written by this step. Follow-up created: that note.
5. **Yoast bridge defect (O1):** option (a), fold the fix into Phase 3. It creates no phase 2.5 and changes no Phase 2 file. This is the orchestrator's interpretation of "fix all", and the maker may redirect to option (b), the backlog. Follow-up created: `[psl-2-review → psl-3 task creation]`, written by this step.
6. **Readiness for Phase 3:** confirmed. No phase 2.5, and psl-3-1 may start once this review-fix lands.

**Decision 2 (lessons): approve all** five Section 2 items. **Decision 3 (templates): approve all** eight Section 3 recommendations, each as written.

### Remediation applied

All work was inline by the review-fix step (`review-fix-result-1.md`), with no task, sub-phase or phase 2.5 created. No review-fix wave commit exists; the orchestrator commits the review-fix changes and these records together.

**Code and tests.** `tests/e2e/mu-plugin/sek-e2e-fixtures.php` (constant at `:14,137,209`, class at `:166,167,181`), the comments in `tests/e2e/free/spot-check-section-yaml-save.spec.ts:80` and `tests/e2e/shared/global-setup.ts:140`, `scripts/check-prefix-sweep.test.ts` (54 tests, 53 plus the new H1 case), and the two free docblocks `includes/helpers.php` and `includes/SectionDataSanitizer.php` (L4).

**Rename contract.** `scripts/prefix-rename/mapping.yaml` (rows `const-sek-e2e-fixtures-dir`, class `constant`, and `class-sek-e2e-post-search-handler`, class `global`, both `assigned_task: psl-2-3`), `allowlist.yaml` (pattern now `\bWP_TESTS_LOAD_SEK_PRO\b\|\bSEK_E2E_FIXTURES(?:_PATH)?\b\|\bSEK_BUILD_PROFILE\b`) and `reconciliation.md` (hand-edited with a dated paragraph, the same pattern psl-2-5 and psl-2-7 used; allow 479 / row 470 became 476 / 473).

**Records.** `.context/praxis/config/commands.json` (M1, L2, L3 and the template Rec 4 key `browser-testing.premium-global-sections-theme-gate`), `spec.md` (L1), `session-013.md` and `session-014.md` (the six note flips), `tasks/psl-2-2/handoffs/documentation-result-1.md` (L8, new), and the diagrams `reconciliation-flow.md` and `recursive-nesting.md` (L6).

**L5 live-instruction lines.** The review's nine lines: `evaluator/prompt.md:512,529,532,534`, `generator/general.md:261,266`, `generator/provisioning-runbook.md:31`, `evaluator/php-evaluator.md:271`, and the `wp-cross-plugin-hook-contract` lesson and index line. Review-fix also fixed same-class lines the review's count missed: `evaluator/prompt.md:418,460,606-608,612,616-617`, `php-evaluator.md:259`, `prompt-markdown-only.md:274,291`, and lesson lines `:7` and `:56`. The L5 detail is in the review-fix handoff's table.

**Lessons (Decision 2).** `total_lessons` stays 110 and there is no new lesson. `enumerate-then-reconcile-for-completeness-contracts` gains a "Boundary facet" (weight 4 to 5), `detector-must-not-contain-its-own-token` gains a "Data-driven-gate facet" (weight stays 3), `scanner-default-ignores-hide-first-party-code` gains a "Derived-prefix facet" (weight 2 to 3), and `wp-cross-plugin-hook-contract` has its identifiers corrected (weight stays 3). No new lesson for the dump-first dev-database rename, since the fix is the `commands.json` recipe. The four files and `index.yaml` are under `.context/praxis/lessons/`.

**Templates (Decision 3).** Rec 1 `generator/refactor.md` (three bullets, ledger-authorised rename); Rec 2 `generator/mechanical-sweep.md` (run-time-frozen inventory variant); Rec 3 `.frameworks/praxis/routes/create-next-tasks/SKILL.md` (Step R1 items 12 and 13, Step R3 re-review item 4); Rec 4 `commands.json`; Rec 5 `documentation/standard.md` Step 3d items 5 and 6 and `documentation/deviation.md` inbound sweep; Rec 6 `documentation/standard.md` Step 4 items 4 and 5, mirrored in `deviation.md` Step 5; Rec 7 as L5; Rec 8 `evaluator/prompt.md` (new subsection on a plan-required live check with an absent precondition) and `generator/general.md`. Section maps were refreshed in `evaluator/prompt.md`, `deviation.md` and `standard.md`. `templates/composition-diagram.md` was synced for the mechanical-sweep variant.

### Assumption Validation Log

The log audited is this spec's own, in `.context/praxis/specs/public-source-launch/spec.md`. Dispositions:

| Row | Disposition |
|---|---|
| A1 | Left as found: `Refined` (Phase 1). |
| A2 | `Pending`, stays for its later phase. |
| A3 | Terminal, `Refined`. Review-fix changed it (L1): the Validated When cell now reads `Phase 2 (psl-2-7; limit (4) added at psl-2-review)` and the Outcome gains limit (4). The review confirmed it supported at O2. The hunk is `git diff -- .context/praxis/specs/public-source-launch/spec.md`: one row changed, the A3 line, with limit (4) appended after limit (3): "(4) Plugin Check's scanner adopts any stem of 4 or more characters that recurs at or above its threshold as a valid prefix (`Prefix_Scanner.php:530,647-658`), so it cannot catch a consistently named residual family such as surviving `sekp_*` or `sek_pro_*` names; the `check:prefix` sweep is the only guard for those, and a planted control must use distinct, unrelated stems per plant or V adopts the plant stem (psl-2-review planted-control run: three plants sharing `zzreview` vanished from V and V_repo; three distinct stems were all reported)." |
| A4, A5, A6 | `Pending`, stay for their later phases. |
| A7 | `Pending`, stays for Phase 3. |
| A8 | Terminal as psl-2-7 left it, verified by the review at O2; no review-fix change. |

### Deferrals

Nothing from the findings was deferred. The two follow-up routings below come from sign-off answers 4 and 5, and the six Phase 4 and 5 notes are re-carried.

### Coordination Notes

The sweep `rg -n 'COORDINATION-NOTE' progress/ spec.md` found notes across sessions 001 to 014. Disposition as found:

- **Closed, left untouched:** `session-001:95`, `session-002:64`, `session-004:142,146`, `session-005:123-127`, `session-006:112-115`, `session-008:53`, `session-010:119`, `session-012:122,136,142,144` and `session-013:82,84,86`, all closed by earlier tasks.
- **Closed by this review, as found:** `session-009.md:70,72` (`(closed: phase-2-review)`, flipped by the review), and `session-013.md:102,104,106` and `session-014.md:118,120,122` (flipped by review-fix, bodies verbatim with a resolved clause). The inbound sweep `rg -n -F '→ psl-2-review]' progress spec.md` leaves no `(open)` note. Template residue was decided by the human at sign-off 3 and diagram residue at sign-off 4.
- **Open and addressed to later owners:** the six notes below are re-carried once each, citing their newest token (`session-014.md`). The older copies in sessions 006, 007, 010, 012 and 013 remain as older copies of the originals.
- **New:** two notes created by the sign-off answers, below.

Self-grep `rg -n '^COORDINATION-NOTE \(open\)' progress/session-015.md` returns 8 lines, equal to the eight notes carried. The note on `psl-3` task creation is placed first so the next task creation reads it.

COORDINATION-NOTE (closed: superseded by session-016): [psl-2-review → psl-3 task creation] src/integrations/yoast/index.ts — the Yoast bridge bootstrap returns before `YoastSEO.app` exists, so it never registers on Yoast 27.6 (observed live by the Phase 2 review, O1; pre-existing, only the rename touched `AssetLoader` and the module, and re-importing the module proves the rename's half works at `/sekeditor/v1/render-content/4`). Phase 3 adds a small fix (register when `YoastSEO.app` becomes available), a Vitest case and a live check with Yoast active, either as a new psl-3-x task or inside psl-3-5 before the version bump; psl-2-5 had substituted the plan's live check with static evidence (deferred: the maker chose option (a), fold into Phase 3, at the psl-2-review sign-off; the maker may redirect to the backlog). Close when the fix lands with its Vitest case and a live Yoast-active check, or when the maker routes it to follow-up.md instead

COORDINATION-NOTE (closed: psl-6-4, follow-up.md LU-7): [psl-2-review → psl-6-4 (follow-up.md)] .context/praxis/diagrams/architecture/overall-architecture.md, crud-operations.md, wordpress-integration-bridge.md, reconciliation-flow.md, recursive-nesting.md — five pre-brand diagrams are `status: outdated` and still name `wce-*` identifiers; rewrite all five against the current `sekeditor_*`, `SEKEditor\` and `sekeditor/*` names. Same backlog item: pre-brand `wce-config*` admin slugs remain in live-instruction text of `.context/praxis/templates/generator/audit-procedure-template.md:23,92`, `generator/integration-sites-multi-surface.md:77,116,121`, `generator/react-island-on-php.md:227` and `evaluator/prompt-markdown-with-browser-roadtest.md:176`, which review-fix left because they sit outside the `sek` mapping and the review's Rec 7 table (`evaluator/prompt.md:624` is an origin story and stays) (deferred: the maker chose to keep the diagrams `outdated` for this spec at sign-off 4, and review-fix kept to the decided scope). Close when psl-6-4 moves it into `follow-up.md` or the diagrams and template lines are rewritten

Re-carried to later owners, origin tag and body verbatim from `session-014.md`, with the newest token cited.

COORDINATION-NOTE (closed: psl-4-2; re-addressed to psl-4-3): [psl-1-6, re-carried → psl-4-2] playwright.config.ts, tests/e2e/shared/global-setup.ts — the free-only-stack Playwright run is unproven: with Pro present, `--project=spot-check-free` still fails in `globalSetup` (`Premium Docker site is not accessible ... HTTP 404`) once the premium stack is down, because the setup keys on Pro's presence and cannot see the project selection (Playwright 1.59.1); only `playwright test --list --project=spot-check-free` was proven in a Pro-absent scratch copy (27 tests, no premium project). Task creation for psl-4-2 should add a `spot-check-free` Playwright run on a free-only stack (a clone with no Pro plugin and no `docker/premium-site/`, run with `SITE=free`, since the Makefile default is `SITE ?= premium`), a scope its plan does not carry today; psl-1-review confirmed psl-4-2 as owner (the maker accepted it in `human-decision-result-1.md`), so the run is required there (deferred: psl-4-2's gate is a clone, `npm ci`, the free build and a `dist/` byte-compare with no Playwright run, and psl-1-6 cannot prove a stack the export has not produced); newest token at session-014.md:108; original token at session-006.md:111 — re-addressed to psl-4-3 at session-030 by the maker task-creation decision (2026-11-27); see the open token [psl-1-6, re-addressed → psl-4-3] in session-030.md.

COORDINATION-NOTE (open): [psl-1-6, re-carried → psl-4-1] Makefile, docker/premium-site/ — the export must not carry `docker/premium-site/` (D12), and the Makefile default `SITE ?= premium` means every target (`make up`, `make check-pot`, `npm run check:pot`) then needs `SITE=free` or fails loudly in a free-only checkout; `docs-site/` is required by `check:docs-links` (exit 2 without it) and its two Vitest cases skip with a logged reason (deferred: the export manifest and the Makefile default belong to the Phase 4 export, outside this toolchain task); newest token at session-014.md:110; original token at session-006.md:116

COORDINATION-NOTE (closed: psl-5-1): [psl-1-review, re-carried → psl-5-1] docs-site/src/lib/field-reference/section.schema.json — psl-1-5 D1 removed `type: global-section` from free's committed schema (the free-schema loss is accepted, with no Pro-side schema extension, per M1 and the maker's decision), but the docs-site copy still lists it, which breaks the copy's byte-identical contract with free's schema; psl-5-1 refreshes it per the bullet added to `project-plan.md` (refresh the copy from free's committed schema, then `npm run generate:field-reference`; `global-sections-authoring.mdx` keeps documenting the type in prose) (deferred: docs-site is a nested repo this review's fixes did not touch, and the refresh belongs to the Phase 5 docs work; closes when psl-5-1's trace shows the docs-site copy equals free's schema); newest token at session-014.md:112; original token at session-007.md:148

COORDINATION-NOTE (closed: psl-5-1): [psl-2-3, re-carried → psl-5-1] `docs-site/src/content/docs/getting-started/demo-sections.mdx` pins the old `PAGE_PHP_REPLACEMENT` text including `$sek_out`, plus `defining-sections/render-sections-template-tag.mdx`, `defining-sections/render-pipeline.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`, `core-concepts/handles-and-blade.mdx` name the old function and filter names (`sek_render_sections`, `sek_text`, `sek_image`, `sek()`, `SEK_*`). A docs page showing a theme helper takes `starterkit_*` per row notes. `npm run check:docs-links` does not validate these pages, so the drift is out-of-scope for psl-2-3; docs-site is a nested repo owned by psl-5-1. (deferred: docs-site is a nested repo; psl-2-3 edits only the main repo); newest token at session-014.md:114; original token at session-010.md:117

COORDINATION-NOTE (closed: psl-5-1): [psl-2-5 → psl-5-1] docs-site/src/assets/screenshots/RECIPE.md:166 (`sek/v1/usage`), docs-site/src/content/docs/defining-sections/render-pipeline.mdx:27 (`sek/v1/render-content`), docs-site/src/content/docs/schema-evolution/mass-migration.mdx:35,67,82 (`sek/v1/migrations`) — five `check:prefix --include-docs --slice psl-2-5` hits still name the old REST namespace; the correct forms are `sekeditor/v1/render-content` and `sekeditorp/v1/usage` and `sekeditorp/v1/migrations` (deferred: docs-site pages other than the screenshot manifest are psl-5-1's by the prompt, D4); newest token at session-014.md:116; original token at session-012.md:140

COORDINATION-NOTE (closed: psl-5-1): [psl-2-7 → psl-5-1] docs-site (16 files, 73 hits) — `npm run check:prefix -- --include-docs` exits 1 with `FAILED: 73 hits in 16 files` (psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0), all old-form names in docs-site pages for psl-5-1 to rename: render-pipeline.mdx 17, render-sections-template-tag.mdx 13, your-first-section.mdx 9, handles-and-blade.mdx 8, demo-sections.mdx 6, RECIPE.md 4, mass-migration.mdx 3, config-as-source-of-truth.mdx 3, install.mdx 2, reconciliation.mdx 2, and one each in reconciliation-in-depth.mdx, config-and-yaml.mdx, sections-and-fields.mdx, global-sections.mdx, screenshots/manifest.yaml:551 (`_sek_data`) and astro.config.mjs:86 (`sek_render_sections`); psl-5-1 closes the stratum when the command exits 0 (deferred: the Phase 2 sweep domain excludes docs-site, a nested repo that psl-5-1 owns); newest token at session-014.md:104

### Follow-on tasks suggested

None as new tasks. The Yoast fix may become a new `psl-3-x` task, to be decided at Phase 3 task creation (see the first note above). The psl-6-4 backlog item is recorded in the second note.

### Lessons applied

The review-fix step reinforced `enumerate-then-reconcile-for-completeness-contracts`, `detector-must-not-contain-its-own-token`, `scanner-default-ignores-hide-first-party-code` and `wp-cross-plugin-hook-contract`; the changes themselves are under Remediation applied.

### Diagrams

Two diagrams were edited by review-fix (front matter only, `reconciliation-flow.md` and `recursive-nesting.md`, now `status: outdated` with a changelog entry each). They were set by hand because the review-fix step edited the front matter directly, so this step makes no second `mermaid-diagram` call and adds no second changelog entry. The code review-fix touched is the e2e mu-plugin and specs, two free docblocks, `commands.json`, the rename contract and templates; no diagram depicts those, so no other diagram is affected. L7's four render exits (0, 0, 0, 0) are recorded in `l7-render-result.md`, and no `mermaid-cli` was run here.

### Validation

The review-fix step ran the full gate set sequentially from the repo root, with each exit read off its own command: `check:prefix` exit 0 (`clean: 0 hits`, 1029 files); `check:prefix -- --include-docs` exit 1 as expected (73 hits in 16 docs-site files, unchanged); `check-prefix-sweep.test.ts` 54 tests; `make test` free 872 tests / 8280 assertions / 1 skip and Pro 342 tests / 1736 assertions; Vitest free 135 files / 2469 tests and Pro 17 files / 163 tests; type-check, type-check:pro and lint exit 0; `make check-pot` up to date; `check:free-source`, `check:docs-links`, `check:schema`, `lint:config` (39 + 6) and `lint:config:field-types` (38 + 1) exit 0; `build:free` and `build:premium` at the review's hashes; Playwright free 25 passed, 2 skipped, and premium 33 passed; `release:free` and `release:pro` pass with 0 BYPASSED (free zip sha256 `0b9781b8…`, changed by the two docblocks, Pro `c80e25ba…` unchanged); `plugin-check.sh` exit 0 with the A/A_repo/V/V_repo/K/K_repo counts identical to the review. `docs-site` and `marketing-site` have no changes.
