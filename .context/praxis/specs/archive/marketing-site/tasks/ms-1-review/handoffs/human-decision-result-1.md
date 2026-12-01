# Human Decision — ms-1-review (Phase 1: Self-contained skeleton)

Recorded by the orchestrator from the main-thread decision gate.

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all**

Reviewer recommendation was APPROVE (no Critical/High; M1 forward-looking, L1 cosmetic),
but the human elected to fix all findings now rather than defer M1 to Phase 2 task authoring.

Findings to address (every severity):

- **M1 (Medium)** — The voice gate (`marketing-site/src/lib/__checks__/no-emdash.test.ts`)
  scans `src/pages` + `src/content` only. Phase 2–3 lifts brand-facing prose into
  `src/components/` (and possibly `src/layouts/`), which would silently escape both the
  em-dash and banned-term gates. **Fix now in code**: widen the gate's scan roots to include
  `src/components` and `src/layouts` (degrading gracefully when the directories don't exist
  yet, mirroring the existing `src/content` `existsSync` handling). Re-run `marketing-test`
  to confirm still green (no components exist yet, so no new hits expected).
- **L1 (Low)** — The `https://example.invalid` placeholder literal is duplicated across
  `astro.config.mjs` (`site`) and `urls.ts` (`siteUrl`). Deduplicate cleanly if feasible; if
  the astro-config/`src` boundary (`process.env` vs `import.meta.env`) makes a shared constant
  genuinely awkward, document the constraint explicitly at both sites instead. "Fix all"
  includes Low — attempt it, don't silently skip.

- **Appendix A (self-containment) verdict**: MET
- **Appendix B (fonts self-hosting) verdict**: MET

## Decision 2: Lessons

**Verdict: Approve (ratifies "no lesson recommendations")**

Section 2 recommends no new lessons, no weight changes, no deprecations/merges. The human's
"approve" ratifies the reviewer's no-change disposition. No lesson-index edits to apply.

## Decision 3: Template Catalogue

**Verdict: Approve all**

- **Recommendation 1 (medium)** — `templates/generator/general.md`: promote the recurring
  "empty `context[]` + annotated runtime-read list, mirror the sibling skeleton, verify
  version-critical identifiers against installed source" shape into a named, referenceable
  `Mode-B self-contained astro/config/test brief` worked-example subsection under
  § "Verifying framework specifics". **Approved — apply.**
- **Recommendation 2 (low)** — `templates/evaluator/prompt.md` § "Isolated Sub-Package Phase
  Profile": add a one-line note that when a phase's test files are authored by a *later* task
  in the same phase, predecessor tasks must classify the empty/red Vitest suite as
  `not-yet-authored` (neither a regression nor an in-scope fix). **Approved — apply.**

## Routing

Decision 1 REQUEST_CHANGES → run the review-fix step (fix M1 + L1). Decisions 2/3 approved
template edits are applied inline by review-fix (R1 + R2). No lesson edits. Documentation
step runs afterward to record the outcome and close the review task.
