# Task Creation Result — wpi-6-4

## Task Overview

- **ID**: wpi-6-4
- **Title**: Fix `wce_text()` render-time security model (remove `wp_kses_post`) + add `shortcode.yaml` field-type config
- **Phase**: 6 (Premium shortcode field)
- **Complexity**: 2hr
- **Dependencies**: `[wpi-6-3]`
- **Validations**: `[php-test, browser]`
- **requires_human_review**: `true` (cross-phase remediation warrants explicit review attention)

This task remediates a wpi-3-1 latent bug discovered during Phase 6 task creation. The user explicitly approved folding the fix into Phase 6 rather than deferring to a separate spec. The shortcode.yaml YAML config ships alongside as the natural pairing — both are "field-content rendering" concerns and both depend on each other for end-to-end functionality.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/general.md`. Mixed scope (PHP helper edit + PHPUnit test updates + new YAML config + spec.md assumption-log Edit + agent-browser verification) doesn't fit any single specialised template. `general.md`'s flexibility accommodates the multi-deliverable shape.
- **Evaluator**: `templates/evaluator/prompt.md`. Full three-phase shape: PHPUnit mechanical checks, agent-browser end-to-end verification of the wce_text fix on the existing Phase 3 fixture, qualitative review of the helper change + test updates + YAML structure.
- **Documentation**: `templates/documentation/deviation.md`. This is the canonical fit — the task is a deliberate cross-phase remediation (deviating from Phase 3's shipped state) and the deviation.md template's structured deviation recording is required.

## Validations Rationale

| Validation | Included | Why |
|---|---|---|
| `php-test` | ✅ | Helper modification + test updates need PHPUnit verification. |
| `browser` | ✅ | The load-bearing acceptance criterion ("CF7 forms render correctly on the published frontend") is browser-verifiable only. Without browser validation, the fix could regress silently. |
| `type-check`, `lint`, `test`, `build:*` | ❌ | No TS/JS source changes; no bundle output change. Vitest is JS-side. |

## Prompt Design Choices

### Generator prompt is optimised for…

1. **Root-cause exposition.** The prompt opens with a "Root Cause Analysis (Read Before Editing)" section that walks through WordPress core's `the_content` filter chain to demonstrate why `wp_kses_post()` at render time is wrong. Without this exposition, a generator might assume the kses_post call is intentional security policy and either preserve it (no fix) or replace it with a more permissive but still-wrong filter.

2. **Compose-helper design pre-resolved.** The user's "use the same helper for content instead of having a unique one" direction is implemented as `wce_compose_shortcode_value()` — a defensive composer that takes anything and returns a string. The prompt provides the full implementation rather than leaving design latitude, with attribute escaping discipline (`sanitize_key` on keys, `esc_attr` on values) AND explicit guidance on the optional `content` field handling (enclosing-vs-self-closing branch + content-as-trusted-string rationale aligned with WP core's `the_content` model + a paired PHPUnit assertion that the self-closing branch doesn't emit a stray `[/tag]` artefact).

3. **Test updates are FLIPS, not deletions.** The existing tests (`test_wce_text_strips_form_elements_in_kses_context`, `test_wce_text_strips_disallowed_tags`, `test_wce_text_preserves_allowed_inline_elements`) are renamed and re-assertioned to pin the corrected behaviour. Deleting them would lose audit-trail signal — future readers wouldn't see that the contract was deliberately flipped.

4. **Trust-model decision named explicitly.** Removing `wp_kses_post` means `<script>` tags also survive render. This is documented as a deliberate trust-model decision (matches WP core's `the_content` semantics; field is trusted-editor-content; save-time kses is the canonical gate). The docblock and test name make the decision auditable.

5. **shortcode.yaml structure pre-specified.** Full canonical YAML provided in the prompt, modelled on menu.yaml. The generator's only latitude is the icon choice (validated against `iconRegistry.ts`) and any reasonable v1-scope adjustments to the field set.

6. **Browser-test scope pre-resolved.** Uses the existing Phase 3 fixture page (post 329 on premium, CF7 form 328). Three scenarios: render verification, functional submission, free-site regression. Screenshots saved to task handoff folder.

7. **Spec.md A7 update is required, not optional.** The Assumption Validation Log audit row gets a new sentence acknowledging the kses regression + remediation, dated 2026-05-25. Without this, the audit trail is incomplete and a future reader of the spec wouldn't know why Phase 3's confirmation was followed by a Phase 6 fix.

### Evaluator prompt is optimised for…

1. **Three-phase verification**: PHPUnit (Phase 1), agent-browser end-to-end (Phase 2), qualitative review (Phase 3). The agent-browser phase is non-optional — render-only inspection without functional submission is insufficient.

2. **`wp_kses_post` removal verification via grep.** `rg -F 'wp_kses_post' helpers.php` MUST return zero — any surviving call is a finding (the fix is incomplete).

3. **Compose-helper escaping audit.** Reads the compose helper body and confirms `sanitize_key` + `esc_attr` are applied. A compose helper without escaping is a Critical security finding (editor-authored attribute values reach the rendered shortcode raw).

4. **Browser scenarios target functional submission, not just markup presence.** A submit-button-non-responsive outcome is a Critical finding even if the form markup is present.

## Concerns and Risks

- **Cross-phase remediation framing is pre-approved.** Per the review-fix M4 finding, the generator prompt now explicitly states the cross-phase scope is user-pre-approved (citing the user's "lets fix this issue as part of phase 6" direction during wpi-6-4 task creation). The generator should record the deviation with `pre_approved: true, budget_counted: true` confidently rather than litigating the framing in-task.

- **`<script>` tag survival is a trust-model decision** that may not be universally accepted. Some operators may want render-time kses for defence-in-depth. The fix preserves the wpce_text_value filter so themes can opt-in to stricter sanitisation. The wpi-6-review will assess whether the trust-model decision deserves a more prominent surface (e.g., a Setting, a per-field flag, or a stricter default with an opt-out).

- **The fix flips a shipped public contract.** Themes already using `wce_text()` may have relied on the kses sanitisation as implicit protection. The fix removes that implicit gate. Migration guidance: themes wanting the old behaviour can `add_filter('wpce_text_value', fn($html) => wp_kses_post($html));` to restore it as a one-line theme-side override. This guidance belongs in the wpi-6-4 progress session prose.

- **Fixture-page existence dependency.** The browser test relies on `/phase-3-shortcode-test-premium/` (post 329) being alive on the premium docker site. wpi-3-2's evidence confirms it existed at that time. If it has been cleaned up since, the prompt allows fixture re-creation via WP-CLI as fallback — but adds friction. If the fixture is gone, the wpi-6-4 generator's first step should be to verify the URL responds before attempting the rest of the work.

- **shortcode.yaml's icon name.** The prompt suggests `square-code`. If lucide-react's icon registry doesn't include it, fall back to `code` (basic). The evaluator's check 3f validates the chosen icon against `iconRegistry.ts`.

- **Cross-phase scope creep risk.** The user explicitly authorised this fix folded into Phase 6. The wpi-6-review and the eventual full-spec review (wpi-review-full) will need to assess whether the cross-phase remediation pattern is acceptable for future similar discoveries, or whether such fixes should always be carved into separate specs.

## Manifest Customisations Summary

16 customisations recorded in `manifest.yaml` covering: template selection rationale (general.md for mixed scope, deviation.md for cross-phase framing), the root-cause analysis embedded in the generator prompt, the test-flip-not-delete discipline, the trust-model decision documentation, the shortcode.yaml structural pre-specification, the browser scenario list, the spec.md A7 audit requirement, the dist-side regression check via grep, and the working-directory substitution.
