# Review-Fix Result: pds-1.5-review (iteration 1) — Phase 1.5: Bootstrap-globals prefixing

```yaml
agent_step: review-fix
task_id: pds-1.5-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-1.5-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all / lessons and templates approve"
path: inline (L1, L2, L3); no task creation
findings_fixed: [L1, L2, L3]
findings_deferred: []
tasks_created: []
lessons: {new: 1, total_lessons: 88 -> 89}
templates: {recommendations_applied: 3, files_changed: 4}   # refactor.md, evaluator/prompt.md, documentation/standard.md, composition-diagram.md
behaviour_change: none   # every source edit is a comment/docblock edit (non-comment diff sweep empty)
repos_touched: [/data/projects/wp-component-editor]   # starterkit-classic is NOT a nested repo
validation: all-green
git_commits: none
```

## Scope honoured

I applied the scope in `handoffs/human-decision-result-1.md` as recorded and did not re-ask the human:

- **Decision 1:** REQUEST_CHANGES, "fix all", so L1, L2 and L3.
- **Sign-off points:**
  - AVL: accepted, no row touched.
  - Theme-facing prefix: the rationale is placed in `project-plan.md` § pds-6-2 with the corrected six-function inventory (L2).
  - `sek()` null guard: no guard; the contract is documented instead (L1).
- **Decision 2:** new lesson `plugin-main-file-is-not-global-scope` applied.
- **Decision 3:** Section 3 Recommendations 1–3 applied.

