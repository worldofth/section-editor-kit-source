# Vertical Synthesis: project-aware

Area: project-aware
Path: . (project-wide cross-cutting checks)
Audit: 2026-05-12-2
Phase: 5 (vertical synthesis)

## Summary

One verified finding. The project-aware area covers lessons-compliance (project-wide) and diagram-drift. Lessons-compliance returned clean; diagram-drift found one confirmed stale diagram.

## Category Results

### lessons-compliance
Verified clean. All 11 v1-subset lessons checked project-wide — no violations across any area.

### diagram-drift

**One confirmed finding.**

**Finding: project-aware-diagram-drift-1**

The "Context Provider Hierarchy" subgraph in `.context/praxis/diagrams/architecture/overall-architecture.md` (lines 114-120) shows only 3 providers:
```
ConfigProvider → EditorStateProvider → ValidationProvider
```

The actual provider hierarchy in `src/App.tsx` (lines 161-178) has 8 providers (outermost to innermost):
1. PortalContainerProvider
2. WordPressProvider
3. FeatureFlagsProvider
4. FieldTypesProvider
5. ConfigProvider
6. EditorStateProvider
7. HistoryProvider
8. ValidationProvider

Five providers are absent from the diagram: PortalContainerProvider, WordPressProvider, FeatureFlagsProvider, FieldTypesProvider, HistoryProvider.

The diagram acknowledges this gap via a TODO comment at line 37:
> "update — Phase 3 added FeatureFlagsProvider between WordPressProvider and the inner context cascade (per pa-3-5); update diagram to show provider hierarchy split"

**Severity:** medium. The diagram is materially misleading about the application's rendering and context cascade structure. Anyone consulting the diagram to understand how providers nest will miss the feature-flags gate, the field-types registry, the history stack, and the WordPress media frame teardown context.

**Evidence:**
- Diagram: `.context/praxis/diagrams/architecture/overall-architecture.md:114-120`
- Code: `src/App.tsx:161-178`
- `rg 'FeatureFlagsProvider' .context/praxis/diagrams/architecture/overall-architecture.md` → 0 matches (TODO reference only, not in diagram nodes)

## Synthesis

The project-aware area is healthy except for one stale diagram. The lessons-compliance pass across all 11 checked lessons confirms the codebase actively follows the established patterns. The diagram-drift finding is a known deferred task (the diagram itself has the TODO) — it is real, confirmed, and should be updated.

**Verified findings: 1**

```yaml
area: project-aware
findings_count: 1
findings:
  - finding_id: project-aware-diagram-drift-1
    category: diagram-drift
    file: .context/praxis/diagrams/architecture/overall-architecture.md
    location: lines 114-120
    severity: medium
    summary: >
      Context Provider Hierarchy subgraph shows 3 of 8 actual providers.
      Missing: PortalContainerProvider, WordPressProvider,
      FeatureFlagsProvider, FieldTypesProvider, HistoryProvider.
health_signal: one-finding
```
