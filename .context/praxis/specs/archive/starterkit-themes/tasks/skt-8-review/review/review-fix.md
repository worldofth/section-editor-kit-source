# Review Fix — Phase 8

This step remediates the human-approved findings from the Phase 8 review. It ADAPTS
`.context/praxis/templates/review/review-fix.md` — read that template in full for the mechanics (present
findings, accept scope, complexity assessment, inline-vs-task-creation paths, lesson + template-catalogue
application, validation, progress recording). This file adds only the Phase 8 scope notes.

## Scope already decided — follow the human-decision handoff

The human-decision step has already scoped what to fix (read its handoff). Do NOT re-ask the human which
findings to address — honour the recorded Decision 1 / Decision 2 / Decision 3 verdicts. (The base
review-fix template predates the separate human-decision step and reads as if it does its own scoping; the
scoping is already done — apply it.)

## Phase 8 finding shapes and how to fix them

- **Rename residue** (a stale theme-slug/dir/constant/test/config token, a missed text-domain arg, or a
  demo-company confounder that was wrongly renamed): fix the token, then RE-VERIFY with the same
  cross-source-schema-parity discipline skt-8-1 used — re-run `rg -oi 'fieldwork[a-z-]*' $(git ls-files)` and
  confirm only demo-company confounders survive. Because this touches runtime PHP (importer/tests/theme),
  re-run the closure gate set: `make test` (BOTH suites, `premium-suite-default-test`) + `npm run lint:config`.
- **Live-deployment gap** (a site not left running, an unstyled premium render from a wrong-theme build, an
  unseeded/partially-seeded page, a residual `@@` token at some nesting depth): fix on the live stack and
  RE-VERIFY through `agent-browser` on the affected site — the gate is agent-browser, NOT Playwright
  (`live-user-reproductions-belong-to-agent-browser-not-playwright`). The fixture-isolation inversion holds:
  leave the site RUNNING after the fix; do not tear it down.
- **git-history break** (a rename done as `mv`+`git add` instead of `git mv`, losing history): if caught
  before commit it can be re-staged as a rename; if already committed, note it as an accepted audit-trail
  cost or re-do the rename via `git mv` per the human's scope.

## Boundaries

- A TypeScript-surface finding would be a scope surprise — Phase 8 is rename + ops only, with no `.ts`/`.tsx`
  work. Surface it for the full-spec review, do NOT fix it inline in this phase.
- Do NOT run `git commit` — the orchestrator commits. `git mv` for a rename re-do IS permitted (it is the
  history-preserving mechanism), consistent with skt-8-1.
- **Post-closure-audit gate discipline**: if your fix changes runtime source, do not stop at the three-gate
  default — re-run the FULL closure gate set the phase covers (`make test` both suites + `lint:config` for
  rename residue; the two live-site agent-browser renders for deployment fixes), OR hand the residual named
  gate set to the full-spec review (`skt-review-full`) explicitly in your handoff. Do not leave "green at
  HEAD" silently lapsed.

Apply approved lesson-index and template-catalogue changes inline regardless of the code-fix path (a
`generator/provisioning-runbook.md` addition, if approved, updates `composition-diagram.md` in the same
pass). Record a `type: review-fix` progress session and return the review-fix handoff per the base template.
