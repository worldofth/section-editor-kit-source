# Documentation Result — sba-7-1

## Summary

Documentation step completed for sba-7-1: Voice Violation Closure Over the Stores. The generator reported 4 deviations (key-rename collision, discovered survivor, test-only disambiguation, and cosmetic doc-comment updates); all are recorded at task and meta levels. Task status updated to passed; next_task set to sba-7-2 (dependency satisfied); meta.deviation_tracking incremented from 1 to 5 (all 4 deviations counted). Session file (session-026.md) written with full sweep table audit trail, all four violation families' dispositions, old-key → new-key rename map, per-surface test-update counts, and deviation narratives. Process reflection written per template. No assumption-status changes recorded (A6/A7 remain pending Phase 8 as designed).

## Result Fields

### session_file
`.context/praxis/specs/sek-brand-application/progress/session-026.md`

### session_number
26

### commit_message
```
[sba-7-1]: feat - Voice violation closure: section vocabulary, post-type vocabulary, em-dash removal, tests in lockstep

Closed the brand's terminology-violation list over the ten Phase 3 string stores via four live-grep families: component → section vocabulary (11 TS keys + 1 discovered PHP method), Content Types → unhyphenated post-type vocabulary (6 TS values + 4 PHP methods), WCE reconciliation (installProCta), and em-dash removal per voice.yaml (10 prose fixes + 3 pre-approved glyphs). Terminology and punctuation only — sentence structure unchanged. Tests updated in lockstep across 16 Vitest files, 1 PHPUnit file (discovered), and 1 Playwright spec. Four deviations discovered and resolved: key-rename collision (addASectionLabel to avoid overwrite), discovered MetaBox.php survivor (noConfigFoundForPostType terminology fix + MetaBoxTest.php assertion), test-only disambiguation (InsertionPoint.test.tsx scoped dialog query), and cosmetic doc-comment updates (handoff-runtime-read discipline). All mechanical checks green (type-check, lint, Vitest, PHPUnit, CLI, Playwright); all four live-grep families re-verified closed at Step 7.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

### task_status_intent_received
```yaml
status: passed
failure_count: 0
reason: ""
```

### task_status_change
```yaml
from: pending
to: passed
```

### phase_completed
`null` (Phase 7 continues with sba-7-2 pending)

### deviations_recorded
```yaml
  - type: implementation_approach
    description: "Key-rename collision: addComponentLabel → addSectionLabel collided with pre-existing function; renamed to addASectionLabel to avoid silent overwrite"
  - type: scope_expansion
    description: "Discovered survivor: MetaBox.php's noConfigFoundForPostType() surfaced by Step 1 sweep; fixed with minimal term swap; MetaBoxTest.php assertion updated in-diff"
  - type: technical_constraint
    description: "Test-only disambiguation: InsertionPoint.test.tsx query collision after terminology unification; fixed by scoping to dialog context, strengthening assertion"
  - type: implementation_approach
    description: "Cosmetic doc-comment updates: 14 sites updated to reflect fixed values, avoiding stale adjacent documentation"
