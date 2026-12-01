# Audit Findings: error-handling-theater — src-hooks

**Audit run:** 2026-06-12-1
**Area:** src-hooks (`src/hooks/`)
**Category:** error-handling-theater
**Finder agent dispatched:** 2026-06-12
**Working tree at start:** clean (confirmed — no src/ changes since prior audit commit)

---

## Summary

| Severity | Count |
|----------|-------|
| high     | 0     |
| medium   | 2     |
| low      | 1     |
| **Total**| **3** |

**Verdict:** Two medium findings and one low finding. No swallowed errors in the main TanStack Query hooks or core async hooks. Primary error-handling-theater surfaces: (1) `ShortcodeField` drops the `error` return from `useRegisteredShortcodes` entirely, making fetch failures invisible in the tag picker UI; (2) `ButtonGroupField` and `ColorField` drop `error` and `loading` from `useSvgSprite`, making SVG sprite fetch failures silent with no user feedback; (3) four sibling TanStack hooks silently swallow the body-parse failure diagnostic while `useRegisteredShortcodes` logs it — inconsistent loss of diagnostic signal.

---

## Deterministic Pre-filter

**Status:** none — catalogue entry declares no executable pre-filter; the full source file set is the candidate set.

All 15 files in `src/hooks/` were read directly. Candidates were identified by scanning try/catch blocks, `.catch()` handlers, and error-path returns.

---

## Findings

```yaml
findings:

  - finding_id: src-hooks-error-handling-theater-1
    file: src/hooks/useRegisteredShortcodes.ts
    line: 69
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        // ShortcodeField.tsx line 69 (LSP reference — outside area, cited as caller evidence):
        // const { shortcodes, loading } = useRegisteredShortcodes()
        //
        // The hook returns:
        //   return {
        //     shortcodes: query.data ?? [],
        //     loading: query.isLoading,
        //     isRefetching: query.isFetching && !query.isLoading,
        //     error: query.error,  // <-- dropped by ShortcodeField
        //   }
        //
        // ShortcodeField's tag picker renders on error path:
        //   placeholder={loading ? 'Loading shortcodes…' : ...}
        // — no error branch. On fetch failure the user sees
        // "Select a shortcode…" with an empty list, no error feedback.
      references:
        - "src/hooks/useRegisteredShortcodes.ts:101-109 (return shape)"
        - "src/components/fields/ShortcodeField.tsx:69 (caller drops error)"
        - "src/components/fields/ShortcodeField.tsx:163-182 (no error UI in tag picker)"
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useRegisteredShortcodes.ts:53:17 (useRegisteredShortcodes)"
          result: "10 references across 3 files — consumers: ShortcodeField.tsx:69, test file. Production caller at ShortcodeField.tsx:69 destructures only {shortcodes, loading}, dropping error."
    what: "`useRegisteredShortcodes` returns an `error` field that `ShortcodeField` (sole production caller) drops entirely, leaving the tag picker with no error feedback on REST fetch failure."
    why: "When the `/wce/v1/shortcodes/registered` endpoint fails, the tag picker silently shows an empty dropdown with no indication that a network error occurred; the user cannot distinguish a broken backend from a site with no registered shortcodes."
    suggested_direction: "The tag picker render path in ShortcodeField should branch on the error state to surface a visible error message, matching the pattern used by MenuField for its useMenuList error."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-error-handling-theater-2
    file: src/hooks/useSvgSprite.tsx
    line: 12
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      cited_code: |
        // useSvgSprite returns:
        //   return { loading, error, renderIcon }
        //
        // ButtonGroupField.tsx line 33 (LSP reference):
        //   const { renderIcon } = useSvgSprite(svgPath)
        //   // loading and error dropped
        //
        // ColorField.tsx line 21 (LSP reference):
        //   const { renderIcon } = useSvgSprite(svgPath)
        //   // loading and error dropped
        //
        // When the sprite fetch fails, renderIcon returns null for all symbols
        // (because loading||error guard inside renderIcon at useSvgSprite.tsx:58),
        // but ButtonGroupField and ColorField show no error state — icons are
        // simply absent with no indication of failure.
      references:
        - "src/hooks/useSvgSprite.tsx:56-60 (renderIcon returns null when loading||error)"
        - "src/components/fields/ButtonGroupField.tsx:33 (drops loading+error)"
        - "src/components/fields/ColorField.tsx:21 (drops loading+error)"
        - "src/components/fields/IconField.tsx:22 (correctly consumes loading+error, shows error UI at lines 91-93)"
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useSvgSprite.tsx:12:17 (useSvgSprite)"
          result: "9 references across 5 files — production callers: ButtonGroupField.tsx:33, ColorField.tsx:21, IconField.tsx:22. IconField correctly destructures all three returns; ButtonGroupField and ColorField drop loading and error."
    what: "`useSvgSprite` returns `loading` and `error` that `ButtonGroupField` and `ColorField` drop, causing silent icon-render failures with no user-facing error feedback."
    why: "If the SVG sprite fetch fails (network error, 404, or malformed response), `renderIcon` silently returns `null` in both components — button group icons and swatch icons are absent without any error or loading indicator, making the sprite-fetch failure invisible to the user and undiagnosable without DevTools."
    suggested_direction: "ButtonGroupField and ColorField should consume the `loading` and `error` returns from `useSvgSprite` and render a fallback UI on error, matching the pattern already implemented in IconField."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-error-handling-theater-3
    file: src/hooks/usePostSearch.ts
    line: 69
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      cited_code: |
        // usePostSearch.ts lines 65-77:
        //   } catch (err) {
        //     if (err instanceof Response) {
        //       const body = await err.clone().json().catch(() => ({}))
        //       //                                        ^^^^^^^^^^^
        //       // JSON parse failure silently swallowed — no logging
        //       throw Object.assign(new Error(`Post search failed: ${err.status}`), {
        //         status: err.status,
        //         code: (body as { code?: string }).code,
        //       })
        //     }
        //     throw err
        //   }
        //
        // Same pattern in useUserSearch.ts:67-79, useTermSearch.ts:64-76,
        // useMenuList.ts:49-61.
        //
        // Contrast: useRegisteredShortcodes.ts:78-87 logs the parse failure:
        //   .catch((parseErr) => {
        //     console.warn('useRegisteredShortcodes: error response body was not JSON', parseErr)
        //     return {}
        //   })
        // — documented as wpi-6-review L1.
      references:
        - "src/hooks/usePostSearch.ts:65-77 (silent body-parse swallow)"
        - "src/hooks/useUserSearch.ts:67-79 (same pattern)"
        - "src/hooks/useTermSearch.ts:64-76 (same pattern)"
        - "src/hooks/useMenuList.ts:49-61 (same pattern)"
        - "src/hooks/useRegisteredShortcodes.ts:78-87 (logged variant — reference implementation)"
    what: "Four TanStack hooks (`usePostSearch`, `useUserSearch`, `useTermSearch`, `useMenuList`) silently swallow the body-parse failure when a non-2xx API response body is not valid JSON, while the sibling hook `useRegisteredShortcodes` explicitly logs it."
    why: "When a WordPress REST endpoint returns a non-JSON error body (e.g., a PHP fatal error producing HTML), the `.catch(() => ({}))` swallows the parse failure entirely — a developer debugging an exotic error response sees only `status: 4xx` and `code: undefined` with no hint that the response body was malformed; `useRegisteredShortcodes`'s `console.warn` pattern (wpi-6-review L1) preserves this diagnostic signal."
    suggested_direction: "Align the four hooks with `useRegisteredShortcodes`'s body-parse error logging pattern to consistently preserve the diagnostic signal on malformed error responses."
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:
```

