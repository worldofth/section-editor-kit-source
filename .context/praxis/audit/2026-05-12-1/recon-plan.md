# Recon Plan — Audit 2026-05-12-1

**Scope**: Full codebase  
**Generated**: 2026-05-12  
**Areas proposed**: 5  
**Effort summary**: 2 high, 2 medium, 1 low

---

## Executive Summary

The codebase has a clean baseline (type-check, lint, and build all pass). 521 source
files (TS/TSX/PHP) are in scope after excluding node_modules, vendor, dist, and
site/web/wp. The project is a dual-plugin WordPress component editor: a React frontend
in `src/` (fields, contexts, hooks, lib) and a PHP backend in two plugins (free +
premium). The dominant risk areas from git-log churn and baseline signals are the
32+ field-type components in `src/components/fields/` (complex, high-churn, high
test density), the data-layer core in `src/lib/` + `src/contexts/` (heavy tests,
architectural significance), and the PHP REST API boundary where recent production
bugs (pa-8.5, pa-9-2, e2e-7.5-3) suggest drift risk. Two project-aware categories
(lessons-compliance, diagram-drift) apply once to the full project.

---

## Area 1: react-editor-fields

| Property | Value |
|---|---|
| **Path** | `src/components/fields/` |
| **Cross-cutting?** | Yes |
| **Effort** | High |
| **Files** | ~168 TypeScript/TSX files |

### Proposed Categories

| Category ID | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| dead-code | language: ts | no | included in area effort |
| premature-abstraction-and-overengineering | language: ts | no | included |
| inconsistent-patterns | language-agnostic | yes | included |
| error-handling-theater | language-agnostic | no | included |
| barrel-files | language: ts | no | included |

**Recon reasoning**: 168 files, highest test density in the project
(`FieldRenderer.test.tsx` at 1210 lines). Multiple recent git commits address
data-layer bugs in this layer (pa-8.5-2, pa-9-5). Patterns drift across 32+
field types; inconsistent patterns and premature abstraction are the most likely
structural findings. `barrel-files` is included because the lessons corpus
explicitly names it as a risk for the TypeScript layer. `cross_cutting: true`
because FieldRenderer and the field-type registry are referenced from other areas.

---

## Area 2: react-editor-core

| Property | Value |
|---|---|
| **Path** | `src/` (excluding `src/components/fields/`) |
| **Cross-cutting?** | Yes |
| **Effort** | Medium |
| **Files** | ~80 TypeScript/TSX files (contexts, hooks, lib, types, admin, preview, root) |

### Proposed Categories

| Category ID | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| dead-code | language: ts | no | included |
| entry-point-audit | language-agnostic | yes | included |
| comments | language-agnostic | no | included |
| inconsistent-patterns | language-agnostic | yes | included |
| lessons-compliance | project-aware | no | included |

**Recon reasoning**: `src/lib/sectionsDataLayer.ts` (1121 lines) and
`src/lib/sectionsDataLayer.test.ts` (4301 lines) signal high complexity in the
data layer. The contexts layer (EditorStateContext, ConfigContext, HistoryContext,
ValidationContext) is architecturally central. `entry-point-audit` covers the
module entry points (App.tsx, main.tsx, admin entry) and primary lib exports —
ensuring the public surface is intentional and that internal-only exports are not
accidentally exposed. (The originally-drafted `dependency-direction` category is not
in the current 14-entry catalogue; it is flagged in Out-of-Scope Observations as a
future catalogue candidate.) `lessons-compliance` covers 48 codified lessons,
several targeting this exact layer (handoff-runtime-read, data-layer-context-flow,
barrel-files). `cross_cutting: true` because patterns in lib and contexts define
the contract consumed by the fields layer.

---

## Area 3: php-free-plugin

| Property | Value |
|---|---|
| **Path** | `site/web/app/plugins/wp-component-editor/includes/` |
| **Cross-cutting?** | No |
| **Effort** | Medium |
| **Files** | 33 PHP files |

### Proposed Categories

| Category ID | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| error-handling-theater | language-agnostic | no | included |
| inconsistent-patterns | language-agnostic | no | included |
| documentation-code-mismatch | language-agnostic | no | included |
| comments | language-agnostic | no | included |

**Recon reasoning**: ConfigTransformer.php is the most-mentioned PHP class in
recent git commits. RestController.php implements the HTTP boundary contract with
the TypeScript frontend. `error-handling-theater` is the primary category:
the wp-apifetch-parse-false-rejects lesson documents a silent production bug caused
by ambiguous PHP error returns; WordPress REST API error response patterns that look
correct but fail silently in edge cases are a known risk here. `documentation-code-mismatch`
covers PHPDoc annotations, inline comments, and wp-apifetch contract expectations
that may have drifted from actual RestController behaviour — a language-agnostic
substitute for the contract-drift signal. (`boundary-contract-drift` is
`language: ts` and therefore inapplicable to this PHP area; see Out-of-Scope
Observations for the catalogue-revision suggestion.)

