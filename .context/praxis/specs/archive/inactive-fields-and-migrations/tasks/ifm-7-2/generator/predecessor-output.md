# Predecessor Output — ifm-7-2

This file freezes the actual contracts ifm-7-2 must integrate against: the fragment endpoint (PreviewController.php), ifm-7-1's Preview button placeholder, ifm-6-1's PendingChange shape (and the pre-pinned server-side extension), and the Radix Dialog primitive.

## Filepath convention

New component: `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` (+ co-located `.test.tsx`). NOT `src/premium/`. The convention was established by ifm-6-2 and confirmed by ifm-7-1.

## Fragment endpoint — verbatim contract

From `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`. The endpoint is the canonical preview-popup primitive — no endpoint changes; we only call it from a new React component.

### URL pattern

```
POST /wce-preview/{postId}/fragments
```

`{postId}` is the post the section belongs to. The rewrite pattern (line 7-8):

```php
private const REWRITE_PATTERN = 'wce-preview/(\d+)/(full|fragments)';
private const REWRITE_REDIRECT = 'index.php?wce_preview_post_id=$matches[1]&wce_preview_mode=$matches[2]';
```

### Auth (line 56-65)

```php
$nonce = $this->getNonceHeader();
if (!wp_verify_nonce($nonce, 'wp_rest')) {
    $this->sendHeader('Content-Type: application/json; charset=utf-8');
    status_header(403);
    echo json_encode(['error' => 'Invalid nonce']);
    $this->terminate();
}

if (!current_user_can('edit_post', $postId)) {
    $this->sendHeader('Content-Type: application/json; charset=utf-8');
    status_header(403);
    echo json_encode(['error' => 'Insufficient permissions']);
    $this->terminate();
}
```

- Nonce required: `X-WP-Nonce: <wp_rest nonce>` header.
- Capability required: `edit_post` for the target `postId`.

The Mass Migration admin's nonce (`wcpMassMigration.nonce`) is a `wp_rest` nonce — same nonce can be reused for fragment endpoint calls.

### Request body (line 81-90 — fragments mode)

```php
$mode = get_query_var('wce_preview_mode', 'full');

if ($mode === 'fragments') {
    if (!array_key_exists('sections', $data)) {
        $this->sendHeader('Content-Type: application/json; charset=utf-8');
        status_header(400);
        echo json_encode(['error' => 'Invalid request body: sections array required']);
        $this->terminate();
    }
    $this->renderFragments($postId, $data['sections']);
}
```

Body shape:

```json
{
  "sections": [
    { "id": "<string>", "templatePath": "<string>", "values": { /* Record<string, unknown> */ } }
  ]
}
```

`id` is the section instance id (a string — the section's runtime identifier in the post's value tree). `templatePath` is the path to the Blade template (e.g., `blocks/hero/hero.blade.php` — relative to the theme's resources/views/). `values` is the field-name → value map the template renders against.

### Response body (line 244-247)

```php
echo json_encode([
    'fragments' => $fragments,
]);
```

Shape:

```json
{ "fragments": { "<sectionId>": "<rendered html>" } }
```

The response is keyed by section id (one entry per `sections[]` request item).

### Error fragment HTML (line 223-241)

The endpoint returns HTTP 200 ALWAYS. Missing / disallowed templates produce styled red error divs in the response:

```html
<div data-section-id="<id>" class="wce-preview-error"
     style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">
  Disallowed template path "<path>"
</div>
```

Or:

```html
<div data-section-id="<id>" class="wce-preview-error"
     style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">
  Template render failed
</div>
```

These appear visually as boxed red error messages in the iframe — readable, not blank. The popup wrapper must NOT treat HTTP 200 as success-shape; it must inspect the response fragments for the `wce-preview-error` class and render a "Preview unavailable — template missing" banner above the iframe accordingly.

### Empty-id-or-templatePath behaviour (line 219-221)

```php
if (empty($id) || empty($templatePath)) {
    continue;
}
```

Sections with empty id or empty templatePath are silently skipped — they produce no entry in the response. The popup must not send empty fields; pre-validate before POSTing.

## PendingChange — server-side extension (pre-pinned)

ifm-6-1's `PendingChange` does NOT carry the fields the fragment endpoint requires:

```typescript
interface PendingChange {
  postId: number
  postTitle: string
  editUrl: string
  rule: { from: string; to?: string }
  currentValue: unknown
  proposedShape: 'move' | 'delete'
  pathFrom: string
  pathTo?: string
}
```

ifm-7-2 extends this at the server side. The extension adds three fields:

```typescript
interface PendingChange {
  // ... existing fields ...
  sectionId: string               // Section instance id (runtime id, used as iframe key + fragment endpoint section id)
  templatePath: string            // Blade template path relative to theme resources/views/
  proposedValues: Record<string, unknown>  // Section's values with the rule's transform applied (move OR delete) WITHOUT writing
}
```

`proposedValues` is the load-bearing field. It is the section's full value map AFTER the rule's transform — i.e., for a `{from: heading, to: title}` move rule against a section currently `{ heading: 'X', subheading: 'Y' }`, `proposedValues` is `{ title: 'X', subheading: 'Y' }`. For a delete rule, the source field is simply absent from `proposedValues`.

The PHP-side computation reuses the Runner's transform logic. The Runner is a transform-only class (no WP globals, no writes) — invoking its transform path with a single rule and the section's current values produces the proposedValues map. The integration site is `RestController::buildPendingChange` (the private helper that assembles each PendingChange entry).

### Server-side extension implementation (in RestController.php)

`buildPendingChange` currently produces the PendingChange array from `(postId, postTitle, editUrl, rule, currentValue, proposedShape, pathFrom, pathTo?)`. The extension needs:

1. Resolve `sectionId` and `templatePath`: walk the post's `_wce_data` to identify which section the `pathFrom` lives inside; extract its id (the runtime id from the post's section tree) and its templatePath (from the section's config).
2. Compute `proposedValues`: take the section's full values record (the one `pathFrom` lives inside), apply the rule's transform via Runner's path helpers (already private to RestController per ifm-6-1's deviation 3 — the controller has its own copies: `getValueAtPath`, `setValueAtPath`, `removeValueAtPath`, `pathExistsInArray`), produce a new values record. No write.
3. Append the three fields to the returned array.

