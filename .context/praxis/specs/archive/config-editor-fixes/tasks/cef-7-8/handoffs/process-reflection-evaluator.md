# Process Reflection — cef-7-8 Evaluator

## What went smoothly

**Mechanical checks were fast.** All four checks (type-check, lint, test, build) passed on the first run with clean output. Running them in parallel saved time.

**The diagnosis was unusually strong.** The generator handoff identified two interrelated failure modes (wrong index AND wrong key namespace) with specific file:line references and a clear explanation of why field edits already worked. This made Phase 3 verification straightforward — just confirm the code matches the explanation, which it did.

**Call-site sweep was clean.** The production call graph for `addSection` is simple: four call sites in two components, all routing through the context hook. No missed paths.

**postMessage interception worked well.** The preview mechanism uses `postMessage` to an iframe rather than an XHR to a server endpoint (the "XHR" in the task title is somewhat misleading — it's the initial page load fetch, but subsequent updates are postMessage). Injecting an interceptor via `agent-browser eval` was effective. The captured messages confirmed the fix precisely, showing the full kitchen-sink section payload vs. what would have been `sections: []`.

## Adaptation notes

**"XHR" in the task title is a simplification.** The live-preview dispatcher (`usePreview`) sends `wce:update` messages via `iframe.contentWindow.postMessage`, not via XMLHttpRequest. The initial page load is a `fetch POST` to `/wce-preview/{postId}/full`, but the incremental updates triggered by mutations are postMessage. The evaluator prompt says "filter by `preview`" in DevTools Network — that would catch the initial fetch but not the incremental updates. Intercepting `postMessage` directly was the right approach.

**Scenario setup order mattered.** The "Remove Call to Action" click that preceded the clean Scenario A test triggered a confirmation dialog that needed to be resolved before the UI was in the right state. Building in awareness of such confirmation flows in browser scenarios is useful.

**The fix is internally consistent.** The `addSection` mutation callback now matches the pattern used by all other mutation callbacks (`removeSection`, `duplicateSection`, `moveSection`): they all use `buildAffectedPath([...path, index])`. Before the fix, `addSection` was the odd one out — it tried to compute its own key via string concatenation, which broke for nested paths.

## What to watch for in future similar tasks

- When a preview mechanism uses postMessage to an iframe (not XHR), intercept `iframe.contentWindow.postMessage` rather than monitoring DevTools Network.
- The `walkSectionArrays` function in `usePreview` only visits root-level section arrays. Any mutation callback that needs to mark a dirty section must produce a key that `walkSectionArrays` can find at the root level — for nested sections, that means marking the parent root-level section dirty, not the nested section handle.