---

## Area 4: php-pro-plugin

| Property | Value |
|---|---|
| **Path** | `site/web/app/plugins/wp-component-editor-pro/includes/` |
| **Cross-cutting?** | No |
| **Effort** | Low |
| **Files** | 23 PHP files |

### Proposed Categories

| Category ID | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| error-handling-theater | language-agnostic | no | included |
| documentation-code-mismatch | language-agnostic | no | included |
| inconsistent-patterns | language-agnostic | no | included |
| comments | language-agnostic | no | included |

**Recon reasoning**: Smaller, focused surface. GlobalSectionsRepository was the
site of a production bug (e2e-7.5-3: no-op classification in `update()`).
`documentation-code-mismatch` covers PHPDoc annotations and inline expectations on
contract-implementing classes (GlobalSectionsTableContract, UsageTableContract)
that may have drifted from actual method implementations — a language-agnostic
substitute for the originally-drafted `boundary-contract-drift` and `dead-code`
categories, both `language: ts` and therefore inapplicable to this pure PHP area
(see Out-of-Scope Observations). `comments` covers explanatory comments in the
global-sections data path that may be stale relative to the e2e-7.5-3 bug fix.

---

## Area 5: project-aware

| Property | Value |
|---|---|
| **Path** | `.` (full project, singleton dispatch) |
| **Cross-cutting?** | No |
| **Effort** | Low |

### Proposed Categories

| Category ID | Applicability | Cross-cutting | Effort |
|---|---|---|---|
| lessons-compliance | project-aware | no | included |
| diagram-drift | project-aware | no | included |

**Recon reasoning**: Both project-aware categories apply once to the full project.
The lessons corpus has 48 entries (5 weight-5, several weight-4); the checkable
subset (grep/read-checkable) is approximately 38-42% per spec §Epistemic Humility.
The diagram corpus has 7 drift-checkable diagrams. Effort is low because both
categories have bounded candidate sets and partial pre-filters.

---

## Sample Files Examined

| File | Reason for Selection |
|---|---|
| `src/lib/sectionsDataLayer.ts` | Largest non-test lib file; high git churn (pa-8.5-2, pa-9-5) |
| `src/components/fields/LocationField.tsx` | Largest field component (447 lines) |
| `src/contexts/EditorStateContext.tsx` | Core state-management context |
| `src/hooks/useGlobalSectionOrphanReconciliation.ts` | Post-mount async reconciliation; recent lesson origin |
| `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` | Most-referenced PHP class in git log |
| `site/web/app/plugins/wp-component-editor/includes/RestController.php` | HTTP boundary |
| `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` | Cross-plugin contract; recent production bug |
| `src/App.tsx` | Application entry point |
| `src/components/fields/FieldRenderer.test.tsx` | Largest test file (1210 lines); signals field-layer test density |

**Selection rationale**: Highest-churn files from git-log combined with size
outliers from file-inventory, covering both TypeScript and PHP surfaces, both
free and premium plugin stacks.

---

## Out-of-Scope Observations

- **Clean baseline**: type-check, lint, and build all pass with zero errors. This
  is baseline state, not a finding — confirms the TypeScript surface is currently
  healthy.
- **Bundle size note**: premium build produces a 489 kB main bundle. Bundle size
  is not in any current audit category but may warrant a future catalogue addition.
- **Cache files in inventory**: `site/web/app/cache/` contains ~230 Acorn PHP
  view-cache files that appear in the file inventory. Future audits should add
  `-not -path '*/cache/*'` to the file-inventory command's exclusion set. Flagged
  as an infrastructure observation, not a code finding.
- **dependency-direction not in catalogue**: `dependency-direction` was drafted
  as a category for `react-editor-core` (import-graph enforcement: lib → contexts
  → hooks → components). It is not in the 14-entry catalogue (`categories/index.md`).
  Replaced with `entry-point-audit` for this audit. Recommended future catalogue
  addition via the overview Section 3 Template Catalogue Recommendations path.
- **boundary-contract-drift language scope**: `boundary-contract-drift` is
  `language: ts` in the catalogue and cannot be assigned to PHP areas. The
  TypeScript–PHP REST contract drift concern is real (wp-apifetch-parse-false-rejects
  lesson). Replaced with `documentation-code-mismatch` in `php-free-plugin` and
  `php-pro-plugin`. Recommended future catalogue revision: extend applicability
  to language-agnostic so PHP REST boundaries can be explicitly audited.
- **dead-code language scope**: `dead-code` is `language: ts` in the catalogue
  and cannot be assigned to PHP areas. Removed from `php-pro-plugin`. The concern
  about unused methods in contract-implementing classes is partially captured by
  `documentation-code-mismatch`. A future PHP-specific or language-agnostic
  dead-code catalogue entry would address this gap explicitly.
