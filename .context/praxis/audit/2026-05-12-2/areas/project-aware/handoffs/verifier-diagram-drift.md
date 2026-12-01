# Verifier: project-aware / diagram-drift

Area: project-aware
Category: diagram-drift
Audit: 2026-05-12-2
Phase: 4 (verifier pass)

## Finder summary

Finder reported one finding (`project-aware-diagram-drift-1`): overall-architecture.md "Context Provider Hierarchy" subgraph shows only 3 providers (ConfigProvider → EditorStateProvider → ValidationProvider) while App.tsx has 8 providers. The diagram has an open TODO acknowledging FeatureFlagsProvider is missing.

## Independent verification

**Code side** — `rg 'FeatureFlagsProvider|FieldTypesProvider|HistoryProvider|PortalContainerProvider|WordPressProvider' src/App.tsx`:
- Lines 161-178: Confirmed all 5 absent providers are present as active JSX wrappers:
  - `<PortalContainerProvider container={portalContainer ?? undefined}>`
  - `<WordPressProvider cmsData={cmsData}>`
  - `<FeatureFlagsProvider featureFlagsUrl={cmsData.featureFlagsUrl}>`
  - `<FieldTypesProvider sectionLists={enrichedSectionLists}>`
  - `<HistoryProvider>`

**Diagram side** — `rg 'FeatureFlagsProvider|FieldTypesProvider|HistoryProvider|PortalContainerProvider|WordPressProvider' .context/praxis/diagrams/architecture/overall-architecture.md`:
- Line 37: TODO comment only (acknowledges FeatureFlagsProvider missing)
- Line 240: PortalContainerProvider mentioned in prose description, not in the diagram subgraph
- The providers subgraph (lines 114-120) contains only CONFIG_CTX, EDITOR_CTX, VALID_CTX — confirmed

**Verdict:** Finding verified. The "Context Provider Hierarchy" subgraph is missing 5 of 8 actual providers. The gap is real and confirmed by independent source inspection.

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
      actual App.tsx provider hierarchy has 8 providers; 5 are absent
      from the diagram: PortalContainerProvider, WordPressProvider,
      FeatureFlagsProvider, FieldTypesProvider, HistoryProvider.
    evidence_code: src/App.tsx lines 161-178
    evidence_diagram: .context/praxis/diagrams/architecture/overall-architecture.md lines 114-120
    severity: medium
    verifier_status: verified
notes: >
  Independent rg verification confirmed: 5 providers present in App.tsx
  JSX (PortalContainerProvider, WordPressProvider, FeatureFlagsProvider,
  FieldTypesProvider, HistoryProvider) are absent from the diagram
  subgraph. The diagram's own TODO at line 37 acknowledges this gap.
  Finding verified.
```
