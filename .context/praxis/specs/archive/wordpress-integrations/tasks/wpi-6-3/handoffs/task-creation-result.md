# Task Creation Result — wpi-6-3

## Task Overview

- **ID**: wpi-6-3
- **Title**: Cross-plugin field-type discovery — extend AdminPages loader to scan premium `configs/field-types/`
- **Phase**: 6 (Premium shortcode field)
- **Complexity**: 2hr
- **Dependencies**: none (independent prerequisite for wpi-6-4)
- **Validations**: `[php-test]`

This task ships the loader infrastructure that makes premium field-type YAMLs discoverable. wpi-6-4 ships the first consumer (`shortcode.yaml`); without this task's loader extension, the YAML could not be discovered regardless of where it lived.

The task surfaced from the user's Q2 = (b) decision during initial Phase 6 design discussion. The user explicitly flagged the missing-premium-field-type-discovery capability as a gap worth fixing as proper infrastructure rather than working around per-field.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/general.md` (kept the advisory_template). The deliverable is a PHP loader extension — no new REST routes (rest-endpoint-php.md doesn't fit), no React component (react-component.md doesn't fit), no refactor-with-removal scope (refactor.md doesn't fit). `general.md` covers the mixed code-edit + test-additions shape.
- **Evaluator**: `templates/evaluator/prompt.md`. Browser section removed; PHPUnit-specific phases inlined (Docker preflight + --testdox named-test verification).
- **Documentation**: `templates/documentation/standard.md`. Generator has minimal architectural latitude — merge semantics, cache key, collision-warning shape, test-friendliness extractions are all pre-resolved in the prompt.

## Validations Rationale

| Validation | Included | Why |
|---|---|---|
| `php-test` | ✅ | The deliverable is PHP-only. New tests live in the FREE plugin's test class (since `AdminPages` is in the free plugin); the free PHPUnit suite always runs under `make test`. |
| `type-check`, `lint`, `test`, `build:*`, `browser` | ❌ | No TS/JS source; no user-visible UI change (loader behaviour is invisible until wpi-6-4 adds the first premium YAML and wpi-6-6 adds the React consumer). |

`php-test` confirmed present in `.context/praxis/config/commands.json`.

## Prompt Design Choices

### Generator prompt is optimised for…

1. **Pre-resolved merge semantics.** The prompt names exactly: free results land first, premium results land second, premium overrides free on `handle` collision, collision warning via `error_log('[WCE] ...')`. No room for the generator to invent a different policy.

2. **Test-friendliness extraction pattern.** The existing `getFieldTypesDirectory()` is `protected` so tests can override via subclass. The prompt requires the same shape for the new `getPremiumFieldTypesDirectory()` AND for the new `isPremiumPluginActive()` seam (extracted from the `is_plugin_active()` call site). Without this extraction, the PHPUnit tests would need heavy fixture installs to control the active-plugin state — extracted seams make the tests fast and reliable.

3. **`is_plugin_active` defensive guard.** The function is only loaded in admin contexts by default. The prompt requires either a `function_exists` guard + `require_once` pattern, or the extracted `isPremiumPluginActive()` method encapsulating the same. Without this, calling `loadFieldTypes()` from a non-admin context (e.g., REST API request, cron, CLI) could fatal.

4. **`.gitkeep` for the empty premium directory.** Git doesn't track empty directories. Without the `.gitkeep`, the directory exists locally but is invisible on fresh clones, breaking the cross-plugin discovery test on CI. The prompt names this trap explicitly.

5. **`WP_PLUGIN_DIR` for portability.** The premium plugin path uses the WP core constant, not the Bedrock-specific `web/app/plugins/` literal. Portable across vanilla WP installs.

6. **Cache key includes premium-active state.** Without this, toggling premium activation mid-request returns stale results. The prompt names the composite cache key shape.

### Evaluator prompt is optimised for…

1. **Per-aspect qualitative review** — 10 named checks (3a–3j) covering loader-extension shape, `is_plugin_active` defensiveness, protected-seam presence, collision-warning emission, `WP_PLUGIN_DIR` portability, `.gitkeep` existence, premium-absent regression check, free→premium dependency direction acknowledgement, test count, scope containment.

2. **Explicit free→premium dependency acknowledgement audit.** The evaluator reads the generator handoff to confirm the boundary-crossing is acknowledged. This is the load-bearing application of `wp-cross-plugin-hook-contract` — the architecture shift must be visible in the audit trail, not silent.

3. **PHPUnit --testdox verification** for the three new named methods.

## Concerns and Risks

- **Free→premium dependency direction.** This task crosses the canonical free-is-base/premium-is-extension boundary. The free plugin's loader now depends on the premium plugin's filesystem layout. Mitigation: the `is_plugin_active()` gate ensures the dependency activates only when premium is present; the merge is additive (premium-absent is byte-identical to pre-task). The wpi-6-review will assess whether the architecture shift is acceptable; if not, a follow-up task could invert the dependency (e.g., premium plugin registers its own field-type directory via a WP filter the free plugin reads). **Required handoff documentation**: per the review-fix M1 finding, the generator prompt now requires a "Cross-Plugin Boundary Crossing" subsection in the handoff's Notes section naming the dependency direction, the mitigation, the regression-protection test pointer, and the deferred architectural assessment. The evaluator's check 3h verifies this subsection's presence + content.

- **Test-fixture installation friction.** PHPUnit tests for cross-plugin merge behaviour without the heavyweight option of installing the real premium plugin require the extracted `isPremiumPluginActive()` seam. The prompt directs the generator to make this extraction; if for some reason the generator skips the extraction and tests rely on the bare `is_plugin_active()` call, the tests will be fragile and the evaluator's check 3c will flag.

- **Cache-key correctness.** Cache invalidation is famously hard. If the generator's cache-key change is wrong (e.g., still keyed on free dir alone), the premium-active behaviour will look correct on first call and stale on subsequent calls. Evaluator check 3a inspects the cache key explicitly.

- **`shortcode.yaml` is wpi-6-4's responsibility.** This task's empty premium directory is the destination. If wpi-6-4 lands without using this directory (e.g., placing `shortcode.yaml` in the free plugin instead, regressing on the Q2 = (b) decision), the wpi-6-3 work becomes dead infrastructure. wpi-6-review must verify the wpi-6-4 deliverable actually consumes this loader extension.

## Manifest Customisations Summary

15 customisations recorded in `manifest.yaml` covering: template selection rationale, merge semantics, `.gitkeep` requirement, test-friendliness extractions, the `is_plugin_active` defensive guard, the WP_PLUGIN_DIR portability constraint, the cache-key correctness, the PHPUnit subclass-override pattern, the free→premium dependency direction documentation requirement, and the working-directory substitution.
