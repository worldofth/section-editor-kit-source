# Finder: react-editor-fields / error-handling-theater

Area: react-editor-fields
Category: error-handling-theater
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

No deterministic pre-filter for this category. Direct read of catch blocks in area files:

Catch sites identified:
- `MapField.tsx:84` — `} catch { // Geocoding failure is non-critical }`
- `AddressField.tsx:134` — `} catch { setSuggestions([]); } finally { ... }`
- `AddressField.tsx:185` — `} catch { if (mountedRef.current) setSelectError(true) }`
- `LocationField.tsx:167` — `} catch { if (mountedRef.current) return; setSuggestions([]) } finally { ... }`
- `LocationField.tsx:222` — `} catch { if (mountedRef.current) setSelectError(true) }`
- `LocationField.tsx:242` — `} catch { // Geocoding failure is non-critical }`

## Judgment pass

### MapField.tsx:84 — Swallowed geocoding error
```typescript
try {
  const result = await geocoderRef.current.geocode({ location: { lat, lng } })
  if (result.results.length > 0) {
    return result.results[0].formatted_address
  }
} catch {
  // Geocoding failure is non-critical
}
return undefined
```
The catch body is empty (comment only). The error is swallowed. The comment documents intent: reverse geocoding failure is non-critical — the map still works without the address label. The function returns `undefined` on failure, which the caller handles gracefully (address display is optional on the map). Per catalogue Do NOT flag: this is intentional fire-and-forget where failure is deliberately tolerated.

### AddressField.tsx:134 — Swallowed Places API error
```typescript
} catch {
  if (!mountedRef.current) return
  setSuggestions([])
} finally {
  if (mountedRef.current) setIsSearching(false)
}
```
Error swallowed; the UI degrades to empty suggestions. This is a user-facing degraded state, not a silent failure — the user sees no results and can retry. No secondary failure cascade. Intentional degradation.

### AddressField.tsx:185 — Select error signal
```typescript
} catch {
  if (mountedRef.current) setSelectError(true)
}
```
Error is surfaced to the user via `selectError` state — not swallowed. This is the correct pattern.

### LocationField.tsx:167, 222 — Identical to AddressField pattern
Same analysis as AddressField — intentional degradation with user-visible state.

### LocationField.tsx:242 — Identical to MapField.tsx:84
Same swallowed geocoding failure with comment; same non-critical rationale.

## Conclusion

All catch blocks in the area are either:
1. Intentional fire-and-forget degradation with documentation (geocoding failures)
2. User-visible error state signals (`setSelectError(true)`)
3. Graceful degradation to empty state (`setSuggestions([])`)

None qualify as error-handling theater per the catalogue's definitions.

```yaml
findings: []
notes: >
  All 6 catch sites in react-editor-fields are intentional degradation
  patterns for Google Maps/Places API failures. Geocoding failures are
  explicitly documented as non-critical; Places API failures set
  user-visible error state (selectError) or degrade to empty suggestions.
  No swallowed errors causing silent secondary failures. No log-and-rethrow
  stack-obscuring patterns. No return-null-on-error converting errors to
  null propagated to unsuspecting callers.
```
