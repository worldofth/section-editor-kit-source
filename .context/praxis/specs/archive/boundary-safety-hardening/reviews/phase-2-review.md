# Phase 2 Review — Free-plugin config-load surfacing (H3)

**Spec**: boundary-safety-hardening
**Phase**: 2 — Free-plugin config-load surfacing
**Task under review**: `bsh-2-1` — Mirror `addAdminNotice` into `ConfigFileManager` (H3, three swallow sites)
**Commit**: `bffdf593` — `[bsh-2-1]: fix - Surface ParseException parse-failures via admin notices in ConfigFileManager`
**Reviewer verdict**: APPROVE (one Low finding, deferrable)

## Summary

Phase 2 is a single, tightly-scoped implementation task that closes audit finding H3: the free
plugin's `ConfigFileManager` swallowed `ParseException` silently at three sites where its sibling
`ConfigLoader` already surfaces the identical exception via an admin notice. The fix mirrors
`ConfigLoader::addAdminNotice()` verbatim into `ConfigFileManager` (a new `private` method) and routes
all three swallow sites — the constructor's `.wce.yml` parse, `listSections()`, and `listPostTypes()` —
through it before their preserved `return`/`continue`. Three regression tests land in the **free**
suite (`ConfigFileManagerTest`).

The change is exactly what the spec and plan prescribed: additive observability inside an existing
in-repo idiom, no return-shape or behaviour change beyond making a silent failure visible. Mirror
fidelity is byte-exact, the over-surfacing guardrail is honoured in source (every composed message is
`basename`-scoped and `esc_html`'d), graceful degradation is intact, and the validation gate is green
across both PHP suites. The task took one generator/evaluator iteration to resolve a test-assertion bug
(`has_action()` misused as a callback counter) — caught and fixed in-pipeline, exactly as
`test-failures-never-out-of-scope` requires.

The one residual issue is a test-coverage gap, not a source defect: the iteration-2 generator removed
the `assertStringNotContainsString($this->themeDir, $out)` over-surfacing assertion from all three
tests (with sound reasoning — Symfony's own `ParseException` text carries the absolute path, which our
code does not control). The removal was correct as written, but it leaves the basename-vs-absolute-path
discipline — the spec's central guardrail for this phase — with no automated regression pin. That is a
Low finding (L1).

## Changes Overview

| File | Change | Lines |
|---|---|---|
| `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` | Added `private function addAdminNotice(string $message): void` (mirror of `ConfigLoader::addAdminNotice`); inserted notice call before `return` in constructor catch, before `continue` in `listSections()` catch and `listPostTypes()` catch | +20 |
| `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` | Added 3 regression tests (`test_malformed_wce_yml_triggers_admin_notice`, `test_malformed_section_yaml_triggers_admin_notice`, `test_malformed_post_type_yaml_triggers_admin_notice`) | +106 |

Non-code changes in the same commit: progress/session-003, tasks/index.yaml status update, and the
`bsh-2-1` handoff artifacts (generator/evaluator/documentation/process-reflection). No shipped config
under `themes/` or `site/` config dirs was mutated.

## Validation Results

| Check | Command | Result | Notes |
|---|---|---|---|
| php-test (free suite) | `make test` | PASS | 462 tests, 1398 assertions, 1 skipped — free suite ran (marker `[make test] Running free-plugin suite...` present) |
| php-test (premium suite) | `make test` (same gate) | PASS | `OK (254 tests, 1353 assertions)` — premium suite ran (marker `[make test] Running premium-plugin suite...` present) |
| Gate exit code | `make test` | 0 | Both suites green; no regressions from baseline (free baseline 34 → 37 tests) |
| Named-test discovery | `phpunit --testdox tests/ConfigFileManagerTest.php` (wce_free_php_cli) | PASS | All 3 H3 tests discovered + passed; not silently skipped |
| type-check / lint / build / browser | — | n/a | No TypeScript or UI surface touched; correctly marked not-applicable |

I confirm the gate reflects **both** PHP suites (lesson `premium-suite-default-test`): the evaluator's
iteration-2 record shows both suite markers and the two distinct test counts, and the free suite is
where this phase's regression coverage lands. A gate that ran only one suite would have silently
skipped H3's coverage; that did not happen. The gate is green, so there is no red-state finding
(lesson `test-failures-never-out-of-scope` — satisfied, including the in-pipeline fix of the iteration-1
red state).

## What's Good

- **Byte-exact mirror.** `ConfigFileManager::addAdminNotice` (lines 430–435) is an exact structural
  match of `ConfigLoader::addAdminNotice` (lines 467–472): `private`, `add_action('admin_notices', …)`,
  closure capturing `$message`, `notice notice-error` div, `esc_html($message)`. No mechanism drift.
- **Over-surfacing guardrail honoured in source.** All three composed messages use `basename(...)`
  (`basename($wceYmlPath)` in the constructor, `basename($absolutePath)` in both list methods) — no
  full-path variable is ever concatenated into the operator-facing message.
- **Graceful degradation preserved.** The constructor still `return;`s, both list methods still
  `continue;`, the valid files beside the malformed one still load. The change is purely additive
  observability.
- **Correct three-site completeness with a defensible ruling on the other two.** The two
  `catch (ParseException $e)` blocks in `readFile()` and `duplicateFile()` re-throw as
  `\RuntimeException` (caller-visible) and were correctly ruled out as already-surfaced rather than
  redundantly noticed. The sweep table documents all five sites.
- **Tests assert registration, not the pre-fix empty return.** Each test asserts a new callback was
  registered on `admin_notices` (count delta) AND captures `do_action('admin_notices')` output to
  confirm the basename appears — a test that would fail against the unfixed code.
- **Clean fixture isolation.** Malformed YAML is written into the `setUp`-created throwaway dir
  (`sys_get_temp_dir() . '/wce-cfm-test-' . uniqid()`), torn down in `tearDown`. No committed fixture
  touched.
- **The iteration-1 test bug was caught and fixed in-pipeline.** `has_action()` returning boolean
  rather than a count was diagnosed by the evaluator and corrected by the generator before pass — a
  clean demonstration of `test-failures-never-out-of-scope`.

---

## Section 1 — Code Findings

### Critical

None.

### High

None.

The Phase 2 Focus high-severity tripwires were all checked and are clear:
- **Mirror fidelity** — exact; no missing `esc_html`, no different hook (would have been High).
- **Over-surfacing in source** — no absolute path in any composed message (an absolute-path disclosure
  would have been High; outside-web-root, Critical).
- **Three-site completeness** — all three swallows surfaced; no fourth site; re-throw sites correctly
  excluded (a site left silent would have been High).
- **Fixture isolation** — no tracked fixture mutated (a tracked-fixture mutation would have been High).

### Medium

None.

### Low

**L1 — The over-surfacing guardrail has no automated regression pin.** The iteration-2 generator
removed `assertStringNotContainsString($this->themeDir, $out)` from all three tests. The reasoning is
sound and the removal was correct as written: Symfony's `ParseException::getMessage()` embeds the
absolute path it was parsing (e.g. `… in "/tmp/wce-cfm-test-…/.wce.yml" at line 2`), and since the
notice includes `$e->getMessage()` (matching the reference), `$this->themeDir` appears in the output
from Symfony's text, not from our composed prefix. Asserting its absence was testing a boundary we do
not control, and it would fail spuriously. **However**, the net effect is that the spec's central
discipline for this phase — *our composed prefix must be `basename`-scoped, never the full path* — is
now verified only by the positive `assertStringContainsString(<basename>, $out)` assertion, which would
still pass if a future edit regressed the prefix to `$absolutePath` (the basename is a substring of the
absolute path). There is no assertion that fails if someone changes `basename($absolutePath)` back to
`$absolutePath` in the composed message.

*Severity rationale*: Low, not Medium — the source is correct today, the reference implementation has
the same (untested) property, and the regression would require an active future edit to the exact line
the guardrail governs. It is a latent-drift gap, not a present defect.

*Suggested fix (deferrable, not phase-blocking)*: assert the boundary that our code actually controls.
Rather than re-introducing the (incorrect) absolute-path-absent check, assert that the operator-facing
prefix our code composes is the basename form — e.g. capture the notice output and assert it contains
the literal composed prefix `Failed to parse section config "bad-section.yaml"` (the full `basename`-d
phrase), which pins the prefix shape without colliding with Symfony's trailing path text. This is a
candidate cleanup item for the full-spec review or a follow-on, not a Phase 2 re-open.

---

## Section 2 — Lesson Recommendations

### Prescribed vs Applied Analysis

`bsh-2-1` prescribed four lessons. All four show genuine application in both the code/test evidence and
the progress narrative:

| Lesson | Weight | Prescribed | Progress reports applying | Code/test evidence | Verdict |
|---|---|---|---|---|---|
| `handoff-runtime-read` | 5 | yes | yes — sites re-located by method+statement, not by line number; session-003 notes actual lines differed from "around line N" | Generator sweep table records actual found locations for all five `catch (ParseException` sites; the ground-truth line numbers were treated as snapshots | **Applied** |
| `fixture-isolation-for-round-trip-tests` | 5 | yes | yes — malformed fixtures written to `$this->themeDir` (isolated tmp), torn down | Confirmed in test source: `setUp` builds `sys_get_temp_dir() . '/wce-cfm-test-' . uniqid()`; the three new tests `file_put_contents` into that dir; `tearDown` recursively removes it; `git status` clean | **Applied** |
| `premium-suite-default-test` | 2 | yes (inverse sense) | yes — both suites ran, free suite is where H3 lands | Evaluator iteration-2 shows both suite markers + both counts; `--testdox` confirmed the 3 free-suite tests discovered and ran | **Applied** |
| `test-failures-never-out-of-scope` | 5 | yes | yes — iteration-1's 3 failures fixed before pass | Evaluator iteration-1 returned `iterate` on a red gate (no pass-through); iteration-2 gate exit 0 | **Applied** |

The two focus-mandated spot-checks both pass: `handoff-runtime-read` shows in the generator record as
each swallow site being re-located by identifier (the sweep table's "Actual Location Found" column),
and `fixture-isolation-for-round-trip-tests` shows the malformed-YAML fixtures written into the test's
isolated throwaway dir, never a committed config.

No discrepancies between prescribed, reported, and evidenced.

### Suggested Actions

**No new lessons recommended, no weight adjustments, no summary rewrites, no deprecations, no merges.**

Rationale: The one process-relevant event in this phase — the `has_action()`-returns-boolean test bug —
is a PHP/WordPress API-mechanics misstep, not a recurring workflow pattern, and it was caught and fixed
within a single iteration by the existing evaluator discipline. The evaluator's own process reflection
already proposes a *prompt-template* improvement (annotate the `has_action` caveat in the generator
prompt), which is the right home for it (see Section 3), not a new lesson. The four prescribed lessons
all fired correctly at their existing weights; none is under- or over-weighted by this phase's
evidence. `premium-suite-default-test` (weight 2) again proved load-bearing in its inverse sense
(ensuring the free suite was not skipped) but a single additional confirming instance does not warrant
a weight bump from 2.

---

## Section 3 — Template Catalogue Recommendations

### Task Design Assessment

The task author's intent (`task-creation-result.md`) matched execution cleanly:

- **`generator/general.md`** was the right choice: H3 is a single finding, an additive PHP change across
  three call sites of one pattern, with a named in-repo sibling reference — not React, not praxis infra,
  not a removal/refactor. The self-contained-prompt pattern (runtime-read list, empty `context` array)
  matched the bsh-1-1 precedent and avoided duplicating source whose line numbers would go stale.
- **The PHP-only-adapted, free-suite-retargeted `evaluator/prompt.md`** fit: it stripped the TS checks
  (correctly marked not-applicable), kept `make test` + Docker preflight, and — critically — retargeted
  the `--testdox` named-test-discovery step at the **free** container (`wce_free_php_cli`) and
  `ConfigFileManagerTest`, which is exactly where H3's coverage lands. This retargeting is what caught
  that the free suite genuinely ran rather than being skipped.
- **The `standard` documentation variant** (not the deviation variant bsh-1-1 used) fit: H3 is a
  well-specified mirror with no pre-flagged deviation branch, and indeed no deviation occurred.

The sweep-table discipline was followed: three swallow sites fixed plus two re-throw sites explicitly
ruled out as already-surfaced, with a stated total of five `catch (ParseException` sites. Validations
(`[php-test]`) were correct and complete for a PHP-only, no-UI change.

### Manifest Summary

| Field | Value |
|---|---|
| Base | `templates/base/standard-pipeline.yaml` |
| Generator step | `templates/generator/general.md` |
| Evaluator step | `templates/evaluator/prompt.md` |
| Documentation step | `templates/documentation/standard.md` |
| Customisation 1 | Generator adapts `general.md` for a single-finding (H3) additive PHP change across three call sites in the FREE plugin; self-contained prompt with annotated runtime-read list, empty `context` array (matches bsh-1-1) |
| Customisation 2 | Evaluator adapted PHP-only: TS checks stripped → not-applicable; keeps `make test` + Docker preflight + `--testdox` discovery, retargeted at the FREE container (`wce_free_php_cli`) / `ConfigFileManagerTest` |
| Customisation 3 | `premium-suite-default-test` carried in its inverse sense: `make test` must run BOTH suites unconditionally so the free suite (where H3 lands) is never silently skipped |
| Customisation 4 | Documentation uses the `standard` (not deviation) variant — H3 is a well-specified mirror with no pre-flagged deviation branch |
| Customisation 5 | All `{working-directory}` placeholders substituted with literal `/data/projects/wp-component-editor/` in the evaluator prompt |

### Pattern Observations

- The PHP-only + free-suite-retargeting adaptation of the standard pipeline is now a proven, repeatable
  composition (bsh-1-1 premium-retargeted, bsh-2-1 free-retargeted). Both succeeded with one and one
  iteration respectively. This is a stable pattern, not a one-off.
- The single friction point this phase (the `has_action` boolean-vs-count test bug) traces to a gap in
  the **generator prompt's** description of the admin-notice test pattern, not to a template-selection
  error. The prompt's phrase "captures the `has_action('admin_notices')` count before construction"
  implied `has_action` returns a count, which it does not — and that wording directly caused the
  iteration-1 failure. The evaluator's process reflection independently identified this.

### Specific Recommendations

| # | Template | Proposed change | Evidence | Priority |
|---|---|---|---|---|
| R1 | `templates/generator/general.md` (or the admin-notice-test guidance wherever it is templated for WP/PHP tasks) | When describing admin-notice / hook-registration test assertions, note that `has_action(string $tag)` returns **boolean**, not a count; prescribe the `$GLOBALS['wp_filter'][$tag]->callbacks` traversal (`WP_Hook::count()` is not available in this WP version) or the `do_action` + output-capture assertion as the registration proof | bsh-2-1 iteration-1: all three H3 tests failed `assertGreaterThan(true, true)` because `has_action` returned boolean; cost one full generator/evaluator round-trip | Medium |
| R2 | `templates/evaluator/prompt.md` (over-surfacing guardrail guidance) | Note that `assertStringNotContainsString(<absolutePath>, $out)` is **not** an adequate over-surfacing assertion when the notice includes `$e->getMessage()` — Symfony embeds the absolute path in its own error text regardless. The meaningful check is that the *composed prefix* uses `basename` (positively assert the basename-form prefix string), not that the absolute path is absent | bsh-2-1 iteration-2: the generator correctly removed the wrong assertion but left no positive guardrail pin (this review's L1); evaluator process reflection flagged the same framing risk | Medium |

Both are prompt-wording refinements that would have prevented this phase's single round-trip and would
close the L1 coverage gap at the source for future config-load-surfacing tasks. Neither is urgent.

---

## Phase 2-Specific Analyses

These are the Phase 2 Focus verifications the spine does not otherwise surface, recorded here as
phase-scoped confirmations (findings already routed into Section 1 / Section 3 above).

- **addAdminNotice mirror-fidelity audit** — PASS. Read side-by-side: `ConfigFileManager` lines 430–435
  vs `ConfigLoader` lines 467–472 are structurally identical (private, `admin_notices` hook, closure
  capturing `$message`, `notice notice-error` div, `esc_html`). No divergence.
- **Over-surfacing guardrail (source)** — PASS. Constructor uses `basename($wceYmlPath)`; both list
  methods use `basename($absolutePath)`. No full-path variable in any composed message. Including
  `$e->getMessage()` matches the reference and is acceptable (it is the Symfony parse error). The
  *test-coverage* side of this guardrail is the L1 finding.
- **Three-site completeness** — PASS. Constructor (`return;`), `listSections()` (`continue;`),
  `listPostTypes()` (`continue;`) each call `addAdminNotice` before the preserved control-flow
  statement. No fourth swallow site. `readFile()` / `duplicateFile()` re-throw as `\RuntimeException`
  and were correctly ruled out, not redundantly noticed.
- **Free-suite coverage actually ran** — PASS. The evaluator ran `--testdox tests/ConfigFileManagerTest.php`
  against `wce_free_php_cli` and confirmed all three H3 tests discovered, ran, and passed (free suite
  37 tests, up from 34 baseline). Each test asserts the notice was *registered* (callback-count delta on
  `admin_notices`) plus output-capture of the basename — a test that would fail against unfixed code.
- **Fixture isolation** — PASS. Malformed YAML written to the `setUp`-created `sys_get_temp_dir()` +
  `uniqid` throwaway dir, torn down in `tearDown`; `git status` shows no tracked config under
  `themes/`/`site/` mutated.

**Assumption Validation Log**: No AVL row is in this phase's scope. A1 was confirmed in Phase 1, A2 is a
Phase 3 road-test item, and A3 (the carved-out `sectionPath`/`PreviewFailure` cluster) was confirmed at
spec authoring. No AVL advance or assumption-resolution gate applies here, consistent with the
documentation step's AVL audit.

## Process Observations

Aggregated from the three `process-reflection-*.md` files: friction was minimal across all three steps.

- **Generator** — batch reads clean; three surgical Edits (Edit `old_string` uniqueness handled via
  surrounding-context differences between the two structurally-identical list-method catches) plus one
  for the new method; an `rg` sweep confirmed all five sites in one pass. The one design-care item was
  the `has_action` delta pattern, which became the iteration-1 bug.
- **Evaluator** — clean Docker preflight (containers already up), `make test` ran without retry, the
  `--testdox` discovery resolved without container-name lookup. Two judicious live `php -r` probes (one
  to confirm `has_action` returns boolean, one to confirm Symfony embeds the absolute path) were used to
  avoid guessing — exactly the right move for runtime-API claims that source-reading alone cannot settle.
  An abandoned `git stash` was correctly flagged as a state-consistency watch-item (popped cleanly).
- **Documentation** — zero friction; all Reads/Edits/Writes succeeded first attempt; index two-step
  (header counts then append entry) applied cleanly.

Net: a well-formed handoff chain, one in-pipeline test-bug round-trip, no scope creep, no tool friction
worth a lesson.

## Recommendation: APPROVE

The Phase 2 change is sound and complete. H3 is fully closed: all three silent `ParseException`
swallows now surface a `basename`-scoped, `esc_html`'d admin notice that exactly mirrors the
`ConfigLoader` reference, graceful degradation is preserved, and the regression coverage lands in and
ran against the free suite with the gate green across both PHP suites. The four prescribed lessons all
applied with evidence, and the iteration-1 test bug was caught and fixed in-pipeline.

The single finding (L1 — the over-surfacing guardrail lost its automated regression pin when the
incorrect absolute-path-absent assertion was removed) is Low and deferrable: the source is correct
today and matches the reference, and re-pinning the guardrail (assert the composed basename-form prefix
string) is a clean follow-on or full-spec-review cleanup item, not a Phase 2 re-open. The two
prompt-template recommendations (R1, R2) are Medium-priority refinements for future tasks, not blockers.

No task is marked `failed`. Phase 2 is done.
