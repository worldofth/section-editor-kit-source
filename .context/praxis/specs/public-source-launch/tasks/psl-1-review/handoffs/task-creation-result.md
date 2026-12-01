# Task Creation Result: psl-1-review

## Task overview

psl-1-review is the Phase 1 phase review and one of the spec's named review triggers. It reality-tests assumption A1 before the Phase 2 rename builds on the new layout. It re-runs every gate, the free-only scratch proof (spec acceptance criterion 1) and the browser global-sections flow, including insertion between sections (criterion 2). It audits that free contains no Pro code, wider than the new checker's scope, and confirms A1 is terminal. It hands psl-2-1 a list of the PHP identifiers Phase 1 introduced, for the rename mapping.

## Template catalogue patterns referenced

The task uses the review pipeline with all four templates: `review/phase-review.md`, `review/human-decision.md`, `review/review-fix.md` and `documentation/review.md`. `review/prompt.md` follows the gl-1-review shape, a spine-preserving overlay that defers the three-section spine, the pre-spine headers and the output scaffold to the base template, and adds Phase 1 focus areas, decided scope, out-of-scope items and shell facts. Phase-specific outputs go in two appendices under one `## Phase 1-Specific Analyses` heading after Section 3: A, the Source split closure under the AC Domain Rule; B, the identifier hand-off for psl-2-1. `human-decision.md` keeps the three gates, asks inline as plain text, and carries the routing rule for file-changing sign-off answers. `review-fix.md` carries replace-not-workaround notes per finding class and the phase-1.5 route gating psl-2-1.

## Validations rationale

Validations are `[]`, by review convention. The review prompt re-runs every Phase 1 gate itself.

## Prompt design choices

The coordination-note register was empty at authoring, so the scaffold names no expected note state and lists only two possible notes to disposition if they exist. Section 2 is seeded with the amendment the project plan assigns to this review: lesson `wp-cross-plugin-hook-contract` states the old 5/10/20 hierarchy that psl-1-2 fixed. Section 3 is seeded with a fact found while authoring psl-1-5: after P1, `evaluator/prompt.md`'s Bundle Freshness note ("npm run build only rebuilds the premium profile", `premium.yaml`) is false, and its Build Invariants examples use retired `wp-component-editor` paths. The prompt adds a live free-site stub round trip, because spec requirement 4's "degrades to preserved stubs without Pro" was proven only in Vitest by psl-1-4.

## Concerns and risks

The review is heavy: two release gates, both builds, a scratch proof and a dozen browser checks, all sequential. The free-site stub seed writes to a dev page and must be restored. If psl-1-5 or psl-1-6 deviated from the plan's layout, the focus areas' file names drift. The prompt tells the reviewer to verify each task as found.

## Revisions after review

Round 1 removed `mermaid-cli` from the dispatched review and review-fix steps, replaced the docs-links sign-off with the free-only-stack e2e owner, corrected the flag count to 21, switched the free-site seed to `wp eval-file` with `wp_slash`, and widened Appendix A(d) to the Testing Strategy's free-only-stack item.

Review rounds: `task-creation-review-1.md` (full, REQUEST_CHANGES: 9 H, 11 M, 10 L), `task-creation-review-2.md` (delta, REQUEST_CHANGES: 2 H, 2 L), `task-creation-review-3.md` (delta, APPROVE: 3 L, fixed at the maker's request), `task-creation-review-4.md` (Lows-only, APPROVE: 3 L carried as reviewer notes in psl-1-6 and psl-1-review).
