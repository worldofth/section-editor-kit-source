# Code Review: plugin-directory-submission - Phase 1.5: Review Fix: Bootstrap-globals prefixing

## Summary

Sub-phase 1.5 has one implementation task, pds-1.5-1. It replaced the 17 unprefixed file-scope service variables in the free plugin's entry file with a single `sek_bootstrap(): void`, and moved `sek()` from `global $sectionRenderer` to an explicit `$GLOBALS['sek_section_renderer']` slot. It also swept the prose readers and rewrote the `commands.json` `wp-eval-bootstrap-globals` recipe. The `sek()` change fixes a real defect: `sek()` threw a `TypeError` whenever the plugin file was included from function scope (wp-cli, the PHPUnit bootstrap and, by the same mechanism, `plugin_sandbox_scrape()` during activation).

The refactor is clean. My independent checks found:

- **No trace of the old approach.** No `global`/`$GLOBALS` read of any of the 17 names remains in the six swept roots. No file-scope `$x = …` line remains in the bootstrap. No alias or compatibility slot exists.
- **`sek()` works on both sites under wp-cli.** It also returns the same instance on repeated calls.
- **Behaviour is unchanged.** `git diff -w` shows the body moved verbatim, and the 26 registration lines match one for one. The only change is that `register_activation_hook` moved, which has no effect.
- **All gates pass** on my own runs: `make test`, `make check-pot`, type-check, lint, Vitest and both builds. Plugin Check Pass S still reports only the four findings that later tasks own.

There are three Low findings, all documentation-shaped and all small:

- **L1:** `sek()` has no contract docblock, and the docblock of its sibling `sek_extension_registry()` claims `sek()` is total. This is where the evaluator's null-guard observation lands. I assessed it and recommend no guard (see Observations).
- **L2:** the reviewer-facing rationale for the `sek*` names is recorded only as a coordination note. It is not in the `project-plan.md` entry that pds-6-2's task creation reads, and the inventory it names is inaccurate.
- **L3:** two prose comments describe the bootstrap inaccurately.

There are no Critical, High or Medium findings.

## Changes Overview