The section-tree walk is non-trivial: the post's `_wce_data` is a recursive structure. Use `collectPreviewEntriesForPost` (already private to RestController) as the entry point — it already walks the section tree to produce PendingChange candidates; extending it to surface sectionId + templatePath is a small change.

The proposedValues computation is the bigger of the two changes but is bounded: for move rules, set the value at pathTo + remove the value at pathFrom (the rule's transform); for delete rules, remove the value at pathFrom. The existing controller helpers do both already. The generator's job is to compose them at the right point in collectPreviewEntriesForPost.

### PHPUnit coverage

The existing `RestEndpointsTest::test_preview_*` methods (13 methods per ifm-6-1's third deviation) assert the PendingChange JSON shape. Extend at least one test (e.g., `test_preview_move_rule_returns_correct_shape`) to assert the new three fields are present and have correct values for the canonical move-rule case. Add a corresponding test for the delete-rule case to confirm `proposedValues` correctly drops the source field. Two new assertions per test, or one new test method — generator's choice.

## ifm-7-1's Preview button placeholder

The Preview button rendered by `MassMigrationPendingChangeList.tsx` exists in a stable DOM shape ifm-7-2 wires. Per ifm-7-1's integration-sites contract:

- Renders alongside Accept / Delete Value / Manually Edit.
- Either `disabled` or `onClick` is a no-op.
- Has a stable selector: `aria-label="Preview"` or `data-action="preview"` (ifm-7-1's choice; read the file to confirm).

ifm-7-2's job: replace the no-op onClick with `() => openPreviewDialog(change)`. The button is no longer disabled (for move rules). For delete rules see "Delete-rule preview behaviour" below.

## Delete-rule preview behaviour (UX decision)

When `proposedShape === 'delete'`, the preview shows the section with `pathFrom` removed. The render is meaningful (the operator sees the section's appearance without that value), but the visual delta from current may be subtle or invisible (e.g., a missing heading produces a visibly different section; a missing optional CSS-class field may produce no visible change).

Two valid options:

**Option A** — Always allow Preview; show a banner above the iframe naming the removed field:
```
"Preview shows the section with `<pathFrom>` removed."
```

**Option B** — Disable the Preview button for delete rules; tooltip / aria-disabled reason: "Preview not meaningful for delete rules — the section renders unchanged in most cases."

Generator picks A or B and documents in deviation. Option A is preferred (operator can confirm "the section looks fine without this field") but B is acceptable.

## Radix Dialog primitive

Verify installation BEFORE consuming. Per `react-component.md`'s "Confirm primitive availability before prescribing a Radix shape" discipline:

```bash
ls src/components/ui/dialog.tsx
```

If present, import from `@/components/ui/dialog` (or the project's path alias). If absent, escalate as a deviation — do NOT install the shadcn primitive yourself. The fallback is a custom modal using `position: fixed` + the portalContainer prop, but this is a deviation (not a generator-side decision to silently make).

The Phase 4 work (ifm-4-2) installed Radix Select for the migrations editor. Phase 2 (ifm-2-1) did NOT install AlertDialog — it used the inline Check / X confirm pattern instead. Confirming Dialog's installation status is the first thing the generator should check.

### PortalContainerProvider (lesson `portal-container-radix` weight 2)

Radix portalled components (Dialog, Popover, DropdownMenu, Sheet, AlertDialog) must mount inside `PortalContainerProvider`. ifm-6-2 already scaffolded the `portalContainer` prop on `MassMigrationPage`:

```typescript
export interface MassMigrationPageProps {
  portalContainer?: HTMLElement
}
```

`main.tsx` already passes a ref-div to `MassMigrationPage`. ifm-7-2 threads it through MassMigrationPendingChangeList (or MassMigrationPage directly renders the dialog as a sibling of the list) and passes it to the Radix Dialog's `Portal container={portalContainer}` prop.

If the `portalContainer` prop is not currently threaded into MassMigrationPendingChangeList by ifm-7-1, ifm-7-2 adds the prop threading. Read the file to confirm before threading.

## Iframe rendering strategy (runtime discovery)

Three plausible approaches; generator picks one and documents in deviation:

**Approach 1 — `srcdoc`**: set the iframe's `srcdoc` attribute to the fragment HTML directly. Simplest; full styling encapsulation; no XSS surface (the fragment HTML comes from a trusted endpoint requiring `edit_post` cap, and the iframe is sandboxed by default-different-origin within an admin context). The fragment HTML may not be a complete document (just a div) — the iframe renders it bare without the theme's stylesheet. This may produce un-styled output unless the dialog includes the theme stylesheet via `<link>` injected before the fragment.

**Approach 2 — `document.write`**: open the iframe, write the fragment HTML directly into `iframe.contentDocument`. More control over the document head (can inject the theme stylesheet); same security profile as srcdoc. React's strict mode and effect cleanup interact awkwardly with document.write — needs care.

**Approach 3 — Blob URL**: build a complete HTML document as a string, create a Blob, set the iframe's src to a blob URL. Most flexible; most complex; needs blob URL cleanup on unmount.

For the canonical happy path (fragment endpoint returns rendered section HTML), Approach 1 (srcdoc) with an injected `<link rel="stylesheet" href="<theme-stylesheet-url>">` at the top of the srcdoc string is likely the right starting point. The generator may discover Approach 1's styling fidelity is insufficient and escalate to Approach 2 or 3 — that's a documented deviation, not a failure.

The theme stylesheet URL is reachable via `wp_get_theme()->get_stylesheet_uri()` PHP-side, surfaced to JS via the `wcpMassMigration` global if needed. The current global does NOT carry a stylesheet URL — adding it is a small enqueueMassMigrationAssets edit. Document this if the generator chooses Approach 1.

## Multi-layer assertion shape for the new test (lesson `playwright-spec-multi-layer-assertion-shape` weight 4)

The new Playwright test in `tests/e2e/premium/mass-migration-admin.spec.ts`:

**Layer 1**: click Preview on a row; assert the Radix Dialog opens; assert the iframe is present; assert the iframe's contentDocument (or srcdoc) contains an expected substring from the fragment HTML (e.g., the proposed value, a section data-attribute, or an element from the section's template).

**Layer 2**: in parallel with the click (or after), `page.request.post` against `/wce-preview/<postId>/fragments` with the same body shape the dialog constructs; assert the response status is 200; assert the response JSON has `fragments` keyed by the section id; assert the fragment HTML for that key is non-empty AND does NOT contain `wce-preview-error` class (the happy path — the fixture has a valid template).

**Layer 3 (optional but recommended)**: a second test variant that exercises the error-fragment branch — submit a request with a deliberately bad templatePath (or use a section whose template doesn't exist in the fixture theme); assert the response status is still 200; assert the response contains the `wce-preview-error` class; assert the dialog shows the "Preview unavailable" banner.

The error-branch test is what catches regressions in the error-fragment UX (if the dialog mishandles the styled error div and renders a blank iframe, the test fails — exactly what the lesson is for).

## What ifm-7-review will look at

The phase review will assess:

- Is the Preview button reachable and does it produce a meaningful render for both move and delete rules?
- Is the error-fragment UX clearly informational (not appearing broken)?
- Did the server-side PendingChange extension land cleanly with PHPUnit coverage?
- Did the iframe rendering strategy work for typical themes? (visual judgement — the review may surface a recommendation to switch strategies even if the chosen approach passes tests)
- Is the assumption A5 status now decidable? (Manually Edit, not Preview, is A5's subject — but Phase 7's combined evidence is what closes A5)
