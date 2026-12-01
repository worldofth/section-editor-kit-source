# Generator — ifm-7-2: Preview popup via existing fragment endpoint + iframe-in-dialog rendering

You are a generator implementing a new React Dialog component that wires the Preview button (placeholder from ifm-7-1) to the existing fragment endpoint (`POST /wce-preview/{postId}/fragments`) and renders the response in an iframe. The task crosses the React / PHP boundary: it extends `RestController::buildPendingChange` server-side to surface three new fields (`sectionId`, `templatePath`, `proposedValues`), adds PHPUnit coverage for the extension, and authors the React Dialog + Vitest + Playwright test.

## Working Directory

`/data/projects/wp-component-editor/`

All file operations and Bash commands operate against this absolute path. Substitute it for any `{working-directory}` token you encounter.

## Read These Files First

Read in this order before making any edits:

1. `generator/predecessor-output.md` (this task folder) — fragment endpoint contract (verbatim quote), PendingChange server-side extension (pre-pinned), ifm-7-1's Preview button placeholder, Radix Dialog primitive verification discipline, iframe rendering strategy, delete-rule preview UX options.
2. `generator/integration-sites.md` (this task folder) — exact file paths, splice points, component tree, free-build leak audit.
3. `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` (delivered by ifm-7-1) — the file you wire the Preview button into. Confirm the button's selector (`aria-label`, `data-action`, or similar) — the Playwright test uses it.
4. `src/admin/mass-migration/MassMigrationPage.tsx` — confirm whether `portalContainer` is currently threaded to `MassMigrationPendingChangeList`. Add the prop pass-through if missing.
5. `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (lines 50-100 + 208-247) — confirm the fragment endpoint's auth (nonce + edit_post cap), request body shape, response shape, and error-fragment HTML.
6. `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (sections covering `buildPendingChange`, `collectPreviewEntriesForPost`, and the private path helpers — the ifm-6-1 task-creation handoff names approximate line ranges; verify at edit time).
7. `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — existing test patterns for the preview endpoint. Read 2-3 existing `test_preview_*` methods to understand fixture setup + assertion style before adding new coverage.
8. `tests/e2e/premium/mass-migration-admin.spec.ts` — confirm the post-ifm-7-1 spec shape; the new test appends after ifm-7-1's new tests in the same serial chain.

Verify the Radix Dialog primitive is installed BEFORE prescribing dialog shape:

```bash
ls src/components/ui/dialog.tsx
```

If absent, escalate as a deviation — DO NOT install the primitive yourself.

## Lessons to Apply (read full detail before starting)

Prescribed (from `tasks/index.yaml`):

- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — TypeScript edits inert in browser surface until `npm run build:premium` runs. Evaluator handles the rebuild before Playwright dispatch.

Apply even when not in the prescribed array:

- `portal-container-radix` (weight 2) — Radix Dialog must mount inside `PortalContainerProvider` via the `portalContainer` prop. The scaffold exists from ifm-6-2; thread it through.
- `playwright-spec-multi-layer-assertion-shape` (weight 4) — the new preview test pairs Layer 1 (dialog opens + iframe content) with Layer 2 (fragment endpoint POST response shape).
- `wp-cross-plugin-hook-contract` (weight 3) — relevant because the fragment endpoint lives in the FREE plugin (`wp-component-editor`) but is invoked from PREMIUM (`wp-component-editor-pro`). The cross-plugin direction is premium-imports-free (acceptable per the lesson and per assumption A4 in spec.md).

Universal lessons (auto-loaded): `test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`.

## Predecessor Output

Read `generator/predecessor-output.md` for the full briefing. Headline contracts:

- **Fragment endpoint**: `POST /wce-preview/{postId}/fragments` accepts `{ sections: [{ id, templatePath, values }] }` and returns `{ fragments: { [id]: html } }`. Always HTTP 200; missing/disallowed templates produce styled red error divs (class `wce-preview-error`) in the response. Requires `X-WP-Nonce: <wp_rest>` header and `edit_post` capability for the postId.
- **PendingChange extension (server-side)**: ifm-6-1's PendingChange does NOT carry `templatePath` / `sectionId` / `proposedValues`. ifm-7-2 extends `RestController::buildPendingChange` to include them. The `proposedValues` is the section's full value map after the rule's transform (move OR delete) is applied — without writing.
- **Component file path**: `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` (NOT `src/premium/`).
- **Radix Dialog**: verify installed before consuming. If absent, escalate.
- **Iframe rendering**: choose strategy (srcdoc / document.write / blob URL); document the choice. Approach 1 (srcdoc) is the likely starting point.
- **Delete-rule preview**: choose Option A (banner: "Preview shows the section with `<pathFrom>` removed") or Option B (disable button for delete rules). Document.

## What to Build

### 1. `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`

A React Dialog component. Props:

```typescript
export interface MassMigrationPreviewDialogProps {
  change: PendingChange | null              // null = closed; non-null = open with this change
  portalContainer: HTMLElement | undefined
  onClose: () => void
}
```

Behaviour:

- When `change` is `null`, render nothing (dialog closed).
- When `change` is non-null, render the Radix Dialog (or custom modal fallback) inside the portalContainer. The dialog contains: a title row (post title + rule description); a banner row (conditional — see below); an iframe row; a close button.
- On open (effect on `change` becoming non-null), POST to `/wce-preview/{change.postId}/fragments` with:
  ```json
  {
    "sections": [
      { "id": change.sectionId, "templatePath": change.templatePath, "values": change.proposedValues }
    ]
  }
  ```
  Read nonce + restRoot from `wcpMassMigration` global. Use `wp.apiFetch` if it supports the `/wce-preview/` namespace; otherwise raw `fetch` with `X-WP-Nonce`.
- On response, render the fragment HTML in the iframe using the chosen rendering strategy (srcdoc / document.write / blob URL).
- If the response's fragment HTML contains the `wce-preview-error` class, render a banner above the iframe: "Preview unavailable — template missing or render failed." Render the iframe anyway so the operator sees the error message.
- For `change.proposedShape === 'delete'`, render a banner ABOVE the iframe (in addition to any error banner): "Preview shows the section with `<change.pathFrom>` removed." (Option A; pick B and disable Preview button in MassMigrationPendingChangeList if you choose differently.)
- On close (Dialog's onOpenChange(false), Escape key, click outside), call `onClose()`.

Imports `PendingChange` from `./MassMigrationPage`. Imports Radix Dialog from `@/components/ui/dialog` if installed.

Apply `portal-container-radix` (lesson, weight 2): wrap the Radix Dialog's Portal with `container={portalContainer}` so scoped Tailwind CSS reaches the dialog content.

### 2. `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`

Vitest companion. Mock `wp.apiFetch` (or `fetch`) per the existing pattern. Cover:

- Dialog renders nothing when `change === null`.
- Dialog opens + POSTs to the correct URL with the correct body when `change` is set.
- Successful response: iframe renders containing the fragment HTML.
- Error-fragment response: "Preview unavailable" banner is visible.
- Delete-rule (proposedShape === 'delete'): the pathFrom-removed banner appears (if Option A) — for Option B, this assertion lives in MassMigrationPendingChangeList tests instead.
- `onClose` callback fires on close.

Apply `mock-referential-stability` (lesson, weight 2): mock return values are module-level constants.

### 3. Wire Preview button in `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`

Replace ifm-7-1's no-op onClick with:

```typescript
const [previewChange, setPreviewChange] = useState<PendingChange | null>(null)
// In the Preview button:
<button {...the stable selector from ifm-7-1} onClick={() => setPreviewChange(change)}>Preview</button>
// At the end of the component:
<MassMigrationPreviewDialog
  change={previewChange}
  portalContainer={portalContainer}
  onClose={() => setPreviewChange(null)}
