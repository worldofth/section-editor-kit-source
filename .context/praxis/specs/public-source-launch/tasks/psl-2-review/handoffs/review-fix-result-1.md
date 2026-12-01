---
task_id: psl-2-review
step: review-fix
iteration: 1
timestamp: 2026-11-25T17:30:00Z
status: complete
path: inline
---

# Review Fix: Phase 2 (Prefix rename)

`handoffs/human-decision-result-1.md` set the scope and was authoritative, so the template's Steps 1 and 2 were skipped. The decisions were: code fix all (H1, M1, L1 to L8, with L7 run by the orchestrator), approve every lesson change, and approve template Recs 1 to 8. Everything was fixed inline. No task, sub-phase or phase 2.5 was created, and Phase 3 readiness stands. As in the psl-1-review precedent, this handoff is the review-fix record, and the documentation step that runs next writes the review-flavoured progress session.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| H1: the `dev-environment-variables` rule hid two e2e PHP identifiers | High | Fixed | **Rename.** `SEK_E2E_FIXTURES_DIR` → `SEKEDITOR_E2E_FIXTURES_DIR` (5 sites: `tests/e2e/mu-plugin/sek-e2e-fixtures.php:14,137,209`, the comments at `tests/e2e/free/spot-check-section-yaml-save.spec.ts:80` and `tests/e2e/shared/global-setup.ts:140`) and `SEK_E2E_Post_Search_Handler` → `SEKEDITOR_E2E_Post_Search_Handler` (3 sites, mu-plugin `:166,167,181`). The review counted 4 sites for the constant and missed the `global-setup.ts:140` comment. **Mapping:** two new rows, `const-sek-e2e-fixtures-dir` (class `constant`) and `class-sek-e2e-post-search-handler` (class `global`; the mapping has no `class` class). Both are `assigned_task: psl-2-3`, as the review's fix asked, so `--slice psl-2-3` covers them and the "five rename slices" contract test holds. Each row's `notes` names psl-2-review H1. **Allowlist:** the pattern is now `\bWP_TESTS_LOAD_SEK_PRO\b\|\bSEK_E2E_FIXTURES(?:_PATH)?\b\|\bSEK_BUILD_PROFILE\b`, and the reason sentence about the constant and class is replaced by a dated narrowing note. **Reconciliation:** hand-edited with a dated paragraph (the psl-2-5/psl-2-7 pattern). Three form lines move from `allow:` to `row:`, the disposition summary goes from allow 479 / row 470 to 476 / 473, and the paragraph states the baseline drift: tests-e2e +2, tests-mu-plugin +6, full domain and `--slice psl-2-3` +8. **Test:** new case in `scripts/check-prefix-sweep.test.ts`. The rule still matches both e2e variables, and `findLineHits` on the mu-plugin's `define(...)` line (next to the allowlisted variable) and on `new <class>()` returns exactly the new row. Forms are assembled from parts. **Mutant:** restoring the old `\bSEK_E2E_\w+` pattern failed 3 tests (the new case, "no allowlist rule matches any mapping row old form", and "no allowlist rule shadows a row"). The file was restored and confirmed with `cmp`. **Positive control:** the checker's own matcher over `git show HEAD:` of the three files reads 8 hits (5 constant, 3 class); the working tree reads 0. |
| M1: the shared DB recipe pointed at the unused database | Medium | Fixed | `commands.json` `docker-db-query`. New `which-database` key: DB_NAME from `docker/<site>-site/.env` is the authority, confirmed by `wp eval 'echo DB_NAME;'`. `wordpress_free` / `wordpress_premium` are unused leftovers that still hold pre-rename names. Origin is psl-2-4 D1. `fallback-1-wp-eval` now notes that `$wpdb` always reads DB_NAME. `fallback-2-mysql-direct` is rewritten: read DB_NAME on the host and pass it as `sh -c '… "$1"' sh "$DB"`, use the `MYSQL_PWD="$MYSQL_ROOT_PASSWORD"` form, and never use `$MYSQL_DATABASE`. The old default-password mention is dropped. New `backup-before-write` key: mysqldump of DB_NAME with `--single-transaction` into scratch, then check the `-- Dump completed` footer and the size, and never dump into the repo. **Probed live before writing:** both php-cli containers echo `wordpress_{free,premium}_showcase`, and both mysql containers list the unused and the `_showcase` databases. The DB_NAME-argument query returned `wordpress_premium_showcase`. A probe dump of the free DB ended `-- Dump completed on 2026-11-25 16:20:59` and was deleted. |
| L1: A3 lacked limit (4) | Low | Fixed | `spec.md` A3 row only. Outcome adds limit (4) in the review's wording, plus the distinct-stem rule and the `zzreview` evidence. Validated When now reads `Phase 2 (psl-2-7; limit (4) added at psl-2-review)`. The status stays `Refined` (terminal). |
| L2: `notes.plugin-check` still said `sek_` | Low | Fixed | `SEKEditor\\\\/sek_` → `SEKEditor\\\\/sekeditor_`, matching `scripts/plugin-check.sh:75`. The note sits at `commands.json:175` now, because M1 added two keys above it. Notes flipped: `session-014.md:122` and `session-013.md:106`. |
| L3: `notes.check-prefix` described the pre-closure state | Low | Fixed | The state sentences are replaced. Since psl-2-6 the full domain exits 0, and `--include-docs` exits 1 (73 hits in docs-site) until psl-5-1. Added: `js-yaml` (`node_modules/yaml` confirmed absent), the exports `loadContract` / `findLineHits` / `allowSpans` / `listDomainFiles` (confirmed in `scripts/check-prefix-sweep.mjs`), and the `rg -P` limit. Probed: the `fn-sek` regex row under `rg -P` gives `PCRE2: … length of lookbehind assertion is not limited`, exit 2. |
| L4: two docblocks named the "SEK namespace" | Low | Fixed | `helpers.php:5` and `SectionDataSanitizer.php:37` now say `SEKEditor`. A sweep of plugins/packages/src/pro/tests/scripts/operations for `SEK namespace` / `` `SEK` namespace `` finds nothing left. `make check-pot` is up to date, as expected for comments. |
| L5: live template and lesson lines used old identifiers | Low | Fixed | The 9 lines the review named: `evaluator/prompt.md:512` → `/wp-json/sekeditorp/v1/global-sections`; `:529,532,534` → `_sekeditor_data`; `generator/general.md:261` (2 occurrences) and `:266`; `generator/provisioning-runbook.md:31`; `evaluator/php-evaluator.md:271` → `_sekeditor_demo_content`; `prompt-markdown-only.md:274` → `wp-component-editor\|section-editor-kit\|sekeditor-config\|site/web/app` (the optional item, included under "fix all"). Lesson `wp-cross-plugin-hook-contract` `:22,24` → `SEKEDITOR_VERSION` / `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` with the dated clause, `:50` → `sekeditor_extension_registry()`; `index.yaml:177` the same two constants plus the dated clause. Line numbers are pre-edit. **Same-class lines the review's count missed, fixed with them** (all live instructions, verified against source): `evaluator/prompt.md:418` (`_sekeditor_data` fixtures); `:460` (the live example is now `\SEKEditor\ConfigTransformer`, `namespace SEKEditor;`, `SEKEditor\Migrations`, Pro's `SEKEditorPro`, while the pds-4.5 origin-story mention is kept); `:606-608` and `:616-617` (the pre-brand `wce-config*` admin slugs → `sekeditor-config`, `-content-types`, `-edit`, counted in `AdminPages.php`); `:612` (`POST /sekeditor-preview/{id}/full`, `PreviewController.php:11`); `php-evaluator.md:259` (`sek-config*` → `sekeditor-config*`, stating that the `sek-config*` and `wce-config*` slugs both 404); `prompt-markdown-only.md:291` (the same canonical token set as `:274`, kept identical); lesson `:7` (`sekeditor/register_extensions`, current code) and the index summary's `e.g. sekeditor/editor_extensions`. Lesson `:56`'s psl-1-3 worked example keeps the historical names and adds the current ones in parentheses. Notes flipped: `session-014.md:118,120` and `session-013.md:102,104`. |
| L6: two pre-brand diagrams read `implemented` | Low | Fixed | Front matter only, no fence change. `reconciliation-flow.md` and `recursive-nesting.md` are now `status: outdated` and `updated: 2026-11-25`, each with a changelog entry naming the old and current names and the psl-6-4 (follow-up.md) deferral. Both parse with `yaml.safe_load`. |
| L7: Mermaid renders | Low | Closed by the orchestrator | `handoffs/l7-render-result.md`: all four diagrams exit 0. This step did not run mermaid-cli and edited no fence. |
| L8: psl-2-2 `documentation-result-1.md` missing | Low | Fixed | Wrote `tasks/psl-2-2/handoffs/documentation-result-1.md`, headed "Reconstructed at psl-2-review (2026-11-25); the original was not written". It points to `session-009.md`, the progress-index entry 9, the task-index entry, commit `1c85efb0`, D1 and the two closed notes. The index entry is left as it is. |

