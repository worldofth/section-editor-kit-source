# Human Decision — ms-6-review (Phase 6: Starter-kit ZIP subsystem)

Recorded from the main-thread human-decision gate on 2026-10-01.

## Decision 1: Code Findings — REQUEST_CHANGES (fix all)

Verdict: **REQUEST_CHANGES**, scope = **fix all** (every severity, including Low).

Findings to fix:
- **Low 1** — ms-6-2 task title says "READMEs" (plural) but a single root README is correct per research §5. Reconcile the title/reality mismatch.
- **Low 2** — string-fragile main-module detection in `marketing-site/scripts/build-kit-zip.mjs` (~line 351). Harden the entrypoint detection so it does not depend on a fragile path-string comparison.

Appendix A (kit-packaging & activation) verdict: **MET**.

ms-6-1 maker-visible decision points — all **ACCEPTED**:
- Plugin-distribution gap (kit non-functional until SEK plugin on wp.org; README documents manual install via placeholder URL) — accepted.
- Pre-built-Sage decision (ship Sage `public/build/` so it renders with build step optional; A1 render evidence) — confirmed.
- Build-vs-extraction guard (astro hook regenerates ZIP in monorepo, skips gracefully when theme sources unreachable) — confirmed.
- Sage pre-build isolation + freshness-skip (throwaway-copy build, committed theme tree byte-clean, valid ZIP in both output dirs) — signed off.

## Decision 2: Lessons — APPROVE (all)

All lesson recommendations from Section 2 approved, including capturing the "manual sweep where the automated gate cannot reach" facet on `enumerate-then-reconcile-for-completeness-contracts` (first load-bearing use on a non-gated artefact, the kit README), and any weight/summary notes for `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, and `host-vs-container-path-discipline` applied to the new Node-packaging-script + docker-activation surfaces.

## Decision 3: Template Catalogue — APPROVE (all)

All template recommendations from Section 3 approved:
- Add a `generator/` Node-build-script variant (git-ls-files packaging, args-array subprocess discipline, throwaway-copy build isolation, generated-artefact gitignore).
- Promote a named content-authoring `generator/` variant (empty `context[]` + runtime-read list + per-item content checklist + enumerate-then-reconcile sweep), resolving ms-4-review's deferred R3.

## Routing

Decision 1 REQUEST_CHANGES → run review-fix step (apply both Low code fixes).
Decisions 2 & 3 Approve → review-fix also applies the lesson-index and template-catalogue edits.
Documentation step runs afterward to record the outcome and close the review task.