---

## Hooks Examined and Cleared

The following hooks in `src/hooks/` were examined and found to have no error-handling-theater findings:

| Hook | Rationale |
|------|-----------|
| `useOEmbedPreview.ts` | catch at line 46 sets `error` state with error message; returns `error` field; `OEmbedField` displays it at line 117. Clean. |
| `usePreview.ts` | No try/catch; status signals come from iframe `postMessage`. Error state set at line 243 and returned. App.tsx drops the `error` string but the `status: 'error'` flag IS surfaced in PreviewPanel line 162. The specific message loss is outside the area boundary. |
| `useMigrationFailureDrain.ts` | Synchronous drain; no async error surface. |
| `useGlobalSectionOrphanReconciliation.ts:234` | `.catch(() => {})` is explicitly documented as intentional best-effort: "Orphan detection is best-effort. Network errors are silently ignored; the editor remains functional." Matches the "Do NOT flag" case: `.catch(() => {})` on Promises explicitly documented as intentional where failure is intentionally tolerated. |
| `useRegisteredShortcodes.ts` (hook body) | Error properly thrown with enriched context; body-parse failure logged (wpi-6-review L1). No swallowing. |
| `useFieldVisibility.ts` | No async operations; no error surface. |
| `useChildrenFieldValue.ts` | Pure computation; no error surface. |
| `useUndoRedoShortcuts.ts` | Event listener; no error surface. |
| `useMenuList.ts` (TanStack hook body) | Error properly thrown; `error` returned via `query.error`. Consumer `MenuField` correctly surfaces error UI (line 92-95). |
| `usePostSearch.ts` (TanStack hook body) | Error thrown with enriched context. `PostObjectField` and `LinkField` both correctly forward `error` to `SearchCombobox` which renders it. Finding 3 covers only the body-parse swallow, not the main error path. |
| `useUserSearch.ts` (TanStack hook body) | Same as `usePostSearch`. `UserField` correctly forwards `error` to `SearchCombobox`. |
| `useTermSearch.ts` (TanStack hook body) | Same as `usePostSearch`. `TaxonomyField` correctly forwards `error` to `SearchCombobox`. |
| `useSvgSprite.tsx` (hook body) | `.catch` at lines 30-33 re-throws after cache eviction — proper rethrow. Outer `.catch` at lines 44-49 captures and sets `error` state. Hook body is clean; finding 2 is about caller dropping the returned error. |

---

## Out-of-Scope Observations

1. **`App.tsx:115` drops `error` from `usePreview`** — `usePreview` returns `{ status, error }` where `error` is the message string from the iframe's `wce:status` message (e.g., a PHP template rendering exception). `App.tsx` destructures only `{ status }`, so the specific error message is propagated only as the generic `previewStatus === 'error'` flag, and `PreviewPanel.tsx:162` renders only the fixed string "Preview update failed". The actual error message from the iframe is lost. The `usePreview` hook file is in scope; `App.tsx` and `PreviewPanel.tsx` are outside the area boundary. This is flagged as an out-of-scope observation for human triage.

2. **`useGlobalSectionOrphanReconciliation.ts:234` intentional swallow** — the `.catch(() => {})` is documented with explicit rationale ("best-effort", "Network errors are silently ignored"). No console.warn or metric is emitted on failure. While this matches the "Do NOT flag" exclusion, a future improvement would add a `console.warn` to preserve at least some diagnostic signal on failure, consistent with the `useRegisteredShortcodes` body-parse logging pattern. Noted for human triage; not a finding.

---

## Git Status Confirmation

Source files are read-only. Only `finder-error-handling-theater.md` (this file) and `process-reflection-finder-error-handling-theater.md` are being written in this dispatch. No source file was modified.
