# Task Creation Result: cev2-6.5-4

## Task Overview
**ID**: cev2-6.5-4 | **Phase**: 6.5 | **Title**: Content-type editor rewrite — full field hierarchy support

The largest task in Phase 6.5 (8hr). Replaces the flat ContentTypeEditor with the App/TopLevelFields/FieldRenderer pipeline so content types get the same editing experience as sections. Deletes ContentTypeEditor.tsx, SectionCardList.tsx, and all flat architecture code.

## Template Catalogue Patterns
- **Generator**: Combined `react-component.md` (component patterns) + `refactor.md` (removal discipline). The removal checklist is critical — old code must be fully deleted.
- **Evaluator**: Full suite + browser with extended hierarchy round-trip scenarios.
- **Documentation**: `standard.md`.

## Validations Rationale
- Full suite: touches both PHP and React extensively
- `browser`: Must verify hierarchical content-type round-trip (tabs, nested sections, settings)

## Prompt Design Choices
The prompt is detailed because the task is large and touches many files. Key decisions:
- Explicit removal checklist to prevent leaving dead code
- Predecessor output section describes both cev2-6.5-1 and cev2-6.5-2 outputs
- Browser scenarios verify the specific `main.yaml` hierarchy structure
- Three lessons prescribed for different aspects: acceptance-criteria (verify round-trip), refactors-replace (delete old), portal-container-radix (handled by App.tsx reuse)

## Concerns and Risks
- **Highest risk task in the phase**. Touches ConfigTransformer, AdminPages, main.tsx, and deletes multiple components.
- The ConfigTransformer content-type path needs careful rework to handle full hierarchy instead of flat extraction. The section path already does this — the generator should reuse that logic.
- Test updates may be extensive — ContentTypeEditor tests and SectionCardList tests are deleted, but new tests may be needed for content-type rendering through App.
- `main.yaml`'s specific hierarchy (tabs with sections and select fields) must round-trip correctly.
