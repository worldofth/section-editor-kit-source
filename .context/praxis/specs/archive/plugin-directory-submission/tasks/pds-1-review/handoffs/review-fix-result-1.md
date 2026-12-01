# Review-Fix Result: pds-1-review (iteration 1) — Phase 1: Compliance cleanup

```yaml
agent_step: review-fix
task_id: pds-1-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-1-review.md
scope_source: handoffs/human-decision-result-1.md   # "code: fix all / lessons and templates approve"
path: inline (M1, L1–L5) + task creation (sign-off point "Prefixing" → sub-phase 1.5)
findings_fixed: [M1, L1, L2, L3, L4, L5]
findings_deferred: []
tasks_created: [pds-1.5-1, pds-1.5-review]
lessons: {new: 2, sharpened: 2, total_lessons: 86 -> 88}
templates: {recommendations_applied: 6, files_changed: 7}
validation: all-green   # see Validation
git_commits: none
```

## Scope honoured

I applied exactly the scope recorded in `handoffs/human-decision-result-1.md` and did not re-ask the human. That covered:

- **Decision 1:** REQUEST_CHANGES "fix all", so M1 and L1–L5 at every severity.
- **Decision 1 sign-off points:** AVL, map residue, escalated findings and D1 were accept/informational and needed no action. Prefixing was accepted, and the planned bootstrap-globals rename went through the Task Creation Path; the theme-facing `sek*` functions were not renamed.
- **Decision 2:** all four lesson actions approved.
- **Decision 3:** all six template recommendations approved.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| M1: `add_submenu_page(null, …)` emits PHP 8.1+ deprecations on every admin request | Medium | Fixed (**deviation from the literal fix**, see below) | Free `includes/AdminPages.php:82-95` and the identical pro call in `section-editor-kit-pro/includes/AdminPages.php:83-96` now pass `'options.php'` as the parent. Hook names are unchanged (`admin_page_sek-config-edit` / `admin_page_sek-global-sections-edit`). `make test` `Deprecated` lines went from **24 to 0** across both suites. New tests: free `AdminPagesTest::test_register_menu_registers_hidden_edit_page_without_deprecations` and `::test_hidden_edit_page_resolves_an_admin_page_title`, plus pro `AdminPagesTest::test_registerMenu_hidden_edit_page_is_deprecation_free_and_titled`. |
| L1: `PostMeta::save()` stores a JSON scalar verbatim for users without `unfiltered_html` | Low | Fixed | `includes/PostMeta.php`: the verbatim path is now `unfiltered_html`-only. For other users a non-array body is rejected with an early return, so the existing value is kept. The B045 `phpcs:ignore` reason was tightened to "…sanitised per field by SectionDataSanitizer below (non-array bodies are rejected for users without unfiltered_html)" on the same line, and Plugin Check still honours it. New tests: `PostMetaTest::test_non_admin_scalar_json_body_is_rejected_and_existing_value_kept` (negative) and `::test_admin_scalar_json_body_is_still_stored_verbatim` (the unchanged trusted path). |
| L2: template-path exception double-escaped (throw `esc_html` plus catch `htmlspecialchars`) | Low | Fixed | `includes/SectionRenderService.php:184-191`: the catch now uses `esc_html($e->getMessage())`, which does not re-encode entities. The throw-site `esc_html` stays, because Plugin Check requires it. New test `SectionRenderServiceTest::test_classic_mode_unresolvable_path_error_is_escaped_exactly_once` runs the path `blocks.a&b"<x>` end to end through the real classic branch and asserts `&amp;` and never `&amp;amp;`. |
| L3: `$initialValues` falls back to `''` instead of `'{}'` when `wp_json_encode` fails | Low | Fixed | `includes/AdminPages.php:374`: `wp_json_encode($editorData, JSON_HEX_TAG \| JSON_HEX_AMP) ?: '{}'`. New test `AdminPagesTest::test_render_edit_page_falls_back_to_empty_object_when_json_encoding_fails` feeds a YAML-`.inf`-style `INF` label, so `wp_json_encode` returns `false`, and asserts the hidden input is `value="{}"`. |
| L4: three factual slips in `progress/session-004.md` | Low | Fixed | `:12` "against the packaged artifact" became "against the dev tree". `:89` became "Phase 1 produced dev-tree evidence for A6; no row validates this phase, and every row remains Pending." `:104` A7 became "A7 validates at the wp.org human review gate (pds-6-3)", matching `spec.md:64`'s "Human review gate". |
| L5: two Phase-1-resolved notes still `(open)` | Low | Fixed | `progress/session-001.md:98` `[pds-1-1 → pds-1-4]` and `:100` `[pds-1-1 → pds-1-3]` were flipped in place to `COORDINATION-NOTE (closed: phase-1-review):`. Origin tag and body are verbatim. |

