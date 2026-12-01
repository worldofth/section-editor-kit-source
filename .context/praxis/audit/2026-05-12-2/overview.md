# Audit Overview: 2026-05-12-2

Audit: 2026-05-12-2
Phase: 8 (overview)
Generated: 2026-05-12T17:20:00+01:00

## Summary

Full-codebase audit across 5 areas (react-editor-fields, react-editor-core, php-free-plugin, php-pro-plugin, project-aware), 20 (area, category) pairs. One verified finding: a stale architecture diagram. All other areas and categories returned clean. The codebase is in good health.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Stale Context Provider Hierarchy diagram (finding `project-aware-diagram-drift-1`)**

The "Context Provider Hierarchy" subgraph in `.context/praxis/diagrams/architecture/overall-architecture.md` (lines 114–120) shows 3 providers; the actual provider hierarchy in `src/App.tsx` (lines 161–178) has 8. Five providers are absent: PortalContainerProvider, WordPressProvider, FeatureFlagsProvider, FieldTypesProvider, HistoryProvider. The diagram itself carries a TODO comment at line 37 acknowledging the drift. The mismatch is materially misleading for any reader consulting the diagram to understand the rendering tree or context cascade structure.

### Low (L)

None.

### Process Observations

#### Common Friction Points

The horizontal synthesis wave produced 8 files for 8 categories, but 6 of the 8 categories appeared in only one cross-cutting area (not truly cross-area). The horizontal synthesis format handled single-area categories correctly by noting "no cross-area comparison possible" — no friction at output, but the SKILL.md's "union of categories from cross_cutting:true areas" selection logic can produce formally single-area horizontal syntheses. This is expected behaviour for a mostly-clean codebase; no prompt change required.

#### Effective Patterns

The in-generator-execution fallback path preserved all required disciplines (paths-not-content, manifest update, per-area batching, three-verdict shape, contradicted-drop). The manifest grew incrementally with each phase transition and remained readable throughout. The Phase 2 gate (human APPROVE) and Phase 7 gate (human PROCEED) both required no revisions — the recon plan and synthesis outputs were accepted as-is, indicating the upstream phases produced well-calibrated outputs.

#### Prompt Improvement Recommendations

None surfaced by this run. All templates (audit-recon.md, audit-finder.md, audit-verifier.md, audit-synthesis-vertical.md, audit-synthesis-horizontal.md) produced correctly-shaped outputs without requiring in-scope fixes.

---

## Section 2: Lesson Recommendations

### Lesson Compliance Observations

The lessons-compliance horizontal synthesis (`syntheses/horizontal/lessons-compliance.md`) confirmed all 11 v1-subset lessons checked project-wide:

- `strict-mode-mounted-ref`: AddressField and LocationField both reset `mountedRef.current = true` at effect start ✓
- `wp-apifetch-parse-false-rejects`: RowActions.tsx instanceof-checks Response before accessing body ✓
- `barrel-files`: no barrel violations project-wide ✓
- `portal-container-radix`: all Dialog components wrapped at correct level ✓
- `wp-cross-plugin-hook-contract`: both plugins document plugins_loaded priority hierarchy inline ✓
- Remaining 6 lessons: N/A or ✓

No lesson violations were found. No findings were tagged `lesson-candidate` in any synthesis output.

### Suggested Actions

No new lessons recommended from this audit. No weight adjustments, summary rewrites, deprecation suggestions, or merge suggestions are warranted based on the current evidence.

The clean lessons-compliance pass is positive signal that the existing 11 v1-subset lessons are actively followed. No lesson has drifted from prescribed to violated.

---

## Section 3: Template Catalogue Recommendations

### Catalogue Coverage Observations

The 14-category starter set produced appropriate coverage for this codebase. Categories audited and their signal:

