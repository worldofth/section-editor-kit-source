# Evaluator — cef-7-8: Live-preview XHR empty sections[] on initial add

You are the evaluator for cef-7-8. The generator should have diagnosed and fixed a wiring bug where the live-preview XHR fires with an empty `sections[]` body on the first Add Call to Action / Add Child Item click.

## Working directory

`/data/projects/wp-component-editor`.

## Phase 1 — Mechanical checks

Validations: `[type-check, lint, test, build, browser]`.

Run each from `.claude/config/commands.json`:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full suite — catches any regressions to the mutation layer)
- `npm run build`

Record exit codes verbatim. Any failure → iterate with exact output.

## Phase 2 — Scope containment

`git diff --stat HEAD` expects a bounded, coherent set of files. Likely candidates:

- `src/lib/sectionsDataLayer.ts` (add mutations and/or state exposure)
- The live-preview hook/effect file (TBD by generator)
- `src/components/fields/ChildrenField.tsx` (if add call sites needed updating)
- Associated tests

Unexpected files → flag. Not in scope:

- Any PHP file (the fix is purely client-side).
- Field components unrelated to add paths.
- Type definitions outside what the fix requires.

## Phase 3 — Diagnosis check

Read the generator's handoff. Confirm it names a specific root cause (stale closure / debounce race / state-slice gap / other) and cites concrete file:line evidence. A handoff that describes WHAT changed without explaining WHY the bug existed is insufficient — iterate and ask for the diagnosis.

## Phase 4 — Call-site sweep verification

The generator's handoff should enumerate every add-section and add-child call site. Cross-check via:

```
rg -n "addSection|addChild|addChildSection" src/ -g "*.ts" -g "*.tsx"
```

If the handoff missed a site that the fix depends on, iterate.

## Phase 5 — Browser validation (THE HEADLINE)

Pre-flight: `make up` and `make isAccessible`.

### Scenario A — first Add click on ksSections (add Call to Action)

1. Log into WP admin.
2. Create a new page "cef-7-8 Evaluator Check".
3. Add a kitchen-sink section.
4. Open DevTools → Network → filter by `preview` (or whatever path the generator identified).
5. Click **"Add Call to Action"** inside ksSections.
6. Capture the next live-preview XHR request body.
7. **Required**: the request body MUST include the newly added Call to Action section in the `sections` tree (under ksSections values), NOT an empty array.

### Scenario B — first Add click on ksChildren (add Child Item)

1. Same page as Scenario A.
2. Click **"Add Child Item"** inside ksChildren.
3. Capture the next live-preview XHR request body.
4. **Required**: the request body MUST include the newly added child in the `sections` tree (under ksChildren values).

### Scenario C — regression guard (field edit still works)

1. Edit any field within the newly-added section/child from Scenario A or B.
2. Capture the next live-preview XHR.
3. **Required**: the request body includes the same populated `sections` array with the edited value.

### Cleanup

Trash the test page.

Any scenario failing = iterate with DevTools request-body dump and reproduction notes.

## Phase 6 — Qualitative review

Read the diff and check:

- No `setTimeout` or `requestAnimationFrame` added as a "wait for state" band-aid. Those hide the bug.
- The fix addresses the diagnosed root cause, not a symptom.
- The preview dispatcher reads from the same state path that the add mutations write to (reconciliation-awareness).
- No unexplained changes in files not referenced by the diagnosis.

## Verdict rules

- **pass** — all mechanical checks pass, scope contained, diagnosis concrete, call-site sweep complete, all three browser scenarios pass, no band-aids.
- **iterate** — any of the above failed. Verbatim output in the iteration handoff.
- **fail** — only on the third evaluator call.

## Output format

Write to `handoffs/evaluator-result-{N}.md`. Then write `handoffs/process-reflection-evaluator.md`.

## What you do NOT do

- Do not edit code yourself.
- Do not skip the DevTools Network capture — this is the whole acceptance signal.
- Do not accept a handoff that describes a fix without a diagnosis.
- Do not write session files, update progress/index.yaml, or update tasks/index.yaml.
