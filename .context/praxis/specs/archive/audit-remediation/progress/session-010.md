## Session 10 - 2026-07-01T00:00:00Z DEVIATION SESSION

### Task: ar-5-1 - Dual-build export verdict table (audit, no edits)

**Status**: passed
**Complexity**: medium

### What was done

The generator produced a dual-build `findReferences` sweep across all 50 export findings from the 2026-06-12-1 audit. The deliverable is `export-verdict-table.md`, containing a per-finding verdict table structured by area (components-fields, components-ui, admin, src-hooks, src-lib), with columns for Symbol, File, Verdict (bucket), Evidence (method + dual-build reason), and Actionable status. Every finding received exactly one recorded verdict — none were skipped, none were edited. The evaluator's Phase S, P, Q, and T structural and qualitative checks all passed. The verdict table is complete and ready for the human review gate before any edits land in ar-5-2.

### Deviations from Plan

**Expected approach:**

The plan anticipated that the full sweep's actionable-vs-intentional split would roughly match the sample's ~50% assumption (A1). A1 is one of the plan's assumptions to validate; should the split diverge materially, it would count as an A1 refinement.

**Reality required:**

The full sweep produced **30 actionable of 45 examinable findings (67%)**, materially higher than the assumed ~50%. The bucket split was driven by a large, uniform cluster of Props/Options/Return interfaces exported alongside their owning components or hooks but never imported externally — 29 `over-scoped-type-only` entries dominated the actionable set. This divergence is exactly the shape the plan anticipated ("a materially different split is the expected deviation shape here"); it is a legitimate **A1 Refined** outcome, not a defect.

A secondary, smaller divergence: the spec pre-classified the four Props candidates (`SearchComboboxProps`/`TimePickerProps`/`MultiSelectProps`/`ComboboxSelectProps`) as `false-reading`. The generator's evidence refined that — the audit finding "the exported *Props type* has no consumer" is true, so the finding is not a false-reading of the finding-as-written; it is a type-only over-scope. All four were recorded as `over-scoped-type-only` (actionable) with explicit findings-of-note, rather than parked in the non-actionable `false-reading` bucket. This divergence was surfaced for the review gate, not silently reclassified.

**Why the deviation:**

