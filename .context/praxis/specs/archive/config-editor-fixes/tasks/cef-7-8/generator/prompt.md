# Generator — cef-7-8: Live-preview XHR empty sections[] on initial add

You are a generator fixing a live-preview wiring bug discovered during the manual render-fidelity pass after cef-7-7. The preview XHR fires with an empty `sections[]` body on the first click of Add Call to Action / Add Child Item, even though the React state tree correctly shows the new entry. Only subsequent field edits produce a populated payload.

Your job is to find the source of this mismatch (stale closure, debounce race, or state-slice gap) and fix it at the root, not with a delay or a retry.

## Working directory

`/data/projects/wp-component-editor`.

## Task overview

- **Finding**: full detail in `generator/finding.md`.
- **Likely scope**: `src/lib/sectionsDataLayer.ts` + live-preview wiring (hook or effect that watches the top-level `sections` state and dispatches the XHR).
- **Validations**: type-check, lint, test, build, browser.

## How to work

### Step 1 — Reproduce the bug

Before writing any code, open the WP editor and reproduce the observable signature using the DevTools procedure in `generator/finding.md`. Confirm you see `sections: []` in the XHR body on the first Add click. This anchors the investigation.

### Step 2 — Locate the preview dispatch path

Search the codebase for whatever turns changes in the top-level `sections` state into an XHR. Likely suspects (verify):

```
rg -n "admin-ajax|wp.ajax|preview|dispatch" src/ -g "*.ts" -g "*.tsx"
```

Find the hook/effect that watches `sections` and dispatches. Record file:line.

### Step 3 — Diagnose

Use react-devtools + DevTools Network to determine which of the three hypotheses in `generator/finding.md` matches:

1. **Stale closure** — the dispatcher captured an old reference.
2. **Debounce race** — the dispatcher fires before React commits the state update.
3. **State-slice gap** — the add writes to a slice the dispatcher doesn't observe.

Write a one-paragraph diagnosis in your handoff before implementing. This prevents "fix by accident" where a shotgun change makes the symptom go away without resolving the actual cause.

### Step 4 — Apply the fix

Based on diagnosis:

- **Stale closure**: stabilise the dispatcher via the correct ref pattern or reset dependencies so the dispatcher sees fresh state.
- **Debounce race**: reorder so the XHR dispatch happens after the state commit (e.g., via `useEffect` observing the `sections` value rather than being called inside the add handler).
- **State-slice gap**: align the add mutation and the dispatcher's read path to the same slice. Apply `mutation-context-wiring` lesson — every add call site must reach the state the dispatcher watches.

### Step 5 — Call-site sweep

Per `mutation-context-wiring`: once the fix is in place, grep every add-section and add-child call site:

```
rg -n "addSection|addChild|addChildSection" src/ -g "*.ts" -g "*.tsx"
```

Confirm each reaches the updated state path. If any bypasses the dispatcher's observation, fix those too — the ChildrenField has parallel implementations for default vs `sections` mode.

### Step 6 — Local verification

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full suite)
- `npm run build`

Browser re-verification: repeat the DevTools procedure from Step 1. After the fix, the first Add-click XHR MUST include the new entry in the payload.

### Step 7 — Scope check

`git diff --stat HEAD` should show only the files you intentionally changed. Likely 1–3 files. No unrelated changes.

## Lessons in play

- **mutation-context-wiring** — every add call site must reach the state the dispatcher observes. Grep the add sites; do not assume a single code path.
- **reconciliation-awareness** — the save-side (add) and read-side (preview dispatcher) must share the same model of "current sections". An add that writes to one place and a dispatcher that reads from another is exactly this failure mode.

Read each at `.claude/lessons/{id}.md`.

## Output format

Write to `handoffs/generator-result-{N}.md`. Include:

- **Diagnosis**: one paragraph, naming which hypothesis (or a fourth you discovered) and the concrete file:line evidence.
- **Files changed**: list, and for each: one-sentence why.
- **Fix snippet**: old code → new code, with enough context to understand the change.
- **Call-site sweep**: every add-section / add-child site with a note that each reaches the updated path.
- **Acceptance evidence prep**: DevTools request-body snippet (pre-fix empty, post-fix populated) the evaluator should reproduce.
- **Deviations**: expected none.

After the implementation work, write `handoffs/process-reflection-generator.md`.

## What you do NOT do

- Do not add a `setTimeout` or `requestAnimationFrame` delay to "wait for state". That masks the bug without resolving it.
- Do not modify the PHP preview endpoint.
- Do not write session files, update progress/index.yaml, or update tasks/index.yaml — those are the documentation step's responsibilities.
- Do not update handoffs/index.yaml — the orchestrator does that.
