# Feature: Audit Remediation (Verified Cleanup)

## Problem Statement

The 2026-06-12-1 code audit produced 100+ findings (0 critical, 5 high, 37 medium,
60 low) as an *outside view* — deliberately context-free, which is what makes an audit
good at spotting things and poor at judging them. The five high-severity findings are
owned by the `boundary-safety-hardening` spec. This spec addresses the remaining
medium/low backlog, but **not** by burning it down blindly: an audit lacks the decision
context a review would hold, so each finding is treated as a hypothesis to be confirmed,
reclassified, or rejected before any action.

Spec-authoring verification (three read-only `Explore` agents sampling the clusters
against the project's actual build profiles, dynamic-dispatch surfaces, and provenance)
already collapsed the backlog dramatically. Roughly half the "dead export" findings are
intentional (test-only consumers, explicitly exported-for-testing helpers) or costless
(tree-shaken values / compile-erased type-only exports). The `components-ui` cluster is
mostly vendored shadcn primitives that must be preserved. Several findings were false
readings. One finding (`ConfigFileManager` error surfacing) belongs to the safety spec.

What remains is a small, coherent set of real work — plus an explicit set of *earned
non-goals* that are as much a deliverable as the fixes, because they record settled
decisions and stop a future well-meaning sweep from re-litigating them.

## Epistemic Humility

### What We Know (HIGH confidence)

- The verification sample validated the bucket taxonomy (false-reading / tree-shaken-costless /
  over-scoped-type-only / value-dead / test-only-consumer / runtime-intentional-dynamic).
- The `execSync` docker-exec calls in the two premium e2e specs are a real shell-injection
  surface, with confirmed *partial* lesson application (the lesson was applied to some call
  sites and not adjacent identical ones).
- The four "custom Props interface" `components-ui` findings (`SearchComboboxProps`,
  `TimePickerProps`, `MultiSelectProps`, `ComboboxSelectProps`) were **false readings** —
  the components themselves are actively imported; only the Props-interface export is
  unimported (a type-only over-scope at most).
- The `ConfigFileManager`-vs-`ConfigLoader` divergence dedups to safety-spec **H3**;
  fixing H3 resolves it automatically.
- The `src/components/ui/` cluster is ~13 vendored shadcn primitives (KEEP for upstream
  re-sync alignment) vs ~4 project-authored additions; the one genuinely-removable item is
  the project-authored `PopoverHeader`/`PopoverTitle`/`PopoverDescription` (added in `fr-2-5`,
  never consumed). The unused `Toggle` is vendored → keep.
- The `renderEnvelope` docblock and the `wce_extension_registry` comment are **accurate**
  (false-reading findings — no action).
- The three `RestController` `permission_callback` idioms are correct and capability-
  differentiated (`manage_options` vs `edit_posts`) by design — cosmetic, not a defect.

### What We're Assuming (MEDIUM confidence)

- **A1**: The full export sweep roughly matches the sample's split (~half actionable).
- **A2**: No feature-flag false-reading cluster larger than the ~3–5 flagged among lazy
  field-component exports (a symbol unused in the free build but live in premium).
- **A3**: `IconField`'s error pattern is the canonical one to mirror — `ButtonGroupField`
  and `ColorField` *should* surface sprite-load errors, rather than `IconField` being made
  quieter (confirmed by the user during spec authoring).
- **A4**: Landing this spec after `boundary-safety-hardening` avoids merge conflict on the
  files both touch (`MassMigrationPage.tsx`, pro `RestController.php`, field components).

### What We Don't Know (Questions to resolve)

- The exact actionable export count until the full dual-build `findReferences` sweep runs.
- Whether any export classified "over-scoped" in the sample is actually reached via a
  dynamic/registry path (`FIELD_COMPONENTS`, lazy loading) that static references miss.

### How We'll Learn

- Phase 5's verification produces the complete dual-build per-finding verdict table,
  resolving A1/A2 with evidence before any edit lands.
- Phase 2's per-field Vitest confirms the mirrored error UI (A3).
- Phase 3's cross-runner parity fixture (populated-path case driving both Vitest and
  PHPUnit) becomes the standing drift net for the two `sectionPath` semantics.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|----|-----------|----------------|----------------|----------------|-------------------|---------|
