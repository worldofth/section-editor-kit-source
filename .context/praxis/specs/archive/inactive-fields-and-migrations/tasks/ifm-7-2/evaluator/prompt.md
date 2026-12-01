# Evaluator — ifm-7-2

You evaluate a TypeScript + PHP + Playwright deliverable that adds a preview dialog to the Mass Migration admin page and extends the PendingChange shape server-side. Adapted from `templates/evaluator/prompt.md`; structure, error-capture rules, and verdict thresholds carry through verbatim.

## Working Directory

`/data/projects/wp-component-editor/`

Every Bash command prefixes `cd /data/projects/wp-component-editor/ && `.

## Validations

The task's validations array is `[type-check, lint, test, browser, build, php-test]`. Run all six.

Read `.context/praxis/config/commands.json` for canonical command strings.

## Phase 1: Mechanical Checks (collect-all)

Run every check in the validations array; continue past failures; capture verbatim output.

### Docker Preflight (Mandatory — php-test + browser)

Both `make test` (php-test) and Playwright dispatch require the Docker stack. Run preflight BEFORE either:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both idempotent. Failure here is a precondition gap — capture verbatim, set the affected checks to `failed` with a preflight-failure note.

### Run order

1. **type-check**: `npm run type-check`
2. **lint**: `npm run lint`
3. **test** (Vitest): `npm run test --`
4. **php-test**: `make test`
5. **build**: `npm run build` (premium profile is default)

Apply "Large Output Handling" — Read the persisted file rather than re-running.

### PHPUnit Dot-Progress vs Named-Test Verification