**Negative controls.** Every new negative test was confirmed to **fail against HEAD**. I swapped in `git show HEAD:<file>` for the three free source files and both AdminPages files, ran the tests, and restored with a `cmp` check. I did not use `git stash` or `git checkout`. Results:

- `null` parent: both M1 tests fail.
- `''` parent: the title test fails (`null is identical to 'Edit Configuration File'` / `'Edit Global Section'`).
- L1, L2, L3: all three fail against HEAD.
- `options.php` (final): all pass.

### Deviation: M1 uses `'options.php'`, not the reviewer's `''`

The browser verification the reviewer prescribed for M1 (open `admin.php?page=sek-config-edit&type=section&action=create`) showed that `''` does not meet M1's stated goal: "a wp.org reviewer running `WP_DEBUG` sees no deprecation notices". The page still rendered `Deprecated: strip_tags(): Passing null to parameter #1 ($string)` from `wp-admin/admin-header.php:41`, and its `<title>` was missing the page name (`‹ Section Editor Kit … — WordPress`).

Root cause: with a `null` or `''` parent, core files the page under `$submenu['']`. `get_admin_page_parent()` then returns `''`, `get_admin_page_title()` finds no title, and `strip_tags(null)` runs. I confirmed this is **pre-existing**: at HEAD the page showed three deprecations (the two M1 `Passing null` lines plus `strip_tags`).

`'options.php'` fixes all three:
- It has no top-level menu entry, so the page stays hidden.
- `$admin_page_hooks['options.php']` is unset, so `get_plugin_page_hookname()` still returns `admin_page_<slug>`. The `load-admin_page_sek-config-edit` help tab and the `$screen->id` checks keep working.
- `get_admin_page_parent()` returns a non-empty parent, so the registered title resolves.

Browser check after the fix, free site:
- the page title is "Edit Configuration File ‹ …";
- the editor root mounts;
- 0 notices;
- the Help tab is present;
- the Sections submenu item is `current`;
- the top-level menu classes are byte-identical to HEAD;
- the dashboard shows 0 notices.

The pro edit page got the same change for the same reason. The pro plugin is not submitted, but its deprecations were 12 of the 24 `make test` lines.

### Discovered issues (not in the review)