No function was renamed, aliased or suppressed. `sek()`'s name, signature and body are unchanged, and no compatibility global was added.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| L1: `sek()` has no contract docblock; the `sek_extension_registry()` docblock claims `sek()` is total | Low | Fixed | `site/web/app/plugins/section-editor-kit/section-editor-kit.php`. **(a)** New docblock on `sek()` states: it returns the one `SectionRenderer` that `sek_bootstrap()` wires into `SectionRenderService` and publishes in `$GLOBALS['sek_section_renderer']`; it is available once the plugin file has loaded (every hook from `plugins_loaded` on, every theme template); and it deliberately has no fallback, because `SectionRenderer` holds per-instance state (`$loadedRecords`) and a fresh instance would diverge. It explicitly says not to add `?? new SectionRenderer()`. **(b)** The sibling sentence "mirrors the shape of the sibling `sek()` accessor and keeps the call site total" was replaced: the registry mirrors `sek()`'s explicit-`$GLOBALS`-slot shape, but the empty fallback is registry-specific ("no extensions yet" is a valid state, "no renderer" is not). **(c)** I also took the review's optional addition: `sek_bootstrap()`'s docblock now says it is called exactly once at the bottom of the file, and that a second call would double-register every hook. |
| L2: `sek*` rationale lives only in a coordination note; inventory inaccurate | Low | Fixed | `.context/praxis/specs/plugin-directory-submission/project-plan.md` § Phase 6 → pds-6-2 Pattern list: added a block, "Reviewer-facing rationale for the short `sek_` prefix", that cites the register token `[pds-1-review → pds-6-2]` and `pcp-baseline.md` §5 (Plugin Check reports no prefixing finding, so this is a manual-review question). It notes that every class is already under `SEK\`, and carries the six-function inventory in three categories: **theme-facing**, keep the names (`sek`, `sek_text`, `sek_compose_shortcode_value`); **cross-plugin free⇄PRO**, a coordinated rename is possible but costly (`sek_docs_url`, `sek_extension_registry`); and **internal**, cheap to rename (`sek_bootstrap`). Each row has its definition file and consumers. It gives the inventory command so pds-6-2 can re-run it, and says to rename nothing pre-emptively. I re-verified the inventory live: exactly 6 non-test global functions, and the consumer map matches the review (`sek_text` is in 5+14+15 = 34 theme files; `sek_docs_url` is in 10 free and 3 PRO files with no theme caller). |
| L3: two inaccurate prose comments | Low | Fixed | **`site/web/app/plugins/section-editor-kit/includes/PostMeta.php:17-18`** now reads "Do NOT construct a fresh ConfigLoader or read global state inside save(); use this injected instance." (the review's wording). **`site/web/app/themes/starterkit-classic/inc/helpers.php:5-12`**: "the plugin global" became "the plugin's section-renderer accessor function". The provenance clause now says `sek()` is defined in `section-editor-kit.php` and `sek_text()`/`sek_compose_shortcode_value()` in `includes/helpers.php`. **Repo:** `git -C site/web/app/themes/starterkit-classic rev-parse --show-toplevel` returns `/data/projects/wp-component-editor`, so the theme is not a nested repo (no `.git` in the theme dir), the file is tracked by the monorepo (`git ls-files` lists it), and the edit lands in the **main repo**. |

**Comment-only proof:** `git diff -U0 -- site/ | rg '^[+-][^+-]' | rg -v '^[+-]\s*(\*|/\*\*|//|$)'; echo non-comment-sweep-done` printed only `non-comment-sweep-done`. All three edited PHP files pass `php -l` (run in `sek_free_php_cli`: "No syntax errors detected").

## Deferred Findings

None.

## Coordination note for the documentation step to carry

The human approved placing the theme-facing prefix rationale in `project-plan.md` § pds-6-2, and that block now exists. The existing register token `COORDINATION-NOTE (open): [pds-1-review → pds-6-2]` (`progress/session-005.md:99`) **stays `(open)`** until pds-6-2 writes the runbook section. Do not flip it. Its body is inaccurate in two ways: it names `sek_docs_url()` as theme-facing and omits `sek_compose_shortcode_value()`. When re-carrying it in this review's session, use the corrected body:

`COORDINATION-NOTE (open): [pds-1-review → pds-6-2]` — the wp.org submission runbook must carry the reviewer-facing rationale for keeping the short `sek_` prefix. It is now anchored as a block in `project-plan.md` § pds-6-2 (added by pds-1.5-review review-fix L2) with the corrected inventory: theme-facing `sek()` / `sek_text()` / `sek_compose_shortcode_value()` (keep; renaming breaks every theme); free⇄PRO `sek_docs_url()` / `sek_extension_registry()` (coordinated rename possible but costly); internal `sek_bootstrap()` (cheap to rename). Owner: pds-6-2 (consumed by pds-6-3).

This review-fix created no new coordination note and closed none.

## Lesson Changes Applied

- **New:** `.context/praxis/lessons/plugin-main-file-is-not-global-scope.md` (written first), then appended to `.context/praxis/lessons/index.yaml` (`weight: 2`, `category: platform`). `total_lessons` went from 88 to 89. The entry count (89) matches, and the YAML parses.
  - Content: a plugin main file runs at global scope only on a web request, and runs at function scope under wp-cli, the PHPUnit bootstrap and `plugin_sandbox_scrape()`. A `global $x` read then returns `null`, and a typed accessor throws `TypeError`.
  - Rule: wire services in one prefixed bootstrap function, publish through explicit prefixed `$GLOBALS` slots, and pin the accessor with PHPUnit.
  - Evidence: the two independent hits (starterkit-themes Phase 7; pds-1.5-1).
- No weight adjustments, summary rewrites, deprecations or merges were recommended.

## Template Catalogue Changes Applied

- **Rec 1 (medium):** `.context/praxis/templates/generator/refactor.md` § How to Work, "Verify removal is complete." Appended the anchored PHP global-reader sweep `rg -n '\bglobal\s+[^;]*\$<name>\b|\$GLOBALS\[.<name>.\]'`, with the `$globalConfig` false-positive explanation and the pds-1.5-1 evidence.
- **Rec 2 (low):** `.context/praxis/templates/evaluator/prompt.md` § Comment-Only / Behaviour-Preserving Phase Profile.
  - Added item 4, **Code-move parity proof**: `git diff -w <base> -- <file>` must show only the wrapper, additions and comment edits. Then diff a whitespace-tolerant `rg -n '^\s*(add_action|add_filter|register_activation_hook)\('` extraction (line numbers stripped, old side from `git show <base>:<file>`) and report both counts. It explicitly warns against anchoring on column 0.
  - Changed the intro from "three-part profile" to "items 1-3, plus item 4 for code-move refactors".
  - The trailing "confirm the diff is genuinely comment/data-only" check now says that item 4's `git diff -w` stands in for it on a code move, so the two rules don't contradict each other.
- **Rec 3 (low):** `.context/praxis/templates/documentation/standard.md` Step 3a. Replaced the judgement-call skip sentence with a mechanical test: run `rg -n 'Assumption Validation Log' {spec_path}/spec.md` (the heading may be `##` or `###`), skip only on zero matches, and quote the result in the handoff. It cites the pds-1.5-1 misread and lesson `flip-avl-row-at-validating-phase-not-closure`. `documentation/deviation.md` Step 3a already carried an equivalent presence check (from sba-7-review), so the two documentation templates are now consistent and no change was needed there.
- **Composition diagram sync:** `.context/praxis/templates/composition-diagram.md` was updated. No template file was added, renamed or removed, but three catalogue descriptions now mention the new patterns:
  - `generator/refactor.md` subsection: an "As of the pds-1.5-review update" sentence on the anchored global-reader sweep.
  - `evaluator/prompt.md` subsection: a new "As of the pds-1.5-review update" bullet for the code-move parity proof.
  - `documentation/standard.md` Step 3a bullet: rewritten to describe the mechanical `rg` applicability test instead of "Skip if the spec lacks…".
  - Verification checklist: no file additions or removals, so every subsection still points to an existing file, and the Template Reference list is unaffected.

