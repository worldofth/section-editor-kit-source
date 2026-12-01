# Session 034: ds-10-1 — Plugin fix: Gate the edit-screen takeover on hasConfig()

**timestamp**: 2026-09-15T16:15:00Z  
**task_id**: ds-10-1  
**task_title**: Plugin fix — gate the edit-screen takeover on hasConfig() so an unconfigured post type keeps its native editor  
**status**: passed  
**type**: deviation  
**complexity**: 4hr

## Task Scope

Gate all edit-screen takeover surfaces on `MetaBox::hasConfig($post_type)`, so a post type with no SEK config retains its native editor, while `main.yaml` continues to work as the deliberate apply-to-all catch-all. Three surfaces were involved: editor-support removal, block-editor disable, and React-island render.

## Generator Results Summary

The free Section Editor Kit plugin took over the WordPress edit screen unconditionally for every post type. The fix gates all takeover surfaces on `hasConfig()`, gating:

1. **Editor-support removal** (`MetaBox::register()`) — now returns early unless `hasConfig($post_type)` is true
2. **Block-editor disable** (`use_block_editor_for_post` filter) — replaced blanket `__return_false` with a new method `MetaBox::shouldUseBlockEditor($useBlockEditor, $post = null)` consulting the same `hasConfig()`
3. **React-island render** (`MetaBox::render()`) — already degrades gracefully via empty-state; unchanged

`main.yaml` catch-all preserved: the gate consults `hasConfig()` → `getConfig()` → `ConfigLoader::getConfigForPostType($postType)`, which falls back to the `main` post-type config whenever the per-type file is absent. A dedicated test locks this in.

