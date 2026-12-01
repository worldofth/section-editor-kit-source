# Predecessor Output — ifm-7-1

This file freezes the actual public-API surface produced by the Phase 6 predecessors (ifm-6-1, ifm-6-2, ifm-6-3) so the generator works from reality, not from the plan-prose. Quotes from handoffs are verbatim where marked; everything else is condensed contract.

## Critical filepath correction (load-bearing)

The project-plan named `src/premium/` for Phase 7 components. That directory **does not exist**. ifm-6-2 established the codebase convention as `src/admin/<page-name>/`. The actual files are:

- `src/admin/mass-migration/main.tsx` — ESM entry; mounts `<MassMigrationPage portalContainer={...} />` into `#wce-mass-migration-admin`.
- `src/admin/mass-migration/MassMigrationPage.tsx` — host React island.
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — Vitest companion.

For ifm-7-1 the new component **must** live at:

- `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`
- `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx`

Do **not** create `src/premium/`. Do **not** put the new component anywhere outside `src/admin/mass-migration/`.

## ifm-6-1 — REST endpoints

Three migration routes registered under `/wce/v1` in `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, all gated on `current_user_can('manage_options')`.

### `GET /wce/v1/migrations/preview`

Query string is one of:
- `?section=<handle>`
- `?content-type=<handle>`

Response body:
```json
{
  "pending_changes": [/* PendingChange[] */],
  "failures": [/* PreviewFailure[] */]
}
```

### `POST /wce/v1/migrations/apply`

Request body:
```json
{
  "post_id": 123,
  "rule": { "from": "heading", "to": "title" },         // OR { "from": "heading", "delete": true }
  "scope": "section:hero",                              // OR "content-type:page"
  "value_override": null                                 // OR any value to write at pathTo instead of currentValue (manually-edit path)
}
```

Response body (post-ifm-6-3 contract — see deviation note below):
```json
{
  "applied": true,
  "post_id": 123,
  "revision_id": 456,
  "failures": []
}
```

A non-existent post_id returns HTTP 404 with `rest_migrations_post_no_data`; a real post returns 200 with `applied: true` always (the FR-13 three-step write strategy is non-throwing — per-rule transform failures land in `failures: []`, never in the HTTP status).

### `POST /wce/v1/migrations/apply-all`

Request body: `{ "scope": "section:hero" }`. Response shape:
```json
{
  "scope": "section:hero",
  "processed": 47,
  "failed": 0,
  "results": [
    { "post_id": 123, "applied": true, "revision_id": 456, "failures": [] }
  ]
}
```

### `PendingChange` JSON shape (returned by preview, consumed by ifm-7-1)

```typescript
interface PendingChange {
  postId: number
  postTitle: string
  editUrl: string
  rule: { from: string; to?: string }
  currentValue: unknown               // The source value about to be moved or deleted
  proposedShape: 'move' | 'delete'
  pathFrom: string
  pathTo?: string                     // Omitted (NOT null) for delete rules
}
```

These interfaces are **already exported** from `src/admin/mass-migration/MassMigrationPage.tsx`. Import them; do not re-declare them. The export list is `PendingChange`, `PreviewFailure`, `PreviewResponse`, `ApplyResponse`, `ApplyAllResponse`.

## ifm-6-3 — Apply contract shift (verbatim deviation quote)

ifm-6-3 changed the apply / apply-all response shape. The deviation is reproduced verbatim from `tasks/ifm-6-3/handoffs/generator-result-*.md`:

> **Response shape changes from ifm-6-1:**
>   - `POST /wce/v1/migrations/apply` now returns: `{ applied: bool, post_id: int, revision_id: int|null, failures: [] }` (was `{ preview_only: true, transformed: {...} }`).
>   - `POST /wce/v1/migrations/apply-all` now returns: `{ scope, processed, failed, results: [...] }` without `preview_only` (was included in ifm-6-1).

ifm-6-2 was the consumer at the time of the contract shift; its UI was refreshed in ifm-6-review M2 to surface the new `.wce-mass-migration__applied` indicator. ifm-7-1's new four-action row replaces that single-Apply scaffold (see "Refactors-replace boundary" below).

## ifm-6-2 — React island

### Current row JSX in `MassMigrationPage.tsx` (verbatim, lines ~485-538)

```tsx
{previewState.data.pending_changes.map((change) => {
  const key = `${change.postId}:${change.pathFrom}`
  const rowState: RowApplyStatus = rowApplyStates[key] ?? { status: 'idle' }

  return (
    <tr key={key}>
      <td>
        <a href={change.editUrl} target="_blank" rel="noreferrer">
          {change.postTitle}
        </a>
      </td>
      <td>
        <code>{change.rule.from}</code>
        {' → '}
        {change.rule.to ? <code>{change.rule.to}</code> : <em>delete</em>}
      </td>
      <td>
        <code style={{ wordBreak: 'break-all' }}>
          {typeof change.currentValue === 'string'
            ? change.currentValue.slice(0, 60)
            : JSON.stringify(change.currentValue).slice(0, 60)}
        </code>
      </td>
      <td>{change.proposedShape}</td>
      <td>
        <button
          className="button button-small"
          onClick={() => void handleApplyRow(change)}
          disabled={rowState.status === 'applying' || rowState.status === 'applied'}
        >
          {rowState.status === 'applying' ? 'Applying…' : 'Apply'}
        </button>
      </td>
      <td>
        {rowState.status === 'idle' && null}
        {rowState.status === 'applying' && (
          <span style={{ color: '#888' }}>Applying…</span>
        )}
        {rowState.status === 'applied' && (
          <span
            className="wce-mass-migration__applied"
            style={{ color: '#00a32a', fontWeight: 500 }}
          >
            Applied
          </span>
        )}
        {rowState.status === 'error' && (
          <span style={{ color: '#d63638' }}>{rowState.message}</span>
        )}
      </td>
    </tr>
  )
})}
```

The Action column's single `Apply` button + the Status column's `.wce-mass-migration__applied` cell are **predecessor scaffolding to remove or relocate** when ifm-7-1's four-action row lands. See "Refactors-replace boundary".

### `MassMigrationPage` props + portal container

```typescript
export interface MassMigrationPageProps {
  portalContainer?: HTMLElement
}
```

The `portalContainer` prop is scaffolded but currently unused in ifm-6-2. ifm-7-1 does not need to consume it (no Radix overlays yet — manually-edit is an inline cell editor, not a dialog). ifm-7-2 will consume it for the preview popup.

### Helper functions ifm-7-1 should reuse

`handleApplyRow(change: PendingChange)` (lines ~267-296 in MassMigrationPage.tsx) is the existing apply call. Its body shape:

```typescript
const resp = await wp.apiFetch<ApplyResponse>({
  path: '/wce/v1/migrations/apply',
  method: 'POST',
  data: {
    post_id: change.postId,
    rule: change.rule,
    scope,
    value_override: null,
  },
})
```

The new four-action row's Accept action posts the same payload (Accept = apply the rule's default transform). Delete Value posts with the rule swapped to `{ from, delete: true }`. Manually Edit posts with `value_override` set to the operator-supplied value (and the rule's original shape).

### `wcpMassMigration` global

```javascript
{
  restRoot: '/wce/v1/',
  nonce: '<wp_create_nonce(wp_rest)>',
  adminUrl: '<admin_url()>'
}
```

Read directly by Playwright helpers (`readNonce` / `readRestRoot` in the existing spec). The React island reads nonce automatically via `wp.apiFetch` (no manual injection needed in component code).

### Script-loader-tag `type="module"` injection

Each premium ESM bundle is enqueued with a `script_loader_tag` filter closure in `wp-component-editor-pro.php` that injects `type="module"` and strips `?ver=` from the URL. The handle is `wcepro-mass-migration-admin`. ifm-7-1 does not add a new bundle (the new component is bundled into the existing entry); no enqueue change required.

## ifm-6-3 — Write strategy + scale test

Phase 7's per-row actions all wire through `POST /wce/v1/migrations/apply` which already routes through the FR-13 three-step strategy (revision → meta write → index refresh). ifm-7-1 does NOT add new PHP code. The only requirement is that the React-side action correctly populates the `value_override` field when relevant:

- **Accept**: `value_override: null` (apply rule's default transform — for move rules this writes `currentValue` to `pathTo`; for delete rules this removes the entry).
- **Delete Value**: rewrite the rule client-side to `{ from: rule.from, delete: true }`, `value_override: null` (apply as if delete, regardless of original `to`).
- **Manually Edit**: keep the original rule, set `value_override` to the operator-supplied value. The server applies the override at `pathTo`.

The server-side handling of `value_override` is in ifm-6-1's `handleMigrationsApply` (it accepts the field and substitutes it at write time). ifm-7-1 trusts this contract; no server changes required.

## Refactors-replace boundary (cross-task contract shift)

Per lesson `refactors-replace` (weight 3, cross-task contract-shift extension) and lesson `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2):