Phase range: `be6023cb..d5792f2e` (one commit, `d5792f2e [pds-1.5-1]`). Out-of-pipeline-commit sweep: `git log --oneline d5792f2e~1..HEAD | rg -v '\[pds-'` returned empty. The same sweep scoped to `site .context/praxis packages docker Makefile` also returned empty. Per-repo sweeps of `docs-site` and `marketing-site` since the phase start returned empty; both repos were reachable (positive control: `git -C <repo> log -1` printed `de24602` and `1c50813`). No unreviewed phase material.

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit/section-editor-kit.php` | +177/-160 (`git diff -w`: +38/-21) | PASS. Verbatim move into `sek_bootstrap()`; `sek()` reads the explicit slot; comment at `:133-137` updated accurately. See L1 for the docblock gap. |
| `site/web/app/plugins/section-editor-kit/tests/BootstrapTest.php` | +25 (new) | PASS. Asserts type (`assertInstanceOf`) and identity (`assertSame`). Proven to fail on HEAD (generator record). |
| `site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php` | +2/-2 | PASS. Docblock now describes the MetaBox as a local of `sek_bootstrap()`. |
| `site/web/app/plugins/section-editor-kit/includes/PostMeta.php` | +1/-1 | WARN. The reworded sentence contradicts itself (L3). |
| `.context/praxis/config/commands.json` | +3/-3 | PASS. `problem`/`fix`/`notes` describe the new shape; valid JSON; `prefer-eval-file`/`no-argv` untouched. |
| `progress/session-006.md`, `progress/index.yaml`, `tasks/index.yaml`, `tasks/pds-1.5-1/handoffs/**` (incl. 6 screenshots) | pipeline records | PASS. Spec records are consistent. Session 6 registered, and `pds-1.5-1` is `passed`. |

## Validation Results

My own runs, after `make up SITE=free && make up SITE=premium && make isAccessible` (exit 0, `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`). Exit codes were read directly off each command, with logs in the session scratchpad.

| Check | Status | Notes |
|-------|--------|-------|
| PHP tests (`make test`) | PASS | exit 0. Free: `Tests: 676, Assertions: 3317, Skipped: 1.` (the pre-existing, by-design WPSEO_VERSION redefine skip). Premium: `OK (317 tests, 1659 assertions)`. |
| Runtime-notice check (`php-evaluator.md` § Runtime-notice check) | PASS | `rg -n 'Deprecated\|Notice\|Warning\|Passing null'` matches 10 lines, all `PHP Notice: Function wp_is_block_theme was called incorrectly … functions.php on line 6131`, printed before `Installing...` (log lines 12-16, 41-45). These are core notices from the test-lib install subprocess and are not plugin-attributable. There are 0 `Deprecated` and 0 `Warning` lines. |
| `BootstrapTest` by name | PASS | `phpunit --testdox --filter BootstrapTest tests/BootstrapTest.php` (premium php-cli, free plugin dir): `✔ Sek returns section renderer when plugin loaded from function scope`, `✔ Sek returns the same instance on repeated calls`, `OK (2 tests, 2 assertions)`. |
| `make check-pot` | PASS | exit 0. Both `.pot` files `up to date`. |
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests (`npm run test -- --run`) | PASS | 135 files / 2123 tests passed |
| Build (`npm run build:free`, `npm run build:premium`) | PASS | both exit 0 (`✓ built in 3.20s` / `3.31s`). `git status --short` is empty afterwards. |
| wp-cli probe | PASS | Both sites printed `SEK\SectionRenderer` / `SEK\ExtensionRegistryImpl` / `bool(true)` for `get_class(sek())`, `get_class(sek_extension_registry())` and `sek() === sek()` inside a `try/catch(\Throwable)`. |
| Plugin Check Pass S (`pcp-baseline.md` §2) | PASS | exit 0. Exactly 4 findings: ERROR `hidden_files` `.phpunit.result.cache` (B004 → pds-3-1), ERROR `application_detected` `phpunit.xml.dist` (B005 → pds-3-1), ERROR `outdated_tested_upto_header` `readme.txt` (B043 → pds-4-2), WARNING `hidden_files` `.gitignore` (B044 → pds-3-1). Nothing new. |
| Browser (agent-browser, both sites) | PASS | See below. |

**Browser spot-checks.** I logged in with `snapshot -i` refs, quoted the URLs and used absolute screenshot paths. Copies are in `tasks/pds-1.5-review/handoffs/screenshots/`. On every page, a scan of the visible text for `Fatal error|Warning:|Notice:|Deprecated:|Stack trace` found 0 matches, and `.notice-error,.wp-die-message` counted 0.

| Site | Page | Result | Screenshot |
|---|---|---|---|
| free | `admin.php?page=sek-config` | h1 `Sections`, 13 rows | `pds15r-free-sek-config.png` |
| free | `admin.php?page=sek-config-edit&type=section&action=create` (hidden page) | `.sek-editor` present, 5 children | `pds15r-free-editor.png` |
| free | `/starterkit-showcase/` (starterkit-classic; calls `sek()->getData()`) | 119 section elements; h2s `Design, build, and care` / `A small studio` / `Three ways to work together`; no `TypeError` | `pds15r-free-front.png` |
| premium | `admin.php?page=sek-config` | h1 `Sections`, 13 rows | `pds15r-premium-sek-config.png` |
| premium | `sek-config-edit` create | `.sek-editor` present, 5 children | `pds15r-premium-editor.png` |
| premium | `/starterkit-showcase/` (starterkit) | 119 elements, same h2s, no `TypeError` | `pds15r-premium-front.png` |

## What's Good

- **The change is a pure move.** `git diff -w HEAD~1 HEAD` shows the 17 constructors and every registration moved without a single edited token. The only additions are the function wrapper, the slot assignment, the `sek()` body and the rewritten comment. That makes parity provable rather than asserted.
- **The test reproduces the failing load shape.** The PHPUnit bootstrap `require`s the plugin inside `_manually_load_plugin()`, which is the exact function-scope include that broke `sek()`. The test therefore pins the real condition with no special setup. Its negative case (2 `TypeError`s on HEAD) is recorded verbatim.
- **The prose sweep covered comments.** The generator found and fixed the `PostMeta.php` "bootstrap global" mention, which the prompt did not list. That follows `refactor.md`'s container-swap clause; the wording landed slightly off (L3).
- **The recipe matches the code.** It now says what works (`sek()` and `sek_extension_registry()` inside `wp eval`) instead of only what fails, and its constructor example matches `sek_bootstrap()` exactly.
- **Evidence was recorded in every step.** The generator, evaluator and documentation handoffs all record commands with their outputs: the self-signalling sweep terminator, a positive control, and a hook-parity table. Every number in this review reproduced on my re-run.

---

## Section 1: Code Findings

Findings are numbered by severity (C1, H1, M1, L1). Every numbered item is in review-fix scope.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1. `sek()` has no contract docblock, and the docblock of its sibling `sek_extension_registry()` claims `sek()` is total** (`site/web/app/plugins/section-editor-kit/section-editor-kit.php:33-35`, `:49-50`)

- `sek()` is the plugin's most-used public theme API (called from sage, starterkit and starterkit-classic templates and helpers). It now has a precise contract:
  - it returns the instance `sek_bootstrap()` publishes in `$GLOBALS['sek_section_renderer']`;
  - it is available once the plugin file has loaded, which covers every hook from `plugins_loaded` on and every theme template;
  - it deliberately has no fallback.
- None of this is written down. Meanwhile the `sek_extension_registry()` docblock, which pre-dates this phase but sits in the code this phase reshaped, says that its silent fallback "mirrors the shape of the sibling `sek()` accessor and keeps the call site total". `sek()` has no fallback and is not total.
- A future reader who trusts that sentence could "fix" `sek()` with a `?? new SectionRenderer()` fallback. That would break instance identity with the renderer wired into `SectionRenderService`, because `SectionRenderer` holds per-instance state (`private array $loadedRecords`, `SectionRenderer.php:13`).
- **Fix (comment-only):**
  - Add a short docblock to `sek()` that states the slot, the availability window and why there is deliberately no fallback (identity with the bootstrap-wired renderer).
  - Amend the sibling sentence so it says the registry mirrors `sek()`'s explicit-`$GLOBALS`-slot shape, and that the empty-registry fallback is specific to the registry because "no extensions yet" is a valid state, unlike "no renderer".
- Keep `sek()`'s name, signature and body unchanged.

**L2. The reviewer-facing rationale for keeping the `sek*` names is recorded only as a coordination note. It is not anchored where pds-6-2's task creation reads it, and its inventory is inaccurate** (`.context/praxis/specs/plugin-directory-submission/project-plan.md` § Phase 6 → `pds-6-2`, around `:327-341`)

- The rationale exists today only as `COORDINATION-NOTE (open): [pds-1-review → pds-6-2]` in `progress/session-005.md:99`.
- `tasks/index.yaml` `meta.notes` states that create-next-tasks reads task detail from `project-plan.md`. The pds-6-2 entry there lists the runbook's lettered blocks but has no block for the `sek*` rationale.
- `create-next-tasks/SKILL.md` sweeps the register only when it authors review scaffolds (`:234`), not when it authors an implementation task. The note would therefore first be dispositioned at pds-6-review, after the pds-6-3 submission it exists to support.
- The inventory is also incomplete. I enumerated the free plugin's global functions with `rg -n '^\s*function [a-zA-Z_]+\(' site/web/app/plugins/section-editor-kit -g '*.php' -g '!vendor/**'` (excluding `tests/`): there are 6. I mapped each one's consumers with `rg -l "\b<fn>\("` over `themes`, `plugins` and `mu-plugins`:

| Function | Consumers | Category |
|---|---|---|
| `sek()` | sage, starterkit, starterkit-classic | theme-facing |
| `sek_text()` | 34 theme files | theme-facing |
| `sek_compose_shortcode_value()` | starterkit-classic | theme-facing, **missing from the human's list** |
| `sek_docs_url()` | free plugin (10 files) + PRO (3 files), **no theme** | cross-plugin, not theme-facing |
| `sek_extension_registry()` | free + PRO | cross-plugin |
| `sek_bootstrap()` | free plugin only | internal, **new in this phase** |

- "Public theme API; renaming breaks every theme" covers only the first three.
- **Fix:** add a lettered block to the pds-6-2 Pattern list in `project-plan.md`: "Reviewer-facing rationale for the short `sek_` prefix (pds-1-review human decision; register token `[pds-1-review → pds-6-2]`)". Carry the six-row inventory above, split into three categories:
  - **theme-facing:** rename breaks every theme, so propose keeping them;
  - **cross-plugin (free ⇄ PRO):** a coordinated rename is possible but costly;
  - **internal (`sek_bootstrap`):** a rename is cheap if the reviewer asks.
- Also note that the `SEK\` namespace already prefixes every class.
- Do not rename anything.

**L3. Two prose comments describe the bootstrap inaccurately** (`site/web/app/plugins/section-editor-kit/includes/PostMeta.php:16-17`; `site/web/app/themes/starterkit-classic/inc/helpers.php:5-9`)

- **`PostMeta.php`.** After this phase it reads "Do NOT reach for a bootstrap-created service inside save(); use this injected instance". The injected ConfigLoader *is* a bootstrap-created service, so the sentence now contradicts itself. The original warned against reaching for the `$configLoader` global, which no longer exists. Suggested wording: "Do NOT construct a fresh ConfigLoader or read global state inside save(); use this injected instance."
- **`starterkit-classic/inc/helpers.php`** (pre-existing, found by this phase's prose sweep):
  - It calls `sek()` "the plugin global". It is the plugin's renderer accessor function.
  - It says `sek()` comes from the plugin's `includes/helpers.php`. It is defined in `section-editor-kit.php`, and only `sek_text()`/`sek_compose_shortcode_value()` live in `includes/helpers.php`.
  - Correct both clauses.
- These are comment-only edits. Do not rename any function.

### Observations (no action)

- **`sek()` null guard (evaluator's non-blocking item): assessed; no guard recommended.**
  - **The reachable window is tiny.** `sek()` is an unconditional top-level declaration, so it exists from file compile. The only window where it exists but the slot is unset is the plugin file's own execution up to `section-editor-kit.php:90`. During that window the only third-party code that can run is a `sek/theme_directory` filter (`:72`, `:79`) registered by a mu-plugin or an earlier plugin.
  - **Nothing uses that window today.** `rg "sek/theme_directory" site/web/app` shows that no production filter is registered at all (only tests, which run after load). PRO loads first (`active_plugins` = `["section-editor-kit-pro/…", "section-editor-kit/…"]`) but never calls `sek()` (`rg '\bsek\(\)' section-editor-kit-pro mu-plugins` returns 0). Any call *before* the file loads fails with "undefined function", which no guard inside `sek()` can rescue.
  - **A guard would make things worse.** A non-nullable return type leaves two guard shapes. A lazy fallback instance would diverge from the bootstrap-wired renderer (see L1). A `?? throw new \LogicException(…)` only rewords an already-fatal, practically unreachable case.
  - **The refactor already improved this.** The pre-phase `global $sectionRenderer` read was null in a far larger set of cases: every wp-cli and PHPUnit load, and plugin activation. So this phase strictly shrank the failure surface. Documenting the contract (L1) is the right response.
- **`register_activation_hook` moved before `sek_bootstrap()`.** It binds to the separate `activate_section-editor-kit/section-editor-kit.php` hook with `__FILE__` at file scope. Its position relative to the other registrations has no runtime effect, and the move is what the prompt prescribed. As a side benefit, activation goes through `plugin_sandbox_scrape()`, which also includes from function scope, so `sek()` now works during the activation request too.
- **`sek_bootstrap()` is publicly callable.** A second call would double-register every hook and publish a second renderer. Nothing calls it except the file itself (2 references, both in `section-editor-kit.php`). A run-once guard would be "error handling for scenarios that cannot happen" (`refactor.md` § How to Work). The L1 docblock edit may optionally add "called once at file load" to `sek_bootstrap()`'s docblock, but that is not required.
- **`BootstrapTest.php:11` still names `global $sectionRenderer;`.** It describes the historical bug the test guards against. It is a correct and useful reference, not an old-approach residue.
- **The pds-1.5-1 documentation handoff states "the spec does not have an Assumption Validation Log section".** That is wrong: `spec.md:52` has `### Assumption Validation Log`. The outcome was still correct, because no row validates in 1.5 and `spec.md` is untouched (`git diff --stat be6023cb HEAD -- spec.md` is empty). The handoff is frozen history, so the gap is routed as Section 3 Recommendation 3 rather than as an edit.
- **`progress/index.yaml` session 5's timestamp (`17:00:00Z`) is later than session 6's (`15:30:00Z`).** Commit `be6023cb` is 15:24Z. This is a pre-existing approximation from the Phase 1 documentation step and not material.

### Process Observations

#### Common Friction Points

- **Regex false positives in the reader sweep.** The prescribed sweep `global[^;]*\$<name>\b` matches `$globalConfig = $configLoader->…` (PRO `Bootstrap.php:84`, `AdminPages.php:320`, three PRO test lines). The generator triaged these (process-reflection-generator, suggestion 1), the evaluator re-triaged them, and my re-run reproduced the same 7 lines. Three layers paid for one unanchored keyword.
- **Column-0-anchored registration extraction.** The evaluator's first hook-parity diff anchored on column 0. Every registration moved under one indent level, so it reported a spurious difference (process-reflection-evaluator, friction 1).
- **Path confusion in the documentation step.** The documentation agent reported a "progress index location mismatch" (it looked at `handoffs/index.yaml`). It also misread the AVL as absent. Two slips in one haiku documentation run on a small task.

#### Effective Patterns

- A prescribed shape (function name, slot name, precedent to mirror) meant the generator re-decided nothing. All three steps passed on iteration 1 with zero deviations.
- The negative case was proven against HEAD with `git show HEAD:<path> > <path>` plus a scratchpad restore, with no stash or checkout. Both outputs were recorded.
- Backgrounding `make test` while running the sweeps, probes and Plugin Check concurrently (evaluator reflection) caused no interference. I used the same pattern.

#### Prompt Improvement Recommendations

- Anchor the `global` keyword in PHP reader sweeps: `\bglobal\s+[^;]*\$<name>\b`. Evidence: generator suggestion 1, plus the evaluator's re-triage. Target: Section 3 Recommendation 1.
- For move refactors, prescribe `git diff -w` and a whitespace-tolerant registration extraction as the parity proof. Evidence: evaluator friction 1 and suggestion 2. Target: Section 3 Recommendation 2.
- The evaluator asked to screenshot straight into `handoffs/screenshots/`. That needs an absolute path to the task folder, which `evaluator/prompt.md` § Screenshot Directory Setup already implies. No template change is needed; a task prompt can simply name the absolute directory.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Lesson | Prescribed | Self-reported (session-006 `lessons_applied` + narrative) | Code evidence | Verdict |
|---|---|---|---|---|
| `handoff-runtime-read` (w5) | yes | yes. Prompt line numbers treated as hypotheses; live reads of the bootstrap, `commands.json` and `tests/bootstrap.php`. | The inventory records a reader the prompt did not list (the `PostMeta.php` prose). The edits are identifier-anchored (the generator sliced the file by identifier with a script). | Confirmed. Effective in its convention-discovery form: there was no predecessor handoff, but the live read surfaced an unlisted surface. |
| `test-failures-never-out-of-scope` (w5) | yes | yes. Full `make test` and `check-pot`; skip investigated; core notices listed. | My re-runs match exactly (676/317, 1 by-design skip, 10 core notices). The runtime-notice check is clean. | Confirmed. |
| `refactors-replace` (w4) | no (carried by `refactor.md`) | not named | No alias, no compatibility slot, no commented-out block. The old `global` read was deleted, and the recipe was rewritten rather than appended. | Applied in substance through the template. No violation. |

No prescribed lesson went unmentioned, and no non-prescribed lesson was violated.

### Suggested Actions

- **New lesson: `plugin-main-file-is-not-global-scope`** (category `platform`, weight 2).
  - **Pattern:** a WordPress plugin's main file runs at global scope only on a web request (`wp-settings.php`'s plugin loop). It runs inside a function or method under wp-cli (`WP_CLI\Runner::load_wordpress()`), under the PHPUnit bootstrap (`_manually_load_plugin()`), and during activation (`plugin_sandbox_scrape()`).
  - **Consequence:** a file-scope `$service = new …` is a function local there, and a `global $service;` reader gets `null`. A typed accessor then throws `TypeError`.
  - **Rule:** wire services inside one prefixed bootstrap function, publish shared instances through explicit prefixed `$GLOBALS['<prefix>_x']` slots, and pin the accessor with a PHPUnit test (the PHPUnit bootstrap already reproduces the failing load shape).
  - **Evidence (two independent hits):** starterkit-themes Phase 7 (the origin of the `commands.json` `wp-eval-bootstrap-globals` recipe) and plugin-directory-submission pds-1-review/pds-1.5-1 (`sek()` `TypeError` under wp-cli and PHPUnit).
- **Weight adjustments:** none. `handoff-runtime-read` and `test-failures-never-out-of-scope` are already at 5.
- **Summary rewrites, deprecations, merges:** none warranted by a one-task sub-phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**pds-1.5-1.** There is no `task-creation-result.md`. The task was authored by the pds-1-review review-fix step, and its intent is recorded in `tasks/pds-1-review/handoffs/review-fix-result-1.md` § Task Creation Path and in `tasks/pds-1.5-1/manifest.yaml` customisations. I assessed against those.

- **Prompt effectiveness: high.** The intent was "prescribe the shape so the generator does not re-decide it", and that is exactly what happened. The output is `sek_bootstrap()` plus `$GLOBALS['sek_section_renderer']`, mirroring `sek_extension_registry`, with a verbatim move, readers swept, the recipe rewritten, and a test that fails on HEAD. There were zero deviations and every step passed on iteration 1.
- **Prompt issues.** There was one: the sweep regex in Step 1 is unanchored and produced 7 false-positive lines, which three agents each triaged. The prompt also did not give the single-test container invocation (generator suggestion 2). The generator found it, but the evaluator template's PHPUnit section could carry it.
- **Template catalogue usage: correct.** `refactor.md` fits a replace-the-old-approach task. The unified `evaluator/prompt.md` with bespoke checks (sweep + positive control, wp-cli probe, Plugin Check, runtime-notice) covered every risk, and `standard.md` documentation fits a no-latitude task.
- **Validations accuracy: complete.** `php-test`, `check-pot` and `browser` match the surfaces touched. The bespoke checks caught everything I re-checked, and I found no gap the evaluator should have caught. My three Lows are judgement-level comment and planning items, not evaluator misses.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-1.5-1 | `templates/base/standard-pipeline.yaml` | 6 (review-fix origin; prescribed shape; folded `sek()` defect; reader-sweep roots; bespoke evaluator checks; standard documentation) | None structural. The generator, evaluator and documentation handoffs follow their templates. The documentation handoff misstates AVL presence (Rec 3). |

### Pattern Observations

- **Customisation candidates:** none at 2+ tasks within this sub-phase. Across the spec, the "self-signalling terminator + positive control" sweep shape is now prescribed in pds-1-4, pds-1-review and pds-1.5-1, and it is already codified in `evaluator/prompt.md` § Search-Tool Discipline. No new template is needed.
- **Context removal candidates:** none. The `context: []` arrays were empty by design, and the prompts named files inline.
- **Optional step candidates:** none. No step was skipped.
- **Handoff format candidates:** none. The handoffs parsed cleanly for the documentation step and for this review.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `.context/praxis/templates/generator/refactor.md` § `## How to Work`, the **"Verify removal is complete."** paragraph.
- **Change:** append one sentence: "For PHP global-variable readers, anchor the keyword: `rg -n '\bglobal\s+[^;]*\$<name>\b|\$GLOBALS\[.<name>.\]'`. An unanchored `global[^;]*\$<name>` also matches any variable whose name starts with `global` (e.g. `$globalConfig = $configLoader`) and manufactures false positives every layer must re-triage."
- **Evidence:** in pds-1.5-1, the generator (reflection suggestion 1), the evaluator (Phase 2 check 2) and this review each triaged the same 7 PRO lines (`Bootstrap.php:84,133`, `AdminPages.php:320`, `tests/BootstrapTest.php:166,229,296`, `tests/AdminPagesTest.php:545`).
- **Rationale:** the sweep is load-bearing (its zero result is the pass condition). Noise in it costs a re-triage at every layer and risks a real reader being waved through as "another false positive".

**Recommendation 2** (priority: low)
- **Template:** `.context/praxis/templates/evaluator/prompt.md` § `### Comment-Only / Behaviour-Preserving Phase Profile`.
- **Change:** add a fourth item for **code-move refactors** (wrapping file-scope wiring in a function, moving a block between files): prove the move with `git diff -w <base> -- <file>`, which must show only the wrapper, the intended additions and comment edits. Then diff a whitespace-tolerant registration extraction before and after: `rg -n '^\s*(add_action|add_filter|register_activation_hook)\(' <file> | sed -E 's/^[0-9]+:\s*//'`, with the old side from `git show <base>:<file>`. Report the line counts and a single-line diff.
- **Evidence:** in pds-1.5-1 the evaluator's first parity diff anchored on column 0 and reported a spurious difference (process-reflection-evaluator friction 1; suggestion 2). This review's `git diff -w` plus the whitespace-tolerant extraction (26 = 26 lines, one moved line) settled parity in two commands.
- **Rationale:** it turns "hooks unchanged" from a hand-built table into a mechanical, replayable check.

