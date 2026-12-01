# Task Creation Result: srf-4-review — Phase 4 (free Strings reshape)

## Task overview

- **ID / phase**: srf-4-review, Phase 4, the phase review (review-pipeline task).
- **What it accomplishes**: reviews the three-slice free `Strings` reshape (srf-4-1/4-2/4-3) against the spec's acceptance criteria and the plan, certifies spec assumption A4 (per-domain grouping resolves all role-name collisions) against the complete 108-row rename ledger with a global key-uniqueness audit, verifies the aggregate completeness sweep is zero and the `.pot` msgid set preserved (free set unchanged / pro byte-identical), presents three sequential decision gates to the human, optionally remediates approved findings, and records the phase boundary (advancing to Phase 5).
- **Depends on**: srf-4-1, srf-4-2, srf-4-3 (all three standard Phase 4 tasks).

## Template catalogue patterns referenced

- **review: `templates/review/phase-review.md`** (adapted) — single-phase review across three tasks. Preserves the three-section spine verbatim; layers Phase 4 focus areas (vertical-slice discipline, aggregate zero sweep, ledger completeness + convention audit + global key-uniqueness as the A4 certification, closure/`_n()` integrity, no memoization, `.pot` msgid-set integrity, folded coverage) onto it; adds a `## Phase 4-Specific Analyses` appendix after Section 3 (Rename-Ledger Completeness Table with the global-uniqueness check, aggregate sweep result, `.pot` msgid-set-integrity result with plural-pair confirmation). Mirrors srf-2-review's `.pot` appendix and srf-3-review's parity-table appendix patterns.
- **human-decision: `templates/review/human-decision.md`** (adapted) — three gates intact; the Template Catalogue gate is where srf-3-review's deferred `refactor.md` sub-variant promotion decision lands (Phase 4 supplied the 2+-task evidence).
- **review-fix: `templates/review/review-fix.md`** (adapted minimally) — likely Phase 4 remediation shapes enumerated (surviving call site, wording-echo key, cross-group duplicate key, memoization, broken `_n()`, `.pot` msgid drift). Orchestrator passes the human-decision handoff at dispatch so scope is honoured, not re-asked.
- **documentation: `templates/documentation/review.md`** (adapted) — the review-task variant; certifies A4 on `spec.md` and sets the phase boundary (`next_task: srf-5-1`).
- **Approach**: adapting the review pipeline to a multi-task phase with a completeness-artefact (the rename ledger) as the central certification object.

## Validations rationale

- Review tasks carry no `validations` array of their own (`[]`) — the review RUNS the phase's gate (`php-test` → `make test`, both suites) and independently regenerates-and-diffs the `.pot` as verification, recording both in `## Validation Results`. TypeScript checks and browser are not-applicable (PHP-only phase).

## Prompt design choices

- **Three-section spine preserved verbatim** with the Phase 4 appendix layered after Section 3 (never as a peer of the spine sections), so the downstream three-gate human-decision step has all three sections to populate.
- **A4 certification is the phase's distinctive review job** — no prior phase could exercise it (DocsLinks kept its keys). The review prompt makes the ledger-completeness + convention audit the A4 evidence, and the documentation prompt certifies A4 on `spec.md` (with a `git diff` verification guard against a narrated-but-unwritten edit).
- **`refactor.md` sub-variant promotion** wired through all three review prompts (review surfaces it, human-decision decides it, review-fix applies it) because srf-3-review explicitly deferred the decision to Phase 4 pending 2+-task evidence — which Phase 4 provides.
- **Empty `context[]`** — the reviewer reads the three tasks' handoffs (via `handoffs: all`), the deliverable files, the ledger, the convention doc, and the spec/plan live; no frozen snapshot.

## Concerns and risks

- **Ledger-completeness is the load-bearing certification**: a ledger that looks complete but silently drops a method (or duplicates a key anywhere in the merged map) would let A4 be over-certified. Mitigated by the review's inventory-independent aggregate sweep (zero proves every method migrated) cross-checked against the 108-row ledger, and the GLOBAL duplicate-key check (`uniq -d` over all `entries()` keys — a cross-group duplicate silently overwrites via the flat `array_merge`, so per-group uniqueness is insufficient; the review also flags the naming-convention doc's rule 2 for amendment).
- **A4 over-claim risk**: the standard tasks record only partial A4 evidence at `Pending`; this review is the single certification point. The documentation prompt guards against a narrated-but-unwritten `spec.md` edit with a mandatory `git diff` check.
- **Human-decision gate**: this is an in-pipeline human-decision step — the orchestrator must pause and present the three gates, not pre-apply reviewer-suggested fixes (per the pause-at-review-decision-gate discipline).
