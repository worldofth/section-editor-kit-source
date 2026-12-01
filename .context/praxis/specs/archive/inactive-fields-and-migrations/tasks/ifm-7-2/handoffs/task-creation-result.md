# Task Creation Result — ifm-7-2

## Task overview

ifm-7-2 is the second implementation task in Phase 7. It wires the Preview button (placeholder from ifm-7-1) to the existing fragment endpoint at `POST /wce-preview/{postId}/fragments` and renders the response in an iframe inside a Radix Dialog. The deliverable is a new React Dialog component at `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`, a server-side extension of `RestController::buildPendingChange` that surfaces three new fields (`sectionId`, `templatePath`, `proposedValues`), PHPUnit coverage for the extension, the wiring of the Preview button's onClick in `MassMigrationPendingChangeList.tsx`, and one or two new Playwright tests covering the dialog's happy path and (optionally) the error-fragment UX.

The task closes spec.md acceptance criterion AC-9 ("Preview popup renders via existing fragment endpoint without endpoint changes") and is the final implementation task before `ifm-7-review`. Together with ifm-7-1, it produces the combined evidence needed to decide assumption A5 ("Per-change manually-edit action is genuinely useful UX") at the documentation step.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` as the structural backbone. The Radix Dialog + iframe shape is novel for this codebase (the existing Radix consumer is the Phase 4 migrations editor's Select primitive), so the prompt does not pull from a single existing template's "Dialog pattern" — the react-component template's "Confirm primitive availability before prescribing a Radix shape" discipline drives the upfront verification step (`ls src/components/ui/dialog.tsx`).

The prompt does NOT combine with refactor.md (no cross-task contract shift here — ifm-7-1's Preview button placeholder is explicitly designed to be wired, not replaced) or with rest-endpoint-php.md (the server-side change is an extension of an existing private method, not a new endpoint). The template-from-scratch fraction is small but present: the iframe rendering strategy decision tree (srcdoc / document.write / blob URL) is composed inline without a catalogue precedent — if a similar dialog is needed elsewhere, this prompt's structure could seed a `generator/iframe-in-dialog.md` template (recommend for the phase review).

The evaluator prompt adapts `templates/evaluator/prompt.md`. Phase 1 keeps all five mechanical checks plus `php-test` (the server-side extension warrants PHPUnit coverage). Phase 2 applies the Playwright-Dispatch Variant (kitchen-sink budget); Phase 3 adds a portal-container audit, a server-side proposedValues mutation-vs-copy review, and a delete-rule UX decision audit.

The documentation prompt adapts `templates/documentation/deviation.md`. The cross-language deviation shapes section in deviation.md DOES partially apply here — the server-side PendingChange extension is a TS↔PHP contract surface (the new fields land on both sides; the React component's TypeScript interface declares them; the PHP RestController emits them) but the deviation shapes catalogued in deviation.md are about transform-effect parity (TS↔PHP runner output equivalence), not field-shape extension. The framing discipline applies; the specific shape names from the catalogue do not.

## Validations rationale

The validations array is `[type-check, lint, test, browser, build, php-test]`.

- **type-check** (`npm run type-check`): new .tsx file + interface field additions need TypeScript verification. The PendingChange interface in MassMigrationPage.tsx will gain three fields if the generator extends it client-side (the cleanest mirroring of the server-side extension).
- **lint** (`npm run lint`): standard React + TypeScript rules.
- **test** (`npm run test --`): Vitest coverage for the new dialog + its iframe rendering branches.
- **browser** (Playwright): the dialog's primary acceptance is end-to-end (Layer 1 dialog opens + iframe content + Layer 2 fragment endpoint response shape).
- **build** (`npm run build`, premium profile default): bundle the new component into the premium island; verify zero leak into the free build.
- **php-test** (`make test`): PHPUnit coverage for the extended PendingChange shape. The new test(s) assert sectionId / templatePath / proposedValues are present and correct for move and delete rules.

The wider validations footprint vs ifm-7-1 (six vs five checks) reflects the cross-boundary nature of the task. ifm-7-1 was TypeScript-only; ifm-7-2 touches both the React island AND the PHP REST handler.

## Prompt design choices

The generator prompt is optimised for getting four non-obvious things right:

1. **Server-side extension is pre-pinned, not a runtime choice.** The fragment endpoint REQUIRES `{ id, templatePath, values }` — none of these are in the current PendingChange. Three placement options exist (server-side extension, client-side computation from YAML config, or a new dedicated REST endpoint). The prompt pre-pins server-side extension as the right answer with rationale (PHP already has the section-tree walk + transform helpers; React island would need YAML loading capability it doesn't have). Without pre-pinning, the generator would burn iter-1 weighing the options.

2. **Radix Dialog primitive verification BEFORE consuming.** The codebase has a precedent for installing primitives only via explicit task decision (ifm-4-2 installed Select; ifm-2-1 declined AlertDialog). The prompt names the verification command (`ls src/components/ui/dialog.tsx`) up front. If absent, the generator escalates rather than `npm install`-ing.

3. **Iframe rendering strategy + delete-rule preview behaviour are explicit decision points with documented options.** Rather than the generator silently making these choices, the prompt names three valid options for rendering and two for delete-rule UX, with the suggested default for each. The deviation template captures whichever the generator picks. This prevents the iter-1 → iter-2 → iter-3 cycle of "the generator picked X, the evaluator flagged it, the generator switched to Y, the evaluator flagged Y, etc." by making each option a valid first-iteration choice with documented tradeoffs.

4. **The Layer 3 error-fragment test is suggested but optional.** The fragment endpoint returns HTTP 200 ALWAYS — even for missing templates (it returns a styled red error div). A Layer 3 test exercising this branch is the only thing that catches regressions in the "Preview unavailable" UX. The prompt suggests it but allows skipping with documented rationale (fixture setup may be intractable). Treating it as required would risk a noisy deviation for a marginal test value; treating it as forbidden would lose regression coverage.

Two context files were chosen:

- **`generator/predecessor-output.md`** — verbatim quotes of the fragment endpoint contract (URL, auth, request body, response body, error fragment HTML) directly from PreviewController.php with line references; the PendingChange extension specification (three new fields, computation strategy, no-write invariant); the Radix Dialog primitive verification command; the iframe rendering strategy options with tradeoffs.
- **`generator/integration-sites.md`** — exact file paths, the component tree walk, the buildPendingChange extension splice points, the PHPUnit test extension site, the Playwright spec extension contract, the theme stylesheet URL conditional extension.

The two files together cover both the React-side and PHP-side integration without overlap — predecessor-output frames the contracts and decisions; integration-sites frames the splice points and tree.

## Concerns and risks

1. **Server-side proposedValues computation is non-trivial and easy to get subtly wrong.** The transform must apply to a deep COPY of the section's values, not the original — otherwise repeated preview requests on the same post + path produce diverging "current" states. PHP's array assignment by-value mostly handles this for indexed arrays, but associative arrays in PHP have edge cases with reference semantics that can silently leak. The evaluator's qualitative review explicitly checks for this (mutation-vs-copy audit). Mitigation: the prompt instructs the generator to use the existing `setValueAtPath` / `removeValueAtPath` helpers on a copied input, and to add a brief inline comment naming the copy invariant. If the generator misses this and the evaluator catches it, iter-2 fixes one line.

2. **The fragment endpoint is in the FREE plugin; the Mass Migration admin is in PREMIUM.** The cross-plugin call works because the endpoint accepts any authenticated `edit_post` user (no premium-cap gate) and the Mass Migration admin's nonce is `wp_rest` (the universal nonce). This is the desired shape per assumption A4 (premium imports free without a hook contract). But it's load-bearing — if a future architectural change adds premium-only gating to the fragment endpoint, ifm-7-2's dialog breaks. Surface in the deviation if the generator notices any boundary friction; otherwise it's just a quiet invariant.

3. **`wp.apiFetch` may not support the `/wce-preview/` namespace.** `wp.apiFetch` prepends `/wp-json/` by default; the fragment endpoint is at `/wce-preview/` (custom rewrite, NOT under `/wp-json/`). The generator may discover that `wp.apiFetch` either errors or routes incorrectly, and fall back to raw `fetch` with `X-WP-Nonce`. Document the choice — it's a small but real boundary case.

4. **Radix Dialog primitive installation status is the iter-0 unknown.** If Dialog is installed, the prompt is straightforward; if absent, the generator escalates as a deviation and the phase review decides whether to install. The prompt explicitly forbids self-installation. Worst case: the generator delivers a custom modal fallback and the phase review installs the primitive in a follow-up.

5. **Delete-rule preview may be visually uninformative.** Removing a field from a section often produces a visually subtle change. The generator picks Option A (banner above iframe) or Option B (disable button); both are valid. The phase review may surface that the iframe shows essentially the current state — that's not a defect of ifm-7-2, it's an inherent property of delete-rule previews; document if surfaced.

6. **The Playwright Layer 3 error-fragment test depends on fixture-level template absence.** Triggering the `wce-preview-error` branch requires either a section whose template the theme doesn't render (e.g., a section configured with a templatePath the theme doesn't ship) or a deliberately bad templatePath in the request. The fixture redirect via the e2e-fixtures mu-plugin (Bootstrap.php's wpce/theme_directory filter — ifm-6-review M4) makes section-config fixtures work, but the theme files themselves are NOT redirected — getting a real "template missing" outcome requires a section pointing to a non-existent template path. The prompt notes this; the generator may skip Layer 3 with documented rationale if fixture setup is intractable.

7. **Cross-plugin file path discipline.** The fragment endpoint code is at `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (free); the buildPendingChange code is at `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (premium). The generator must not accidentally edit one when intending the other. The integration-sites file names both paths explicitly; the generator should verify the path before each PHP edit.

8. **Test failures are never out-of-scope.** Same standing discipline as ifm-7-1 (lesson `test-failures-never-out-of-scope` weight 5). Baseline failures get fixed in scope.