/>
```

If the component does not currently accept a `portalContainer` prop, add it to its props interface and to the parent's pass-through (`MassMigrationPage.tsx`). Read both files BEFORE editing to find the actual state.

For Option B (disable Preview for delete rules), also set the Preview button's `disabled` attribute to `change.proposedShape === 'delete'` with an `aria-label` reason. Document the choice.

### 4. Extend `RestController::buildPendingChange` (server-side)

Add three fields to the returned PendingChange array:

- `sectionId`: the section instance id (the runtime id from the post's `_wce_data` section tree).
- `templatePath`: the section's Blade template path (from the section's config — accessible via `$this->configLoader` per ifm-6-1's constructor injection).
- `proposedValues`: the section's values record AFTER applying the rule's transform without writing.

The section-tree walk + sectionId/templatePath resolution lives in `collectPreviewEntriesForPost`. The proposedValues computation reuses the existing path helpers (`pathExistsInArray`, `getValueAtPath`, `setValueAtPath`, `removeValueAtPath` — all private to RestController per ifm-6-1's deviation 3).

For move rules: compute the section's current values, apply the transform (`setValueAtPath` at rule.to → currentValue, `removeValueAtPath` at rule.from) on a COPY. For delete rules: `removeValueAtPath` at rule.from on a COPY. Return the copy as proposedValues. Do NOT write anything.

Apply the `handoff-runtime-read` lesson (weight 5): the line numbers named in the predecessor-output / integration-sites files are advisory; read `RestController.php` directly to find the actual splice points.

### 5. Extend `RestEndpointsTest.php` (PHPUnit coverage)

Add PHPUnit assertions that the three new fields are present in the PendingChange JSON shape:

- For move rules: `sectionId` is non-empty; `templatePath` is non-empty and matches the section's configured path; `proposedValues` contains the new key (rule.to) with the moved value AND does NOT contain the old key (rule.from).
- For delete rules: `proposedValues` does NOT contain the source key (rule.from).

Either modify an existing `test_preview_*` method or add a new method (e.g., `test_preview_returns_extended_fields_for_move_rule` + `test_preview_returns_extended_fields_for_delete_rule`). Generator's choice; document. Mirror the existing fixture-setup pattern (read 2-3 existing methods first).

### 6. Update `wcpMassMigration` global (conditional — only for Approach 1 / srcdoc with stylesheet injection)

If you choose the srcdoc rendering strategy AND need the theme stylesheet URL for visual fidelity, extend `enqueueMassMigrationAssets` in `AdminPages.php`:

```php
'themeStylesheetUrl' => wp_get_theme()->get_stylesheet_uri(),
```

And update the component's TypeScript declaration of the `wcpMassMigration` global to include the new key. Skip if you choose Approach 2 (document.write) or Approach 3 (blob URL).

### 7. Extend `tests/e2e/premium/mass-migration-admin.spec.ts`

Append one or two new tests after ifm-7-1's tests. Apply multi-layer:

**Happy-path test**:
1. Fixture setup: create a test post with stored `_wce_data` on the rule's source path (use the same WP-CLI pattern as ifm-7-1's tests).
2. Navigate to the admin page; submit `mass-migration-test` scope.
3. Click the Preview button on the test post's row.
4. **Layer 1**: assert the Radix Dialog opens; assert the iframe is present; assert the iframe contains expected substring from the fragment HTML (e.g., the proposed value).
5. **Layer 2**: in parallel (or after), `page.request.post` against `/wce-preview/<postId>/fragments` with the body the dialog would construct; assert response status 200 + `fragments` keyed by sectionId + fragment HTML is non-empty + does NOT contain `wce-preview-error`.
6. Teardown via `try/finally`.

**(Optional) Error-fragment test**: trigger a bad templatePath case; assert the "Preview unavailable" banner renders + the iframe still shows the styled error div. Skip if fixture is intractable; document.

Apply `playwright-spec-multi-layer-assertion-shape` contract-shift refresh: no `if (count > 0)` fallthrough.

## Decision Points (require runtime judgement)

The generator picks and documents each in deviation:

1. **Iframe rendering strategy**: srcdoc / document.write / blob URL. Approach 1 (srcdoc) is the suggested starting point.
2. **Delete-rule preview behaviour**: Option A (banner above iframe) or Option B (disable button). Option A is preferred.
3. **`wp.apiFetch` vs raw `fetch`** for the fragment endpoint call. `wp.apiFetch` typically routes through `/wp-json/`; the fragment endpoint is at `/wce-preview/` (custom rewrite). Test which works; document.
4. **Theme stylesheet URL extension** (conditional on Approach 1 if you need it for fidelity).
5. **`portalContainer` prop threading** through MassMigrationPendingChangeList (likely added in this task if ifm-7-1 didn't anticipate it).
6. **PendingChange extension test split** (one combined test method or two separate move/delete methods).

Each decision is reasonable; the generator picks the option that fits the codebase patterns and documents the choice. Surprising choices (e.g., installing a Radix primitive that wasn't installed, choosing blob URL when srcdoc would work) are deviations requiring explicit rationale.

## Output Format

When finished, write `handoffs/generator-result.md` following `templates/handoff/generator-result.md`. Capture:

1. **What was implemented** — the dialog component, the server-side PendingChange extension, the PHPUnit coverage, the Playwright test, the Preview button wiring.
2. **Files changed** — every file path with a one-line description.
3. **Deviations** — every decision point above + any other deviations. Apply the cross-language deviation shapes from `templates/documentation/deviation.md` where relevant.
4. **Lessons applied** — for each lesson (bundle-rebuild-precondition, portal-container-radix, playwright-spec-multi-layer-assertion-shape, wp-cross-plugin-hook-contract) and the universals, describe how the lesson influenced specific decisions.

Then write `handoffs/process-reflection-generator.md` per `templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.

## Boundaries

- You do not run tests or validation checks. The evaluator handles that.
- You do not write progress entries or update task status. The documentation step handles that.
- You do not run `git add`, `git commit`, `git push`, or any state-changing git command.
- You do not spawn sub-agents.
- You do not install npm packages. If a Radix primitive is missing, escalate as a deviation — do not `npm install` or run shadcn CLI.