| A1 | Full export sweep matches sample split (~half actionable) | Assumed (medium) | Refined | Phase 5 (ar-5-1) | Dual-build findReferences verdict table (50 findings, 30 actionable). Split is 67% actionable (30 of 45 examinable; 5 already-remediated by ar-4-1 excluded), materially above the assumed ~50%, driven by a large uniform cluster of 29 Props/Options/Return interfaces exported alongside owning components/hooks but never imported. | Confirmed actionable vs intentional split: 30 actionable (29 over-scoped-type-only + 1 value-dead) and 20 decided-to-keep-or-already-done (8 test-only + 7 vendored + 5 already-remediated rows). Live actionable % is 67%, driven by a single identifiable architectural pattern (type-only over-scope of interface exports), validating the sweep method. |
| A2 | No feature-flag false-reading cluster beyond ~3–5 lazy exports | Assumed (medium) | Confirmed | Phase 5 (ar-5-1) | findReferences dual-build (free + premium profiles) across all 50 findings; manual registry-string-key grep against FieldRenderer.tsx EAGER/LAZY registries; zero flagged symbols are feature-flag-gated or registry-dispatched. | Zero of the 50 findings are feature-flag false-readings. The four Props candidates (pre-classified in spec.md as false-reading) were refined to over-scoped-type-only based on evidence (components are live; only the Props type exports are unimported). All 50 flagged symbols are types, interfaces, type-aliases, or runtime value consts — none is a field component held in registries. The dual-build dual-method evidence confirms no symbol is live-in-premium-only or dynamically dispatched. |
| A3 | `IconField` error pattern is canonical to mirror | Assumed (medium) | Refined | Phase 2 (ar-2-1) | Per-field Vitest + review | ButtonGroupField surfaces loading/error inline before ToggleGroup (gated on showIcon); ColorField surfaces them inside PopoverContent (gated on svgPath); ShortcodeField renders error.message; all three use consistent styling and all 53 per-field tests pass. |
| A4 | Landing after safety spec avoids merge conflict | Assumed (medium) | Confirmed | Closure (ar-review-full) / scheduling | Cross-spec sequencing + shared-file conflict-marker sweep + full green gate | `boundary-safety-hardening` completed 2026-06-29 (in `completed.yaml`) and `audit-remediation` landed after it. The shared files (`MassMigrationPage.tsx`, `MassMigrationPreviewDialog.tsx`, `RestController.php`) carry no merge-conflict markers, and the full gate is green at HEAD (type-check, lint, build, Vitest 116/116, PHP `make test` 255 tests / 1358 assertions). The cross-spec sequencing held: landing after the safety spec avoided any merge conflict on the shared surface. |

## Implementation Phases

Phases are independent (no `Depends` chain). Sequence the **whole spec after
`boundary-safety-hardening`** — not an intra-spec dependency, but a scheduling constraint
because the two specs edit shared files (A4).

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Test-suite subprocess hygiene | Convert `execSync` docker-exec calls to `execFileSync` with args arrays **uniformly** across `tests/e2e/premium/migrations-recursive-descent.spec.ts` (6 sites, partial application) and `mass-migration-admin.spec.ts` (~33 sites); container names from `shared/docker-config.ts`. Fold lessons: bump `subprocess-injection-via-args-array` to weight 3, rewrite its summary to prohibit partial-file application, author the test-docker-exec discipline lesson. | pending | - | project-plan.md (ar-1-1) |
| 2 | Error-surfacing consistency | `ShortcodeField` surfaces `useRegisteredShortcodes` `error`; `ButtonGroupField` and `ColorField` surface `useSvgSprite` `error`/`loading` to mirror `IconField`'s pattern. Per-field Vitest. | pending | - | project-plan.md (ar-2-1) |
| 3 | `sectionPath` / `PreviewFailure` contract hygiene | Replace the overloaded `Path` on the two failure shapes with two distinctly-named types (human-readable identification vs machine-addressable targeting); add a populated-path case to the cross-runner parity fixture driving both Vitest and PHPUnit; declare `postId`/`postTitle`/`editUrl` on the `PreviewFailure` interface (the response carries them). Cite `cross-source-schema-parity`; mirror byte-symmetry TS↔PHP. Carried in from the `boundary-safety-hardening` scope carve. | pending | - | project-plan.md (ar-3-1) |
| 4 | Dead-artefact removal | Remove project-authored, never-consumed `PopoverHeader`/`PopoverTitle`/`PopoverDescription`; remove the `themeStylesheetUrl` three-layer dead artefact (TS `window.wcpMassMigration` type + PHP `wp_localize_script` injection + test fixture); correct the stale `AssetLoader` CSS comment (`wpi-4-2` shipped without the promised CSS); remove dead `WCE_QUERY_NAMESPACE`. | pending | - | project-plan.md (ar-4-1) |
| 5 | Export-visibility narrowing *(scope-optional, lowest priority)* | Dual-build `findReferences` sweep across all export findings, producing a per-finding verdict table as the primary deliverable; drop the `export` keyword only on confirmed over-scoped type-only symbols (narrow visibility, keep symbol); leave test-only / intentional / dynamic / vendored exports untouched. Fold lesson: author the TS-export-discipline lesson. | pending | - | project-plan.md (ar-5-1, ar-5-2) |

## Requirements

Every audit finding this spec touches receives a recorded verdict (confirm / reclassify /
reject) before any edit — the verify-then-act contract. No edit lands on a declared
non-goal. Each phase's concrete deliverable is named in the phases table above; the
cross-cutting requirement is that the *non-actionable* findings are documented as such (in
verdict tables or inline annotations), not silently ignored, so the next audit cycle can
distinguish "decided-to-keep" from "not-yet-examined".

