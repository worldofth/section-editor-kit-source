# Audit Verification: error-handling-theater — src-hooks

**Audit run:** 2026-06-12-1
**Area:** src-hooks (`src/hooks/`)
**Category:** error-handling-theater
**Verifier agent dispatched:** 2026-06-12
**Finder handoff read:** `.context/praxis/audit/2026-06-12-1/areas/src-hooks/handoffs/finder-error-handling-theater.md`
**Working tree at start:** clean (no source changes since prior audit commit)

---

## Summary

| Status        | Count |
|---------------|-------|
| verified      | 3     |
| uncertain     | 0     |
| contradicted  | 0     |
| **Total**     | **3** |

All three finder findings verified. LSP findReferences re-runs matched the finder's reported reference counts and caller locations exactly. Cited code snippets match live source at cited lines. No pre-filter to re-run (category declares `none`). No contradictions.

---

## Deterministic Pre-filter

**Status:** none — category entry declares no executable pre-filter. No re-run step applicable.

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
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useRegisteredShortcodes.ts:53:17 (useRegisteredShortcodes)"
          result: "10 references across 3 files — production callers: ShortcodeField.tsx:15 (import), ShortcodeField.tsx:69 (call site). Test file accounts for remaining 7 references. Production caller at ShortcodeField.tsx:69 destructures only {shortcodes, loading}, dropping error. LSP result matches finder exactly."
      cited_code: |
        // useRegisteredShortcodes.ts lines 101-108 (live — return shape confirmed):
        return {
          shortcodes: query.data ?? [],
          loading: query.isLoading,
          isRefetching: query.isFetching && !query.isLoading,
          error: query.error,   // <-- returned but dropped by caller
        }

        // ShortcodeField.tsx line 69 (live — caller confirmed):
        const { shortcodes, loading } = useRegisteredShortcodes()
        // error destructured out; no error branch in tag picker render path

        // ShortcodeField.tsx lines 163-182 (live — no error UI confirmed):
        // SelectValue placeholder is loading ? 'Loading shortcodes…' : config.placeholder ?? 'Select a shortcode…'
        // No error branch exists.
      references:
        - "src/hooks/useRegisteredShortcodes.ts:101-109 (return shape)"
        - "src/components/fields/ShortcodeField.tsx:69 (caller drops error)"
        - "src/components/fields/ShortcodeField.tsx:163-182 (no error UI in tag picker)"
    what: "`useRegisteredShortcodes` returns an `error` field that `ShortcodeField` (sole production caller) drops entirely, leaving the tag picker with no error feedback on REST fetch failure."
    why: "When the `/wce/v1/shortcodes/registered` endpoint fails, the tag picker silently shows an empty dropdown with no indication that a network error occurred; the user cannot distinguish a broken backend from a site with no registered shortcodes."
    suggested_direction: "The tag picker render path in ShortcodeField should branch on the error state to surface a visible error message, matching the pattern used by MenuField for its useMenuList error."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences at useRegisteredShortcodes.ts:53:17 returned 10 references across 3 files — production caller count (ShortcodeField.tsx:69) matches finder exactly. Live reads of ShortcodeField.tsx:69 and lines 163-182 confirm the destructuring drops error and the Select placeholder has no error branch."

  - finding_id: src-hooks-error-handling-theater-2
    file: src/hooks/useSvgSprite.tsx
    line: 12
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useSvgSprite.tsx:12:17 (useSvgSprite)"
          result: "9 references across 5 files — production callers: ButtonGroupField.tsx:4+33, ColorField.tsx:5+21, IconField.tsx:5+22. Test file (useSvgSprite.test.tsx) adds 2 references. LSP result matches finder exactly. IconField.tsx:22 confirmed as only caller that destructures all three returns."
      cited_code: |
        // useSvgSprite.tsx line 12 (live — return type confirmed):
        export function useSvgSprite(svgPath: string): {
          loading: boolean
          error: string | null
          renderIcon: (symbolId: string, props?: SVGProps<SVGSVGElement>) => ReactElement | null
        }

        // useSvgSprite.tsx lines 56-58 (live — renderIcon null guard confirmed):
        const renderIcon = useCallback(
          (symbolId: string, props?: SVGProps<SVGSVGElement>): ReactElement | null => {
            if (loading || error) return null

        // ButtonGroupField.tsx line 33 (live — confirmed drops loading+error):
        const { renderIcon } = useSvgSprite(svgPath)

        // ColorField.tsx line 21 (live — confirmed drops loading+error):
        const { renderIcon } = useSvgSprite(svgPath)

        // IconField.tsx line 22 (live — correctly consumes all three):
        const { loading, error, renderIcon } = useSvgSprite(svgPath)
        // IconField renders error UI at lines 91-93: {error && <p className="text-xs text-destructive">{error}</p>}
      references:
        - "src/hooks/useSvgSprite.tsx:56-60 (renderIcon returns null when loading||error)"
        - "src/components/fields/ButtonGroupField.tsx:33 (drops loading+error)"
        - "src/components/fields/ColorField.tsx:21 (drops loading+error)"
        - "src/components/fields/IconField.tsx:22 (correctly consumes loading+error, shows error UI at lines 91-93)"
    what: "`useSvgSprite` returns `loading` and `error` that `ButtonGroupField` and `ColorField` drop, causing silent icon-render failures with no user-facing error feedback."
    why: "If the SVG sprite fetch fails (network error, 404, or malformed response), `renderIcon` silently returns `null` in both components — button group icons and swatch icons are absent without any error or loading indicator, making the sprite-fetch failure invisible to the user and undiagnosable without DevTools."
    suggested_direction: "ButtonGroupField and ColorField should consume the `loading` and `error` returns from `useSvgSprite` and render a fallback UI on error, matching the pattern already implemented in IconField."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences at useSvgSprite.tsx:12:17 returned 9 references across 5 files — matches finder exactly. Live reads confirm ButtonGroupField.tsx:33 and ColorField.tsx:21 destructure only {renderIcon}; IconField.tsx:22 correctly destructures {loading, error, renderIcon} and renders an error paragraph at lines 91-93. The renderIcon null-on-error guard at useSvgSprite.tsx:58 confirmed."

  - finding_id: src-hooks-error-handling-theater-3
    file: src/hooks/usePostSearch.ts
    line: 69
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      cited_code: |
        // usePostSearch.ts lines 65-77 (live — silent body-parse swallow confirmed):
        } catch (err) {
          if (err instanceof Response) {
            const body = await err.clone().json().catch(() => ({}))
            //                                        ^^^^^^^^^^^
            // JSON parse failure silently swallowed — no logging
            throw Object.assign(new Error(`Post search failed: ${err.status}`), {
              status: err.status,
              code: (body as { code?: string }).code,
            })
          }
          throw err
        }

        // useUserSearch.ts lines 67-79 (live — same pattern confirmed):
        } catch (err) {
          if (err instanceof Response) {
            const body = await err.clone().json().catch(() => ({}))
            // no logging
            throw Object.assign(new Error(`User search failed: ${err.status}`), { ... })
          }
          throw err
        }

        // useTermSearch.ts lines 64-76 (live — same pattern confirmed):
        // useMenuList.ts lines 49-61 (live — same pattern confirmed):
        // All four use .catch(() => ({})) with no logging.

        // useRegisteredShortcodes.ts lines 78-87 (live — logged variant confirmed):
        .catch((parseErr) => {
          console.warn(
            'useRegisteredShortcodes: error response body was not JSON',
            parseErr,
          )
          return {}
        })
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
    verifier_status: verified
    verifier_notes: "Live reads of all four cited hooks confirm the pattern: usePostSearch.ts:70, useUserSearch.ts:72, useTermSearch.ts:69, and useMenuList.ts:54 all use `.catch(() => ({}))` with no logging. useRegisteredShortcodes.ts:81-86 confirms the console.warn reference variant. Cited line ranges match the live source precisely."
```

---

## Coverage Gaps

No pre-filter was defined for this category (declared `none`). No coverage gaps to report from a deterministic pre-filter run.

---

## Git Status Confirmation

Source files are strictly read-only. Only `verifier-error-handling-theater.md` (this file) and `process-reflection-verifier-error-handling-theater.md` are written in this dispatch. No source file was modified.
