# Review Fix: Phase 7

## Findings Addressed

No code findings were scoped for remediation. Decision 1 (Code Findings) was APPROVE with zero findings of any severity (C/H/M/L). The canonical Critical-eligible failure mode (silent deletion of the four "empty-search gate" tests OR removal of the `enabled: false` regression-net) did NOT manifest; the canonical REQUEST_CHANGES conditions (A.1 hook-edit scope drift, A.3 bundle freshness failure, A.4/A.5 unexplained SearchCombobox/caller edits, A.6 AC #8 closure gap) did NOT manifest.

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| (none) | — | — | Decision 1 was APPROVE with zero findings. No code remediation in scope. |

## Deferred Findings

None — no findings existed to defer.

## Lesson Changes Applied

None. Decision 2 (Lessons) recorded no Approve/Modify entries — the reviewer's Section 2 surfaced no lesson additions, weight adjustments, summary rewrites, deprecations, or merges. All four prescribed lessons (`bundle-rebuild-precondition-for-typescript-regressions`, `mock-referential-stability`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `live-user-reproductions-belong-to-agent-browser-not-playwright`) were verified as correctly applied via the three-step (prescribed / self-reported / code-evidence) audit. The lessons index was not touched.

## Template Catalogue Changes Applied

All three Decision 3 recommendations (R1, R2, R3) applied as approved.

**R1 — Test Inversion Contract codification (low priority, approved & flipped from "defer" to "apply now")**:

- Edited `/data/projects/wp-component-editor/.context/praxis/templates/generator/react-component.md`.
- Added a new top-level `## Non-JSX Edge Cases` section after the `## How to Work` block and before the `## Playwright Specs Authored Alongside React Components` section. The section opens with the framing paragraph (this template is also selected for non-JSX edge cases — TypeScript hook edits, Vitest test modifications) and contains the `### Test Inversion Contract` subsection.
- The Test Inversion Contract subsection codifies the four-step rename-AND-flip checklist (rename to post-fix-behaviour phrasing, flip the assertion direction `not.toHaveBeenCalled` → `toHaveBeenCalledTimes(1)`, strengthen with call-shape assertions like `url.searchParams.get('search')`, preserve load-bearing regression-net tests like `enabled: false` unchanged), names the canonical Critical-eligible failure mode (silent deletion), and defines the three-grep reviewer audit (OLD assertion strings expected zero hits, NEW positive-direction strings expected N hits per file, load-bearing test name expected one hit per file). Worked example: ftc-7-1's inversion of four tests across `usePostSearch.test.ts` and `useUserSearch.test.ts` when removing the `&& search.trim().length > 0` length-gate.

**R2 — Bundle Freshness Check codification (medium priority, approved)**:

- Edited `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md`.
- Added a new `### Bundle Freshness Check (Browser-Validated TypeScript Edits)` subsection under Phase 2 (Browser Testing), placed between `### Screenshot Directory Setup` and `### Patterns`.
- **Placement variation from the original recommendation note**: the human-decision and review-report both nominally targeted the "Pre-Dispatch Environmental Checks" block, which currently lives only inside the Playwright-Dispatch Variant subsection (where it is already entry #4). The closest equivalent for the agent-browser interactive flow is Phase 2's broader subsection area BEFORE the Patterns checklist, so the new subsection lives there as the general-form check applicable to BOTH agent-browser scenarios AND Playwright dispatches. The Playwright-Dispatch Variant's #4 entry is left in place; the new subsection cross-references it as "the broader form that runs unconditionally for any hook/component-fix evaluator with a browser-validation phase". This satisfies the human-decision intent ("scoped to hook-fix evaluators with a browser-validation phase") without duplicating Playwright-specific guidance into the general agent-browser flow.
- The subsection codifies the `stat -c "%y %n"` comparison (dist bundles vs modified source files), names the pass condition (every dist timestamp newer than every modified source), names the fall-through path (`npm run build:free && npm run build:premium` then re-verify), and explains why `stat -c` is preferred over `ls -lt` (eza alias incompatibility). Cited the `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5) and the ftc-7-1 evaluator's Phase 2 worked example.

**R3 — Shadcn custom-combobox click-snapshot-click pattern codification (medium priority, approved)**:

- Edited `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md`.
- Added a new `### Shadcn Custom-Combobox Interaction Pattern` named subsection under Phase 2 (Browser Testing), placed between the Patterns checklist's `Snapshot refs are stale after scroll` bullet and the `### Form-Rendering Tasks: Save Round-Trip Is Mandatory` subsection.
- **Placement variation from the original recommendation note**: per the human-decision's "as a named subsection of templates/evaluator/prompt.md's agent-browser interaction guidance — or as a cross-reference from the existing agent-browser memory bullet about combobox interactions, whichever placement the template's existing structure suggests" — applied BOTH placements. The existing inline `**React combobox/select interaction**` Patterns bullet was shortened to a one-sentence cross-reference pointing at the new named subsection (preserving the discoverability of the pattern inside the Patterns checklist), and the named subsection holds the full rationale, the portal-popover invariant explanation, the canonical command sequence, and the worked example. This avoids duplicating the three-step sequence at two locations.
- The named subsection explains the portal-popover invariant (Radix Popover portals a separate `<div>` to `document.body` on the open-click; the option items exist only inside that portalled `<div>`, NOT inside the trigger element), names the canonical `snapshot -i → click @<comboboxRef> → snapshot -i → click @<optionRef>` sequence and explicitly names the second snapshot as non-optional (without it the option refs do not exist in the agent-browser's captured snapshot), and lists the affected widgets in this codebase (LinkField link-type picker, SearchCombobox, field-type picker, the Type select in the section editor, every display-mode dropdown). Cited the ftc-7-1 generator (count: 2) and evaluator (count: 1) friction occurrences.

**Composition diagram sync**:

- Edited `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md`.
- Updated the `### generator/react-component.md` entry to append an "As of the ftc-7-review update" sentence enumerating the new Non-JSX Edge Cases section with the Test Inversion Contract subsection (rename-AND-flip checklist, three-grep reviewer audit, canonical worked example, silent-deletion failure-mode name).
- Updated the `### evaluator/prompt.md` entry to append an "As of the ftc-7-review update" sentence enumerating the new Bundle Freshness Check subsection (stat-based timestamp comparison, build fall-through, general-form applicability to any browser-validation phase) AND the new Shadcn Custom-Combobox Interaction Pattern subsection (portal-popover invariant, click-snapshot-click sequence with non-optional second snapshot, cross-reference from the existing Patterns bullet).
- The composition diagram entries for `generator/react-component.md` and `evaluator/prompt.md` were the only two affected — no new template files were created, no template files were materially repurposed, no template files were deprecated. The R1/R2/R3 edits are all SECTION ADDITIONS to existing templates, not file-level structural changes.

## Validation

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | `tsc -b --noEmit` exit 0; no errors. The template-catalogue edits are markdown-only and have no effect on TypeScript compilation. |
| `npm run lint` | PASS | `eslint .` exit 0; no warnings. Same: markdown-only edits. |
| `npm run test --` | PASS | 130 test files / 2037 tests passed in 21.49 s. Test counts identical to the review-time re-run. |
| `npm run build` | not re-run | The template-catalogue edits do not touch any `.ts`, `.tsx`, or build-config files; the dist bundles are not affected. Bundle freshness was already verified at review time (Appendix A.3 of phase-7-review.md). |

No browser-validated code paths were touched by this review-fix step — the edits are exclusively markdown additions to `.context/praxis/templates/`. The dist remains fresh per the review-time `stat` verification.

## Follow-ups / Notes

- The spec.md Assumption Validation Log was already updated correctly by ftc-7-1's documentation step (both A1 and A2 transitioned from Pending to Confirmed). No A-row recovery is required for this review-fix.
- The Phase 9 spot-check (`ftc-9-1`) remains the open downstream owner of AC #8's Playwright half, per the spec's Implementation Phases table. Not a review-fix concern.
- The two placement variations from the human-decision's nominal target locations (R2 in the agent-browser flow rather than the Playwright-only Pre-Dispatch block; R3 split between a Patterns cross-reference and a dedicated named subsection) are noted inline above. Both variations align with the template's existing structure and preserve the human-decision intent ("scoped to hook-fix evaluators with a browser-validation phase" for R2; "as a named subsection... or as a cross-reference from the existing agent-browser memory bullet, whichever placement the template's existing structure suggests" for R3 — applied BOTH).
