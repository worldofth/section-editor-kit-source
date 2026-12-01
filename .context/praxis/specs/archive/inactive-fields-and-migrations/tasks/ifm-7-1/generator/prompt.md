# Generator — ifm-7-1: PendingChange list UI (Accept / Delete Value / Manually Edit per-row actions)

You are a generator implementing a new React component that replaces the existing single-Apply scaffold in the Mass Migration admin page with a four-action per-row UI. Your output is a new `.tsx` component, its Vitest companion, a refactor of `MassMigrationPage.tsx`, and a refresh of the existing Playwright spec.

## Working Directory

`/data/projects/wp-component-editor/`

All file operations and Bash commands operate against this absolute path. Substitute it for any `{working-directory}` token you encounter.

## Read These Files First

Read in this order before making any edits:

1. `generator/predecessor-output.md` (in this task folder) — the actual public-API surface produced by ifm-6-1 / 6-2 / 6-3, the filepath correction, the verbatim quote of the current row JSX you are replacing, and the refactors-replace boundary.
2. `generator/integration-sites.md` (in this task folder) — exact splice points, the component tree, the CSS class name registry, and the ifm-7-2 hand-off.
3. `src/admin/mass-migration/MassMigrationPage.tsx` — the host. Identify the actual current line numbers for the splice points; the integration-sites file's line numbers are advisory.
4. `src/admin/mass-migration/MassMigrationPage.test.tsx` — Vitest pattern to mirror.
5. `tests/e2e/premium/mass-migration-admin.spec.ts` — Playwright spec to extend.
6. `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (lines around `handleMigrationsApply`) — confirm the `value_override` field is accepted at the server side and that the response shape matches the predecessor-output.md quote.

Do NOT trust the project-plan's filepath claim of `src/premium/MassMigrationPendingChangeList.tsx`. The correct path is `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` per the codebase convention established by ifm-6-2.

## Lessons to Apply (read full detail before starting)

Prescribed (from `tasks/index.yaml`):

- `playwright-spec-multi-layer-assertion-shape` (weight 4) — every save-path Playwright test must pair Layer 1 UI assertion with an unconditional Layer 2 readback. The contract-shift refresh sub-clause applies: Test 4's existing `if (applyCount > 0)` pass-by-fallthrough is the explicit anti-pattern; refresh it in lockstep with the new four-action surface.
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) — if a Layer 2 readback assertion fails and the test environment is known-correct, the failure IS production-code evidence; fix the bug in scope rather than skipping the assertion.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — TypeScript edits are inert in the browser surface until `npm run build:premium` runs. The evaluator dispatches the Playwright suite after a rebuild; you do not need to run the build yourself, but be aware that any test you write against the new component is exercised against the rebuilt bundle.

Apply even when not in the prescribed array:

- `refactors-replace` (weight 3) — the Accept action **replaces** the existing single-Apply button; you must remove the old scaffold from MassMigrationPage.tsx, not leave it alongside the new four-action row. The cross-task contract-shift extension applies because ifm-6-2's single-Apply was scaffolding for a Phase-7-not-yet-shipped surface.
- `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) — consumer-side cleanup of `.wce-mass-migration__applied` (relocated, not removed — the selector stays for Layer 1 stability), `handleApplyRow`, and `rowApplyStates`.

Universal lessons (auto-loaded): `test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`.

## Predecessor Output

Read `generator/predecessor-output.md` for the full briefing. Headline contracts:

- **REST**: `POST /wce/v1/migrations/apply` accepts `{ post_id, rule, scope, value_override }` and returns `{ applied: true, post_id, revision_id, failures }`. `value_override: null` means "use the rule's default transform"; any other value writes that exact value at `pathTo`.
- **Component file path**: `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` (NOT `src/premium/...`).
- **Interface imports**: `PendingChange`, `ApplyResponse` are exported from `./MassMigrationPage`. Import them; don't re-declare.
- **Action wiring**:
  - Accept → POST with rule unchanged, `value_override: null`.
  - Delete Value → POST with rule rewritten to `{ from: rule.from, delete: true }`, `value_override: null`.
  - Manually Edit → POST with rule unchanged, `value_override` set to the operator-supplied value.