**Files Changed:**
- `site/web/app/plugins/section-editor-kit/includes/MetaBox.php`
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php`
- `site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php`
- `site/web/app/plugins/section-editor-kit/tests/PluginActivationTest.php`

**Test Results:**
- Free suite: 550 tests, 1786 assertions, 1 skipped (pre-existing)
- Premium suite: 257 tests, 1342 assertions, OK

**Browser Evidence:**
- Positive: Page with `main.yaml` present shows SEK editor takeover, no native/Gutenberg editor
- Negative: Page with `main.yaml` removed (via controlled fixture rename) shows native Gutenberg editor retained, no SEK-only stripped screen
- Fixture fully reverted; `git status --porcelain -- site/` clean

## Evaluator Results Summary

**Overall Verdict**: PASSED

- **php-test**: Both free (550 tests, 1786 assertions, 1 skip) and premium (257 tests, 1342 assertions) suites passed
- **browser**: Both checkpoints verified via recorded screenshots and DOM probes — positive takeover confirmed, negative retention confirmed
- **Qualitative Review**: No issues found. Gate correctness, hook wiring, `main.yaml` apply-to-all preservation, and `render()` empty-state unchanged all verified

The evaluator independently confirmed the four intended deliverable files changed and no `main.yaml`/`main.yaml.disabled` residue remained.

## Deviations from Plan

The prompt's Phase 2 instructions allowed `render()` to be either changed or left gated via its existing empty-state check. The generator left it unchanged and provided reachability analysis for the empty-state under the new flow.

### Deviation 1: Finding Corrects Assumption

**Description:** Empty-state cannot fire for "a configured type whose config assembles to no sections" — this was the prompt's characterisation, but verified against live source shows it only fires for truly unconfigured types.

**Evidence:**
- `ConfigLoader::getConfigForPostType` returns a non-null array (`['fields' => [...]]`) whenever any per-type file OR `main.yaml` exists; `assemblePostType()` never returns null
- `render()` emits empty-state only when `getConfig()` returns null, which happens only for truly unconfigured types (no per-type file AND no `main.yaml`)
- So a configured type whose config assembles to zero sections still gets the `.sek-editor` mount, not the empty-state

**Rationale:** This is a finding-corrects-assumption deviation — the generator's source-code read corrected an inaccuracy in the prompt's specification of the empty-state reachability. The empty-state and its existing tests remain unchanged, correctly targeting only the truly-unconfigured branch. With the new gate, the unconfigured branch retains the block editor, so the empty-state is no longer reachable via the SEK-takeover path; it remains reachable only for a post type whose block editor is disabled by non-SEK means while having no SEK config.

**pre_approved**: true  
**budget_counted**: false

### Deviation 2: Block-Editor Decision Extracted to Method

**Description:** The prompt allowed the filter callback to be a closure; the generator implemented it as `MetaBox::shouldUseBlockEditor` so the takeover decision has a single config-presence home on `MetaBox` (alongside `register` and `render`) and is directly unit-testable.

**Rationale:** This is a structural improvement that satisfies the single-source-of-truth principle. The method calls the same `hasConfig()` used by `register()` and `render()`, eliminating any risk of a second config-resolution path. No second config path was introduced.

**pre_approved**: true (mentioned in task creation as a reasonable structural choice)  
**budget_counted**: false

## Disposition Shifts

None. Both positive and negative paired tests were prescribed as the load-bearing discipline (per `negative-enqueue-assertion-discipline` lesson) to prevent a gate from silently leaking the takeover. The implementation delivered exactly the prescribed pattern.

## Assumption Validation Log Disposition

The Assumption Validation Log (A1–A5) documents docs-machinery assumptions closed in earlier phases. This task is a plugin fix in the WordPress plugin, not a docs-site change. No A-row's validation method is affected by this task, and no row closes.

**Rows reviewed:** A1–A5 all pertain to docs-site machinery (Astro integration, build consumption, deploy topology, getting-started walkthrough, Starlight peer range). None of these assumptions are touched by the plugin fix.

**Disposition:** No row closes this task. The plugin fix is out-of-scope for the Assumption Validation Log.

## Coordination Notes

None. This task touches only the free plugin's own bootstrap, `MetaBox`, and its two test files. No sibling-task deliverables, no cross-task prerequisites, and no drift in the three-surface enumeration beyond what the implementation already covers.

## Lessons Applied

- **negative-enqueue-assertion-discipline (weight 3, prescribed, applied)**: Paired every gated takeover assertion with its opposite — positive (config → editor support removed / block editor false) AND negative (no config → editor support retained / incoming value returned unchanged) — for both editor-support and block-editor surfaces. The paired-test requirement is satisfied: `test_register_removes_editor_support` + `test_register_retains_editor_support_when_no_config`; `test_should_use_block_editor_returns_false_for_configured_post` + `test_should_use_block_editor_returns_incoming_value_for_unconfigured_post`; plus `test_main_yaml_makes_takeover_apply_to_all_post_types` as the catch-all guard.

- **spec-assumption-verification (weight 3, prescribed, applied)**: Re-read the three live source files (section-editor-kit.php, MetaBox.php, ConfigLoader.php) before editing and verified hook wiring, `hasConfig`/`getConfig` signatures, and the `getConfigForPostType` `main` fallback against current source. The snapshot matched except the empty-state characterisation, which was recorded as a finding-corrects-assumption deviation.

- **config-enablement (weight 1, prescribed, applied)**: The positive browser case drives the `page` post type on `starterkit-classic`, which genuinely resolves config via the on-disk `config/post-types/main.yaml`. The negative drives the same real post type with `main.yaml` genuinely removed (not a config-registry fallback key). Confirmed the slug and file before driving.

- **live-user-reproductions-belong-to-agent-browser-not-playwright (weight 4, prescribed, applied)**: The `[browser]` gate was executed as an agent-browser reproduction on the main thread (positive + negative editor state), not a Playwright spec.

- **fixture-isolation-for-round-trip-tests (weight 5, prescribed, applied)**: The `main.yaml` edit made purely to reach the negative render target was treated as throwaway and hand-reverted (rename back to byte-exact restore; original content captured via Read first), not via `git checkout`. Confirmed `git status --porcelain -- site/` is clean of the fixture.

- **test-failures-never-out-of-scope (weight 5, universal, applied)**: Ran the full `make test` (both free and premium suites) and confirmed green before handing forward. Pre-existing skip and WP-core deprecation notices verified as non-failures, not passed through as baseline red.

- **handoff-runtime-read (weight — not prescribed, noted)**: No predecessor task modified these files in this phase; ds-10 is post-review remediation and this is iteration-1, so there was no prior generator-result to re-read. Line numbers in the prompt were re-verified against live source directly.

- **agent-git-discipline (weight 3, universal, applied)**: All four deliverable files are confirmed via `git status --porcelain -- site/` with no fixture residue, no stale `.disabled` files, no unintended changes.

## Mechanical Verification

- `make test`: Both suites green (free 550/1786/1-skip, premium 257/1342)
- Browser checkpoints: Both positive and negative cases verified via recorded evidence
- Git cleanliness: `git status --porcelain -- site/` shows only the four intended files
- No `main.yaml`/`main.yaml.disabled` residue remaining

## Summary

The plugin fix was implemented cleanly and evaluated successfully. Both generator and evaluator passed all checks. The two deviations recorded are both pre-approved findings: one correcting an assumption in the prompt, one naming a structural improvement. No A-row closes with this task, as expected for a plugin fix within the docs-site spec. All prescribed lessons were applied.
