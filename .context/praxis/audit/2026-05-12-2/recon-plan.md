# Audit Recon Plan — 2026-05-12-2

**Scope**: Full codebase  
**Audit folder**: `.context/praxis/audit/2026-05-12-2/`  
**Baseline date**: 2026-05-12  
**Status**: Ready for Phase 2 human-decision gate

## Executive Summary

The codebase spans 521 source files (TypeScript/TSX + PHP, excluding worktrees and generated paths). The baseline shows a clean TypeScript surface (zero type-check errors), 3 lint problems in a stale parallel-worktree directory (not production code), and a successful build producing a 489 kB premium bundle. Recent git activity is focused on the audit-route spec authoring (Phases 1–5). The last significant production work was the e2e-tests spec (automated-e2e-tests Phase 7.5/7.6), which touched the TypeScript data layer (pa-9-5 reconciliation) and the PHP pro plugin (e2e-7.5-3 GlobalSectionsRepository bug fix).

The recon plan proposes **5 areas** with **18 total (area, category) dispatch pairs**:

- 2 TypeScript areas: `react-editor-fields` (5 categories), `react-editor-core` (5 categories)
- 2 PHP areas: `php-free-plugin` (4 categories), `php-pro-plugin` (4 categories)
- 1 project-aware area: `project-aware` (2 categories)

Two areas are flagged cross-cutting (`react-editor-fields`, `react-editor-core`), which will trigger horizontal-synthesis dispatch in Phase 6.

---

## Area 1: react-editor-fields

**Path**: `src/components/fields/`  
**Files**: ~90 TypeScript/TSX files  
**Effort**: High  
**Cross-cutting**: Yes

### Recommended Categories

| Category | Applicability | Has Pre-filter | Cross-cutting |
|----------|--------------|----------------|---------------|
| `dead-code` | language: ts | yes | no |
| `premature-abstraction-and-overengineering` | language: ts | yes | no |
| `inconsistent-patterns` | language-agnostic | yes | yes |
| `error-handling-theater` | language-agnostic | none | no |
| `barrel-files` | language: ts | yes | no |

**Reasoning**: The largest TypeScript area (90 files, 4301-line test file). The git log shows multiple data-layer fixes targeting field components. 32+ distinct field-type components sharing a structural pattern; deviation from that pattern is a common source of debt. FieldRenderer.tsx cross-cuts into editor-core through its dispatch mechanism, making this area cross-cutting.

---

## Area 2: react-editor-core

**Path**: `src/` (excluding `src/components/fields/`)  
**Files**: ~80 TypeScript files  
**Effort**: Medium  
**Cross-cutting**: Yes

### Recommended Categories

| Category | Applicability | Has Pre-filter | Cross-cutting |
|----------|--------------|----------------|---------------|
| `dead-code` | language: ts | yes | no |
| `entry-point-audit` | language-agnostic | none | no |
| `comments` | language-agnostic | none | no |
| `inconsistent-patterns` | language-agnostic | yes | yes |
| `lessons-compliance` | project-aware | partial | no |

**Reasoning**: Covers App.tsx, main.tsx, src/contexts/, src/hooks/, src/lib/, src/types/, src/admin/, src/preview/. sectionsDataLayer.ts (1121 lines) is the data-layer core. The 48 codified lessons include several that directly govern this layer (data-layer-context-flow weight 5, handoff-runtime-read weight 5). cross_cutting: true because context API shape and hook naming ripple into the fields layer.

---

## Area 3: php-free-plugin

**Path**: `site/web/app/plugins/wp-component-editor/includes/`  
**Files**: ~14 PHP files  
**Effort**: Medium  
**Cross-cutting**: No

### Recommended Categories

| Category | Applicability | Has Pre-filter | Cross-cutting |
|----------|--------------|----------------|---------------|
| `error-handling-theater` | language-agnostic | none | no |
| `inconsistent-patterns` | language-agnostic | yes | no |
| `documentation-code-mismatch` | language-agnostic | none | no |
| `comments` | language-agnostic | none | no |