- **Preview button (4th action)**: render as a disabled placeholder or no-op; ifm-7-2 wires it.

## What to Build

### 1. `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`

A new React component that renders the pending-changes table body. Replaces the inline row mapping in MassMigrationPage.tsx (currently at lines ~485-538). Owns per-row state for all four actions.

**Per-row layout**:

- Post (link to editUrl) | Rule (from → to or `delete`) | Current Value (truncated, code-styled) | Shape (move / delete) | Actions (four buttons or button group) | Status (post-action indicator).

The four action buttons in the Actions column:

- **Accept** (replaces the existing single "Apply" button — same label OK, or "Accept" if you prefer; document the choice).
- **Delete Value** — calls apply with rule rewritten to `{ from: rule.from, delete: true }`.
- **Manually Edit** — opens an inline editor (input shape chosen by `typeof change.currentValue`).
- **Preview** — placeholder; renders as `disabled` or as a button whose onClick is a TODO no-op. Document that ifm-7-2 wires it.

**Per-row state machine**: each row tracks its own action state (`idle`, `editing` (manually-edit affordance is open), `submitting`, `applied`, `deleted`, `edited`, `error`). The single-Apply `rowApplyStates: Record<string, RowApplyStatus>` map relocates here, or is replaced with a per-action discriminated state — generator's choice; document it.

**Status indicators** (Layer 1 selectors — keep stable for Playwright):

- Accept success → `<span className="wce-mass-migration__applied">Applied</span>`
- Delete Value success → `<span className="wce-mass-migration__deleted">Deleted</span>`
- Manually Edit success → `<span className="wce-mass-migration__edited">Edited</span>`
- Any error → `<span className="wce-mass-migration__action-error">{message}</span>`

**Manually Edit affordance** — best-effort type detection by source value's runtime shape:

| `typeof currentValue` | Input affordance                                            |
|-----------------------|-------------------------------------------------------------|
| `'string'`            | `<input type="text">`                                       |
| `'number'`            | `<input type="number">`                                     |
| `'boolean'`           | `<input type="checkbox">`                                   |
| `'object'` (incl. arrays, excl. null) | `<textarea>` with `JSON.stringify(currentValue, null, 2)` initial value; parsed on submit |
| Other / `null`        | `<input type="text">` fallback                              |

JSON parse failure on textarea submit → render an inline error message inside the editor (do NOT call `wp.apiFetch`). The affordance has Submit and Cancel buttons; Cancel returns the row to `idle`.

