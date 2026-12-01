# Finder: react-editor-fields / error-handling-theater

**Area**: react-editor-fields  
**Path**: src/components/fields/  
**Category**: error-handling-theater  
**Date**: 2026-05-12  
**Audit**: 2026-05-12-1

## Pre-filter

Category `error-handling-theater` has `Deterministic pre-filter: none`. The category instructs the finder to read affected files directly. Candidate sweep: `rg -l 'catch' src/components/fields/` returned four files:

- `src/components/fields/AddressField.tsx` (2 catch blocks)
- `src/components/fields/GlobalSectionField.tsx` (1 .catch() handler)
- `src/components/fields/LocationField.tsx` (3 catch blocks)
- `src/components/fields/MapField.tsx` (1 catch block)

## Judgment pass

**GlobalSectionField.tsx:73** — `.catch((err: unknown) => { setError(err instanceof Error ? err.message : 'Failed to load global section'); setIsLoading(false) })`. Proper error handler — extracts the error message and surfaces it to the UI via state. NOT theater. **Excluded.**

**AddressField.tsx:134** — `catch { setSuggestions([]) }`. Empty catch body (no error variable, no logging, no user-facing error signal for the autocomplete failure). The fetch of autocomplete suggestions failed silently — suggestions are set to empty but the user has no indication that the Places API failed vs. returned no results. However, this is a Google Maps autocomplete on a non-critical UI enhancement (autocomplete suggestions). Questionable but borderline — suggestive of theater since the error identity is lost.

**AddressField.tsx:185** — `catch { if (mountedRef.current) setSelectError(true) }`. Sets `selectError` state which renders an error state to the user. This surfaces an error signal (even if vague). NOT theater — the error is surfaced, just without specifics. **Excluded.**

**LocationField.tsx:167** — Same pattern as AddressField.tsx:134. Autocomplete suggestions failure is swallowed, suggestions set to empty. Same judgment applies.

**LocationField.tsx:222** — `catch { if (mountedRef.current) setSelectError(true) }`. Same as AddressField.tsx:185. **Excluded.**

**LocationField.tsx:242** — `catch { // Geocoding failure is non-critical }`. Explicit suppression with a comment. The `doReverseGeocode` function is called for reverse geocoding on map click — failure means the address string is not populated, but the lat/lng is still updated via `onChange`. The comment documents the intent. This is closer to a documented fire-and-forget than theater — the Do NOT flag list says "don't flag `.catch(() => {})` on Promises explicitly documented as fire-and-forget side effects where failure is intentionally tolerated." Borderline; flagged as low confidence.

**MapField.tsx:84** — Same geocoding pattern with same comment "Geocoding failure is non-critical". Same analysis as LocationField.tsx:242.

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:
```

## Out-of-scope observations

- `LocationField.tsx:242` and `MapField.tsx:84` both suppress geocoding errors with an explicit "non-critical" comment. These are borderline per the Do NOT flag list's fire-and-forget carve-out. Not flagged, but the synthesis layer may note the pattern as an inconsistency (AddressField and LocationField do have setSelectError for selection failures, but geocoding failures are universally silent across both).
