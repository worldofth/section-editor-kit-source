# Code Review: audit-remediation - Phase 4: Dead-artefact removal

## Summary

Phase 4 has one implementation task, `ar-4-1`, which removes four confirmed-dead artefacts — each across every layer it occupies — and corrects one stale comment. The four removal units are: (1) the project-authored, never-consumed `PopoverHeader`/`PopoverTitle`/`PopoverDescription` trio in `src/components/ui/popover.tsx`; (2) the three-layer `themeStylesheetUrl` artefact spanning a TS window-type field, a test fixture, and a PHP `wp_localize_script` injection; (3) the over-scoped `WCE_QUERY_NAMESPACE` export in `src/hooks/useRegisteredShortcodes.ts`, inlined-then-deleted; and (4) the `AssetLoader` CSS-enqueue parity-branch comment, which is a *comment correction*, not a removal. This is a removal phase, so the dominant risk is over-deletion of a neighbour that resembles the removed code (refactor.md's central failure mode), not under-removal.

The phase landed in a single commit (`6e03358a`) with zero deviations and zero retries; the evaluator returned PASS on iteration 1. Independent verification (residual sweeps re-run, what-stays surfaces confirmed, all five validation gates re-run) confirms the implementation: every removed identifier is gone from every layer it occupied, every preserved surface is intact, and the comment correction reflects current reality. No findings at any severity.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/ui/popover.tsx` | -36 | PASS — trio definitions + 3 export entries deleted; base quartet (definitions + exports) intact; `cn` import still used at line 32 (no orphan) |
| `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` | -4 | PASS — `themeStylesheetUrl?: string` field + 3-line comment deleted from `wcpMassMigration` window block; `nonce`/`restRoot`/`adminUrl` intact (lines 57-59) |
| `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` | -1 | PASS — `themeStylesheetUrl` key deleted from `WCP_GLOBAL`; three retained keys intact (lines 50-52) |
| `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` | -1 | PASS — `'themeStylesheetUrl' => get_stylesheet_uri()` line deleted from the `wp_localize_script` array; `restRoot`/`nonce`/`adminUrl` intact (lines 883-885) |
| `src/hooks/useRegisteredShortcodes.ts` | -7 | PASS — `queryKey` inlined to `['wce', ...]` (line 52); `WCE_QUERY_NAMESPACE` const + 3-line docblock deleted; inline landed before delete (type-check clean) |
| `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` | +2/-2 | PASS — stale `wpi-4-2 promise` comment replaced with accurate description; parity branch at line 116 untouched; `enqueue()` counterpart at line 47 untouched |

Non-source bookkeeping in the same commit (handoffs, indexes, session-008.md, process reflections) is expected pipeline output and out of code-review scope.

## Validation Results

All five gates re-run independently by the reviewer at HEAD (`6e03358a`):

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` — exit 0 |
| Lint | PASS | `npm run lint` — exit 0 |
| Tests | PASS | `npm run test -- src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — exit 0, 9/9 passed |
| Build | PASS | `npm run build` — exit 0, built in 2.91s (premium profile) |
| PHP tests | PASS | `make test` (premium stack up, `make isAccessible` HTTP 200) — exit 0, 255 tests / 1358 assertions OK |

The PHPUnit output carries WP-core `strpos()`/`str_replace()` null-deprecation notices; these are pre-existing harness noise from `wp-includes/functions.php`, not test failures or anything this phase touched. Green is green across all five gates.

## What's Good

- **Clean cut throughout.** Every removal is a true deletion — no commented-out "for reference" copies, no dual-path fallback, no re-export shim. The `export { ... }` block in `popover.tsx` was trimmed to exactly the four surviving names; the trio is gone from both its definitions and its exports.
- **The three-layer `themeStylesheetUrl` removal — the most exposed unit — hit all three layers.** The TS window-type field, the test fixture key, and the PHP injection line are all gone, and a single `rg` sweep across `src/`, `site/`, and `tests/` returns zero. The PHP layer (different file, different language) is exactly where a TS-fixated generator would have left a survivor; it did not.
- **The `WCE_QUERY_NAMESPACE` inline-before-delete ordering is correct.** The `queryKey` consumer carries the literal `['wce', 'shortcodes', 'registered']` and the const is gone — no dangling reference, no undefined-symbol gap (type-check confirms).
- **The `AssetLoader` correction is precise.** Only the two comment lines changed; the `if (!empty($entry['css']))` parity branch and its `enqueue()` counterpart are byte-untouched. The replacement comment names the current reality ("wpi-4-2 shipped without adding CSS") with no surviving stale-promise language.
- **Tight, scoped diff with no churn.** No whitespace-only edits, no formatting drift, no import reordering, no edits beyond the named removal sites. The `cn` import survived the trio removal because the base components still use it — correctly left in place rather than over-pruned.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The four High-severity failure modes the Phase-4-specific focus called out were each independently checked and cleared:

- **A surviving layer for any removed artefact** — all three residual sweeps return exit=1 (zero hits); the three-layer `themeStylesheetUrl` is gone from TS type, fixture, and PHP injection. Cleared.
- **An orphaned reference / residual match** — re-run independently (not taken on the evaluator's matrix): `rg -n 'PopoverHeader|PopoverTitle|PopoverDescription' src/ tests/`, `rg -n 'themeStylesheetUrl' src/ site/ tests/`, `rg -n 'WCE_QUERY_NAMESPACE' src/ tests/` — all exit=1. A broader repo sweep for `themeStylesheetUrl` (excluding `dist/`, `*.map`, and `.context/` narrative) also returns zero. Cleared.
- **A removed or altered "stay" surface** — base Popover quartet present (definitions at lines 7/13/19/42, exports at 49-52); the three retained `wcpMassMigration` keys present in all three carriers; the queryKey carries the inlined literal; the `AssetLoader` parity branch (line 116) and its `enqueue()` counterpart (line 47) intact. Cleared.
- **The parity branch removed rather than re-commented** — branch survives verbatim; only the comment changed. Cleared.

### Medium (M)

None. The two Medium-severity failure modes the focus called out were checked and cleared:

- **A comment still citing the stale `wpi-4-2` promise** — the new comment (`AssetLoader.php` lines 113-115) reads "The integration entry ships no CSS (wpi-4-2 shipped without adding CSS), so this branch is an intentional parity no-op mirroring enqueue()." No "will no-op until wpi-4-2 or later" language survives. The correction — the actual deliverable of unit 4 — is accurate. Cleared.
- **A removed symbol surviving as a commented block or stubbed export** (`refactors-replace` clean-cut) — none present; the deletions are total. Cleared.

### Low (L)

None.

### Process Observations

#### Common Friction Points

None across the three reflections. The generator reflection records two targeted offset-reads (PHP files `AdminPages.php` near line 886, `AssetLoader.php` near line 113) that each landed in one read with no retry — a documented tooling cost of large PHP files, not friction. The evaluator and documentation reflections record `tool_friction: []` / "None". `predecessor_reads` is empty for the generator (a single-task phase has no predecessors — correct, matching `handoff-runtime-read`'s own "single-task phases where no predecessors exist" counter-example).

#### Effective Patterns

- **Self-locating identifier edits.** All five Edit calls matched unique target text on the first attempt because each was located by identifier against the live file (per the prompt's "locate by identifier, not line number" directive). The authoring-time line numbers (~36-38, ~57, ~48/~58/~68, ~886) were treated as references, and the live file as authoritative — exactly the `handoff-runtime-read` discipline, applied here in its degenerate single-task form.
- **Self-signalling zero-hit sweeps.** Both generator and evaluator report the three `rg` sweeps returning exit=1 on first run, which cleanly self-signals the must-be-zero result. The reviewer's independent re-run reproduced exit=1 for all three.
- **Batched parallel reads** of the four primary TS source files in a single message (generator reflection) — efficient context loading with no retries.

#### Prompt Improvement Recommendations

None. The prompt's two-failure-mode framing (missed layer / over-deletion of a kept neighbour) mapped cleanly onto the work, and the in-prompt annotated runtime-read list (empty `context` array) was sufficient — no static-context file was needed or missed.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ar-4-1`'s `lessons` array in `tasks/index.yaml` is `[refactors-replace, fix-all-errors, handoff-runtime-read]`. Session-008's `lessons_applied` matches exactly. Three-step verification (prescribed → self-reported → code evidence):

- **`refactors-replace` (weight 4).** *Prescribed* as the governing discipline for all four removal units. *Self-reported* in session-008 as deletion-list-contract-as-both-scope-and-closed-loop, with post-removal sweeps all exit=1. *Code evidence confirms*: the diff shows total deletions — trio definitions + export entries gone, `themeStylesheetUrl` gone from all three layers, `WCE_QUERY_NAMESPACE` const + docblock gone, with no commented-out residue and no dual-path. The reviewer's independent sweeps reproduce zero hits. Lesson genuinely applied and demonstrably effective (it is exactly the over-deletion guard that this removal phase needed).
- **`handoff-runtime-read` (weight 5).** *Prescribed* as "locate by identifier, not line number." *Self-reported* as identifier-based location of all edit sites with the inline-then-delete verified in one pass. *Code evidence confirms*: edits landed at the correct (shifted) sites with no mis-location, and the inline-before-delete ordering produced no undefined-symbol gap (type-check exit 0). Applied in its single-task degenerate form (no predecessors), which is the lesson's own counter-example surface — applied correctly as the broader "live file is authoritative over quoted line numbers" discipline.
- **`fix-all-errors` (weight 3).** *Prescribed* to clean any validation fallout, including pre-existing. *Self-reported* as "none encountered" — the removals were self-contained, with the `cn` import and `React` confirmed still live. *Code evidence confirms*: lint and type-check both exit 0, and the reviewer confirmed `cn` is still imported and used at `popover.tsx` line 32 (no orphaned import from the trio removal). The lesson applied in its vacuous/preventive form — the discipline was honoured by verifying no fallout existed rather than by fixing fallout that did. This is the correct application for a clean removal.

All three lessons are prescribed, self-reported, and code-confirmed with no discrepancy. No claimed-but-contradicted lessons, no prescribed-but-unmentioned lessons, no non-prescribed lessons violated.

### Suggested Actions

- **New lessons**: None recommended. This phase is a clean, fully-specified removal — its patterns (deletion-list contract, what-stays boundary, inline-before-delete) are already captured by `refactors-replace` and `handoff-runtime-read`. Nothing novel surfaced.
- **Weight adjustments**: None recommended. `refactors-replace` (weight 4) was applied successfully in exactly one task this phase; a single successful application does not warrant a bump (the lesson's own validation history bumps on multi-task streaks, e.g. "three consecutive successful cross-task contract-shift applications"). `handoff-runtime-read` (weight 5) is already at ceiling. `fix-all-errors` (weight 3) applied vacuously, which is not bump-evidence.
- **Summary rewrites / deprecations / merges**: None recommended. All three lesson one-liners guided implementation effectively; none is stale or overlapping with another.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ar-4-1` has a `task-creation-result.md` handoff. Assessing author intent against execution:

- **Prompt effectiveness**: High. The task-creation reasoning intended a straight mechanical removal across TS/PHP/test layers with a tight what-stays boundary, framed as a four-unit Deletion-List-as-Authorisation-Contract paired with a post-removal zero-hit sweep. The generator produced exactly that — all four units in strict order, zero deviations, evaluator PASS on iteration 1. There is no daylight between intent and outcome.
- **Prompt issues**: None traceable. The generator reflection records no ambiguity, no conflicting instruction, no missing context. The only documented tooling cost (two targeted offset-reads of large PHP files) is inherent to the files, not to the prompt.
- **Template catalogue usage**: `generator/refactor.md` was the correct backbone — removal is the defining constraint and refactor.md's clean-cut discipline + "What Stays" boundary are precisely the load-bearing patterns. The author's decision to *not* use a `canonical-sources.md` verbatim anchor (unlike `ar-3-1`'s byte-symmetry parity work) was correct: this is removal, not parity. The empty-`context`-array + in-prompt annotated runtime-read list ("Self-Contained Prompt with Runtime-Read List") fit the self-locating-identifier shape with no friction.
- **Validations accuracy**: The `[type-check, lint, test, build, php-test]` array was correct and complete. `type-check` enforces the "no dangling references" criterion (an undefined `WCE_QUERY_NAMESPACE` would have failed it); the scoped `test` targets the exact fixture layer edited; `php-test` exercises both PHP touches; `build` confirms the bundle. The evaluator's added four-check Removal Verification phase (residual sweep / what-stays / AssetLoader correction / clean-cut) caught precisely what it should — nothing too strict, too loose, or missing. The reviewer's independent re-run reproduced every evaluator result.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ar-4-1 | `templates/base/standard-pipeline.yaml` (generator: `refactor.md`; evaluator: `prompt.md`; documentation: `standard.md`) | 6 customisations (deletion-list framing; sonnet generator+evaluator; standard-not-deviation documentation; empty context + runtime-read list; evaluator Removal Verification phase + working-dir literal; three lessons embedded) | None — generator and evaluator handoffs followed their template structures; documentation/standard.md applied with no degrade-to-deviation needed |

### Pattern Observations

Single-task phase, so the cross-task pattern categories (2+-task thresholds) do not apply:

- **Customisation candidates**: N/A — one task; no template needed customisation in 2+ tasks.
- **Context removal candidates**: N/A — the `context` array was empty by design; no unused static-context files to flag.
- **Optional step candidates**: N/A — no pipeline step was skipped; all three steps (generator/evaluator/documentation) ran.
- **Handoff format candidates**: None. Every handoff (generator-result, evaluator-result, documentation-result, three process reflections) parsed cleanly downstream; the documentation step reported the handoffs as "precise and immediately actionable."

### Specific Recommendations

None. The task design was a clean match to the task shape, all validations were accurate, and no downstream parsing problem occurred. There is no template-evolution signal from a single clean-landing removal task.

---

## Phase 4-Specific Analyses

### Appendix A — Removal-Completeness & What-Stays Verdict

The reviewer independently re-ran every sweep rather than trusting the evaluator's matrix. Results at HEAD (`6e03358a`):

| Verification | Command | Result | Verdict |
|---|---|---|---|
| Popover trio zero residue | `rg -n 'PopoverHeader\|PopoverTitle\|PopoverDescription' src/ tests/` | exit=1, zero hits | PASS |
| `themeStylesheetUrl` zero residue (all 3 layers) | `rg -n 'themeStylesheetUrl' src/ site/ tests/` | exit=1, zero hits | PASS |
| `themeStylesheetUrl` broader repo (excl. dist/map/.context) | `rg -n 'themeStylesheetUrl' . -g '!dist' -g '!*.map'` minus `.context/` | exit=1, zero hits | PASS |
| `WCE_QUERY_NAMESPACE` zero residue | `rg -n 'WCE_QUERY_NAMESPACE' src/ tests/` | exit=1, zero hits | PASS |
| Base Popover quartet present | `rg -n 'Popover\b\|PopoverTrigger\|PopoverContent\|PopoverAnchor' src/components/ui/popover.tsx` | defs 7/13/19/42, exports 49-52 | PASS (stay) |
| `nonce`/`restRoot`/`adminUrl` in all 3 carriers | `rg -n 'nonce\|restRoot\|adminUrl' <three files>` | present in `.tsx` (57-59), `.test.tsx` (50-52), `AdminPages.php` (883-885) | PASS (stay) |
| queryKey carries inlined `'wce'` | `rg -n queryKey src/hooks/useRegisteredShortcodes.ts` | line 52: `['wce', 'shortcodes', 'registered']` | PASS (stay) |
| AssetLoader parity branch intact | `rg -nF "if (!empty($entry['css']))" AssetLoader.php` | line 116 (integration) + line 47 (enqueue) | PASS (stay) |
| AssetLoader comment corrected | direct read, lines 113-115 | accurate; no stale `wpi-4-2 promise` | PASS |
| `cn` import not orphaned | `rg -n '\bcn\b' src/components/ui/popover.tsx` | import line 4, use line 32 | PASS (no orphan) |

Every removed identifier is dead-removed across every layer; every "stay" surface is intact; the comment correction reflects current reality; the inline-before-delete landed cleanly. **Removal-completeness verdict: COMPLETE. What-stays boundary verdict: HELD.** Over-deletion (the load-bearing correctness check for a removal phase) did not occur.

### Appendix B — Assumption Validation Log Status

Per the phase-4 prompt's explicit instruction: **no AVL row is in scope for Phase 4.** This is the Phase-1/Phase-3 situation, not the Phase-2 situation (where a stale A3 row would have been a Medium finding). The spec's four AVL rows:

- **A1** (full export sweep ~half actionable) — validates in Phase 5 (dual-build sweep). Not in scope for Phase 4.
- **A2** (no feature-flag false-reading cluster beyond ~3-5 lazy exports) — validates in Phase 5 (findReferences vs both build profiles). Not in scope for Phase 4.
- **A3** (IconField error pattern is canonical) — already reality-tested in Phase 2 (`ar-2-1` per-field Vitest). Not in scope for Phase 4.
- **A4** (landing after safety spec avoids merge conflict) — scheduling assumption, validates during cross-spec sequencing. Not in scope for Phase 4.

Dead-artefact removal advances no assumption. The documentation step correctly left the AVL untouched and recorded the no-row-in-scope disposition in session-008. **An unadvanced AVL row after this phase is explicitly NOT a finding** (the inverse of `ar-2-review`). The documentation step is not flagged for leaving the AVL untouched.

### Appendix C — Diagram Impact

The documentation step ran a deterministic grep of `.context/praxis/diagrams/**` for every identifier this phase touches (`themeStylesheetUrl`, the Popover trio, `WCE_QUERY_NAMESPACE`) and found zero matches; the task's `diagrams` array is empty. No diagram-evaluation step was required. No finding.

---

## Recommendation: APPROVE

Phase 4 is a clean, fully-specified dead-artefact removal that landed in a single commit with zero deviations and zero retries. Independent verification confirms:

- All four artefacts are removed across every layer they occupied; all three residual sweeps return zero hits (re-run by the reviewer, not taken on the evaluator's matrix).
- Every "what stays" surface is intact — the base Popover quartet, the three retained `wcpMassMigration` keys, the inlined `'wce'` queryKey literal, and the `AssetLoader` parity branch and its `enqueue()` counterpart. Over-deletion, the load-bearing risk for a removal phase, did not occur.
- The `AssetLoader` comment correction (the actual deliverable of unit 4) is accurate and carries no stale `wpi-4-2` promise; the parity branch was re-commented, not removed.
- All five validation gates pass independently at HEAD (type-check, lint, 9/9 tests, build, 255-test php-test).
- All three prescribed lessons (`refactors-replace`, `handoff-runtime-read`, `fix-all-errors`) are code-confirmed with no discrepancy.
- No AVL row was in scope; the untouched AVL is correct and not a finding.

No findings at any severity (Critical/High/Medium/Low), no new lessons recommended (with rationale), and no template recommendations (with rationale). The phase is sound and ready to advance to Phase 5.
