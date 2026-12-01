# Documentation Result — rsh-2-2: Wire sanitizer into all write callsites + browser reality-test

## Session Produced

**File**: `.context/praxis/specs/rest-security-hardening/progress/session-004.md`  
**Number**: 004  
**Timestamp**: 2026-09-25

## Task Status Transition

- **From**: `pending`
- **To**: `passed`
- **Phase completed**: No (Phase 2 will complete after the rsh-2-review gate)

## Indexes Updated

**Progress index** (`.context/praxis/specs/rest-security-hardening/progress/index.yaml`):
- Incremented `total_sessions` from 3 to 4
- Updated `last_session` from 3 to 4
- Appended session-004 entry: status=passed, type=standard, lessons_applied=[section-callsites-must-mirror-reconciliations-recursive-descent, mirror-canonical-persistence-write-not-post-coupled-saver, premium-suite-default-test, test-failures-never-out-of-scope, live-user-reproductions-belong-to-agent-browser-not-playwright, handoff-runtime-read]

**Task index** (`.context/praxis/specs/rest-security-hardening/tasks/index.yaml`):
- Set rsh-2-2 status to `passed`
- Computed and updated `next_task` to `rsh-2-review` (both dependencies rsh-2-1 and rsh-2-2 now passed; rsh-2-review becomes eligible)
- No deviation_tracking changes (no deviations recorded; A1 outcome: confirmed at all callsites, no fallback required)
- `failure_count` remains 0, `last_failure_reason` cleared to empty string

## Assumption Validation Log Audit

**Spec audited**: `rest-security-hardening` (`.context/praxis/specs/rest-security-hardening/spec.md`)

**Rows considered**: A1, A2, A3, A4, A5, A6

**Rows updated**:

1. **A1 (Section config loadable at every write callsite)** → **CONFIRMED**
   - **Validated When**: Phase 2 (rsh-2-2)
   - **Validation Method**: All four write callsites load config via existing instances (free PostMeta + pro RestController via injected ConfigLoader; global-sections via pre-assembled $globalConfig). All four resolved config cleanly at runtime; conservative fallback implemented as edge-case defense but untested on real paths.
   - **Outcome**: Section config is loadable at every _sek_data/section_data write callsite through existing config-access instances, enabling field-type-aware sanitization at all four wiring callsites.

2. **A2 (`wp_kses_post` allowlist permissiveness)** → **CONFIRMED**
   - **Validated When**: Phase 2 (rsh-2-2)
   - **Validation Method**: Browser reality-test checkpoints CP1/CP2 (non-admin `<script>` stripped top + nested), CP3 (non-admin legitimate rich HTML preserved byte-intact — the load-bearing A2 evidence), CP5 (CF7 shortcode text preserved, form rendered). CP4 (admin round-trip) validates gate bypass, distinct from allowlist.
   - **Outcome**: `wp_kses_post` allowlist preserves all premium wysiwyg-supported markup while neutralizing script/form tags in non-admin paths. Administrator rich HTML bypasses sanitization via `unfiltered_html` gate, matching `the_content` semantics.

**Rows left unchanged**:

- **A3 (Save-time-only acceptable)**: Remains `Pending`. The assumption was held as premise for Phase 2; rsh-2-2 delivered save-time wiring only (no migration sweep). Phase 2 evidence does not contradict the assumption — it validates the save-time path works. Disposition: A3 stays Pending pending future decisions (Phase 3+ may add sweep-on-edit or migrate-legacy paths). Not contradicted; awaiting richer scope.

- **A4, A5** (Authorization, no React changes): Already Confirmed in Phase 1 (rsh-1-1). No changes.

- **A6** (Blade traversal exposure): Remains Pending. Out of scope for Phase 2 (Phase 4 will address file-path hardening).

### Spec.md Diffs (AVL rows updated)

Git diff excerpts for the two updated rows:

```diff
-| A1 | Section config is loadable at every `_sek_data`/`section_data` write callsite, enabling a field-type-aware sanitizer | Assumed (medium confidence) | Pending | - | - | - |
+| A1 | Section config is loadable at every `_sek_data`/`section_data` write callsite, enabling a field-type-aware sanitizer | Assumed (medium confidence) | Confirmed | Phase 2 (rsh-2-2) | All four write callsites load config via existing instances: free `PostMeta` and pro `RestController` via injected `ConfigLoader::getConfigForPostType()`; global-section create/update via pre-assembled `$this->globalConfig` (always populated when routes registered). All four resolved config cleanly at runtime; conservative fallback implemented as edge-case defense but untested on real paths. | Section config is loadable at every `_sek_data`/`section_data` write callsite through existing config-access instances, enabling field-type-aware sanitization at all four wiring callsites. |
-| A2 | `wp_kses_post` is a permissive-enough allowlist for legitimate wysiwyg/rich content while stripping `<script>`/`<form>` | Assumed (medium confidence) | Pending | - | - | - |
+| A2 | `wp_kses_post` is a permissive-enough allowlist for legitimate wysiwyg/rich content while stripping `<script>`/`<form>` | Assumed (medium confidence) | Confirmed | Phase 2 (rsh-2-2) | Browser reality-test: CP1/CP2 verified non-admin `<script>` stripped at top level and nested depth; CP3 verified non-admin legitimate rich HTML (`<h2>`, `<a href>`, `<em>`, `<strong>`, `<ul><li>`) preserved byte-intact through `wp_kses_post` (load-bearing A2 evidence); CP5 verified CF7 shortcode text untouched at save, form materialized at render. CP4 validated gate bypass (admin HTML round-trips intact), distinct from allowlist test. | `wp_kses_post` allowlist preserves all premium wysiwyg-supported markup while neutralizing script/form tags in non-admin paths. Administrator rich HTML (including script/form/style) bypasses sanitization via `unfiltered_html` gate, matching `the_content` semantics. |
```

## Deviations Recorded

**Count**: 0  
**Tasks with deviations**: None

No deviation from plan recorded. Generator wired all four callsites as specified; config was resolvable everywhere; A1 outcome: Confirmed (no fallback required). Evaluator: all PHPUnit tests green, all browser reality-test checkpoints verified live with no code-analysis fallback.

## Coordination Notes

None. Task boundary clean; next task (rsh-2-review) reads this session and the generator/evaluator handoffs.

## Commit Message

```
[rsh-2-2]: feat - Wire sanitizer into all _sek_data/section_data write callsites

Integrated SEK\SectionDataSanitizer into four canonical write locations: free
PostMeta::save (top-level post meta), pro RestController::writePostData
(migrations apply/apply-all), and handleCreateGlobalSection/handleUpdateGlobalSection
(REST global-sections handlers). Each callsite gates on unfiltered_html (trusted
users store original, non-trusted sanitized via field-type-aware descent) and
resolves config via existing instances (free: injected ConfigLoader; pro: same
loader or pre-assembled globalConfig). Real browser matrix validates Contributor
script neutralization (top + nested), legitimate rich-content preservation, and
admin bypass. Assumption A1 (config loadable at all callsites) and A2
(wp_kses_post permissiveness) both confirmed. Zero deviations. Phase 2 ready
for mandatory reality-test gate (rsh-2-review).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Next Steps

rsh-2-review (Phase 2 review — mandatory reality-test gate) is now eligible. The review will examine the browser evidence (CF7 rendering, admin-rich-content preservation, Contributor-script neutralization) and both PHPUnit suites before Phase 3 proceeds.