## Deferred Findings

| Finding | Severity | Reason |
|---|---|---|
| None | | Every scoped finding is fixed. L7 was the orchestrator's by instruction and is closed. |

### Residue noticed, out of this review's scope (for the documentation step to route)

Pre-brand `wce-config*` admin slugs remain in four other templates, in live-instruction text that is outside the `sek` mapping and outside the review's Rec 7 table: `generator/audit-procedure-template.md:23,92`, `generator/integration-sites-multi-surface.md:77,116,121`, `generator/react-island-on-php.md:227` and `evaluator/prompt-markdown-with-browser-roadtest.md:176`. `evaluator/prompt.md:624` is an ftc-5-1 origin story and stays. Suggestion: fold these into the documentation step's `[psl-2-review → psl-6-4 (follow-up.md)]` diagram-rewrite note as one more backlog item. They were not edited here, so the change stays within the maker's decided scope.

## Sign-off answers (recorded for the documentation step)

- **A3:** `Refined`, with limit (4), applied (L1).
- **H1:** renamed, with no allowlist opt-out.
- **Template/lesson residue:** rewritten, with history kept (L5).
- **Five pre-brand diagrams:** all five are now `outdated`. The documentation step writes `COORDINATION-NOTE (open): [psl-2-review → psl-6-4 (follow-up.md)]` for their rewrite.
- **O1 Yoast bridge:** option (a). The documentation step writes `COORDINATION-NOTE (open): [psl-2-review → psl-3 task creation]` (fix in `src/integrations/yoast/index.ts` to register once `YoastSEO.app` exists, plus a Vitest case and a live check with Yoast active, as a new psl-3-x task or inside psl-3-5 before the version bump). No Phase 2 file changed for it.
- **Readiness:** confirmed. No phase 2.5, and psl-3-1 may start once this lands.

