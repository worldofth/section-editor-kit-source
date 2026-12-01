# Integration Sites — ifm-7-2

Exact file paths, splice points, and component-tree references for ifm-7-2's deliverables. Two integration boundaries: React component + REST handler extension. Walk both before threading.

## New file to create

### `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`

Radix Dialog component that renders an iframe of the proposed post-migration section. Receives:

```typescript
export interface MassMigrationPreviewDialogProps {
  change: PendingChange | null          // null = dialog closed; non-null = dialog open with this change
  portalContainer: HTMLElement | undefined
  onClose: () => void
}
```

When `change` is non-null, the dialog opens and POSTs to `/wce-preview/{change.postId}/fragments` with:

```json
{
  "sections": [
    { "id": change.sectionId, "templatePath": change.templatePath, "values": change.proposedValues }
  ]
}
```

Renders the response's fragment HTML in an iframe (per the chosen rendering strategy — see predecessor-output.md "Iframe rendering strategy"). If the fragment HTML contains the `wce-preview-error` class, render a "Preview unavailable — template missing or render failed" banner above the iframe (but still render the iframe so the operator sees the error message).

For delete rules (proposedShape === 'delete'), render a banner above the iframe:
```
"Preview shows the section with `<pathFrom>` removed."
```

(Per predecessor-output.md "Delete-rule preview behaviour" — Option A is preferred; Option B disables the button entirely and is acceptable; document the choice.)

Imports `PendingChange` from the existing `./MassMigrationPage` exports (do NOT re-declare). Reads the nonce + restRoot from the `wcpMassMigration` global if needed (the dialog's POST uses `wp.apiFetch` if possible; if `wp.apiFetch` does not support the `/wce-preview/` namespace prefix correctly, fall back to a raw `fetch` with the X-WP-Nonce header — document the choice).

### `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`

Vitest companion. Mirror the existing test patterns. Cover at minimum:

- Dialog renders nothing when `change === null`.
- Dialog opens when `change` is set; POSTs to `/wce-preview/{postId}/fragments` with the correct body shape.
- Successful response renders an iframe whose contentDocument (or srcdoc) contains the fragment HTML.
- Error-fragment response (HTML containing `wce-preview-error`) renders the "Preview unavailable" banner.
- Delete-rule render shows the `pathFrom`-removed banner (if Option A) or the Preview button is disabled in the parent (if Option B — assertion lives in MassMigrationPendingChangeList tests).
- `onClose` fires when the dialog's close button is clicked.

Apply `mock-referential-stability` (lesson, weight 2) — mocks of `wp.apiFetch` or `fetch` are module-level constants.

## Files to modify

### `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` (delivered by ifm-7-1)

Wire the Preview button's onClick handler. Replace the no-op (per ifm-7-1's placeholder contract) with:

```typescript
const [previewChange, setPreviewChange] = useState<PendingChange | null>(null)
// ...
<button onClick={() => setPreviewChange(change)}>Preview</button>
// At the bottom of the component:
<MassMigrationPreviewDialog
  change={previewChange}
  portalContainer={portalContainer}
  onClose={() => setPreviewChange(null)}
/>
```

The `portalContainer` prop must thread from MassMigrationPage → MassMigrationPendingChangeList → MassMigrationPreviewDialog. If ifm-7-1 did not thread `portalContainer` through MassMigrationPendingChangeList, ifm-7-2 adds the prop. Read the file at edit time to confirm.

Read the file BEFORE editing to find the actual selector ifm-7-1 used for the Preview button (`aria-label`, `data-action`, or another stable attribute). Use the same selector in the Playwright test.

### `src/admin/mass-migration/MassMigrationPage.tsx`

If `portalContainer` is not already passed to `MassMigrationPendingChangeList`, add it. The component-tree threading is:

- `main.tsx` already passes `portalContainer` to `MassMigrationPage` (verify).
- `MassMigrationPage` receives `portalContainer` and may or may not currently pass it to children. Add the prop pass-through if missing.
- `MassMigrationPendingChangeList` receives `portalContainer` (added in this task if not already there) and passes it to `MassMigrationPreviewDialog`.

The threading is shallow — three files, two prop assignments. Per react-component.md's "Walk the actual component tree before threading props" discipline, read each file BEFORE editing to confirm the current state.

### `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

Extend the PendingChange shape per "PendingChange — server-side extension" in predecessor-output.md. Three new fields: `sectionId`, `templatePath`, `proposedValues`.

Splice points (verify at edit time):