```

### diagram_updates
`null` (Task diagrams array is empty per task/index.yaml)

### audit_summary
`null` (Not an audit-style task; deliverable is terminology-pass execution)

---

## Detail

### Deviation Details (Conforming to Template)

All four deviations are recorded in tasks/index.yaml under `sba-7-1.deviations[]` with the canonical shape (description, type, pre_approved, budget_counted, rationale where applicable).

**Deviation 1 — Key-rename collision:**
- Type: `implementation_approach`
- Pre-approved: `false`
- Budget-counted: `true`
- The prompt's prescribed rename `addComponentLabel` → `addSectionLabel` collided with a pre-existing distinct function of the same name already in the same `editor.ts` object literal. The solution renamed to `addASectionLabel` (indefinite article distinguishes shared default "Add a section" from per-item variant "Add [named-section]"). Both consumers (AddComponentButton.tsx default prop, ComponentSelectorModal.tsx dialog title) updated to the new key. This deviation demonstrates why handoff-runtime-read (reading the target file before edit) is load-bearing for refactors: the collision would have silently broken production code at three call sites with no compiler error if caught.

**Deviation 2 — Discovered survivor:**
- Type: `scope_expansion`
- Pre-approved: `false`
- Budget-counted: `true`
- The prompt's Family A list did not name `Strings.php`'s `noConfigFoundForPostType()` ("No component editor configuration found for this post type…"), but the Step 1 live sweep surfaced it. Fixed with minimal term swap ("component editor configuration" → "section editor configuration"). This triggered an in-scope discovery and fix: `MetaBoxTest.php` assertion updated to pin the new copy. The discovery validates the live-grep strategy: mechanical re-verification catches survivors that inventory-based manual review would miss.

**Deviation 3 — Test-only disambiguation:**
- Type: `technical_constraint`
- Pre-approved: `false`
- Budget-counted: `true`
- The terminology unification converged two previously distinct values (`addComponentLabel: "Add Component"` → `addASectionLabel: "Add a section"` and `addComponentText: "Add component"` → `addSectionText: "Add a section"`) to the same rendering. The `InsertionPoint.test.tsx` test that previously used `getByText('Add a section')` to query the dialog title now encountered a multiple-elements-found error (the trigger button and the dialog title both rendered identical text). Fixed by scoping the assertion to the dialog context (`within(screen.getByRole('dialog')).getByText('Add a section')`), which strengthens the assertion (now verifies the dialog's specific content) rather than weakening it. Per test-failures-never-out-of-scope, this in-diff fix is required and lands correctly.

**Deviation 4 — Cosmetic doc-comment updates:**
- Type: `implementation_approach`
- Pre-approved: `false`
- Budget-counted: `false`
- Fourteen site updates to adjacent comments and doc-strings (GreyedOutTab.tsx CTA doc example, cli/lib/strings.js em-dash preservation note, 6 PHP doc comments on Content Types methods, 4 Playwright spec doc/inline comments) to reflect the new terminology. These are not scope expansion (no new functionality, no test changes) but audit-trail maintenance per handoff-runtime-read discipline: when adjacent files are read in full as part of the diff review, stale references are updated to keep documentation fidelity.

### Meta-Counter Update

Deviation-tracking updated:
- `meta.deviation_tracking.current_count`: `1` → `5` (four new deviations counted; only Deviation 4 has `budget_counted: false`, so net +4)
- `meta.deviation_tracking.tasks_with_deviations`: appended `sba-7-1`

### Next Task Routing

- **next_task** updated from `sba-7-1` to `sba-7-2` (sba-7-1 now passed; sba-7-2 is pending with all dependencies satisfied: sba-7-1 passed)
- **current_phase** remains `7` (no phase boundary crossed)

### Assumption Validation Log Audit

Reviewed the Assumption Validation Log (A1–A8) against sba-7-1's deliverable:
- A1–A5, A8: Already Confirmed/Validated in prior phases; no new evidence from terminology pass.
- A6 (temperature coordinate): Pending Phase 8 live-render; terminology work is prerequisite, not validation.
- A7 (amber by absence): Pending Phase 8; sba-6-1 already showed zero amber surfaces; sba-7-1's terminology work does not add material evidence of amber presence/absence.

**Conclusion**: No assumption-status updates recorded. All rows remain in their current status as designed.

### Full Sweep Table (Audit Trail)

The sweep table embedded in session-026.md represents the complete audit spine for all four violation families:

- **Family A (component → section vocabulary)**: 25 candidates enumerated (incl. discovered noConfigFoundForPostType, React component names exempt, comments exempt) — all fixed or exempt with disposition rationale.
- **Family B (content-type → post-type vocabulary)**: 7 wire-contract surface hits confirmed unchanged (discriminator, REST route, query param, CSS classes, menu slug); user-facing values 100% fixed.
- **Family C (WCE reconciliation)**: 1 candidate (installProCta) fixed; zero-grep confirmed.
- **Family D (em-dash removal)**: 70 candidates enumerated (3 keep-glyphs pre-approved, 67 code-surface/comment exempt, 10 prose fixed to colon form) — all accounted with disposition.

### Test Audit Summary

- **Vitest**: 16 files, 85 changed literals (all updated to new values or scoped; no weakened matchers)
- **PHPUnit**: 1 file discovered (MetaBoxTest.php, assertion updated in-diff per test-failures-never-out-of-scope)
- **CLI**: zero test edits (substring-loose existing assertion survives the wording change)
- **Playwright**: 1 spec edited (mass-migration-admin.spec.ts), 3 swept clean (wire-contract-only, no changes)

### Files Changed (Audit Trail)

Per the generator handoff: 34 files across 3 TS stores, 2 PHP stores, 1 CLI store, 1 PHP call-site file, 1 PHP test, 16 Vitest files, 1 Playwright spec, 8 TS consumer files.

### Lessons Applied (Carried Forward)

Per the generator's applied-lessons list and enhanced per audit-trail discipline:
- `sweep-table-in-handoff` (prescribed) — Full sweep table carried into session prose as the audit spine; every candidate hit accounted.
- `handoff-runtime-read` (universal) — Read sba-3-1/3-2/3-3 generator handoffs in full; surfaced store shapes and routing-comment text; read adjacent files in full diff review.
- `test-failures-never-out-of-scope` (universal) — Full gate set run; two in-scope test fixes discovered and made (InsertionPoint.test.tsx, MetaBoxTest.php).
- `enumerate-then-reconcile-for-completeness-contracts` (universal) — Live-grep sweep/re-sweep strategy enforced zero-violation closure; sweep-table reconciliation confirms every hit accounted.
- `refactors-replace` (universal) — Every changed value is a terminology/punctuation swap; no tone shift, no copy expansion, no register change.
- `out-of-scope-validation` (universal) — Wire-contract exemption surfaces at task design and re-verified at Step 7 sweep; all exempted surfaces byte-unchanged.

---
