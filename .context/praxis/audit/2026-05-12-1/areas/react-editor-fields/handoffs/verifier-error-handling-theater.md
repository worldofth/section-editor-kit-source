# Verifier: react-editor-fields / error-handling-theater

**Area**: react-editor-fields  
**Path**: src/components/fields/  
**Category**: error-handling-theater  
**Date**: 2026-05-12  
**Audit**: 2026-05-12-1  
**Verifier input**: areas/react-editor-fields/handoffs/finder-error-handling-theater.md

## Step 1 — Read finder output

Finder reported 2 findings:
- `react-editor-fields-error-handling-theater-1` at `AddressField.tsx:134` (medium confidence)
- `react-editor-fields-error-handling-theater-2` at `LocationField.tsx:167` (medium confidence)

## Step 2 — Re-run deterministic pre-filter

Category `error-handling-theater` has `Deterministic pre-filter: none`. Verification falls back to re-reading cited source code.

## Step 3 — Verify cited evidence

**Finding 1 (AddressField.tsx:134)**:
Read lines 128–140 in `src/components/fields/AddressField.tsx`. The cited code snippet matches the live file exactly:
```
} catch {
  if (!mountedRef.current) return
  setSuggestions([])
}
```
The catch block is on a `fetchAutocompleteSuggestions` call (line 131). The error body discards the exception — no logging, no error state set. `setSuggestions([])` makes a failed Places API call indistinguishable from a zero-result response. The finder's claim that "error identity is lost" is accurate. The caller pattern (`handleInputChange` consuming the suggestions) does not have a separate error branch; it only renders the suggestions list. Evidence checks out.

**Finding 2 (LocationField.tsx:167)**:
Read lines 163–172 in `src/components/fields/LocationField.tsx`. Byte-for-byte identical pattern to AddressField.tsx:134 — same catch body, same `setSuggestions([])` call, same `mountedRef.current` guard. The finder's description is accurate.

## Step 4 — Assign status and write output

Both findings are confirmed. No pre-filter to contradict. Cited code matches exactly. Neither finding is contradicted.

## Findings

```yaml
findings:
  - finding_id: "react-editor-fields-error-handling-theater-1"
    file: src/components/fields/AddressField.tsx
    line: 134
    category: "error-handling-theater"
    severity: low
    confidence: medium
    evidence:
      deterministic: []
      cited_code: |
        } catch {
          if (!mountedRef.current) return
          setSuggestions([])
        }
      references:
        - "src/components/fields/AddressField.tsx:131 (fetchAutocompleteSuggestions call)"
        - "src/components/fields/AddressField.tsx:136 (setSuggestions called with empty array)"
    what: "Google Places autocomplete failure is swallowed — suggestions silently reset to empty with no error signal to the user"
    why: "The empty catch body discards the error identity; a Places API failure (network error, quota exceeded, invalid key) is indistinguishable from a legitimate zero-result response. Users may not understand why autocomplete stopped working."
    suggested_direction: "Surface a brief inline error state (similar to setSelectError pattern at line 185) or log the error to console.warn so failures are observable in development."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live code at AddressField.tsx:134 matches the cited snippet exactly. Empty catch body confirmed — no error variable, no logging, no user-facing error signal. Pattern is distinguishable from the setSelectError pattern at line 185 which DOES surface an error state. Confidence maintained at medium (not high) because the Do NOT flag list's fire-and-forget carve-out could apply; the autocomplete failure is a soft degradation of a UI enhancement, not a data-loss path."

  - finding_id: "react-editor-fields-error-handling-theater-2"
    file: src/components/fields/LocationField.tsx
    line: 167
    category: "error-handling-theater"
    severity: low
    confidence: medium
    evidence:
      deterministic: []
      cited_code: |
        } catch {
          if (!mountedRef.current) return
          setSuggestions([])
        }
      references:
        - "src/components/fields/LocationField.tsx:164 (fetchAutocompleteSuggestions call)"
        - "src/components/fields/LocationField.tsx:169 (setSuggestions called with empty array)"
    what: "Google Places autocomplete failure in LocationField is swallowed — same pattern as AddressField:134"
    why: "Same rationale as react-editor-fields-error-handling-theater-1: error identity lost, failure indistinguishable from zero results."
    suggested_direction: "Surface a brief inline error state consistent with the setSelectError pattern already used elsewhere in the same file (line 222)."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live code at LocationField.tsx:167 matches the cited snippet exactly — byte-identical pattern to AddressField.tsx:134. The inconsistency within the same file (LocationField.tsx:222 uses setSelectError for selection errors but not for autocomplete errors) is additional evidence this is worth addressing. Confidence maintained at medium for same rationale as finding-1."
```

## Coverage gaps

The pre-filter is `none`, so coverage gaps cannot be identified via deterministic means. One observation: the finder noted `LocationField.tsx:242` and `MapField.tsx:84` as out-of-scope (documented "non-critical" fire-and-forget geocoding suppressions). These were correctly excluded per the Do NOT flag list. No additional coverage gaps identified.
