# Task Creation Result — skt-2-review

## Task overview

- **ID / title**: skt-2-review — Phase 2 review (runtime Google Maps key)
- **Phase**: 2 (Runtime Google Maps key)
- **What it accomplishes**: the phase gate for Phase 2. Reviews skt-2-1 (editable setting + `data-cms` emit) and skt-2-2 (runtime `CmsData` read replacing the build-time constant) for correctness, security, and spec-requirement coverage; drives the human decision gate; routes remediation; records the outcome and A7 closure. `requires_human_review: true`.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix (optional) → documentation).
- **review/prompt.md**: adapts `templates/review/phase-review.md`. The three-section spine is preserved verbatim; Phase-2 focus areas fold into Section 1 (no appendix). Mirrors the skt-1-review adaptation shape.
- **human-decision.md / review-fix.md**: adapt the canonical `human-decision.md` / `review-fix.md` with minimal change; three-gate structure intact; review-fix carries the "scope already decided — honour the human-decision handoff" compensation for the known template drift.
- **documentation/prompt.md**: adapts `templates/documentation/review.md` (review-pipeline documentation variant).

## Validations rationale

`[]` — a review task runs no build/test gates itself; it reads the prior tasks' recorded gate results and re-verifies specific evidence (the `VITE_GOOGLE_MAPS` zero-grep, the bundle hash transition, both `$cmsData` emitters) inline as part of the review methodology. This matches skt-1-review.

## Prompt design choices

- The review prompt's Phase-2 focus areas target the phase's real risk surface: the end-to-end runtime channel integrity (both emit sites, the `WordPressProvider` memo dep array), the "no key shipped" hard requirement (zero-grep), the unset-key degradation, and — critically — that skt-2-2's browser evidence rests on an actual bundle rebuild (the `bundle-rebuild-precondition` trap, weight 5, is the most likely silent false-pass in this phase).
- The A7-closure focus area is explicit because Phase 2 is A7's designated resolution point and the two documentation steps split the claim (skt-2-1 advances, skt-2-2 closes) — the review ratifies the split disposition.
- The open-coordination-note sweep specifically names the skt-2-1 → skt-2-2 `data-cms` contract note so its closure is verified, not assumed.

## Concerns and risks

- **Stale-bundle false pass** is the phase's signature risk; the review prompt makes the hash-transition check a first-class focus area rather than trusting the evaluator's "pass".
- **Two emit sites** — a review that only checks `MetaBox.php` and misses the `AdminPages.php` config-editor emit would pass a half-wired channel; the focus area names both.
- **Design-deviation judgement** — skt-2-1 may have departed from the pinned settings design; the review should assess whether the departure is a reasonable design choice (pre-approved) or a scope expansion, not reflexively flag it.