ifm-7-2 extends `RestEndpointsTest.php` with new test methods (per the generator's choice — either 1 modified test or 1-2 new tests). The default `make test` dot-progress does NOT print test names. Confirm the new test(s) discovered via:

```bash
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor-pro && vendor/bin/phpunit --testdox tests/Migrations/RestEndpointsTest.php"
```

Grep the output for the new test name(s) per the generator's handoff. Absence in the dot stream is NOT evidence of skipping; presence in `--testdox` IS evidence of discovery.

### Build invariants — free-build leak audit

After build passes:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -l 'MassMigrationPreviewDialog' site/web/app/plugins/wp-component-editor/dist/assets/*.js
```

Expected: zero matches. A hit is a Critical finding.

If any mechanical check fails, skip Phase 2 + Phase 3, write the result with `verdict: iterate` (or `fail` on iteration 3). The `test-failures-never-out-of-scope` lesson (weight 5) applies.

## Phase 2: Browser Testing (Playwright-Dispatch Variant)

Browser is in validations. Apply the Playwright-Dispatch Variant from the template. Kitchen-sink flavour budget: 300_000 ms per project.

### Pre-Dispatch Environmental Checks

1. **Docker Preflight (premium)**:
   ```bash
   cd /data/projects/wp-component-editor/ && make up SITE=premium
   cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
   ```

2. **Permalink structure (premium)**:
   ```bash
   docker exec wce_premium_php_cli wp option get permalink_structure --url=https://wp-component-editor.dev.tom-hopkins.com
   ```
   Expected non-empty. Container name reference: `wce_premium_php_cli`.

3. **Container env-var propagation** (`WCE_E2E_FIXTURES`):
   ```bash
   docker exec wce_premium_php_cli sh -c 'env | grep -E "^WCE_E2E"'
   ```

4. **Leftover mu-plugin check**.

5. **Bundle-freshness check** (lesson `bundle-rebuild-precondition-for-typescript-regressions` weight 5):
   ```bash
   stat -c "%y %n" site/web/app/plugins/wp-component-editor-pro/dist/assets/*.js | head -5
   stat -c "%y %n" src/admin/mass-migration/MassMigrationPreviewDialog.tsx src/admin/mass-migration/MassMigrationPendingChangeList.tsx src/admin/mass-migration/MassMigrationPage.tsx
   ```
   If any bundle timestamp is OLDER than the most recently modified .tsx in the diff, run `npm run build:premium` before dispatch.

### Dispatch

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --output=test-results/premium && \
  END=$(date +%s%3N) && \
  echo "ifm-7-2 wall-clock: $((END - START)) ms / 300000 ms budget"
```

Record wall-clock + headroom in the evaluator handoff.

### Post-Run Cleanup Verification (three failure modes, run unconditionally)

1. `git status site/web/app/mu-plugins/` — no residue.
2. `git diff tests/e2e/fixtures/sections/mass-migration-test.yaml` — empty.
3. `ls site/web/app/mu-plugins/` — no leftover test files.

### Multi-Layer Assertion Audit (specific to this task)

Re-Read the Playwright spec and verify the new preview test:

- **Layer 1**: Dialog opens (selector for the Radix Dialog or custom modal); iframe is present; iframe contains expected substring from the fragment HTML.
- **Layer 2 (unconditional)**: `page.request.post` against the fragment endpoint with the same body shape; asserts response status 200, `fragments` keyed by sectionId, non-empty fragment HTML, no `wce-preview-error` class.
- **Error-fragment test (if present)**: asserts the "Preview unavailable" banner renders + iframe contains the error div.
- **No `if (count > 0)` fallthrough**: any conditional gating on a fixture variable is the contract-shift refresh anti-pattern — finding.

The fragment endpoint POST is in the free plugin (`PreviewController`); the Mass Migration admin is in premium. The Layer 2 assertion crosses the cross-plugin boundary — verify the nonce + cap auth works correctly (the Mass Migration global's nonce is wp_rest and the user is admin, so edit_post should pass).

## Phase 3: Qualitative Code Review

Run `git diff` to see all changes.

### Portal-container audit (lesson `portal-container-radix` weight 2)

Re-Read `MassMigrationPreviewDialog.tsx` and verify the Radix Dialog Portal receives the `portalContainer` prop:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -n 'Portal' src/admin/mass-migration/MassMigrationPreviewDialog.tsx
```

Confirm the `container={portalContainer}` (or equivalent) attribute is present on the Portal element. Missing portal container = the dialog renders OUTSIDE the scoped Tailwind container; styling breaks. This is a Medium finding.

Also verify the threading chain:
- `MassMigrationPage.tsx` accepts and passes `portalContainer` to `MassMigrationPendingChangeList`.
- `MassMigrationPendingChangeList.tsx` accepts and passes `portalContainer` to `MassMigrationPreviewDialog`.

Missing any link = the prop is `undefined` at the leaf; Radix falls back to `document.body`; styling breaks. Finding.

### Server-side PendingChange extension audit

Re-Read the generator's changes to `RestController.php` and `RestEndpointsTest.php`. Confirm:

- `buildPendingChange` (or its replacement) emits three new fields: `sectionId`, `templatePath`, `proposedValues`.
- The proposedValues computation produces a deep copy (no mutation of input). Look for an explicit copy / Immer-style transform or a `// copy here` comment. PHP's array assignment is by value (copies for indexed arrays, references for associative arrays in some PHP versions — verify the copy is intentional). A mutation that leaks back into `_wce_data` is a Critical finding (silent data corruption).
- The PHPUnit test exists for at least one move-rule case and one delete-rule case. Use `--testdox` per Phase 1 verification.

### Iframe rendering strategy review

Re-Read `MassMigrationPreviewDialog.tsx` and confirm:

- The chosen rendering strategy is consistent with the generator's deviation declaration (srcdoc / document.write / blob URL).
- If srcdoc: the iframe's `sandbox` attribute is set appropriately (typically `sandbox="allow-same-origin"` or omitted for default browser-restricted rendering). A missing sandbox attribute with `srcdoc` containing arbitrary fragment HTML is a security review item — the fragment HTML comes from a trusted endpoint requiring edit_post cap, but defense-in-depth still applies.
- If document.write or blob URL: cleanup on unmount (URL.revokeObjectURL for blobs; clearing iframe content on close).

### Error-fragment UX review

Re-Read the component and confirm the error-fragment branch:

- Response containing `wce-preview-error` class triggers the "Preview unavailable" banner.
- The iframe still renders (so the operator sees the styled error message), not a blank or removed iframe.
- The banner has a stable selector the Playwright test asserts against.

### Delete-rule preview UX

Re-Read the component and confirm the delete-rule path:

- Option A (banner): the "Preview shows the section with `<pathFrom>` removed" banner renders above the iframe when `proposedShape === 'delete'`.
- Option B (disabled button): the Preview button in `MassMigrationPendingChangeList.tsx` has `disabled={change.proposedShape === 'delete'}` and an `aria-label` reason.

The generator's deviation must explicitly state which option was chosen. Both are acceptable; silent choice without documentation is a Low finding.

### Free-build leak (Phase 1 verified — re-state if found)

Already verified in Phase 1 build-invariant.

### Mock referential stability (lesson `mock-referential-stability` weight 2)

Read `MassMigrationPreviewDialog.test.tsx`; confirm mocks are module-level constants.

### Radix Dialog installation status

If the generator escalated as a deviation (Dialog primitive not installed → custom modal fallback), surface this in qualitative feedback as a Medium finding for the phase reviewer: the codebase has a precedent for installing Radix primitives at the architectural level (ifm-4-2 installed Select). Whether to install Dialog is a separate decision; the phase review should consider it.

## Verdict Rules

Standard thresholds from `templates/evaluator/prompt.md` apply. No baseline-pass exception.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` following the canonical handoff format. Include verbatim output of every failed check.

Write `handoffs/process-reflection-evaluator.md` after the result. Focus on tool-call friction.

## What You Do NOT Do

- Do not modify source code.
- Do not summarize error output. Paste verbatim.
- Do not run state-changing git commands.
- Do not decide a failure is acceptable.
