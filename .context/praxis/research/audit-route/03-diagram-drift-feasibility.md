# Research: Diagram-Drift Audit Feasibility

Conducted during create-spec Phase 2 for the `audit-route` spec. Investigates whether the praxis diagram corpus can be checked against source code for drift.

## Corpus

Eight files in `.context/praxis/diagrams/`:
- `architecture/overall-architecture.md` (status: implemented)
- `architecture/validation-flow.md` (status: implemented)
- `architecture/crud-operations.md` (status: implemented)
- `architecture/reconciliation-flow.md` (status: implemented)
- `architecture/recursive-nesting.md` (status: implemented)
- `preview/initial-load-sequence.md` (status: planned)
- `preview/live-update-cycle.md` (status: planned)
- `README.md` (format documentation, not a real diagram)

## Classification

**Concrete-checkable (5 diagrams)** — Names specific files, classes, functions, control-flow steps. Agent can locate and verify directly:
- `reconciliation-flow.md` — names `reconcileValues()`, `reconcileSections()`, `reconcileFields()`; three-step structure with explicit "Step 1 / Step 2 / Step 3" matching code comments
- `validation-flow.md` — names `validateTopLevelFields()`, `validateSectionsRecursive()`, `validateRule()`; debounce timing explicit
- `crud-operations.md` — names `addSectionOp()`, `removeSectionOp()`, `duplicateSectionOp()`, etc., though some names may be at abstraction level
- `overall-architecture.md` — high-fidelity; names AdminPages, MetaBox, EditorStateProvider, sectionsDataLayer.ts, ValidationProvider; matches observed code structure
- `recursive-nesting.md` — names component recursion cycle (TopLevelFields → SectionsField → ComponentList → ComponentCard → ComponentBody → FieldRenderer); path-growth pattern

**Pattern-checkable (2 diagrams)** — Sequence/flow that agent can verify by tracing but requires judgement:
- `initial-load-sequence.md` — status `planned`; describes future workflow
- `live-update-cycle.md` — status `planned`; conditional control flow gated on `triggersPreviewRefresh`

**Conceptual (1 diagram)** — README; format documentation, not drift-checkable.

## Sample drift checks

Performed live drift checks against three concrete-checkable diagrams. **No drift detected** in any of the three:

- `reconciliation-flow.md` vs `src/lib/sectionsDataLayer.ts` — three-step structure matches code (line 259 = "Step 1: Build values from config", line 390-414 = "Step 2: reapply lost values", line 450+ = "Step 3: Orphan tracking")
- `validation-flow.md` vs `src/contexts/ValidationContext.tsx` — debounce timing (100ms), function calls, rule types all match
- `overall-architecture.md` — context provider hierarchy and data-layer wrapping pattern confirmed

The diagrams are well-maintained.

## Recommendation

Diagram-drift is viable as a first-class audit category for v1. Scope to `status: implemented` diagrams only — `planned` diagrams describe future code, so "drift" is meaningless against them. v1 starter scope is the five implemented diagrams in this corpus.

## Agent prompt sketch

Input: a diagram file path and a target codebase scope.

Procedure:
1. Parse frontmatter to confirm `status: implemented`
2. Extract named entities (functions, files, classes, endpoints) from prose and Mermaid blocks
3. Search codebase for each named entity (Glob/Grep)
4. For each found entity, read implementation and verify signatures/control-flow match the diagram's narrative
5. Trace one happy-path execution through the diagram's sequence; confirm code path is traversable
6. Report drift with file:line citations on both sides

Output: structured findings — Matches (verified with citations), Potential drift (entity not found / control flow changed / signature mismatch), Cannot verify (too abstract), Status inference (recommend updating `status` field if drift is structural).

## Limits

A code-reading drift agent misses:
- Behavioural drift in code that still matches the structural diagram (e.g., function added a cache layer but still appears to do what the diagram shows)
- Refactored function names producing false-positive "drift" when code is functionally equivalent under a new name
- Lost semantics where a feature was removed but the diagram describes it
- Deprecated-but-not-removed code that still satisfies the diagram

## Implication for the audit catalogue

The `diagram-drift` category file declares its scope as `status: implemented` diagrams only, includes a do-NOT-flag list for known false-positive shapes (renamed functions with same signature, behavioural-only changes), and recommends running a fuzzy-name-match pass when initial grep returns 0 matches before flagging drift.
