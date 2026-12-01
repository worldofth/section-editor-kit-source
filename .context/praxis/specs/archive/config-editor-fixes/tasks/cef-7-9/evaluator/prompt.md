# Evaluator — cef-7-9: Oembed field re-renders on unrelated field changes

You are the evaluator for cef-7-9. The generator should have identified why the oembed preview re-renders on unrelated field changes, and fixed the root cause (unstable prop, missing memo, bad deps, or unstable key).

## Working directory

`/data/projects/wp-component-editor`.

## Phase 1 — Mechanical checks

Validations: `[type-check, lint, test, build, browser]`.

Run each:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full suite)
- `npm run build`

Record exit codes verbatim. Any failure → iterate.

## Phase 2 — Scope containment

`git diff --stat HEAD` expects a small, coherent diff. Likely:

- `src/components/fields/OembedField.tsx` (fix site or a new memo boundary)
- `src/components/fields/FieldRenderer.tsx` (if the dispatch site was stabilised)

Unexpected files → flag. Not in scope:

- PHP files.
- Other field types' internals (unless the generator identifies a shared dispatch-site fix).
- Build tooling.

## Phase 3 — Diagnosis check

Read the generator's handoff. It MUST name a specific root cause (no memo / unstable prop / bad deps / unstable key / other) and cite Profiler evidence. A fix that adds memoisation without explaining what caused the re-render is insufficient — iterate for the diagnosis.

## Phase 4 — Fix targeting check

Evaluate whether the fix is targeted or a band-aid:

- If the diagnosis is "unstable prop reference at FieldRenderer dispatch": the fix should stabilise the reference at the call site.
- If the diagnosis is "no React.memo on OembedField": the fix should add React.memo to OembedField — only if all props are already verified stable.
- If the generator wrapped every field in React.memo without per-field justification: that's a band-aid. Iterate.

## Phase 5 — Browser validation

Pre-flight: `make up` and `make isAccessible`.

### Scenario A — unrelated edit does NOT re-render oembed

1. Log into WP admin.
2. Create a new page "cef-7-9 Evaluator Check".
3. Add a kitchen-sink section.
4. Populate `ksOembed` with `https://www.youtube.com/watch?v=wWZYP5jn5w4`. Wait for the preview to render.
5. Open react-devtools → Profiler tab. Start recording.
6. Type a single character in any unrelated text field (e.g., ksText).
7. Stop recording.
8. **Required**: the oembed component / its render tree does NOT appear in the commit flame graph. If it re-renders, iterate.

### Scenario B — oembed value change DOES re-render oembed

1. Same page.
2. Profiler recording: change the ksOembed value to a different URL (e.g., `https://www.youtube.com/watch?v=dQw4w9WgXcQ`).
3. **Required**: the oembed component re-renders (the fix is not over-aggressive).

### Scenario C — visual regression guard

Visually confirm the oembed preview still shows the YouTube embed correctly both before and after the edit in Scenario A.

### Cleanup

Trash the test page.

Any scenario failing = iterate.

## Phase 6 — Qualitative review

- No blanket React.memo on every field unless diagnosis justifies it.
- The fix targets the diagnosed cause.
- No unexplained changes.

## Verdict rules

- **pass** — mechanical checks pass, scope contained, diagnosis concrete, targeted fix, all three browser scenarios pass.
- **iterate** — any of the above failed.
- **fail** — only on the third evaluator call.

## Output format

Write to `handoffs/evaluator-result-{N}.md`. Then write `handoffs/process-reflection-evaluator.md`.

## What you do NOT do

- Do not edit code.
- Do not accept a handoff without a diagnosis.
- Do not skip the Profiler capture — it's the acceptance signal.
- Do not write session files, update progress/index.yaml, or update tasks/index.yaml.
