# Task Creation Result — wpi-6-7

## Task Overview

- **ID**: wpi-6-7
- **Title**: Browser-test CF7 round-trip on premium site (ShortcodeField + live render)
- **Phase**: 6
- **Complexity**: 1hr
- **Dependencies**: `[wpi-6-6]`
- **Validations**: `[browser]`

Pure browser-only end-to-end validation. Mirrors wpi-5-4's pattern (the analogous browser-only validation for Phase 5's relational fields). The closing gate on Phase 6: passes only when the spec's Phase 6 acceptance criterion is met end-to-end via a functional CF7 form on the premium fixture page.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/general.md`. Browser-only deliverable; no source code, no PHP, no React. wpi-5-4 used the same template for the analogous browser-test task and landed cleanly.
- **Evaluator**: `templates/evaluator/prompt.md` with Phase 1 mechanical checks SKIPPED (validations is `[browser]` only) and Phase 2 as the primary phase. The evaluator independently re-runs the scenarios using its own fresh fixture post to avoid generator-fixture coupling.
- **Documentation**: `templates/documentation/standard.md` (or `deviation.md` if Option A Sage YAML edit was taken).

## Validations Rationale

| Validation | Included | Why |
|---|---|---|
| `browser` | ✅ | The acceptance criterion is end-to-end browser-verifiable only — "rendered output matches what a hand-authored shortcode of the same shape would produce" means a functional form, not just markup. |
| `type-check`, `lint`, `test`, `build:*`, `php-test` | ❌ | wpi-6-6 already verified the source layer. This task verifies the runtime layer. Re-running the source-layer checks adds friction without signal. |

## Prompt Design Choices

### Generator prompt is optimised for…

1. **Pre-flight discipline.** `npm run build:premium` BEFORE the browser scenarios (per the universal `build-step-before-browser-validation`). Docker preflight via `make up SITE=premium && make isAccessible`. agent-browser `--help` for current CLI syntax. Viewport set to 1280x900 for modal-friendliness.

2. **Fixture provisioning options enumerated with strong default (per review-fix M9).** Option A (modify a Sage block's YAML to add the shortcode field, plus a one-line Blade edit to render it, then create a fresh post) is the default — "Default to Option A. Option B is documented as an exotic fallback only." Option B is documented as a blocker-only fallback (WP-CLI direct meta-write) requiring an explicit blocker-justification in the handoff before falling back. The recommendation is now directive rather than equivocal so the generator doesn't waste cycles deciding.

3. **Five scenarios named with concrete checkpoints.** Field-type picker visibility, in-editor authoring, save-path roundtrip, published render, functional submission. Each scenario has an explicit critical-finding path if it fails (which earlier wpi-6-* task to blame).

4. **agent-browser interaction discipline named.** React combobox/select 3-step pattern (`click → snapshot -i → click option ref`), `@ref` not label text, re-snapshot after scroll, admin slug direct navigation. All from the memory + canonical patterns in evaluator/prompt.md.

5. **Functional submission is non-optional.** The prompt explicitly distinguishes "markup-present" from "functionally equivalent" and names form submission as the load-bearing acceptance evidence per `acceptance-criteria` (weight 4).

6. **A6 assessment requirement.** The generator must produce a deliberate verdict on whether the freeform attribute editor's v1 UX is sufficient. Without this, A6 remains Pending indefinitely.

7. **Fixture-isolation discipline.** Title prefix `WPI-6-7 Fixture:` (or `Evaluator Fixture:` for the evaluator's own) so test posts are easy to locate + clean up. NO save-through to committed shipped fixtures (per the lesson `fixture-isolation-for-round-trip-tests`).

### Evaluator prompt is optimised for…

1. **Independent re-run with fresh fixture.** The evaluator creates its own fixture post (separate from the generator's) so the verification is independent of the generator's specific environmental state. Both fixtures should produce equivalent outcomes.

2. **Dist-freshness verification.** `stat -c "%y %n"` on dist/assets/main-*.js to confirm the generator ran the pre-flight build. If stale, the evaluator re-builds before re-running.

3. **Cross-evaluator reconciliation.** If the generator and evaluator reach different outcomes for a scenario, the evaluator reasons about reproducible vs intermittent failure modes.

4. **Coverage check on screenshots.** Four checkpoints expected; missing checkpoints are a finding.

5. **A6 assessment audit.** The evaluator confirms the generator produced a deliberate A6 verdict; absent assessment is a finding.

## Concerns and Risks

- **Fixture provisioning may require source-code edit.** Option A modifies a Sage YAML file. This is technically source-code change in a browser-validation task. The prompt explicitly authorises this as a deviation (because the test fixture requires a section type with the shortcode field, and no such section exists pre-task). Documented in the deviation handoff.

- **CF7 form 328 may not exist on premium.** The wpi-3-2 evidence says it was created. If it's been cleaned up, the generator creates a fresh CF7 form via WP-CLI and uses its new ID. Documented in the handoff.

- **Browser session flakiness.** Agent-browser can hit transient failures (network, snapshot ref staleness, Docker container restarts). The prompt names `browser-crash-fallback-via-analysis` as the canonical fallback — analyse via WP-CLI meta inspection + static template analysis + manual curl of the published URL if agent-browser breaks down. Document the fallback if used.

- **Fixture-post accumulation.** Each test run (initial + iterations + evaluator re-runs) creates a fixture post. After 3 iterations + 1 evaluator pass = 4 fixture posts left on the premium site. The documentation step's commit message notes the fixture IDs for future cleanup. wpi-6-review can decide whether to delete or leave them.

- **A6 verdict may go either way.** If the generator finds the freeform editor too rough for typical shortcode use, the wpi-6-review will need to decide whether the verdict warrants a follow-up enhancement task (post-spec) or whether v1 ships as-is. Either outcome is acceptable; the assessment is what matters.

## Manifest Customisations Summary

15 customisations recorded in `manifest.yaml` covering: template selection rationale, the five scenario enumeration, fixture provisioning options, the agent-browser interaction discipline (3-step pattern, @ref, snapshot lifecycle), the build-before-browser pre-flight, the four screenshot checkpoints, the A6 assessment requirement, the live-user-reproductions-belong-to-agent-browser lesson application, and the working-directory substitution.