## Validation

All gates ran after the fixes, preceded by `make up SITE=free && make up SITE=premium && make isAccessible` (exit 0, `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`). I read exit codes directly off each command, and the logs are in the session scratchpad. Because the edits touched runtime-source files (comments only), I re-ran the full closure gate set rather than only type-check/lint/test.

| Check | Status | Notes |
|---|---|---|
| `make test` | PASS | exit 0. Free: `Tests: 676, Assertions: 3317, Skipped: 1.` (the pre-existing, by-design WPSEO_VERSION skip). Premium: `OK (317 tests, 1659 assertions)`. Identical to the review's counts. |
| Runtime-notice check | PASS | `rg -n 'Deprecated\|Notice\|Warning\|Passing null'` matched 10 lines, all the core `wp_is_block_theme was called incorrectly` notice at log lines 12-16 and 41-45. All are before `Installing...` (lines 17, 46), so they come from the test-lib install subprocess and are not plugin-attributable. There were 0 `Deprecated` and 0 `Warning` lines. |
| `make check-pot` | PASS | exit 0. Both `.pot` files are `up to date`. |
| `npm run type-check` | PASS | exit 0 |
| `npm run lint` | PASS | exit 0 |
| `npm run test -- --run` | PASS | 135 files / 2123 tests passed |
| `npm run build:free` | PASS | exit 0, `✓ built in 3.19s` |
| `npm run build:premium` | PASS | exit 0, `✓ built in 3.17s`. Afterwards `git status --short` shows only this review-fix's edits plus the pre-existing review artefacts, with no build residue. |
| wp-cli `sek()` probe | PASS | `docker cp` of a probe script, then `make wp-cli SITE=<site> CMD='eval-file /tmp/probe.php'`, with the calls inside `try/catch(\Throwable)`. Both sites printed `SEK\SectionRenderer` / `SEK\ExtensionRegistryImpl` / `bool(true)` (`sek() === sek()`). The probe file was removed from both containers afterwards. |
| Plugin Check Pass S (`pcp-baseline.md` §2) | PASS | exit 0. Exactly 4 findings: ERROR `hidden_files` `.phpunit.result.cache` (B004), ERROR `application_detected` `phpunit.xml.dist` (B005), ERROR `outdated_tested_upto_header` `readme.txt` (B043), WARNING `hidden_files` `.gitignore` (B044). Nothing new. |
| Parse safety | PASS | `php -l` on all 3 edited PHP files: no syntax errors. |
| Render guard (narrow) | PASS | No bootstrap behaviour fix landed (all edits are comment-only), so I did not repeat the agent-browser rows. Instead I curled `/starterkit-showcase/` on both sites. Free: HTTP 200, 62030 bytes, 12 `<section`, 0 `Fatal error\|TypeError\|Warning:\|Notice:\|Deprecated:`, `</body>` present. Premium: HTTP 200, 157154 bytes, 14 `<section`, 0 matches, `</body>` present. This page exercises `starterkit-classic/inc/helpers.php` → `sek()`. |

## Files changed (all in the main repo `/data/projects/wp-component-editor`)

- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (L1)
- `site/web/app/plugins/section-editor-kit/includes/PostMeta.php` (L3)
- `site/web/app/themes/starterkit-classic/inc/helpers.php` (L3; monorepo-tracked, not a nested repo)
- `.context/praxis/specs/plugin-directory-submission/project-plan.md` (L2)
- `.context/praxis/lessons/plugin-main-file-is-not-global-scope.md` (new), `.context/praxis/lessons/index.yaml`
- `.context/praxis/templates/generator/refactor.md`, `.context/praxis/templates/evaluator/prompt.md`, `.context/praxis/templates/documentation/standard.md`, `.context/praxis/templates/composition-diagram.md`

## Notes for the orchestrator and the documentation step

- **No git state changed.** I did not edit `handoffs/index.yaml`; register this handoff per the pipeline.
- **No progress session was written here.** This task's pipeline has a `documentation` step (`documentation/review.md`) that writes the review session. It should record this handoff's findings table, lesson and template changes, and the corrected `[pds-1-review → pds-6-2]` re-carry body above.
- **Re-review:** the template recommends a re-review after fixes. All three findings were comment or plan-only, and every gate is green on my re-run, so whether to re-review or proceed to documentation is the orchestrator's call.
- **Diagrams:** none affected, since the edits are comment-only.