**Reasoning**: ConfigTransformer.php and RestController.php appear frequently in recent commits. The WP REST API error-return handling is a documented risk (wp-apifetch-parse-false-rejects lesson). PHPDoc annotations may have drifted from actual RestController behaviour. cross_cutting: false — bounded PHP layer.

---

## Area 4: php-pro-plugin

**Path**: `site/web/app/plugins/wp-component-editor-pro/includes/`  
**Files**: ~11 PHP files  
**Effort**: Low  
**Cross-cutting**: No

### Recommended Categories

| Category | Applicability | Has Pre-filter | Cross-cutting |
|----------|--------------|----------------|---------------|
| `error-handling-theater` | language-agnostic | none | no |
| `documentation-code-mismatch` | language-agnostic | none | no |
| `inconsistent-patterns` | language-agnostic | yes | no |
| `comments` | language-agnostic | none | no |

**Reasoning**: GlobalSectionsRepository.php was the site of an e2e-7.5-3 production bug fix. PHPDoc annotations on contract-implementing classes (GlobalSectionsTableContract, UsageTableContract) may have drifted. Smaller surface than the free plugin. cross_cutting: false — bounded PHP layer.

---

## Area 5: project-aware

**Path**: `.` (full project)  
**Files**: N/A (singleton dispatch)  
**Effort**: Low  
**Cross-cutting**: No

### Recommended Categories

| Category | Applicability | Has Pre-filter | Cross-cutting |
|----------|--------------|----------------|---------------|
| `lessons-compliance` | project-aware | partial | no |
| `diagram-drift` | project-aware | partial | no |

**Reasoning**: Project-aware categories run once for the full project. The 48 codified lessons include several deterministic-checkable lessons. Diagrams in `.context/praxis/diagrams/` are drift-checkable against source. cross_cutting: false — singleton dispatches.

---

## Source Files Sampled

| File | Why Selected |
|------|-------------|
| `src/lib/sectionsDataLayer.ts` | Largest non-test lib file (1121 lines); highest churn in pa-8.5-2/pa-9-5 |
| `src/components/fields/LocationField.tsx` | Largest field component (447 lines) |
| `src/contexts/EditorStateContext.tsx` | Core context layer |
| `src/hooks/useGlobalSectionOrphanReconciliation.ts` | Post-mount async reconciliation (recent lesson) |
| `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` | Most-referenced PHP class in recent git log |
| `site/web/app/plugins/wp-component-editor/includes/RestController.php` | HTTP boundary |
| `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` | Cross-plugin contract; site of e2e-7.5-3 production bug |
| `src/App.tsx` | Application entry point |
| `src/components/fields/FieldRenderer.test.tsx` | Largest test file (4301 lines); test density signal |

---

## Out-of-Scope Observations

1. **Baseline type-check clean** — Zero TypeScript errors. Healthy baseline.
2. **Lint errors in stale worktree** — 3 problems (2 errors, 1 warning) in `.claude/parallel-worktrees/wt-discovery/` paths. Not production code; stale worktree artefact. Recommended: add `-not -path '*/.claude/*'` to Phase 0 find command.
3. **Build succeeds** — Both free and premium bundles succeed. Premium main bundle: 489 kB (gzip 101 kB). Bundle size not audited by any current category.
4. **File inventory over-counts** — 898 files in baseline vs ~521 actual (stale wt-discovery worktree inflates count). Recommended SKILL.md fix: add `.claude/` exclusion to Phase 0 file-inventory find command.
5. **dependency-direction not in catalogue** — Would cover TypeScript import-graph violations. Not present; not added. Recommend as a future catalogue addition via overview Section 3.
6. **boundary-contract-drift language: ts** — Not applicable to PHP areas. TypeScript–PHP REST contract drift partially captured by documentation-code-mismatch. Recommend extending applicability to language-agnostic.
7. **dead-code language: ts** — Not applicable to PHP areas. Unused PHP method concern partially captured by documentation-code-mismatch.

---

*Recon plan ready for Phase 2 human-decision gate. The human may APPROVE, REQUEST_CHANGES, or CANCEL.*