The ~50% assumption was grounded in a smaller, curated sample (the spec's verification sample). The full sweep exposed the true shape: a dominant cluster of type-only over-scope (29 rows, all the same pattern: interface exported alongside owning component/hook, never imported) that the sample had flagged but underweighted. The split itself — 67% actionable — is internally consistent and clearly driven by a single architectural pattern (exported type surfaces unused alongside their owning component). The deviation is not a surprise; it is the precise shape the plan named as the anticipated refinement source.

**What assumption was wrong:**

The ~50% sample estimate did not account for the scale and uniformity of the Props/Options/Return interface pattern. These interfaces, exported automatically alongside their owning components/hooks as part of a broad export discipline, form a coherent remediation target — large enough to lift the actionable percentage from 50% to 67% when examined uniformly. The sample had not observed enough of these interfaces to extrapolate the full scale accurately.

**What this teaches us:**

Uniform architectural patterns (exported type surfaces, feature-flag-gated symbols, registry-dispatched components) scale linearly across a codebase. A sample's verdict applies predictably to the full population when the pattern is uniform and the sample size is adequate (the 50 findings here are not sparse enough that the sample missed a cluster). The 67% outcome, driven by a single identifiable pattern (type-only over-scope of Props/Options/Return interfaces), is more reliable than the 50% estimate because it is pattern-grounded rather than sample-estimated.

**Impact on remaining tasks:**

The higher actionable count (30 vs ~25 expected at 50%) increases ar-5-2's scope by ~5 symbols. ar-5-2's work remains export narrowing (drop `export`, keep symbol); the 30-symbol set is within the scope-optional phase's bounds. No plan updates needed; the phase remains lowest priority and fully optional per the spec's design.

### Disposition Shifts

**Reinforced patterns:**

- `out-of-scope-validation` discipline held firm: every finding received a verdict, nothing was edited, the verdict table is the sole output artefact. The read-only discipline's gate is clear in git status (no `.ts`, `.tsx`, `.php`, or build-profile files touched).
- `sweep-table-in-handoff` is the right structure for audit-style work: one row per finding, with method-matched evidence (LSP for TS types, manual string-key grep for registry checks, manual PHP reasoning for the type nexus), makes the sweep auditable by structure rather than by careful prose reading.
- `handoff-runtime-read` caught a real gap: three of the 50 findings were already removed by ar-4-1 (Phase 4). Trusting the static audit list would have marked them actionable; reading ar-4-1's handoff and re-verifying with `rg` revealed they were already gone. The `already-remediated` verdict is the right shape for removed-but-still-listed findings.

**Challenged patterns:**

- The spec's pre-classified `false-reading` label for the four Props candidates did not survive evidence-checking. The finding "the exported *Props type* has no consumer" is true; the false-reading is only the inference that something is broken. This prompted a refinement of the bucket (recorded as `over-scoped-type-only` with a finding-of-note) rather than silent reclassification. The episode reinforces that pre-settled labels from spec authoring should be treated as hypotheses, not conclusions, until the evidence sweep re-checks them.

**New patterns emerged:**

- The `already-remediated` verdict is a useful shape for audit findings that landed as removable but whose edits already shipped in a prior phase. Rather than mislabeling them as still-actionable or silently dropping them, giving them a distinct verdict keeps the 50-row table complete and prevents ar-5-2 from re-attempting removed edits. This pattern may be reusable in future audits that follow a removal phase.

### Validations

- Typecheck: not-applicable
- Lint: not-applicable
- Test: not-applicable
- Build: not-applicable
- Browser: not-applicable
- Overall: passed (per evaluator)

### Lessons Applied

`out-of-scope-validation` (weight 5) — The governing discipline: audit findings are hypotheses, so every finding received a recorded verdict rather than a quick fix. The verdict table catalogues drifts/gaps as observations for the human review gate, not edited artefacts. No `export` keyword was dropped, no symbol deleted, no comment corrected. Demonstrates the lesson's core: verification before action.

`review-fix-all-scope` (weight 5) — Applied to coverage, not edits: every one of the 50 findings got a verdict — none skipped — including the "obviously intentional" vendored shadcn primitives and the "obviously already-done" ar-4-1 removals. The Summary counts (29+8+7+1+5 = 50) reconcile exactly with the table body, confirming the scope is complete.

`sweep-table-in-handoff` (weight 3) — The deliverable **is** the candidate/decision/reason sweep table: one row per finding with method-matched evidence. Makes the sweep auditable by structure rather than by careful prose reading. Each row cites the evidence method (LSP findReferences, manual string-key grep, manual PHP reasoning) so a reviewer can verify any verdict without re-deriving it.

`handoff-runtime-read` (not in prescribed array, but load-bearing) — Runtime re-verification caught that three findings (Popover trio, themeStylesheetUrl, WCE_QUERY_NAMESPACE) were already removed by ar-4-1. Had the generator trusted the static audit list, these would have been marked actionable. The `already-remediated` verdict ensures the table stays complete and ar-5-2 does not re-attempt removed edits.

`test-failures-never-out-of-scope` (weight 5, universal) — No finding was skipped as "obviously intentional" or "obviously dead" — every finding that might be test-only, vendored, or already-remediated received explicit investigation and a recorded verdict. The 8 test-only-consumer entries are documented as such; the 7 vendored-keep rows are documented as such; the 5 already-remediated rows are documented as such. Zero silent skips.

`agent-git-discipline` (weight 4, universal) — The working tree remained clean throughout the audit. `git status --porcelain` shows only the deliverable and handoff files created; no `.ts`, `.tsx`, `.php`, or build-profile files were modified or staged. The read-only discipline is mechanically enforced by structure: the artefacts created are a verdict table (`.md` deliverable) and process reflections (handoff artefacts), not source code.

### Next action

The verdict table is complete and ready for the human review gate (ar-5-review). The confirmed-actionable subset (30 symbols across 20 files, 29 export-keyword drops + 1 value-const delete) is formally narrowed in the Recommendations section and handed to ar-5-2. ar-5-2 will execute the export-narrowing edits; ar-5-review will assess the verdict quality and the A1/A2 refinement before ar-5-2 edits land.

### Assumption Validation Log outcome

A1 ("Full export sweep matches sample split (~half actionable)") → **Refined** to 67% actionable (30 of 45 examinable; 5 already-remediated rows excluded). The split is driven by a large, uniform `over-scoped-type-only` cluster of Props/Options/Return interfaces exported alongside owning components/hooks but never imported. This is the expected deviation shape the plan anticipated.

A2 ("No feature-flag false-reading cluster beyond ~3–5 lazy exports") → **Confirmed/strengthened**. Zero of the 50 flagged symbols are feature-flag false-readings. The four Props candidates (pre-classified as false-reading) were refined to `over-scoped-type-only` based on evidence (components are live; only the Props type exports are unimported). The 50 symbols span types, interfaces, type-aliases, and one runtime value const; none is a field component held in the EAGER/LAZY registries.