**Wire**: use `wp.apiFetch` for the actual POST (mirror MassMigrationPage.tsx's existing `handleApplyRow` shape). Declare the `wp` global with the same shape MassMigrationPage uses, or import a shared declaration if you choose to extract one (extraction is optional; document if you do).

**Props**:

```typescript
export interface MassMigrationPendingChangeListProps {
  changes: PendingChange[]
  scope: string                                            // e.g. "section:hero"
  onApplied?: (postId: number, pathFrom: string) => void   // optional callback for parent refresh
}
```

Decide whether the parent refetches preview after each action or whether the component optimistically removes the row from its local state. Both are acceptable; the choice affects Layer 2 assertion timing in the Playwright spec — document it.

### 2. `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx`

Vitest companion. Mirror MassMigrationPage.test.tsx's setup (read it first). Cover at minimum:

- All four action buttons render per row.
- Accept calls `wp.apiFetch` with `{ post_id, rule, scope, value_override: null }`.
- Delete Value calls `wp.apiFetch` with the rule rewritten to `{ from, delete: true }`.
- Manually Edit click opens the inline editor; submitting calls `wp.apiFetch` with `value_override` populated.
- Each of the five `typeof currentValue` branches renders the correct input affordance.
- Textarea-JSON parse failure renders the inline error and does NOT call `wp.apiFetch`.
- Successful Accept renders `.wce-mass-migration__applied`; Delete renders `.wce-mass-migration__deleted`; Edit renders `.wce-mass-migration__edited`.
- The Preview button renders but does NOT call `wp.apiFetch` (it's a placeholder).

Apply `mock-referential-stability` (lesson, weight 2): mock return values are module-level constants, not inline objects.

### 3. Refactor `src/admin/mass-migration/MassMigrationPage.tsx`

Surgical edits per `generator/integration-sites.md`:

- Replace the inline row mapping (lines ~485-538) with `<MassMigrationPendingChangeList changes={previewState.data.pending_changes} scope={scope} onApplied={refreshPreview} />` (or whatever onApplied wiring you choose).
- Remove `RowApplyStatus` type (line ~157-163) — relocated to the new component.
- Remove `rowApplyStates` state hook (line ~194) and its reset in `handlePreviewSubmit` (line ~262).
- Remove `handleApplyRow` (lines ~267-296) — its logic moves into the new component.
- Adjust `<thead>` columns (lines ~474-483) to match the new column layout.
- Construct `scope` once and thread it as a prop, or let the new component re-construct it from `submittedScopeType` + `submittedHandle` passed as separate props — generator's choice; document.

Run an explicit predecessor-scaffolding cleanup sweep after edits:

```bash
rg -n 'rowApplyStates|handleApplyRow|RowApplyStatus' src/admin/mass-migration/MassMigrationPage.tsx
```

Expected output: zero hits (or hits that are clearly inside import statements / type re-exports). Surviving scaffold is a finding the evaluator will flag.

### 4. Extend `tests/e2e/premium/mass-migration-admin.spec.ts`

The spec is in `test.describe.configure({ mode: 'serial' })` mode. Append three new tests after Test 4 (Test 4 itself is refreshed in lockstep — see below). Do NOT create a new spec file; do NOT break the serial chain.

#### Test 4 refresh — Accept action (lockstep with contract surface)

Replace Test 4's `if (applyCount > 0) { ... }` with an unconditional Layer 1 + Layer 2 pair:

1. **Fixture setup**: create a test post (call it `acceptTestPostId`) using WP-CLI via `docker exec wce_premium_php_cli wp post create ... --post_status=publish` then `wp post meta update <id> _wce_data '...'` with stored data on the rule's source path (e.g., for `mass-migration-test`'s `{from: heading, to: title}` rule, store `{ heading: 'old value' }` in `_wce_data`).
2. Navigate to admin page; submit `mass-migration-test` scope.
3. Wait for the row corresponding to `acceptTestPostId` to render.
4. **Layer 1**: click the row's Accept button; assert `.wce-mass-migration__applied` appears for that specific row.
5. **Layer 2 (unconditional)**: re-GET `/wce/v1/migrations/preview?section=mass-migration-test`; assert the response's `pending_changes` array no longer contains an entry with `postId === acceptTestPostId`.
6. **Teardown** (`try/finally`): `docker exec wce_premium_php_cli wp post delete <id> --force`. Swallow errors in finally.

#### New Test — Delete Value action

Same shape as the Accept refresh; assert `.wce-mass-migration__deleted` Layer 1; Layer 2 confirms the pending change is gone. Add an additional Layer 2 assertion against the post's `_wce_data` (via `wp post meta get`) confirming the source field was deleted from the stored values.

#### New Test — Manually Edit action

1. Fixture setup as above.
2. Click the Manually Edit button; wait for the inline editor to render.
3. Fill the input with a known custom value (e.g., `"manually-edited-value"`).
4. Submit.
5. **Layer 1**: assert `.wce-mass-migration__edited` indicator renders.
6. **Layer 2 (unconditional)**: re-GET preview; assert the pending change is gone. ALSO `docker exec wce_premium_php_cli wp post meta get <id> _wce_data --format=json | jq -r '.title'` (or equivalent) and assert the value equals `"manually-edited-value"` — verifying the `value_override` reached the post meta.

#### New Test — Preview button placeholder

Assert the Preview button renders, is reachable, and (per the placeholder contract) does NOT open a dialog or fire a REST call. This test exists to pin the ifm-7-1 → ifm-7-2 contract: the Preview button must render in a stable DOM shape that ifm-7-2's diff can hook into.

#### Spec hygiene

- Apply `playwright-spec-multi-layer-assertion-shape` contract-shift refresh: no `if (count > 0)` fallthrough. If your fixture setup fails (e.g., docker exec returns non-zero), let the test fail loudly — do not catch and skip.
- Apply `fixture-isolation-for-round-trip-tests` (lesson, weight 5): each new test creates its own post and tears it down in `try/finally`; never mutate the shipped fixture YAML.
- Apply `docker-exec-container-name-hardcoding-coupling` (lesson, weight 2) — the existing spec hardcodes container names; consistency with that style is acceptable, but if you choose to extract to an env var or helper, do so for ALL new exec calls (don't mix conventions). Document in handoff.

## Predecessor-Scaffolding Cleanup Discipline

After your refactor of `MassMigrationPage.tsx`, run an explicit cleanup audit. Per the `predecessor-scaffolding-cleanup-at-contract-shift` lesson (weight 2):

```bash
# These should return zero hits in MassMigrationPage.tsx (relocated to the new component)
rg -n 'rowApplyStates' src/admin/mass-migration/MassMigrationPage.tsx
rg -n 'handleApplyRow' src/admin/mass-migration/MassMigrationPage.tsx
rg -n 'RowApplyStatus' src/admin/mass-migration/MassMigrationPage.tsx

# This should return zero hits anywhere except in the new component file and the Playwright spec
rg -n "'Apply'" src/admin/mass-migration/
```

If any sweep returns hits in `MassMigrationPage.tsx`, you have left dead scaffolding. Either move the code into the new component or delete it; do not leave the old single-Apply path alive.

The `.wce-mass-migration__applied` class IS allowed to remain — it's the post-Accept indicator that Layer 1 Playwright assertions target. The selector stays stable; the JSX that renders it relocates to the new component.

## Output Format

When finished, write `handoffs/generator-result.md` following `.context/praxis/templates/handoff/generator-result.md`. Capture:

1. **What was implemented** — the new component, the refactor of MassMigrationPage, the test additions, the Playwright spec refresh + extension.
2. **Files changed** — every file path with a one-line description.
3. **Deviations** — any departure from this prompt's spec, including:
   - The chosen state-machine shape (single discriminated state vs per-action discriminated; relocated vs reshaped).
   - The chosen onApplied refresh strategy (refetch preview vs optimistic-remove).
   - Whether the `wp` global declaration was extracted or duplicated.
   - The Manually Edit textarea-JSON fallback for any currentValue shape not in the five-row table.
   - Any deviations from the Playwright spec's serial-mode style.
   - Any predecessor-scaffolding cleanup hits that surprised you (and how you resolved them).
4. **Lessons applied** — for each prescribed lesson (playwright-spec-multi-layer-assertion-shape, regression-net-layer-2-surfaces-real-production-bugs, bundle-rebuild-precondition-for-typescript-regressions) and the two cross-task contract-shift lessons (refactors-replace, predecessor-scaffolding-cleanup-at-contract-shift), describe how the lesson influenced specific decisions in the implementation.

Then write `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit / Read / Bash calls, retries, repeated searches. Do NOT describe what you implemented — that belongs in the result handoff.

## Boundaries

- You do not run tests or validation checks. The evaluator handles that.
- You do not write progress entries or update task status. The documentation step handles that.
- You do not run `git add`, `git commit`, `git push`, or any state-changing git command. The orchestrator handles commits after all agents complete.
- You do not spawn sub-agents. You are a leaf-level specialist.