**Recommendation 3** (priority: low)
- **Template:** `.context/praxis/templates/documentation/standard.md` § `### Step 3a: Assumption Validation Log Audit (Conditional)`.
- **Change:** replace "Skip this step if the spec does not have an Assumption Validation Log section" with a mechanical existence test: "Run `rg -n 'Assumption Validation Log' {spec_path}/spec.md` (the heading may be `##` or `###`). Skip only on zero matches, and quote the command result in the handoff."
- **Evidence:** the pds-1.5-1 `documentation-result-1.md` states "the spec does not have an Assumption Validation Log section", but `spec.md:52` is `### Assumption Validation Log`. The outcome was harmless only because the task prompt said no row validates in 1.5. In a phase that does validate a row, the same misread would skip the flip, which is the `flip-avl-row-at-validating-phase-not-closure` failure.
- **Rationale:** the skip condition is currently a judgement call, made by the lightest model in the pipeline. A one-line grep removes it.

---

## Phase 1.5-Specific Analyses

### Appendix A — Old-Approach Removal Sweep (independent re-run)

| Check | Command | Result | Verdict |
|---|---|---|---|
| Reader sweep (generator Step 1, verbatim) over `site/web/app/plugins`, `site/web/app/themes`, `site/web/app/mu-plugins`, `packages`, `docs-site/src`, `.context/praxis/config` | the 17-name `for` loop with `rg -n "global[^;]*\\\$$v\b\|GLOBALS\[.$v.\]" … ; echo "reader-sweep-done"` | `reader-sweep-done` printed, with no path errors (all six roots exist). Hits: `commands.json:114` (new prose, ×3 names), `BootstrapTest.php:11` (historical bug description), and 7 PRO `$globalConfig`/`$globalAllowedSections` false positives. **0 `global`/`$GLOBALS` reads of any of the 17 names.** Regex positive control: the `BootstrapTest.php:11` hit proves the pattern matches a real `global $sectionRenderer` form. | PASS |
| File-scope service lines | `rg -n -e '^\$[a-zA-Z_]+ = new \\SEK\\' -e '^\$[a-zA-Z_]+\s*=' -e 'global \$' section-editor-kit.php; echo "sweep-done"` | only `sweep-done` | PASS |
| Positive control | `rg -c 'function sek_bootstrap' section-editor-kit.php` / `rg -n '^sek_bootstrap\(\);'` | `1` / `242:sek_bootstrap();` | PASS |
| Alias / compat slots | `rg -n 'GLOBALS\[' site/web/app/plugins site/web/app/themes site/web/app/mu-plugins packages` | Plugin slots are only `sek_section_renderer` (`:34` read, `:90` write) and the pre-existing `sek_extension_registry`. Everything else is WP core globals (`wp_filter`, `shortcode_tags`, `wp_rest_server`, `post`). No `$GLOBALS['configLoader']`-style slot. | PASS |