The existing single-Apply button + `.wce-mass-migration__applied` cell in MassMigrationPage.tsx are **scaffolding** that ifm-6-2 shipped because the Phase 7 four-action surface had not yet landed. ifm-7-1's deliverable **replaces** that scaffolding; it does not coexist with it. Specifically:

1. The Action column's single `<button>` and its `disabled` / label transitions move into the new `MassMigrationPendingChangeList` component as **one of four actions** (Accept). Do not leave the old `Apply` button hanging while adding three more.
2. The Status column's `rowState` rendering (`Applying…` / `Applied` / error) moves into the new component (one Status column for all four actions). The old per-row state mapping `rowApplyStates: Record<string, RowApplyStatus>` either moves into the new component or is reshaped to key by action (Accept/Delete/Edit) — generator's choice, document the choice in the handoff.
3. `handleApplyRow` (or its replacement) lives in the new component, not in `MassMigrationPage.tsx`. `MassMigrationPage.tsx` retains only the data-flow scaffolding (scope state, preview fetch, Apply All) and renders `<MassMigrationPendingChangeList changes={...} scope={...} onApplied={...} />`.
4. CSS class names: keep `.wce-mass-migration__applied` for the post-Accept indicator so the Playwright Layer 1 selector continues to work after refresh; introduce new class names for delete-value and manually-edit indicators (e.g., `.wce-mass-migration__deleted`, `.wce-mass-migration__edited`).