1. **`sek()` TypeErrors under wp-cli (and PHPUnit).** `wp eval 'sek()'` → `TypeError: sek(): Return value must be of type SEK\SectionRenderer, null returned`. The cause is that `sek()` reads `global $sectionRenderer`, which is a function local whenever the plugin file is included from function scope (wp-cli's loader, the PHPUnit `_manually_load_plugin()`). This is the same root cause as the bootstrap-globals item, so I **folded it into pds-1.5-1** with a regression test requirement, rather than patching it inline beside a rename that will rewrite the same lines.
2. **`wp_is_block_theme … called incorrectly` notices in `make test` output (10 lines).** They are pre-existing and come from the WordPress test-lib install subprocess, not plugin code. A `doing_it_wrong_run` trace hook in the main PHPUnit process saw no call. This is an observation, not a finding.
3. **The pro Global Sections pages are not registered on the premium dev site** (no global-sections config, so the pa-8.5-5 gate applies), so `?page=sek-global-sections-edit` returns "Sorry, you are not allowed". This is byte-identical at HEAD, so it is not a regression; the pro M1 change is proven by PHPUnit with a non-null config instead.

## Deferred Findings

None. Every numbered finding was fixed inline.

## Task Creation Path (sign-off point "Prefixing")

Per the human decision, the bootstrap-globals rename (with the `commands.json` `wp-eval-bootstrap-globals` recipe update) became a **fractional-phase sub-phase 1.5**. The review-fix template requires every sub-phase to end with a review task.

| Task | Title | Phase | Deps | Validations | Templates |
|---|---|---|---|---|---|
| `pds-1.5-1` | Fix: Prefix the free plugin's bootstrap globals (wrap `section-editor-kit.php` wiring in `sek_bootstrap()`; repair `sek()` under wp-cli) | 1.5 | `pds-1-review` | php-test, check-pot, browser | generator `refactor.md`, evaluator `prompt.md`, documentation `standard.md` |
| `pds-1.5-review` | Phase 1.5 review — Bootstrap-globals prefixing | 1.5 | `pds-1.5-1` | [] | review pipeline (`phase-review.md`, `human-decision.md`, `review-fix.md`, documentation `review.md`) |

- **Task folders.** Folders: `tasks/pds-1.5-1/` and `tasks/pds-1.5-review/`, each with a full prompt set, `index.yaml`, `manifest.yaml` and an empty `handoffs/index.yaml`. The task context file is `tasks/pds-1.5-1.md`.
- **What pds-1.5-1 prescribes.** The prescribed shape is `sek_bootstrap(): void` plus `$GLOBALS['sek_section_renderer']`, mirroring the existing `$GLOBALS['sek_extension_registry']`. The prompt also requires:
  - a reader sweep across both plugins, the themes, mu-plugins, `docs-site/src` and `commands.json`;
  - deleting the old approach, with no aliases;
  - a `sek()` regression test that fails against HEAD;
  - the wp-cli probe on both sites;
  - a hook-parity table;
  - a Plugin Check Pass S check showing no new finding.
- **Out of scope.** The theme-facing `sek()` / `sek_text()` / `sek_docs_url()` are explicitly out of scope.
- **`tasks/index.yaml` changes:**
  - `meta.phases` gained `1.5` ("Review Fix: Bootstrap-globals prefixing (pre-submission)");
  - `meta.total_tasks` went from **28 to 30**;
  - both tasks were appended after `pds-1-review`;
  - `pds-1.5-review` was added to the dependencies of `pds-3-1` (packaging must contain the rename) and `pds-review-full`.

  A YAML parse plus a dependency-resolution check passed (30 tasks, every dependency resolves).

## Lesson Changes Applied

- **New** `lessons/phpcs-ignore-on-the-reported-line.md` (weight 2, platform), with an index entry.
- **New** `lessons/prefer-escaping-fix-over-annotation.md` (weight 2, platform), with an index entry. Its counter-examples also carry the L2 pairing: `esc_html` at the throw requires `esc_html` (not `htmlspecialchars`) at the output.
- **Sharpened** `bundle-rebuild-precondition-for-typescript-regressions`: added a source-map clause (exclude `*.map` from `dist/` token gates because `sourcesContent` holds source text; inventory maps separately). The index summary and the detail file (new "Source-map clause" paragraph) were both updated.
- **Sharpened** `negative-enqueue-assertion-discipline`: added the deregister step for `src`/registration assertions, and raised the **weight from 3 to 4**. The index summary and the detail file (new "Deregister step" paragraph, Validation now covers two specs) were both updated.
- `total_lessons` went from **86 to 88**, and the YAML parse confirms 88 entries.

## Template Catalogue Changes Applied

1. **Rec 1 (high): `evaluator/php-evaluator.md`.**
   - Baseline-Failure Triage was rewritten as "Diagnostic Only": `baseline: true` is now metadata only, with the generator-fixable path versus the escalation path.
   - The verdict table's `baseline: true → pass` row was removed, and the table now mirrors `evaluator/prompt.md`.
   - The "Baseline-failure exception" paragraph was replaced by "No baseline-pass exception", which cites `test-failures-never-out-of-scope`.
2. **Rec 2 (medium): `generator/general.md`.**
   - Selection Guidance gained a new "Tool-baseline-then-sweep pairing" paragraph covering the frozen-inventory header facts, the closed disposition set, reasons written from a code read, the row-ID-keyed sweep with an identical-command re-run and ID-set diff, and the third re-run at review.
   - A one-line pointer was added to `php-evaluator.md` § Phase 3 → How to Review.
3. **Rec 3 (medium): `evaluator/php-evaluator.md`.**
   - A new "Plugin Check / PHPCS annotations" review dimension with rules (a)–(d): reported-line placement, verified by re-run, reason true for every input shape, fix before suppress.
   - A new "Runtime-notice check" in the triage section: attribute every `Deprecated`/`Notice`/`Warning` line, and treat plugin-attributable lines as findings.
4. **Rec 4 (low): `generator/general.md`.** The composer sidebar was qualified. `make composer` is now for flag-free calls only. Flag-carrying calls go through `docker compose exec -T -w /var/www/html php-cli composer …`, and nested-quote WP-CLI goes through `docker compose exec … wp …` or `wp eval-file`.
5. **Rec 5 (low): `review/phase-review.md`.**
   - Search-Tool Discipline gained a bullet: `rg -L` is `--follow`, so use `rg --files-without-match` with a positive control.
   - The stale "Three recurring friction points" intro was corrected to "Recurring friction points".
6. **Rec 6 (low): `documentation/standard.md` (Step 3d) and `documentation/deviation.md` (Step 3b).**
   - Both gained "Notes addressed to a review are register tokens too": emit a `COORDINATION-NOTE (open): [<task> → <phase>-review]` token, or an explicit `review-addressed, no token:` line.
   - The scaffold half was applied to `.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step 3r: review scaffolds list notes from the register at authoring time, not plan-expected notes. The pds-1.5-review scaffold already follows it.

- **Composition diagram sync.** No template file was added, renamed or removed. I updated the subsections whose content or applicability changed in `templates/composition-diagram.md`:
  - `evaluator/php-evaluator.md`: a new pds-1-review bullet (explicit verdict-table mirror, runtime-notice check, annotation dimension, tool-baseline pointer), a "Suited for" line for Plugin Check sweeps, and a pds-1-4 example;
  - `generator/general.md`: a "What it contains" sentence, a "Suited for" bullet and an example for the tool-baseline-then-sweep pair, plus the composer qualification;
  - `review/phase-review.md` entry: the `rg -L` sentence;
  - the documentation-templates register paragraph: the review-addressed-token rule and a pointer to the create-next-tasks scaffold rule.

  Checklist: every subsection still points at an existing file, and the Template Reference list is unchanged and consistent, because no files were added or removed.

## Validation

All runs are mine, on the final tree, from `/data/projects/wp-component-editor/`, with exit codes read off each command. The preflight was `make up SITE=free` (0), `make up SITE=premium` (0) and `make isAccessible` (0).

| Gate | Result |
|---|---|
| `make test` | **PASS**: free 674 tests / 3315 assertions / 1 pre-existing skip (was 668; +6 new); premium 317 / 1659 (was 316; +1 new). `Deprecated` lines: **0** (was 24). The only notices left are 10 core `wp_is_block_theme` lines from the install subprocess (Discovered issue 2). |
| `make check-pot` | PASS (exit 0). No translatable strings changed. |
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test -- --run` | PASS: 135 files, 2123/2123 |
| `npm run build:free` | PASS: `main-D5rPvyjM.js`, identical to the review's build (no TypeScript changed) |
| `npm run build:premium` | PASS: `main-DhljsxRG.js` |
| Free-build four-token sweep (`rg -g '!*.map' -F` GreyedOutTab / Install Section Editor Kit Pro / example.com/section-editor-kit-pro / section-editor-kit-pro) | 0 hits (`sweep-done` only). Positive control `sek-editor` hits 3 files. |
| Premium guard | `GreyedOutTab` and "Install Section Editor Kit Pro" are still present in pro `main-DhljsxRG.js` |
| Plugin Check Pass S (`pcp-baseline.md` §2, verbatim) | 3 ERROR / 1 WARNING (B004 `.phpunit.result.cache`, B005 `phpunit.xml.dist`, B043 `readme.txt`, B044 `.gitignore`), unchanged from the review. Output is byte-identical before and after the final AdminPages edit (`cmp`). The tightened PostMeta annotation is still honoured. |
| Browser (agent-browser, M1 rows) | Free `admin.php?page=sek-config-edit&type=section&action=create`: titled, editor mounted, 0 notices, Help tab present, menu state identical to HEAD. Free dashboard: 0 notices. Premium `sek-config-edit` and dashboard: titled, 0 notices. Premium `sek-global-sections-edit`: same "not allowed" result as HEAD (Discovered issue 3). The session was closed afterwards. |

The font browser rows were not repeated, because no font or enqueue code changed.

Evidence (session scratchpad, `/tmp/claude-1000/-data-projects-wp-component-editor/3d6beddd-2610-45df-a9cc-920dc49edd8b/scratchpad/val/`):
- `make-test-before.log` (24 deprecations), `make-test-final.log`;
- `pcp-S.json`, `pcp-S2.json`;
- `m1-free-sek-config-edit.png`, `m1-premium-sek-global-sections-edit.png`;
- the gate logs.

## Files changed

- **Code:**
  - `site/web/app/plugins/section-editor-kit/includes/{AdminPages,PostMeta,SectionRenderService}.php`
  - `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php`
- **Tests:**
  - `site/web/app/plugins/section-editor-kit/tests/{AdminPagesTest,PostMetaTest,SectionRenderServiceTest}.php`
  - `site/web/app/plugins/section-editor-kit-pro/tests/AdminPagesTest.php`
- **Records:** `.context/praxis/specs/plugin-directory-submission/progress/session-001.md` (L5), `session-004.md` (L4).
- **Tasks:**
  - `.context/praxis/specs/plugin-directory-submission/tasks/index.yaml`
  - `tasks/pds-1.5-1.md`
  - `tasks/pds-1.5-1/**`
  - `tasks/pds-1.5-review/**`
- **Lessons:**
  - `.context/praxis/lessons/index.yaml`
  - `.context/praxis/lessons/{phpcs-ignore-on-the-reported-line,prefer-escaping-fix-over-annotation}.md` (new)
  - `.context/praxis/lessons/{bundle-rebuild-precondition-for-typescript-regressions,negative-enqueue-assertion-discipline}.md`
- **Templates:** `.context/praxis/templates/{composition-diagram.md, evaluator/php-evaluator.md, generator/general.md, review/phase-review.md, documentation/standard.md, documentation/deviation.md}` and `.frameworks/praxis/routes/create-next-tasks/SKILL.md`.

## Notes for the documentation step

- **Progress session.** This pipeline's documentation step (`documentation/review.md`) owns the progress session and index, so review-fix wrote none. Use session `type: review-fix`.
- **current_phase / next_task.** The pds-1-review documentation prompt expects `current_phase: 2` / `next_task: pds-2-1`. Sub-phase **1.5 now exists and is pending**, so the template's priority order yields `next_task: pds-1.5-1`, and `current_phase` should become `1.5`, not 2. Recompute; do not assume.
- **Coordination notes.**
  - L5 flipped the two closed tokens at source (`session-001.md:98,100`).
  - Re-carry the 7 open notes listed in the review.
  - Add one new note created by the human's Prefixing decision. That decision left the theme-facing `sek*` names to the wp.org review "with a prepared rationale", and no task yet owns writing it. Suggested token, owner pds-6-2 (the submission runbook author):

    `COORDINATION-NOTE (open): [pds-1-review → pds-6-2] wp.org submission runbook — prepare the reviewer-facing rationale for keeping the theme-facing sek() / sek_text() / sek_docs_url() names (public theme API; renaming breaks every theme), per the pds-1-review human decision (deferred: the rationale belongs with the submission runbook, not Phase 1 code)`
- **Lessons applied by this review-fix:** `test-failures-never-out-of-scope` (the strip_tags deprecation and the pro deprecations were fixed rather than passed through), `handoff-runtime-read` (live-file reads, located by identifier), and `negative-enqueue-assertion-discipline`-style negative controls for every new test.
- **Diagrams:** none affected.

## Recommendation

Re-review is optional and low-risk. The remediation is small, every fix has a negative-control test, and all gates are green. The substantive follow-up is sub-phase 1.5 (pds-1.5-1, then pds-1.5-review), which should run before Phase 3 packaging.