## Architecture Overview

The organising principle is **verify-then-act**: re-apply the project's decision context to
the audit's context-free candidates, record a verdict per finding (the
`sweep-table-in-handoff` shape), and edit only the confirmed-actionable subset.

Verification is **multi-method**, because the artefacts differ and a single method misfires:

- TS static exports → LSP `findReferences`, **run against both build profiles** (free and
  premium) because compile-time feature-flag tree-shaking means a symbol can be dead in one
  profile and live in the other.
- Dynamic/registry references → manual grep for string keys (`FIELD_COMPONENTS`,
  `EAGER_`/`LAZY_FIELD_COMPONENTS`, lazy loading) — these are invisible to `findReferences`.
- PHP findings → manual, because the LSP does not cover PHP in this project (lesson
  `lsp_server_quirks`).

Verification is **provenance-aware**: project-authored residue (act), vendored-shadcn
(keep for upstream alignment), and contract-shift residue (complete the cleanup) demand
different verdicts on findings that look identical to a flat audit.

Phase 3 mirrors the `cross-source-schema-parity` discipline: the two `sectionPath`
semantics get distinct names, and the byte-symmetric TS↔PHP contract is backed by a
fixture-driven cross-runner parity test (the populated-path case is the gap that currently
lets the contract drift undetected).

### Explicit Non-Goals (scope boundaries earned by verification)

- No edits to vendored shadcn primitives — preserve upstream re-sync alignment.
- No consolidation of the three `permission_callback` idioms — correct and
  capability-differentiated by design; consolidation is cosmetic churn with merge risk.
- No changes to the `renderEnvelope` docblock or the `wce_extension_registry` comment —
  verified accurate (false readings).
- No `ConfigFileManager` changes — safety-spec **H3** owns that surface and resolves the
  `ConfigLoader` divergence automatically.
- No deletion of test-only or intentionally-exported symbols.
- The PHP-REST-error-surfacing lesson the audit proposed is **not** authored here — it
  belongs with the safety spec's H1.

## Data Models

Phase 3 introduces two distinctly-named TypeScript types replacing the single overloaded
`Path` on the failure shapes — one for human-readable section identification
(`[handle, id]`, edit-time runner / toast drain), one for machine-addressable per-instance
targeting (the `SectionDescent` breadcrumb, mass-migration preview/apply). The
`PreviewFailure` interface gains the `postId`/`postTitle`/`editUrl` fields the HTTP response
already carries. No stored data shape changes; this is type-surface hygiene plus a
strengthened parity fixture.

## Testing Strategy

Phase 1 — both premium e2e specs still pass after the `execFileSync` conversion; full
premium suite green. Phase 2 — per-field Vitest asserting `ShortcodeField`,
`ButtonGroupField`, and `ColorField` render error/loading UI matching `IconField`.
Phase 3 — the strengthened cross-runner parity fixture's populated-path case passes under
both Vitest and PHPUnit, and the two new named types type-check across both runners
(use isolated throwaway fixtures per `fixture-isolation-for-round-trip-tests`). Phase 4 —
type-check / lint / build green with no dangling references after removals (verify across
all three layers for `themeStylesheetUrl`). Phase 5 — type-check / lint green after
narrowing; the verdict table is reviewed for dynamic/feature-flag false readings *before*
any edit. Both PHP suites and the full TS gate (type-check / lint / Vitest / build) stay
green throughout (`premium-suite-default-test`, `test-failures-never-out-of-scope`).
Each finding is re-located by identifier at implementation time (`handoff-runtime-read`).

## Acceptance Criteria

- All `execSync` docker-exec calls in the two premium specs use `execFileSync` with args
  arrays (uniform, no partial application); the weight bump, summary rewrite, and
  test-docker-exec lesson land.
- `ShortcodeField`, `ButtonGroupField`, and `ColorField` surface their hooks' error/loading
  state consistently with `IconField`.
- The `sectionPath` semantics are carried by two distinctly-named types; the parity fixture
  covers a populated path under both runners; `PreviewFailure` declares
  `postId`/`postTitle`/`editUrl`.
- The dead artefacts are removed across every layer they occupy; the `AssetLoader` comment
  reflects current reality.
- A per-finding export verdict table exists; confirmed over-scoped type-only exports are
  narrowed; nothing test-only/intentional/dynamic/vendored is touched.
- **Every declared non-goal is demonstrably untouched**, and non-actionable findings are
  documented as decided-to-keep rather than silently skipped.
- All validation gates green across both PHP suites and the full TS gate.

## Review Triggers

- After Phase 5's verification sweep — reality-test the actionable-vs-intentional split
  (A1/A2) before edits land.
- On any finding that would require touching a declared non-goal — escalate rather than
  proceed.
- User request.