### Appendix B — Hook Parity (independent re-run)

- `git diff -w HEAD~1 HEAD -- section-editor-kit.php` contains only four kinds of change: the deleted 17 file-scope constructor lines (re-added verbatim inside `sek_bootstrap()`), the `sek()` body, the docblock with the function wrapper, slot assignment and call, and the 2-line comment rewrite at `:133-137`. Nothing else differs.
- Registration extraction (`rg -n '^\s*(add_action|add_filter|register_activation_hook)\('`, line numbers stripped) gives 26 lines old and 26 lines new.
  - The diff is one moved line: `register_activation_hook(__FILE__, [\SEK\PreviewController::class, 'onActivation'])`, from old position 19 to new position 1.
  - The other 25 lines (hook name, callback, priority and accepted-args) are byte-identical and in identical relative order, including the nested `add_filter('use_block_editor_for_post', …, 10, 2)` and the `script_loader_tag` filter `10, 3`.
  - `register_activation_hook` stays bound to `__FILE__` at file scope (`:58`).
- Verdict: **PASS.** This matches the evaluator's table.

---

## Recommendation: APPROVE (review-fix: 3 items, ~small: 2 comment edits in plugin/theme PHP + 1 project-plan.md block; no code-behaviour change)

Sub-phase 1.5 did what the human's Prefixing decision asked:

- The unprefixed bootstrap globals are gone.
- `sek()` works under wp-cli, PHPUnit and activation.
- The theme-facing API is unchanged.
- Every gate passes on independent re-runs on both sites.

All three findings are Low and documentation-shaped. L1 records `sek()`'s no-fallback contract, which is the outcome of the null-guard assessment. L2 anchors the wp.org rationale where pds-6-2's task creation will see it. L3 fixes two comments. None blocks Phase 2, and only L2 has a real deadline: it must land before pds-6-2 is created.

### Sign-off points for the human-decision gate

- **AVL.** No row was flipped, which is correct. `git diff --stat be6023cb HEAD -- spec.md` is empty, A1–A7 all read `Pending`, and none names 1.5 as its `Validated When`. Sub-phase 1.5 validates no assumption.
- **Theme-facing prefix.**
  - **Untouched:** `sek()` keeps its name and signature (`function sek(): \SEK\SectionRenderer`, `section-editor-kit.php:33`), and the `sek_text()` and `sek_docs_url()` definitions in `includes/helpers.php` have no diff in this phase. Nothing was renamed, aliased or suppressed.
  - **Where the rationale lives:** the human's rationale (public theme API; renaming breaks every theme) **is recorded**, but only as the open register token `COORDINATION-NOTE (open): [pds-1-review → pds-6-2]` at `progress/session-005.md:99`. Phase reviews re-carry that token, but task creation does not read it. Nothing in the pds-6-2 entry of `project-plan.md` (the source create-next-tasks reads) mentions it, so pds-6-2 could be authored without it.
  - **Recommendation (L2):** add a lettered block to `project-plan.md` § pds-6-2 that carries the rationale and the corrected six-function inventory:
    - `sek_compose_shortcode_value()` is theme-facing too.
    - `sek_docs_url()` is a free⇄PRO contract, not theme-facing.
    - `sek_bootstrap()` is a new internal function, cheap to rename if the reviewer insists.
  - Leave the token `(open)` until pds-6-2 lands the runbook section.