The evaluator runs a predecessor-scaffolding cleanup audit (per the lesson): a `rg -n "single Apply|handleApplyRow|rowApplyStates" src/admin/mass-migration/MassMigrationPage.tsx` should return either zero hits (clean removal) or hits inside the new component file's import path (relocated). Surviving dead scaffolding in `MassMigrationPage.tsx` is a finding.

## Playwright spec contract (refresh required)

The existing spec at `tests/e2e/premium/mass-migration-admin.spec.ts` is in `test.describe.configure({ mode: 'serial' })` mode (kitchen-sink flavour). ifm-7-1 extends it; do NOT create a new spec file. Refresh required:

### Test 4 — refresh in lockstep (lesson `playwright-spec-multi-layer-assertion-shape` weight 4, contract-shift refresh sub-clause)

Test 4 currently uses `if (applyCount > 0)` as a fixture-conditional fallback. This is the pass-by-fallthrough pattern the lesson explicitly disallows. ifm-7-1's refresh requires:

1. The Layer 1 assertion targets the new four-action row — locate the Accept button (or Delete Value or Manually Edit, depending on the test scenario) using a stable selector NOT based on the single-Apply button's accessible name.
2. The Layer 2 assertion is **unconditional**: after the action fires, re-GET `/wce/v1/migrations/preview?section=mass-migration-test` and assert the pending change is no longer present (count decreased OR the specific `postId:pathFrom` key is absent). The assertion runs regardless of the fixture's pre-test state — the test SETs up the fixture if necessary (creates a post with stored data on the targeted rule's source path) and TEARS it down in `try/finally`.
3. The fixture handle `mass-migration-test` IS usable for Layer 2 assertions against specific rules — ifm-6-review M4 fixed Bootstrap.php to apply the `wpce/theme_directory` filter, so the e2e-fixtures mu-plugin's redirect now reaches migration REST endpoints. The committed fixture at `tests/e2e/fixtures/sections/mass-migration-test.yaml` defines the rule `{from: heading, to: title}`. Use this fixture; do NOT fall back to the real `hero` section.

### New tests for the four actions

Three new tests (one per new action; Accept replaces Test 4's existing assertion). Each test:

1. Sets up a post with stored data on the rule's source path via `wp.request.post` (REST) or WP-CLI through `docker exec wce_premium_php_cli wp ...`.
2. Loads the admin page; submits the scope.
3. Clicks the action button on the row.
4. Layer 1: asserts the post-action indicator renders (Accept → `.wce-mass-migration__applied`; Delete Value → `.wce-mass-migration__deleted`; Manually Edit → an inline editor opens, accepts text, asserts the post-submit indicator).
5. Layer 2 (unconditional): re-GETs preview; asserts the pending change is gone. For Manually Edit specifically, also Layer 2-asserts that `wp_postmeta._wce_data` for the post contains the operator-supplied value at `pathTo` (use `wp.request.get` against a custom test endpoint OR `docker exec wce_premium_php_cli wp post meta get`).
6. Teardown: delete the test post in `try/finally` (swallow errors).

The serial-mode discipline is acceptable here because the existing spec's Tests 1-3 are in the same serial chain; do not break the chain by inserting independent tests mid-flow. Append the three new tests after Test 4 (Accept-replaces-Test-4 case stays in Test 4's slot).

## Manually-edit type detection (best-effort by spec)

The manually-edit affordance opens an inline editor whose input type is chosen based on the source value's runtime shape:

| typeof currentValue | Affordance                                  |
|--------------------|---------------------------------------------|
| `'string'`         | `<input type="text">`                       |
| `'number'`         | `<input type="number">`                     |
| `'boolean'`        | `<input type="checkbox">`                   |
| Array / object     | `<textarea>` showing JSON.stringify, parsed on submit |
| `null` / `'undefined'` | `<input type="text">` (fallback)         |

JSON parse failures on submit → show inline error, do not call the apply endpoint. Document the limitation visibly in the affordance (e.g., placeholder text "Edit as JSON" for the textarea fallback).

This is best-effort by spec design (FR-12 acknowledges the limitation, and assumption A5 is the validation point for whether it's used at all). If the generator discovers a currentValue shape that does not fit any of the above (e.g., a Date instance, a Symbol — both unlikely in pending-change payloads but possible), pick the textarea-JSON fallback and document in deviation.

## Assumption A5 (pending validation)

Spec.md Assumption A5: "Per-change 'manually edit' action is genuinely useful UX" is currently **Pending**. ifm-7-1 ships the affordance; ifm-7-review will assess whether the validation evidence supports confirming, refining, or invalidating. Phase 7 testing is the validation point — the spec's Review Triggers contemplate cutting manually-edit if it adds no test value.

The generator does NOT need to assess A5's outcome; that's the review's job. But the generator MUST land the affordance in a state that supports a clear assessment (the affordance is reachable, exercised by at least one Playwright test, and produces an observable outcome — not a silent no-op or partial implementation).
