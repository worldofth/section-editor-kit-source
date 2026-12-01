# Evaluator Result — cef-7-6: Hidden Field Value Propagation

**Verdict: PASS**

Iteration: 1 of 3

---

## Phase 1 — Mechanical Checks

| Check | Result | Notes |
|---|---|---|
| `npm run type-check` | PASS (exit 0) | Zero errors |
| `npm run lint` | PASS (exit 0) | Zero warnings |
| `npm run test --` | PASS (exit 0) | 1594 tests / 95 files — no regressions |
| `npm run build` | PASS (exit 0) | Built in 2.07s |

---

## Phase 2 — Scope Containment

`git diff --stat HEAD` returned:

```
.../tasks/cef-7-6/handoffs/index.yaml              |  7 +-
src/components/fields/ChildrenField.tsx            |  3 +
src/lib/sectionsDataLayer.test.ts                  | 77 ++++++++++++++++++++++
src/lib/sectionsDataLayer.ts                       | 12 ++++
4 files changed, 98 insertions(+), 1 deletion(-)
```

The prompt's expected scope was `sectionsDataLayer.ts` + `sectionsDataLayer.test.ts`. `ChildrenField.tsx` is a one-scope-extension justified by the call-site sweep: it contains a private `createEmptyValues` implementation (separate from the data-layer one) that feeds `SingleChildrenField`'s auto-create effect. Not fixing it would leave hidden fields inside single-mode children fields unseeded. The change is 3 lines, type-clean, lint-clean, and covered by the existing ChildrenField test suite.

`handoffs/index.yaml` is the orchestrator's tracking file — not a code change.

**Scope containment: PASS with noted deviation.** Deviation is justified and minimal.

---

## Phase 3 — Symmetry Verification

Both sides are present and correct:

**`createEmptyValues` (save/create side) — `sectionsDataLayer.ts`:**
```ts
} else if (field.type === 'hidden') {
  // Hidden fields carry a config-side `value:` that seeds new sections.
  values[field.handle] = field.value ?? ''
} else {
  values[field.handle] = ''
}
```

**`reconcileFields` (load side) — `sectionsDataLayer.ts`:**
```ts
} else if (field.type === 'hidden') {
  // Hidden fields carry a config-side `value:` property that seeds the
  // stored value. Preserve any non-empty stored value (user may override),
  // but migrate pre-fix empty strings to the config value on load.
  if (currentValue !== undefined && currentValue !== '' && currentValue !== null) {
    values[field.handle] = currentValue
  } else {
    values[field.handle] = field.value ?? ''
  }
} else {
  values[field.handle] = currentValue ?? ''
}
```

The asymmetry is intentional and correct:
- `createEmptyValues` unconditionally uses `field.value ?? ''` (no prior user state exists).
- `reconcileFields` preserves non-empty stored values, migrates `undefined`/`null`/`''` to config value.

Migration case: `currentValue !== undefined && currentValue !== '' && currentValue !== null` — the triple-check covers all three "needs migration" states. **Symmetry: PASS.**

---

## Phase 4 — Call-Site Sweep Verification

`rg "createEmptyValues\(" --type ts` returned 7 entries (1 comment in `src/types/index.ts`, 4 in `sectionsDataLayer.ts`, 2 in `ChildrenField.tsx`). All creation paths now route through a `hidden` branch:

| Call site | Status |
|---|---|
| `sectionsDataLayer.ts` — `children` branch (line 446) | Fixed in same data-layer function |
| `sectionsDataLayer.ts` — `tabs` branch (line 458) | Fixed in same data-layer function |
| `sectionsDataLayer.ts` — `createEmptySection` | Calls updated fn |
| `sectionsDataLayer.ts` — `createEmptyNestedSection` | Calls updated fn |
| `ChildrenField.tsx` — private `createEmptyValues` (line 201) | Fixed separately |
| `ChildrenField.tsx` — recursive call within private fn | Covered by same fix |
| `src/types/index.ts` | Comment reference only |

Generator's sweep matched the live codebase exactly. **Call-site sweep: PASS.**

---

## Phase 5 — Test Coverage Verification