1. `buildPendingChange` private method (around line 1700+ per ifm-6-1's deviation 3) — extend the returned array to include the three new fields.
2. `collectPreviewEntriesForPost` (also around line 1700+) — extend the section-tree walk to surface sectionId and templatePath at the per-section level (currently the walk produces PendingChanges keyed by pathFrom — needs additional context propagation).
3. The transform-without-write computation: for move rules, compose existing `getValueAtPath` + `setValueAtPath` + `removeValueAtPath` helpers to produce `proposedValues`. For delete rules, just `removeValueAtPath`. No new helpers needed.

Read `RestController.php` to identify the actual current line numbers for these methods. The `tasks/index.yaml` and ifm-6-1's task-creation-result name approximate ranges but they shift as the file evolves.

### `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`

Extend PHPUnit coverage. Either:

- Modify the existing `test_preview_move_rule_returns_correct_shape` (or equivalent) to assert the three new fields.
- Add a new test method `test_preview_extension_carries_section_id_template_path_proposed_values` (or similar — name it descriptively).

For move rules, assert `proposedValues` has the new key set to the old value's data AND the old key absent. For delete rules, assert `proposedValues` has the source field absent.

The PHPUnit test file lives at `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` and follows the existing test method pattern. Read existing methods to understand the fixture setup, request shape, and assertion style before adding the new test.

### `tests/e2e/premium/mass-migration-admin.spec.ts`

Append one (or two) new test(s) after ifm-7-1's new tests. Apply the multi-layer assertion shape (predecessor-output.md "Multi-layer assertion shape for the new test"):

**Happy-path test**: setup a test post on `mass-migration-test` scope; navigate; click Preview on a move-rule row; Layer 1 assert dialog opens + iframe contains fragment HTML; Layer 2 `page.request.post` against the fragment endpoint asserts the response shape; teardown via `try/finally`.

**(Optional) Error-fragment test**: trigger a bad-templatePath case (either via a fixture section whose template the theme does not provide, or by directly POSTing to the fragment endpoint with a bad templatePath and asserting the dialog handles the wce-preview-error response). The error test is valuable — surfaces regressions in the "Preview unavailable" UX — but may be skipped if fixture setup is intractable; document if skipped.

Spec hygiene: same `try/finally` fixture isolation as ifm-7-1; same `mass-migration-test` fixture handle (the Bootstrap.php fix from ifm-6-review M4 makes the fixture redirect work).

## Theme stylesheet URL (if Approach 1 / srcdoc is chosen)

The iframe srcdoc needs the theme's stylesheet URL to render the fragment with correct typography + spacing. The current `wcpMassMigration` global does NOT carry the stylesheet URL.

Add it in `enqueueMassMigrationAssets`:

```php
wp_localize_script('wcepro-mass-migration-admin', 'wcpMassMigration', [
    'restRoot' => rest_url('wce/v1/'),
    'nonce' => wp_create_nonce('wp_rest'),
    'adminUrl' => admin_url(),
    'themeStylesheetUrl' => wp_get_theme()->get_stylesheet_uri(),  // <- new
]);
```

The component reads `window.wcpMassMigration.themeStylesheetUrl` and injects `<link rel="stylesheet" href="...">` at the top of the srcdoc string.

This adds one line to PHP + one line to the global type declaration. Skip if the generator chooses Approach 2 (document.write — can write the link tag directly) or Approach 3 (blob URL — can compose the full document).

## Free-build leak audit

Mass migration is premium-only. The new file `MassMigrationPreviewDialog.tsx` must not appear in any free build chunk. The free build's entry list excludes `massMigrationAdmin` (gated on `!isFreeBuild()` in vite.config.ts line ~103-108). If imports are clean, the free build does not include it. The evaluator runs `rg -F MassMigrationPreviewDialog site/web/app/plugins/wp-component-editor/dist/assets/*.js` and expects zero hits.

## Bundle entry confirmation

Like ifm-7-1, no `vite.config.ts` change required. The new component is imported by `MassMigrationPendingChangeList.tsx` which is imported by `MassMigrationPage.tsx` which is imported by `src/admin/mass-migration/main.tsx`. Vite bundles transitively.

## Radix Dialog primitive verification

BEFORE writing any Dialog import, run:

```bash
ls src/components/ui/dialog.tsx
```

If absent, escalate as a deviation — DO NOT install the primitive yourself. Phase 4 (ifm-4-2) installed Radix Select; Phase 2 (ifm-2-1) explicitly did NOT install AlertDialog and used the inline pattern. Dialog's status must be confirmed before consuming.

If Dialog is installed, read `src/components/ui/dialog.tsx` to see the exact export shape (named exports, default exports, sub-components like DialogTrigger / DialogContent / DialogClose). The shadcn shape is typically:

```typescript
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog'
```

— but verify against the actual file.

## What ifm-7-review inherits

ifm-7-review (the next task in Phase 7) will:

- Run the phase review against all three Phase 7 tasks (ifm-7-1 + ifm-7-2 + itself).
- Walk the assumption validation log for A5 — Phase 7's combined evidence supports a status update (Confirmed / Refined / Invalidated / Pending).
- Validate the multi-layer assertion shape was applied consistently across both ifm-7-1 and ifm-7-2 Playwright tests.
- Assess the iframe rendering strategy decision against typical themes.
- Surface any cross-task drift between the new four-action row UI and the dialog (e.g., does the dialog re-fetch preview on close? does Apply work correctly after Preview shows the proposed shape?).

ifm-7-2's deliverable is complete when the dialog opens, the iframe renders the proposed section (or the styled error fragment in the missing-template case), Layer 1 + Layer 2 + (optional) Layer 3 tests pass, and the PHPUnit coverage extension confirms the new PendingChange fields land correctly.
