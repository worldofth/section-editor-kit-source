# Finder: react-editor-fields / inconsistent-patterns

Area: react-editor-fields
Category: inconsistent-patterns
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

**Error-handling sites:**
```
src/components/fields/MapField.tsx:79 — try { ... } catch { // Geocoding failure is non-critical }
src/components/fields/AddressField.tsx:118 — try { ... fetchAutocompleteSuggestions } catch { setSuggestions([]) }
src/components/fields/AddressField.tsx:165 — try { ... fetchFields } catch { setSelectError(true) }
src/components/fields/LocationField.tsx:151 — try { ... fetchAutocompleteSuggestions } catch { setSuggestions([]) }
src/components/fields/LocationField.tsx:199 — try { ... fetchFields } catch { setSelectError(true) }
src/components/fields/LocationField.tsx:232 — try { ... geocode } catch { // Geocoding failure is non-critical }
```

**Async-flow sites:**
```
Lazy import .then() chains in FieldRenderer.tsx:63-120 — React.lazy(() => import(...).then(m => ...))
Async/await used in: AddressField.tsx, LocationField.tsx, MapField.tsx, GalleryField.tsx (via useCms callbacks), FileField.tsx
```

**Naming-convention sites:** No `get*/fetch*/load*` exports found in fields area.

## Judgment pass

### Group 1: Google Places API error handlers (equivalent context)
AddressField.tsx and LocationField.tsx both call the Google Places API (`fetchAutocompleteSuggestions`, place `fetchFields`). Their error-handling patterns are structurally equivalent:
- `fetchSuggestions` catch: both set `suggestions([])` silently — **consistent**
- `handleSelect` catch: both set `selectError(true)` — **consistent**
- `doReverseGeocode` catch in MapField + LocationField: both use `// Geocoding failure is non-critical` comment with empty body — **consistent**

The pattern across the Google Maps field group is internally consistent. These are fire-and-forget user-facing degraded states, not swallowed errors.

### Group 2: lazy() .then() vs async/await in FieldRenderer
FieldRenderer.tsx uses Promise `.then()` exclusively in the lazy import chain (FieldRenderer.tsx:63-120). This is the correct React.lazy pattern — React.lazy requires a `.then(m => ({ default: m.X }))` form to extract the named export. This is not an error-handling inconsistency; it's the required pattern for named-export lazy loading.

### Conclusion
No inter-file inconsistency was found within equivalent-context groups. The Google Maps fields use a consistent error-handling approach; the async patterns across non-Maps fields use `async/await` consistently.

```yaml
findings: []
notes: >
  Pre-filter grouped try/catch sites by equivalent context.
  Google Maps API fields (AddressField, LocationField, MapField) handle
  equivalent operations with consistent patterns: swallowed geocoding
  failures (all three, documented as non-critical), setSelectError(true)
  on selection failures (Address + Location). FieldRenderer's lazy .then()
  chains are the required React.lazy named-export pattern, not inconsistent
  async flow. No inter-file inconsistency found in equivalent-context groups.
```
