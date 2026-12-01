# Generator — cef-7-9: Oembed field re-renders on unrelated field changes

You are a generator fixing a React rendering inefficiency in the oembed field preview. It re-renders (visibly flickering the YouTube iframe) on every unrelated field change, which should not happen — its own value has not changed.

Your job is to profile the re-render, identify the unstable prop or missing memoisation boundary, and fix at the root.

## Working directory

`/data/projects/wp-component-editor`.

## Task overview

- **Finding**: full detail in `generator/finding.md`.
- **Likely scope**: `src/components/fields/OembedField.tsx` and/or its render-dispatch site in `FieldRenderer.tsx`.
- **Validations**: type-check, lint, test, build, browser.

## How to work

### Step 1 — Reproduce

Populate a kitchen-sink page's `ksOembed` field with `https://www.youtube.com/watch?v=wWZYP5jn5w4`. Open react-devtools Profiler. Record a session where you type one character in an unrelated text field. Confirm the oembed component appears as re-rendering. This anchors the investigation.

### Step 2 — Diagnose

Use the Profiler's "Why did this render?" panel on the oembed component.

Likely causes, in rough priority:

1. **No `React.memo`** — the component has no equality bailout, so any parent re-render forces it to re-render.
2. **Unstable prop reference** — an object / function / array is recreated on every parent render, defeating shallow-equal even if `React.memo` is in place. Typical site: the registry dispatch in FieldRenderer passing a config object inline.
3. **Internal `useMemo` / `useEffect` with wrong deps** — the oembed component itself recomputes on every render.
4. **Unstable key** — the iframe is keyed with something that changes every render.

Write a one-paragraph diagnosis in your handoff before implementing.

### Step 3 — Apply the fix

Prefer the narrowest fix that resolves the diagnosed cause:

- If unstable prop reference: stabilise the reference at the call site (useMemo, module-level constant, stable callback) rather than wrapping the whole child in React.memo — the latter masks but doesn't solve similar issues in other fields.
- If no React.memo and all props are already stable: add React.memo.
- If internal useMemo/useEffect deps are wrong: correct them.
- If the key is unstable: stabilise the key.

**Do not** shotgun in React.memo on every field component. That's a band-aid that hides per-field stability issues.

### Step 4 — Sibling sweep

If the diagnosis is "unstable prop reference at the FieldRenderer dispatch site", the same fix will help all fields — not just oembed. Apply the stabilisation at the dispatch site and note the benefit in your handoff. If the diagnosis is oembed-internal, leave other fields alone.

### Step 5 — Local verification

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full suite)
- `npm run build`

Browser re-verification: repeat the Profiler capture from Step 1. After the fix, the oembed component MUST NOT appear as a re-render on unrelated field edits. Capture a before/after Profiler screenshot or a "Why did this render?" note.

### Step 6 — Regression guard

Confirm the oembed preview STILL re-renders when the oembed field's own value changes (typing a new URL). If the fix is too aggressive (e.g., a broken memo that compares wrong), legitimate re-renders will be missed.

### Step 7 — Scope check

`git diff --stat HEAD` should show only the files you intentionally changed. Likely 1–2 files. No unrelated changes.

## Lessons in play

None prescribed, but consider:

- **premature-abstraction** — do not extract a shared memoisation helper if only oembed needs it. Inline fix in the single file is fine.
- **reconciliation-awareness** — if the fix touches the FieldRenderer dispatch site, ensure save-path and display-path still agree on prop shape.

Read each at `.claude/lessons/{id}.md`.

## Output format

Write to `handoffs/generator-result-{N}.md`. Include:

- **Diagnosis**: one paragraph naming the cause (unstable prop / missing memo / bad deps / bad key), with Profiler evidence.
- **Files changed**: list, and for each: one-sentence why.
- **Fix snippet**: old code → new code.
- **Before/after Profiler evidence**: screenshots or textual "Why did this render?" output before the fix (oembed re-rendering) and after (oembed NOT re-rendering).
- **Sibling effects**: if the fix helps other fields, list them. If it's oembed-only, say so.
- **Regression check**: confirm legitimate re-renders (oembed value change) still work.
- **Deviations**: expected none.

After the implementation work, write `handoffs/process-reflection-generator.md`.

## What you do NOT do

- Do not wrap every field component in React.memo as a blanket fix.
- Do not skip the Profiler capture — a diagnosis without it is a guess.
- Do not write session files, update progress/index.yaml, or update tasks/index.yaml — those are the documentation step's responsibilities.
- Do not update handoffs/index.yaml — the orchestrator does that.
