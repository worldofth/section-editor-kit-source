## Session 15 - 2026-05-27T10:32:40Z

### Task: ftc-7-review - Phase 7 review — Fix Dropdown Open-Fetch Behaviour
**Status**: passed
**Complexity**: 1hr

### Summary

Phase 7 review passed with an APPROVE verdict. The review confirmed that ftc-7-1 (dropdown UX fix) landed cleanly with zero findings at any severity level. All six Phase-Specific Analyses (A.1 through A.6) returned PASS or CLOSED, and all four mechanical validation gates (type-check, lint, test, build) re-ran successfully at review time.

### Review Findings

The canonical Critical-eligible failure mode (silent deletion of the four "empty-search gate" tests OR removal of the `enabled: false` regression-net) did NOT manifest. All three independent grep audits confirmed: old assertion strings returned zero hits, new positive-direction strings returned six total hits (as expected), and the `enabled: false` test preservation check found two hits (as expected).

The canonical High-eligible failure modes (A.1 hook-edit scope drift, A.3 bundle freshness, A.4/A.5 SearchCombobox/caller scope drift, A.6 AC #8 closure gap) all returned PASS. A.1 confirmed the length-gate was removed in both hooks while the prop-driven `enabled` shape was preserved and inline comments were updated. A.2 confirmed via grep and body verification that the four inverted tests used the controlled-promise pattern and the regression-net (`enabled: false`) was left intact. A.3 verified bundle freshness via `stat -c` timestamp comparison. A.4 verified SearchCombobox was untouched (no Phase 7 commit in its history, lines 130 and 191-195 remain unchanged). A.5 verified the three caller components (PostObjectField, UserField, LinkField) were untouched. A.6 confirmed that the agent-browser half of AC #8 closed with 12 screenshots present and all browser checkpoints passed; the Playwright half remains open for ftc-9-1.

**Findings by severity**:
- Critical: 0 findings
- High: 0 findings
- Medium: 0 findings
- Low: 0 findings

**Validation results at review time**:
- `npm run type-check`: PASS (tsc -b --noEmit exit 0)
- `npm run lint`: PASS (eslint . exit 0)
- `npm run test`: PASS (130 test files / 2037 tests passed in 21.42 s)
- `npm run build`: PASS (main-B_HZTRQG.js / main-DnAwv3qO.js produced; timestamps verified fresh)

### Human Decisions

**Decision 1 (Code Findings)**: APPROVE — The reviewer surfaced zero findings at all severity levels. The canonical Phase 7 BLOCK candidate (silent deletion of the empty-search gate tests) did not manifest. Validation gates all passed. Routing: no code remediation needed.

**Decision 2 (Lessons)**: No lesson recommendations needed. The reviewer's Section 2 contained no lesson additions, weight adjustments, deprecations, or merges. All four prescribed lessons (`bundle-rebuild-precondition-for-typescript-regressions`, `mock-referential-stability`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `live-user-reproductions-belong-to-agent-browser-not-playwright`) were verified as correctly applied. Routing: no lessons-index edits needed.

**Decision 3 (Template Catalogue)**: APPROVE all three recommendations. R1 (Test Inversion Contract pattern) was approved and flipped from "defer" to "apply now". R2 (Bundle Freshness Check) was approved. R3 (shadcn custom-combobox click-snapshot-click pattern) was approved. Routing: review-fix applies all three template catalogue updates.

### Remediation Applied

**R1 — Test Inversion Contract codification** (low priority, approved & flipped from defer):
- Edited `/data/projects/wp-component-editor/.context/praxis/templates/generator/react-component.md`
- Added a new top-level `## Non-JSX Edge Cases` section after the `## How to Work` block
- The section contains a `### Test Inversion Contract` subsection codifying the four-step rename-AND-flip checklist (rename to post-fix-behaviour phrasing, flip assertion direction, strengthen with call-shape assertions, preserve regression-net tests), names the Critical-eligible failure mode (silent deletion), and defines the three-grep reviewer audit (OLD assertion strings expected zero, NEW positive-direction strings expected N per file, load-bearing test expected one per file)
- Included worked example from ftc-7-1's inversion of four tests across `usePostSearch.test.ts` and `useUserSearch.test.ts`

**R2 — Bundle Freshness Check codification** (medium priority, approved):
- Edited `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md`
- Added a new `### Bundle Freshness Check (Browser-Validated TypeScript Edits)` subsection under Phase 2 (Browser Testing), placed between `### Screenshot Directory Setup` and `### Patterns`
- Codifies the `stat -c "%y %n"` comparison (dist bundles vs modified source files), names the pass condition (every dist timestamp newer than every modified source), names the fall-through path (`npm run build:free && npm run build:premium`), and explains why `stat -c` is preferred over `ls -lt` (eza alias incompatibility)
- Noted placement variation: the nominal target was "Pre-Dispatch Environmental Checks" (Playwright-only), but the new subsection lives in the agent-browser flow as the general-form check applicable to both agent-browser scenarios AND Playwright dispatches, crossing the human-decision's scope intent ("scoped to hook-fix evaluators with a browser-validation phase") without duplicating guidance

**R3 — Shadcn custom-combobox click-snapshot-click pattern codification** (medium priority, approved):
- Edited `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md`
- Added a new `### Shadcn Custom-Combobox Interaction Pattern` named subsection under Phase 2 (Browser Testing), placed between the Patterns checklist and the `### Form-Rendering Tasks` subsection
- Explained the portal-popover invariant (Radix Popover portals a separate `<div>` to `document.body` on the open-click; option items exist only inside that portalled `<div>`), named the canonical `snapshot -i → click @<comboboxRef> → snapshot -i → click @<optionRef>` sequence, and explicitly noted that the second snapshot is non-optional
- Applied BOTH placement approaches: shortened the existing inline `**React combobox/select interaction**` Patterns bullet to a cross-reference, and held the full rationale in the new named subsection
- Listed affected widgets (LinkField link-type picker, SearchCombobox, field-type picker, Type select in section editor, every display-mode dropdown)

**Composition diagram sync**:
- Edited `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md`
- Updated the `### generator/react-component.md` entry to document the new Non-JSX Edge Cases section with the Test Inversion Contract subsection
- Updated the `### evaluator/prompt.md` entry to document the new Bundle Freshness Check subsection and the new Shadcn Custom-Combobox Interaction Pattern subsection
- No new template files created; no template files deprecated; all edits are section additions to existing templates

### Validation

**After review-fix remediation**:
- `npm run type-check`: PASS (template-catalogue edits are markdown-only; no TypeScript compilation impact)
- `npm run lint`: PASS (markdown-only edits; no linting impact)
- `npm run test`: PASS (130 test files / 2037 tests passed in 21.49 s; test counts identical to review-time re-run)
- `npm run build`: Not re-run (template-catalogue edits do not touch any `.ts`, `.tsx`, or build-config files; dist bundles remain fresh per review-time verification)

### Lessons Applied

None from Decision 2 (Lessons step). All four prescribed lessons for ftc-7-1 were verified as correctly applied. The template-catalogue updates (R1, R2, R3) are future-facing codifications of patterns; they did not influence the review-fix step's approach.

### Assumption Validation Log Integrity

ftc-7-1's documentation step correctly updated rows A1 and A2 in spec.md's Assumption Validation Log. Both rows transitioned from Pending to Confirmed with "Phase 7 (ftc-7-1)" as the validation point. A1 documented the code read of SearchCombobox lines 130 and 191-195 and the agent-browser verification. A2 documented the grep enumeration of three production callers and the absence of length-gate dependence. No recovery edits were required.

### Phase Closure Status

Phase 7 is complete. No code remediation was required — only template catalogue enhancements (R1, R2, R3) applied per human decision. The next pending task is ftc-8-1 (Extend free-tier kitchen-sink), which has dependencies ftc-5-1, ftc-6-1, and ftc-7-1 — all three are now passed, so ftc-8-1 is unblocked.

### Follow-on Notes

- **R1 deferred sharpening candidate (from review, still open)**: The Test Inversion Contract pattern could become a dedicated bug-fix template if a second similar task emerges in a future spec. One application is insufficient evidence of generalisability; codifying in the Non-JSX Edge Cases section within react-component.md (lower-cost path) is the prescribed approach.
- **Downstream deliverable**: ftc-9-1 owns the Playwright half of AC #8 (spot-check-relational-dropdown-data-refresh.spec.ts).

