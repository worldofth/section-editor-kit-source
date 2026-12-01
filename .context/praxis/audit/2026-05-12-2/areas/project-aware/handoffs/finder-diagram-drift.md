# Finder: project-aware / diagram-drift

Area: project-aware
Category: diagram-drift
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

Diagrams checked: `.context/praxis/diagrams/architecture/` — 5 `status: implemented` diagrams:
1. `overall-architecture.md`
2. `reconciliation-flow.md`
3. `validation-flow.md`
4. `field-registration-flow.md` (if present)
5. `save-flow.md` (if present)

**Pre-filter command:** `rg -l 'status: implemented' .context/praxis/diagrams/architecture/`

## Judgment pass

### overall-architecture.md: Context Provider Hierarchy subgraph

**Diagram side** (lines 114-120):
```
subgraph providers ["Context Provider Hierarchy"]
    direction TB
    CONFIG_CTX["ConfigProvider"]
    EDITOR_CTX["EditorStateProvider"]
    VALID_CTX["ValidationProvider"]
    CONFIG_CTX --> EDITOR_CTX --> VALID_CTX
end
```

The subgraph shows only 3 providers: ConfigProvider → EditorStateProvider → ValidationProvider.

**Code side** (`src/App.tsx:159-180`) — actual provider hierarchy (outermost to innermost):
1. PortalContainerProvider
2. WordPressProvider
3. FeatureFlagsProvider
4. FieldTypesProvider
5. ConfigProvider
6. EditorStateProvider
7. HistoryProvider
8. ValidationProvider

**Confirmation:** `rg 'FeatureFlagsProvider' .context/praxis/diagrams/architecture/overall-architecture.md` — 0 matches.

**Diagram's own acknowledgement:** overall-architecture.md line 37 contains a TODO:
> "update — Phase 3 added FeatureFlagsProvider between WordPressProvider and the inner context cascade (per pa-3-5); update diagram to show provider hierarchy split."

The TODO acknowledges the gap explicitly. The providers subgraph is missing 5 providers: PortalContainerProvider, WordPressProvider, FeatureFlagsProvider, FieldTypesProvider, and HistoryProvider.

**Finding:** The "Context Provider Hierarchy" subgraph in overall-architecture.md shows only 3 of the 8 actual providers. The 5 omitted providers (PortalContainerProvider, WordPressProvider, FeatureFlagsProvider, FieldTypesProvider, HistoryProvider) are all live in App.tsx. The diagram has an open TODO acknowledging at least FeatureFlagsProvider is missing.

### reconciliation-flow.md

`reconcileValues`, `reconcileSections`, `reconcileFields` verified present in `src/lib/sectionsDataLayer.ts`. ✓

### validation-flow.md

`validateTopLevelFields`, `validateSectionsRecursive`, `validateRule` verified present. ✓

```yaml
findings:
  - finding_id: project-aware-diagram-drift-1
    area: project-aware
    category: diagram-drift
    file: .context/praxis/diagrams/architecture/overall-architecture.md
    location: lines 114-120 (Context Provider Hierarchy subgraph)
    description: >
      The "Context Provider Hierarchy" subgraph shows only 3 providers
      (ConfigProvider → EditorStateProvider → ValidationProvider). The
      actual App.tsx provider hierarchy has 8 providers; 5 are absent from
      the diagram: PortalContainerProvider, WordPressProvider,
      FeatureFlagsProvider, FieldTypesProvider, HistoryProvider.
      The diagram contains an open TODO at line 37 acknowledging at least
      FeatureFlagsProvider is missing (added in pa-3-5).
    evidence_code: src/App.tsx lines 159-180
    evidence_diagram: .context/praxis/diagrams/architecture/overall-architecture.md lines 114-120
    severity: medium
notes: >
  reconciliation-flow.md and validation-flow.md verified accurate.
  One confirmed diagram-drift finding: overall-architecture.md Context
  Provider Hierarchy subgraph is missing 5 of 8 actual providers.
  The diagram has an open TODO acknowledging this gap.
```
