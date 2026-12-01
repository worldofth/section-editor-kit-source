# Evaluator Result 1 — cef-7-8: Live-preview XHR empty sections[] on initial add

## Verdict

**pass**

All mechanical checks pass, scope is contained, diagnosis is concrete, call-site sweep is complete, and all three browser scenarios pass with no band-aids.

---

## Phase 1 — Mechanical Checks

| Check | Exit code | Notes |
|-------|-----------|-------|
| `npm run type-check` | 0 | Clean |
| `npm run lint` | 0 | Clean |
| `npm run test --` | 0 | 1595 tests pass (95 files), including 35 in `EditorStateContext.test.tsx` (1 new regression test) |
| `npm run build` | 0 | 2.20s, no errors |

---

## Phase 2 — Scope Containment

`git diff --stat HEAD` shows exactly 3 files changed:

| File | Change |
|------|--------|
| `src/contexts/EditorStateContext.tsx` | +26/-7 — fix to `addSection` navigation |
| `src/contexts/EditorStateContext.test.tsx` | +97 — regression test for the nested-path bug |
| `.claude/specs/config-editor-fixes/tasks/cef-7-8/handoffs/index.yaml` | Handoff tracking only |

No PHP files. No field components unrelated to add paths. No type definitions beyond what the fix requires. Scope is bounded and coherent.

---

## Phase 3 — Diagnosis Check

The generator's handoff names two concrete interrelated failures:

**Failure A (wrong index from naïve navigation):** Raw bracket access on `nextValues['content'][0]` returned a `Section` object, not the `section.values` record. The `ksSections` field lives in `section.values`, so navigation returned `undefined`. `arrayLen` became `0`, `newIndex` became `-1`, producing affectedPath `'ksSections.-1'`.

**Failure B (wrong key namespace for `walkSectionArrays`):** Even with a correct index, the key `'ksSections.-1'` would not be found by `walkSectionArrays` in `usePreview` — that walk only visits root-level section arrays. It doesn't recurse into `Section[]` arrays. So `dirtySectionIndices` was empty and `sectionData = []`.

Both failures combine to produce `sections: []` in the preview message. The diagnosis cites specific file:line evidence and explains why field edits worked pre-fix (they used `buildAffectedPath` which returned `'content.0'`, a root-level key that `walkSectionArrays` does find).

The fix addresses both failures simultaneously: correct `section.values` indirection navigation + switching to `buildAffectedPath([...path, newIndex])` which returns `'content.0'` for nested paths.

---

## Phase 4 — Call-Site Sweep Verification

```
rg -n "addSection|addChild|addChildSection" src/ -g "*.ts" -g "*.tsx"
```

Production call sites identified:

| Call site | Verdict |
|-----------|---------|
| `AddComponentButton.tsx:44` | Reaches fixed impl via `useEditorState()` ✓ |
| `AddComponentButton.tsx:52` | Reaches fixed impl via `useEditorState()` ✓ |
| `InsertionPoint.tsx:44` | Reaches fixed impl via `useEditorState()` ✓ |
| `InsertionPoint.tsx:51` | Reaches fixed impl via `useEditorState()` ✓ |

No `addChildSection` or `addChild` functions exist in production code. `sectionsDataLayer.ts:addSectionWithPatches` is a pure data-layer function called internally — unchanged and correctly handles nested navigation at its own layer.

The generator's call-site table matches the sweep. No missed sites.

---

## Phase 5 — Browser Validation

**Pre-flight:** Docker containers up, `make isAccessible` returned HTTP 200.

**Setup:** WP admin login, new page "cef-7-8 Evaluator Check" created, Kitchen Sink component added, page saved as draft (postId=198). `postMessage` interceptors installed on all iframe instances to capture `wce:update` messages.

### Scenario A — First "Add Call to Action" click on ksSections

**Result: PASS**

The first `wce:update` message sent after clicking "Add Call to Action" contained:

```json
{
  "type": "wce:update",
  "sections": [
    {
      "id": "4187755f-8a25-4c99-af1a-4148411ec735",
      "handle": "kitchen-sink",
      "templatePath": "blocks.kitchen-sink",
      "values": {
        "ksSections": [
          {
            "id": "3cdbe05a-e923-49a2-8893-ae40f7c5504c",
            "handle": "cta-1",
            "templatePath": "blocks.cta-1",
            "values": { "heading": "", "description": "", ... }
          }
        ],
        "ksChildren": [],
        ...other kitchen-sink values...
      }
    }
  ],
  "allSectionIds": ["4187755f-8a25-4c99-af1a-4148411ec735"]
}
```

`sections` is NOT empty. The full kitchen-sink parent section is sent with the newly-added CTA in `ksSections`. This is the correct post-fix behaviour — the dirty-map key `'content.0'` correctly marks the parent root-level section dirty.

### Scenario B — First "Add Child Item" click on ksChildren

**Result: PASS**

The first `wce:update` message after clicking "Add Child Item" showed:

- `sectionCount: 1` (kitchen-sink section present, NOT empty)
- `ksChildrenCount: 1` (newly added child item present in `ksChildren`)
- `ksSectionsCount: 1` (previously added CTA still present in `ksSections`)

The same fix applies to ksChildren: `addSection(['content', 0, 'ksChildren'], 'child-item')` → `buildAffectedPath(['content', 0, 'ksChildren', 0])` → `'content.0'` → parent section marked dirty.

### Scenario C — Regression guard (field edit still works)

**Result: PASS**

After typing "Test Heading for cef-7-8 Evaluator" into the Heading field inside the newly-added CTA section, the `wce:update` message showed:

- `sectionCount: 1` (section still present)
- `ksSectionsInFirst: 1` (CTA still in ksSections)
- `ctaHeading: "Test Heading for cef-7-8 Evaluator"` (edited value propagated)

No regression to field edit preview flow.

**Cleanup:** Test page moved to Trash.

---

## Phase 6 — Qualitative Review

- **No `setTimeout` or `requestAnimationFrame` added.** Confirmed via `rg` search on the changed file. The fix addresses the root cause directly.
- **Fix addresses diagnosed root cause.** The navigation now steps into `section.values` when encountering a Section object at a numeric index. The `buildAffectedPath([...path, newIndex])` call is consistent with all other mutation callbacks (`removeSection`, `duplicateSection`, `moveSection`, `updateField`) that already used this function correctly.
- **Preview dispatcher reads from the same state path.** `walkSectionArrays` in `usePreview` walks root-level section arrays. The new dirty-map key `'content.0'` (produced by `buildAffectedPath`) matches what `walkSectionArrays` visits — the `'content'` array at the root. The full kitchen-sink Section object (including all nested `ksSections` and `ksChildren`) is sent.
- **No unexplained changes.** Every changed line in `EditorStateContext.tsx` directly implements the diagnosed fix. The test file adds exactly one regression test covering the diagnosed scenario with a clear comment explaining the pre-fix and post-fix behaviour.