**Coordination-note dispositions.** `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md` found 2 closed, 8 unique open (7 carried plus 1 added by the pds-1-review documentation step after this scaffold was written), and 0 emitted by pds-1.5-1 (`session-006.md` has no token).
- **Closed, no action:** `[pds-1-1 → pds-1-4]` (`session-001.md:98`), `[pds-1-1 → pds-1-3]` (`session-001.md:100`).
- **(c) Re-carried, owned by not-yet-run phases:**
  - `[pds-1-1 → pds-3-1]` strip rows B004/B005/B044 (`session-001.md:102`; re-carry copy `session-005.md:89`). Still present in my Pass S run.
  - `[pds-1-1 → pds-4-2]` B043 `Tested up to` (`session-001.md:104`; `session-005.md:90`). Still present.
  - `[pds-1-2 → pds-3-1]` `.map` sourcesContent (`session-002.md:82`; `session-005.md:91`).
  - `[pds-1-2 → pds-3-2]` denylist (`session-002.md:84`; `session-005.md:92`).
  - `[pds-1-2 → pds-3-2]` placeholder-host allowlist (`session-002.md:86`; `session-005.md:93`).
  - `[pds-1-4 → pds-5-2 / A6]` (`session-004.md:108`; `session-005.md:94`).
  - Inbound `[ms-6-2]` starter-kit README wp.org URL swap (`spec.md:167`), owned by pds-6-4.
  - `[pds-1-review → pds-6-2]` `sek*` rationale (`session-005.md:99`). Re-carried. L2 anchors it in the plan, but the token stays `(open)` until pds-6-2 writes the runbook section.
- This review closes no note, so no token flip is pending.
