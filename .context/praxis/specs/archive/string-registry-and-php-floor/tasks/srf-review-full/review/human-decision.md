# Human Decision — srf-review-full (Full-Spec Review)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. The orchestrator reads the full-spec review report (`.context/praxis/specs/string-registry-and-php-floor/reviews/full-spec-review.md`) and presents its findings across three sequential decision gates. Complete all three before proceeding. This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact.

This is the terminal review gate for the spec. On APPROVE (or successful REQUEST_CHANGES remediation), the pipeline advances to `srf-final`, which performs the `active.yaml → completed.yaml` migration and closes the spec. This review does NOT itself close the spec.

Most findings, if any, will be closure-time reconciliation items (the A5 AVL row to close, a coordination-note carry-forward to confirm, a `spec.md` bookkeeping edit) rather than Critical/High code defects — Phases 1–6 each passed their own phase review (Phases 3/4/5 zero-finding, Phases 1/2/6 a single Low remediated). The genuinely load-bearing checks are the four appendices: the full both-suite PHPUnit gate at HEAD (A), the closing `.pot` msgid-set net-zero re-diff per domain (B), the guard-integrity + aggregate-zero + strict-getter re-verification (C), and the floor-headers + Dual-Write + closure-boundary sweep (D).

**Note for the orchestrator:** a standing approval for phase gates recommending APPROVE was established at the srf-3-review gate — but this is the terminal full-spec gate, so present the three decisions in full rather than auto-approving; the standing approval covered the intermediate phase reviews.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the four appendix outcomes so the human sees the load-bearing certifications alongside the code findings: **Appendix A** (does `make test` pass at HEAD with BOTH suites run unconditionally under the default gate?), **Appendix B** (is the committed `.pot` msgid + msgid_plural SET net-zero vs the Phase 2 baseline `94cec64a` for both the free and pro domains?), **Appendix C** (does `check-pot` pass clean and fail on a drift probe via `bin/generate-pot.sh`; does the repo-wide sweep confirm no public-static-function-per-string survives in either tree; does the strict getter fail loud on a missing key?), and **Appendix D** (floor headers + `readme.txt` + free Version reconciliation intact; all six canonical phase reviews present; spec still in `active.yaml`, not yet in `completed.yaml`). Also surface the **A5 disposition** — this is the review that owns closing the one AVL row left Pending across every prior phase.

### Options

**APPROVE** — no findings need fixing now; the pipeline continues past review-fix to `srf-final`. Use when `make test` is green at HEAD with both suites run, the `.pot` msgid-set net-zero holds for both domains, `check-pot` guards correctly (passes clean, fails on drift, regenerates to temp), the aggregate-zero sweep confirms no static-method-per-string remains, the getter fails loud, the floor headers/readme are intact, all six phase reviews are present, the spec is still correctly in `active.yaml`, and any remaining items (the A5 closure, the coordination-note carry-forward) are review-fix-scale bookkeeping.

**REQUEST_CHANGES** — findings need fixing; the pipeline routes to review-fix, then re-review, then `srf-final`. Use for a `make test` failure at HEAD that traces to spec work, a surviving `.pot` msgid-set drift in either domain, a `check-pot` that does not fail on drift or false-fails on a clean tree, a surviving non-`get` static call on either registry, a false "both suites run by default" claim, a drifted floor header, a missing canonical phase review, or the A5 row left undispositioned in `spec.md`. "Fix all" means every severity — do not skip Lows unless you explicitly scope which to address (e.g. "REQUEST_CHANGES: close A5, carry the coordination note, fix H1").

**BLOCK** — reserve for a fundamental problem that undermines the spec's goals: the `.pot` msgid-set net-zero is actually broken across a domain (a literal was mangled, dropped, or pulled out of a gettext call somewhere in the reshape), the strict getter can return silent-empty into an escaped-echo call site, or the `active → completed` migration was somehow performed prematurely. Marks the most relevant task `status: failed`.

Reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES: <which findings>`, or `BLOCK: <what must be resolved>`.

### Live-Regression Closure Verification — N/A for this spec

The base human-decision template carries a "Closure-Phase Sidebar: Live-Regression Closure Verification" that applies only when the spec under review contains live-site reproduction work — tasks whose acceptance criterion was "validate against named live-site post(s) with DO-NOT-REVERT markers" and whose browser gate was `agent-browser` against a live docker site.

**That condition is not met here.** `string-registry-and-php-floor` is a PHP-layer refactor with NO browser validations at any phase — every task's `validations` array is `php-test` or empty, and the spec's Testing Strategy explicitly states no browser testing is warranted (the touched surfaces render server-side and are covered by the PHPUnit render assertions). There is therefore no deferred live-verification to resolve at this gate. Record this N/A disposition explicitly in the Decision 1 rationale (e.g., "Decision 1 APPROVE — live-regression sidebar N/A: this spec is a PHP-layer refactor with no browser gate at any phase; correctness is exercised by both PHPUnit suites and the `.pot` diff") so the audit trail is closed rather than silently skipped.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

Note for context: this spec prescribed and applied a broad lesson set across six phases — `schema-generation-invariant` (Phases 2/6; summary sharpened at Phase 6 to name the `bin/generate-pot.sh` shell-generator instance), `refactors-replace` + `enumerate-then-reconcile-for-completeness-contracts` (Phases 3/4/5), `handoff-runtime-read` (Phases 4/5), `cross-source-schema-parity` (Phase 5), `premium-suite-default-test` (Phase 6), and the new `sequential-single-file-reshape` (added at Phase 4, weight 2). If the full-spec view surfaces a weight adjustment or a new cross-phase lesson — for example the strict-getter `WP_DEBUG`-false-branch-never-executed coverage gap (a "verify both branches of a debug-gated guard, not just the throwing one" note), or a make-pot-real-codebase-audit-surfaces-constraints pattern — decide it here.

---

## Decision 3: Template Catalogue

Present the review's Section 3 template-catalogue recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

Note for context: the catalogue evolved substantially during this spec — the srf-4-review review-fix promoted the `generator/refactor.md` **Registry-Reshape Sub-Variant** (the candidate srf-3-review deferred), plus the evaluator `.pot`-integrity phase and per-method-scoped completeness-sweep companions; srf-5-review added a predecessor-handoff-lookup-by-`handoffs/index.yaml` note and a getter-form-count-is-advisory evaluator note; srf-6-review added an evaluator scope-containment clause allowing a lesson-mandated factored artefact. If the full-spec view surfaces a further catalogue gap — for example whether the "freshness-guard task" shape (regenerate-to-temp + fail-on-drift + shared-recipe verification) deserves codification, or whether the Registry-Reshape Sub-Variant should absorb the closure-form call-site counting caveat — decide it here.

---

## After all three decisions

Record the verdicts in the human-decision handoff and route:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs (BLOCK also marks the offending task failed via documentation).
- **Decision 1 APPROVE** → skip review-fix, go straight to documentation to record the clean pass.
- **Decision 2 / Decision 3 Approve/Modify** entries → review-fix applies the lesson-index and template-catalogue edits inline.

A review-fix that touches PHP source/tests/`Makefile` MUST re-run `make test` (both suites) and `make check-pot`; one that only edits `spec.md` (the A5 row), a session file (the coordination note), the lesson index, or the template catalogue runs no mechanical gate. **A review-fix must NOT perform the `active → completed` migration — that is `srf-final`'s job.** On a clean APPROVE (or after successful remediation and re-review), the next task is `srf-final`.

Pass this human-decision handoff to the review-fix step at dispatch so it honours the recorded scope rather than re-asking.
