# Review-Fix — ms-4-review (Phase 4: Copy conformance + editorial)

You remediate the approved findings from the Phase 4 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure — parse the review report, present findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation, applying lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-4-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided — honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix — apply exactly what Decision 1 (code findings), Decision 2 (lessons), and Decision 3 (template catalogue) recorded. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step already scoped.)

## Phase-4 remediation notes

- This is a **copy-only** phase; fixes are copy edits, not structural changes. Fixes must REPLACE the problem, not add a workaround alongside it:
  - A banned term in real prose is **reworded**, not excused via an allowlist entry. Reserve allowlist entries for genuine Tailwind-utility/CSS collisions (the `block` display utility on a class string), with an inline reason and a `context` anchor that is a stable substring of the line.
  - A data-loss-led hero/lead is **reshaped** so concern-unification / co-location leads and lost-values/reconciliation sit beneath as the safety-net proof point — not patched with a single word swap.
  - A single-funnel CTA is **restructured** toward the parallel-doors model (read/watch/docs/install), composite (warm framing + a direct accessible action).
  - Manufactured social proof is **removed**, not softened.
  - A silent out-of-scope edit (an `href`, a component API, the `SHOW_ARTICLES` flag, a `src/config/*.ts` touch) is **reverted** to its Phase-3 state; Phase 4 edits text only.
- Validation after fixes uses the marketing-scoped tokens: `cd marketing-site && npm run type-check`, `npm run test`, `npm run build`. `marketing-test` (the voice gate) is the hard bar — a red gate is not a done state (`test-failures-never-out-of-scope`, weight 5). Read the live `.context/praxis/config/commands.json` (relative to the working directory) for the `marketing-*` tokens.
- **No browser re-test**: a copy fix introduces no interaction surface (ms-4-1 carried no `browser` validation). Do not stand up the preview server.
- If a fix touches the gate or the banned-term reconciliation, re-run the Appendix A verifications (the per-stem distinct-token sweep + the allowlist-anchor integrity check + the em-dash zero-sweep) so the phase's acceptance criteria remain MET after remediation.
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

Output per the review-fix template's Output Format (findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, validation results).