- `dead-code`: Clean across React areas. Pre-filter (ts-prune + tsc --noUnusedLocals) returned no candidates — high-confidence clean signal.
- `premature-abstraction-and-overengineering`: Clean. Prop interfaces are idiomatic. Category correctly assigned to the fields layer.
- `inconsistent-patterns`: Clean. Two apparent inconsistencies (React.lazy .then() chains, apiFetch parse:false) were both justified by structural API requirements — not genuine inconsistencies.
- `error-handling-theater`: Clean. 6 catch blocks reviewed; all are genuine graceful-degradation handlers, not theater.
- `barrel-files`: Clean. No barrel violations. Category confirmed the project-wide no-barrel convention.
- `entry-point-audit`: Clean. Entry point is defensive (config validation, container existence check, graceful no-op).
- `comments`: Clean. Sampled comments in 3 files verified accurate.
- `documentation-code-mismatch`: Clean. PHP REST route docblocks match registered routes exactly (3 routes free plugin, 10 routes pro plugin).
- `lessons-compliance`: Unique signal (confirmed 11 lessons followed project-wide). High value.
- `diagram-drift`: Only confirmed finding (`project-aware-diagram-drift-1`). High value, low cost.

No categories felt systematically wrong for this codebase shape. No categories were under-covered (all produced a clear clean or finding signal). No obvious gap in the starter set for this project type.

### Areas Audited

| Area | Categories Run | Finding Count (Verified) | Synthesis Notes |
|------|---------------|--------------------------|-----------------|
| react-editor-fields | dead-code, premature-abstraction-and-overengineering, inconsistent-patterns, error-handling-theater, barrel-files | 0 | Idiomatic React; consistent Google Maps error handling |
| react-editor-core | dead-code, entry-point-audit, comments, inconsistent-patterns, lessons-compliance | 0 | Defensive entry point; clean lessons pass; parse:false justified |
| php-free-plugin | error-handling-theater, inconsistent-patterns, documentation-code-mismatch, comments | 0 | 3-route REST controller accurately documented |
| php-pro-plugin | error-handling-theater, documentation-code-mismatch, inconsistent-patterns, comments | 0 | 10-route REST controller accurately documented; data layer well-documented |
| project-aware | lessons-compliance, diagram-drift | 1 | diagram-drift: Context Provider Hierarchy subgraph 5 providers missing |

### Pattern Observations

- **Customisation candidates**: None. All category assignments were standard; no customisation of finder/verifier templates was required.
- **Context removal candidates**: None surfaced. All category templates were used without observed redundancy.
- **Optional step candidates**: None. All 9 phases were exercised. Phase 6 was a no-op candidate for the php areas (no cross-cutting flag) but was correctly excluded by the recon plan.
- **Handoff format candidates**: None. The structured-finding YAML format in finder and verifier handoffs was parseable throughout. The three-section spine in the overview format (this file) was produced without format ambiguity.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/generator/audit-synthesis-horizontal.md`
- **Change**: Add a note clarifying that single-area horizontal syntheses (where a cross-cutting category only appears in one cross_cutting:true area) are expected outcomes and should note "no cross-area comparison possible" as a pass condition, not a synthesis gap.
- **Evidence**: 6 of 8 horizontal syntheses in this run were single-area (barrel-files, entry-point-audit, error-handling-theater, premature-abstraction-and-overengineering, comments, lessons-compliance). Each correctly self-noted the limitation. The pattern is routine; making it explicit in the template prevents future overview agents from treating single-area horizontal files as incomplete synthesis.
- **Rationale**: Reduces future friction when this pattern recurs — the template makes the expected outcome explicit rather than leaving each synthesis agent to self-discover the no-cross-comparison note.

---

## Recommendation: APPROVE

The codebase is in good health. One Medium finding (`project-aware-diagram-drift-1`) warrants a diagram update — the Context Provider Hierarchy subgraph in `overall-architecture.md` is stale by 5 providers and already has an inline TODO. No Critical or High findings were surfaced. All lessons are followed; all PHP documentation is accurate; all React patterns are justified.

The diagram update is the only action item. It does not require blocking new spec work. A follow-up fix-spec (or direct in-scope fix) to update `overall-architecture.md` lines 114–120 to reflect the 8-provider hierarchy (`PortalContainerProvider → WordPressProvider → FeatureFlagsProvider → FieldTypesProvider → ConfigProvider → EditorStateProvider → HistoryProvider → ValidationProvider`) is recommended at the team's convenience.