All 5 required scenarios plus 1 additional backward-compat test on the reconcile side are present. All assertions use `.toBe()` with specific literal strings.

| Required scenario | Test name | Present |
|---|---|---|
| createEmptyValues: hidden + `value:` → config value | `should seed stored value from config value: when present` | YES |
| createEmptyValues: hidden without `value:` → `''` | `should store empty string when hidden field has no config value (backward compat)` | YES |
| reconcileFields: hidden + no stored value → config value | `should use config value when no stored value exists (new section)` | YES |
| reconcileFields: hidden + empty stored value → migrates | `should use config value when stored value is empty string (pre-fix migration)` | YES |
| reconcileFields: hidden + populated → preserves | `should preserve non-empty stored value (user override case)` | YES |
| reconcileFields: hidden + no `value:` + no stored → `''` (bonus) | `should store empty string when hidden field has no config value and no stored value` | YES (bonus) |

148 total tests in `sectionsDataLayer.test.ts` (was 139 before — 9 new tests). **Test coverage: PASS.**

---

## Phase 6 — Browser Validation

### Pre-flight

WordPress is accessible at `https://wp-component-editor.dev.tom-hopkins.com`. Docker containers running.

### Scenario A — New section gets the config value

1. Created page "cef-7-6 Evaluator Headline Check" via WP admin.
2. Added a kitchen-sink section via component picker (no other fields touched).
3. Preview panel immediately showed `sectionId (hidden): kitchen-sink-section-id` confirming client-side seeding.
4. Saved (published) the page — post ID 192.

WP-CLI meta check:
```
wp post meta get 192 _wce_data
```
Result excerpt:
```json
{"values":{"sectionId":"kitchen-sink-section-id","ksText":"","ksEmail":"", ...}}
```
`"sectionId":"kitchen-sink-section-id"` confirmed in stored meta.

DOM inspection via curl:
```html
<div class="ks-field" data-handle="sectionId">
  <h3>sectionId (hidden)</h3>
  <pre>kitchen-sink-section-id</pre>
```

Inner kitchen-sink div:
```html
<div class="section_kitchen_sink" data-section-id="kitchen-sink-section-id">
```

**Scenario A: PASS.**

### Scenario B — Pre-existing empty stored value migrates on load

Post 185 ("cef-7-4 Evaluator Render Check") was confirmed to have `sectionId: ""` in stored meta before this test — a genuine pre-existing page from the cef-7-3 session.

1. Opened post 185 in WP editor.
2. Preview panel immediately showed `sectionId (hidden): kitchen-sink-section-id` — reconcile-side migration activated on load without any user action.
3. Clicked "Update" without any other changes.

WP-CLI meta check post-save:
```
wp post meta get 185 _wce_data
```
Result:
```
Found kitchen-sink at .page_tabs.content_tab.content[0]: sectionId='kitchen-sink-section-id'
```
`sectionId` migrated from `''` to `'kitchen-sink-section-id'`. **Scenario B: PASS.**

### Cleanup

Scenario A page (post 192) trashed via WP admin UI (redirect to pages list confirmed).
Scenario B page (post 185) left intact as it pre-existed.

---

## Phase 7 — Qualitative Review

**HiddenField.tsx untouched?** Yes — `git diff HEAD -- src/components/fields/HiddenField.tsx` returned no output. No scope leak.

**reconcileFields distinguishes stored states correctly?** Yes. The condition `currentValue !== undefined && currentValue !== '' && currentValue !== null` correctly treats all three "unset" states (`undefined`, `''`, `null`) as migration candidates, while any non-empty string is preserved. This is precisely the right logic: a user who had deliberately stored a different value would have something truthy.

**Assertions specific?** Yes. All new test assertions use `.toBe('kitchen-sink-section-id')`, `.toBe('custom-override')`, or `.toBe('')` — specific literals, not `.toBeTruthy()`.

---

## Summary

All 7 phases passed. The fix is symmetric (both `createEmptyValues` and `reconcileFields` have `hidden` branches), all call sites covered, test coverage is complete with specific assertions, and both browser scenarios confirmed correct behaviour end-to-end in the WordPress app. The one scope deviation (`ChildrenField.tsx`) was justified by the call-site sweep and is correct to include.