## Lesson Changes Applied

All in `.context/praxis/lessons/`. `total_lessons` stays at 110 and there is no new lesson. `index.yaml` parses with 110 entries.
1. **`enumerate-then-reconcile-for-completeness-contracts`**, weight **4 → 5**. New "Boundary facet" paragraph in the detail file: boundary-free case-insensitive pattern, an underscore-prefixed planted probe, and evidence 325 / 23 / 14 from `psl-2-1/handoffs/task-creation-review-1.md` facts 1-2, psl-2-7's 1159/1141 and the review's 1092. A matching clause is appended to the index summary.
2. **`detector-must-not-contain-its-own-token`**, weight stays 3. New "Data-driven-gate facet" ("data-driven gates relocate the token; they do not remove it from tests and ids"), with the psl-2-1 F1 evidence and both self-scan tests. A matching index clause is added.
3. **`scanner-default-ignores-hide-first-party-code`**, weight **2 → 3**. New "Derived-prefix facet": `calculate_minimum_prefix_quantity` at `Prefix_Scanner.php:647` (confirmed in the installed source), distinct plant stems, the completeness corollary, and the `zzreview` evidence. The Validation paragraph records the weight change. A matching index clause is added.
4. **No new lesson for the dump-first DB rename.** The fix is the `commands.json` recipe (M1).
5. **`wp-cross-plugin-hook-contract`**, weight stays 3. Identifiers are corrected in the rule text and the index summary, with the dated clause and origin stories kept (see L5).

