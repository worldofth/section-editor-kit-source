# Human Decision — skt-2-review: Phase 2 (Runtime Google Maps key)

Reviewer recommendation: **APPROVE**. Human reviewed all three gates and approved all.

## Decision 1 — Code Findings
**Verdict: APPROVE**

Findings presented:
- Critical: none
- High: none
- Medium: none
- Low: L1 — `.env.example:1` still documents the now-dead `VITE_GOOGLE_MAPS_KEY` build-time variable (no functional/security impact; real `.env` is git-ignored).

Human approved the code as-is. No code remediation requested (L1 left as a routine follow-up, not required this phase). → **review-fix performs no code changes.**

## Decision 2 — Lessons
**Verdict: Approve**

- Sharpen `bundle-rebuild-precondition-for-typescript-regressions` (no weight change): document that when Vite's content hash is deterministic/identical (source already rebuilt upstream), the freshness signal is a bundle-content grep — new runtime symbol present (`googleMapsKey`) + removed build-time symbol absent (`VITE_GOOGLE_MAPS`) — not a hash transition.
- No new lessons; no deprecations/merges.

→ **review-fix applies this lesson-index/detail edit inline.**

## Decision 3 — Template Catalogue
**Verdict: Approve (all three)**

- Rec 1 (medium): Fix stale repo-root `dist/assets/main-*.js` path in the evaluator bundle-rebuild snippet → per-profile outDirs (`site/web/app/plugins/section-editor-kit/dist/assets/` free, `site/web/app/plugins/section-editor-kit-pro/dist/assets/` premium); add the content-grep-vs-hash-transition note.
- Rec 2 (low): Add a `render(`↔`rerender(` substring-collision caution to `templates/generator/react-component.md` test-update guidance.
- Rec 3 (medium): Add an "extend a widely-consumed interface with a required field → grep all literal construction sites beyond the runtime-read list" step to `templates/generator/react-component.md`.

→ **review-fix applies these template-catalogue edits inline.**

## Routing summary
- Code verdict APPROVE → no code remediation.
- Decision 2 + Decision 3 approvals → review-fix runs to apply the lesson and template edits, then documentation marks skt-2-review passed.

decision:
  code: APPROVE
  lessons: approve
  templates: approve_all
timestamp: 2026-08-31T16:22:01Z