## Template Catalogue Changes Applied

- **Rec 1** (`generator/refactor.md` § Ledger-Authorised Rename Sub-Variant): three new bullets (slice ownership rule, longest-match attribution, substitution engine), each with the psl Phase 2 evidence.
- **Rec 2** (`generator/mechanical-sweep.md` § The Contract): new `### Run-time-frozen inventory variant`. The generator freezes the inventory from a named command at its start HEAD and records the command, HEAD and per-file counts. The evaluator re-derives it from `git show <HEAD>:` or a scratch worktree, never `git stash`. Changelog and front-matter history and allowlisted confounders count as expected residue.
- **Rec 3** (`.frameworks/praxis/routes/create-next-tasks/SKILL.md`): new Step R1 items 12 (test the load-bearing premise, and no "needs the run" stop rule without a failure branch) and 13 (`PROPOSED-PROBED` / `PROPOSED-UNPROBED` rows for every fix text, with an `UNPROBED:` flag on adoption). New item 4 in Step R3's delta re-review list re-probes adopted unprobed text. The delta re-review lives in Step R3, not R2 as the review wrote.
- **Rec 4** (`commands.json`): new `browser-testing.premium-global-sections-theme-gate` (`fact`, `recipe`, `seed-page`, `origin`). The gate was confirmed in `section-editor-kit-pro/includes/Bootstrap.php:85-124` and `AdminPages.php:22-30`. Only `sage` ships `config/post-types/global.yaml`, and the premium site is on `starterkit`. The "Fieldwork renders nothing under sage" claim is attributed to psl-2-3's generator reflection, because it was not re-probed (sage does have a `hero` block). The key cross-references the existing `classic-theme-testing.global-section-seed`. The `notes.check-prefix` half is L3.
- **Rec 5** (`documentation/standard.md` Step 3d, new items 5 and 6; `documentation/deviation.md` § Inbound sweep, two new paragraphs). The inbound sweep is always run, and its command, count and dispositions form a required handoff line that an overlay can add to but never replace. A note whose owner has passed is closed `(closed: <id>, owner passed)` with evidence or re-addressed to the next phase review, and is never "left as found". In `standard.md` this lives in Step 3d (the coordination-note register). The review called it "Step 3b", which is that step's name only in `deviation.md`.
- **Rec 6** (`documentation/standard.md` Step 4, new items 4 and 5; mirrored in `deviation.md` Step 5, as psl-1-review did for its Rec 5). Item 4: when the Skill tool lacks `mermaid-diagram`, read `.frameworks/praxis/routes/mermaid-diagram/SKILL.md` and apply its `update` / `update-status` front-matter steps by hand. Item 5: emit a line-start `[<task> → <phase>-review] <diagram> — fence edited, render not run` token per fence-edited diagram per phase review, and none for a front-matter-only edit. This **replaces** the old "one render note per phase review" sentence in item 3, per lesson `refactors-replace`. The new rule keeps dedup per diagram, so psl-1-review's overlap concern still holds.
- **Rec 7**: applied as L5 (see the table), with history kept.
- **Rec 8** (`evaluator/prompt.md`, new `### Plan-Required Live Check With an Absent Precondition` under Phase 2, after the Config-Gated Premium Screen subsection; `generator/general.md`, new paragraph after "`agent-browser` is the browser gate"): establish the precondition, run the check and restore, or record a deviation (`budget_counted: false`, with notes naming the substitute evidence). The check is never silently replaced by static evidence, and the evaluator runs the check itself or returns the task to the generator.
- **Section maps:**
  - `evaluator/prompt.md`: map regenerated from its headings to a fixed point (64 entries; each range's first line verified as its heading).
  - `deviation.md`: top map refreshed (8 ranges moved) and the line-44 inline map refreshed. The inline map was already stale before this edit (it cited Step 3b at line 169 when the heading was at 191). It also now names Step 5.
  - `standard.md`: the runtime-switch ranged-read hint moved from `offset 1 limit 386` / `387` to `offset 1 limit 301` / `offset 302`, the Step 3b / Step 4 boundary. The old Step 4 / Step 5 split had grown to 57.8 KB for the first range, about 24.5K tokens at this repo's measured ~2.36 chars/token, which is at the Read cap. The new ranges are 44.8 KB and 33.2 KB. No other file cites the old offsets (`rg` over templates, frameworks and config).
- **Composition diagram sync:** `templates/composition-diagram.md` § `generator/mechanical-sweep.md` gains a "Suited for" bullet for the run-time-frozen inventory variant and a psl-2-6 example. Otherwise it was reviewed and is unchanged. No template file was created, renamed or removed. Recs 1, 3, 5, 6 and 8 add guidance within each template's existing scope, and the Template Reference list stays accurate.

## Coordination notes

- Flipped in place to `(closed: phase-2-review)`, with the bodies verbatim and a `(resolved at psl-2-review review-fix, …)` clause appended:
  - `session-014.md:118` and `session-013.md:102` (L5/L6);
  - `session-014.md:120` and `session-013.md:104` (L5);
  - `session-014.md:122` and `session-013.md:106` (L2).

  `rg -n '^COORDINATION-NOTE \(closed: phase-2-review\)' progress` = 8 (these 6 plus the review's two `session-009` flips). Zero notes addressed `→ psl-2-review]` remain `(open)`.
- For the documentation step to emit: `[psl-2-review → psl-6-4 (follow-up.md)]` (rewrite of the five outdated pre-brand diagrams, plus, if it agrees, the template `wce-config*` residue listed above) and `[psl-2-review → psl-3 task creation]` (O1 Yoast bridge). It also re-carries the six Phase 4/5 notes as the review listed them.

## Validation

All gates ran sequentially from the repo root, with each exit code read from its own command. Logs are in the session scratchpad (`logs/`).

| Check | Result |
|---|---|
| `npm run check:prefix` | 0: `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| `npm run check:prefix -- --include-docs` | 1, as expected: `73 hits in 16 files (1149 files scanned, 64 binary skipped)`, all docs-site (psl-5-1), unchanged from the review |
| `npx vitest run scripts/check-prefix-sweep.test.ts` | 0: 54 tests (53 + the new H1 case); the mutant failed 3 as described |
| `make up SITE=free` / `make up SITE=premium` | 0 / 0 |
| `make isAccessible SITE=free` / `SITE=premium` | HTTP 200 / HTTP 200 |
| `make test` | 0: free `Tests: 872, Assertions: 8280, Skipped: 1`; Pro `OK (342 tests, 1736 assertions)` |
| `make check-pot` | 0: both `.pot` up to date (comment-only PHP edits) |
| `npm run type-check` / `type-check:pro` / `lint` | 0 / 0 / 0 |
| `npm run test -- --run` | 0: 135 files, 2469 tests (the review's 2468 + 1) |
| `npm run test:pro -- --run` | 0: 17 files, 163 tests |
| `check:free-source` / `check:docs-links` / `check:schema` / `lint:config` (39 + 6) / `lint:config:field-types` (38 + 1) | all 0 (`277 files scanned, 0 hits`; up to date; up to date) |
| `npm run build:free` / `build:premium` | 0 / 0: `main-ZxLgxEhh.js` / `main-J_BPAy3B.js`, the review's hashes (no `src/` change) |
| Playwright `spot-check-free --output test-results/psl-2-review-fix-free` | 0: 25 passed, 2 skipped (by design), equal to the review. The mu-plugin with the renamed constant and class loaded, and `site/web/app/mu-plugins/` is clean afterwards |
| Playwright `spot-check-premium --output test-results/psl-2-review-fix-premium` (after free) | 0: 33 passed |
| `npm run release:free` then `npm run release:pro` | 0 / 0: `OK: every rule passed`, 0 `BYPASSED`. The free zip sha256 moved from `33dc886d…` to `0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955`, which is expected because two shipped free PHP docblocks changed. A dirty-tree WARNING appears (uncommitted inputs, expected before the orchestrator commits). The Pro sha256 `c80e25ba…` is unchanged |
| `bash scripts/plugin-check.sh` | 0: `gate result: pass`. A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0, identical to the review and psl-2-7. 22 `SMOKE PASS` lines; teardown complete. `scripts/plugin-check.sh` was not changed, so no planted control was re-run |
| `git status --porcelain` (monorepo; `docs-site`, `marketing-site`) | 40 lines: 33 modified (this step's edits plus the two files that were pre-existing) and 7 untracked (the review's 5 artefacts, the reconstructed psl-2-2 handoff, and this handoff). `docs-site` and `marketing-site` have 0 lines. `test-results/` is ignored |

**Closure-gate rule** (runtime source changed after the review's gate run): option (a), the full gate set re-run. The shipped PHP changes are two docblock comments, and the e2e mu-plugin and specs are test-only. `src/` and `pro/src` are untouched, so the bundles are byte-identical and the agent-browser flows were not re-run. H1's runtime half (the mu-plugin's constant and class) is proven by both Playwright projects, the mu-plugin being the free e2e fixture loader.

## Files changed

- Code and tests: `tests/e2e/mu-plugin/sek-e2e-fixtures.php`, `tests/e2e/free/spot-check-section-yaml-save.spec.ts`, `tests/e2e/shared/global-setup.ts`, `scripts/check-prefix-sweep.test.ts`, `site/web/app/plugins/section-editor-kit/includes/{helpers.php, SectionDataSanitizer.php}`.
- Rename contract: `scripts/prefix-rename/{mapping.yaml, allowlist.yaml, reconciliation.md}`.
- Records:
  - `.context/praxis/config/commands.json`;
  - `.context/praxis/specs/public-source-launch/{spec.md, progress/session-013.md, progress/session-014.md}`;
  - `tasks/psl-2-2/handoffs/documentation-result-1.md` (new);
  - `.context/praxis/diagrams/architecture/{reconciliation-flow.md, recursive-nesting.md}`.
- Lessons: `.context/praxis/lessons/{index.yaml, enumerate-then-reconcile-for-completeness-contracts.md, detector-must-not-contain-its-own-token.md, scanner-default-ignores-hide-first-party-code.md, wp-cross-plugin-hook-contract.md}`.
- Templates:
  - `.context/praxis/templates/{composition-diagram.md, documentation/standard.md, documentation/deviation.md, evaluator/prompt.md, evaluator/php-evaluator.md, evaluator/prompt-markdown-only.md, generator/general.md, generator/mechanical-sweep.md, generator/provisioning-runbook.md, generator/refactor.md}`;
  - `.frameworks/praxis/routes/create-next-tasks/SKILL.md`.
- Pre-existing and not mine: `progress/session-009.md`, `tasks/psl-2-review/handoffs/index.yaml`, and the untracked review artefacts.

## Recommendation

No re-review is needed for findings of this size. The documentation step runs next, and it should read this handoff's "Coordination notes" and "Residue noticed" sections.
