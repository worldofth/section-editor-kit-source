# Documentation result: psl-1-6

Format followed: `documentation/deviation.md`. The Deviations section of the one generator handoff (`generator-result-1.md`) lists D1, so the mechanical switch sent this step to the deviation format.

```yaml
session_file: /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/progress/session-006.md
session_number: 6
commit_message: |
  [psl-1-6]: chore - Tolerate absent Pro; add check:free-source

  A free-only checkout (no pro/, no Pro plugin, no docker/premium-site/)
  now builds, type-checks, lints and tests. export-docs-links scans Pro's
  includes/ only when present, lint:config:field-types guards Pro's field-type
  folder, the Playwright config defines the premium projects only with Pro,
  and global-setup/teardown skip the premium site check and PHP-FPM recreate
  (setup keys on the Pro plugin's main file because globalSetup cannot see
  --project in Playwright 1.59.1). Each skip logs one line. Two tests that
  read Pro or docs-site now skip with a logged reason.

  New npm run check:free-source scans src/, vite config, build-profiles and
  tsconfigs for Pro identifiers (Tier A list from check-package.mjs plus added
  tokens, comments stripped, orphaned the one measured exclusion; exit 0/1/2),
  with 33 tests. A scratch copy without Pro ran build, tsc, lint, test,
  check:free-source, lint:config:field-types, the Playwright list and
  export-docs-links --check, all exit 0. The free-only-stack Playwright run is
  unproven in Phase 1 and carried to psl-4-2 by note.

  Flips A1 to Confirmed (one vendor-react chunk, Pro toast in free's Toaster,
  Pro suites and premium Playwright green). Deviation D1: the prompt's orphan
  toast does not exist, so the toast proof uses Pro's tab toast.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null   # psl-1-review (depends on all Phase 1 tasks) is still pending
deviations_recorded:
  - type: requirement_change
    description: "D1 (pre_approved: false, budget_counted: true): the prompt's A1 check named an orphan-reconciliation toast from a Pro-registered effect; the live code raises none (same fact as psl-1-4 D2). The Pro effect was proven through its rendered state and the Pro-toast-reaches-free's-Toaster half through GlobalSectionsTab's toast.error under a forced fetch failure."
diagram_updates: null
```

Commit subject: `[psl-1-6]: chore - Tolerate absent Pro; add check:free-source` (61 characters).

## Read-back (mandatory)

```
147:  - id: psl-1-6
151:    folder: tasks/psl-1-6/
152:    status: passed
158:    failure_count: 0
159:    last_failure_reason:
162:    deviations:
163:      - description: "D1: the prompt's A1 check named an orphan-reconciliation toast ..."
164:        pre_approved: false
165:        budget_counted: true
4:next_task: psl-1-review
```

`status` is `passed`, `next_task` is `psl-1-review`, `failure_count` stays 0 (no counted iterate), `last_failure_reason` empty, `current_phase` stays 1. Meta: `current_count` 2 to 3, `sanctioned_count` stays 2, `tasks_with_deviations` derived with python: `psl-1-1, psl-1-4, psl-1-5, psl-1-6`. Per-deviation walk: D1 present in `tasks[psl-1-6].deviations` with description, `pre_approved`, `budget_counted` filled: Y.

## Assumption Log audit (this spec's own AVL, `public-source-launch`, rows A1 to A8)

Command: `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md`, result `88:### Assumption Validation Log`.

A1 flipped `Pending` to `Confirmed`, `Validated When` `Phase 1 (psl-1-5, psl-1-6)`. The generator proposed `Confirmed` and the evaluator's evidence supports it (no regression missed by the suites), so no override. The two limits (no Pro effect raises a toast; the free-only-stack Playwright run is unproven) are stated in the `Outcome` cell. A2 to A8 left as found (later phases).

`git diff --stat -- spec.md`: `1 file changed, 1 insertion(+), 1 deletion(-)`. Changed row (head of the new line):

```
+| A1 | Option A keeps one React/context instance; Pro's suites catch split regressions | Assumed (medium confidence) | Confirmed | Phase 1 (psl-1-5, psl-1-6) | One `vendor-react` chunk in Pro's `dist/.vite/manifest.json` (42 entries, `_vendor-react-D9evxmuK.js`, imported by `pro/src/main.tsx` and all four admin islands; re-read at psl-1-6); a Pro `GlobalSectionsTab` `toast.error` (forced fetch failure) rendered in the page's single `[data-sonner-toaster]`, free's `<Toaster/>`, ... | Pro and free share one React and sonner instance after the split and no check found a regression the Pro suites missed; limits: no Pro-registered effect raises a toast today ..., and the free-only-stack Playwright run is unproven in Phase 1. |
```

## Coordination notes

Pre-session sweep of `progress/` and `spec.md`: 9 lines, 3 closed as found (session-001:95, session-002:64, session-004:142), 6 open (session-004:146, session-005:123 to 127).

Inbound sweep `rg -n -F '→ psl-1-6]'`: 1 hit, session-005:125 (`[psl-1-5 → psl-1-6]`, the three `pro/` config places). Closed in place as `(closed: psl-1-6, from psl-1-5)`, body verbatim. Per-item evidence: `vite.config.ts:49-51` keeps `'pro/**'` and `check:free-source` has no hit there (scratch exit 0); `tsconfig.node.json:26` keeps `pro/vite.config.ts` and scratch `tsc -b --force --noEmit` exit 0 with `pro/` deleted; `eslint .` with no `pro/` tree, scratch `npm run lint` exit 0; `scripts/package-pro.mjs` is a Pro script outside the free toolchain, and `package-pro.test.ts` was made absence-tolerant (scratch Vitest exit 0). Closure count `rg -n '^COORDINATION-NOTE \(closed: psl-1-6' progress` = 1 (equals copies flipped); anchored per-owner sweep for `→ psl-1-6]` shows zero `(open)`.

No docs-links note: `check:docs-links` exits 0 with Pro present and `export-docs-links --check` exits 0 with Pro absent.

Emitted or re-carried in session-006 (self-grep `rg -n '^COORDINATION-NOTE \(open\)' session-006.md` returned 6 lines, 111 to 116, equal to the 6 carried):

1. `[psl-1-6 → psl-4-2]` free-only-stack Playwright run unproven (new; asks psl-4-2 task creation to add a `spot-check-free` run on a free-only stack).
2. `[psl-1-4, re-carried → psl-1-review]` four diagrams edited, Mermaid render not run (verbatim re-carry).
3. `[psl-1-5 → psl-1-review]` three diagrams edited, render not run (verbatim).
4. `[psl-1-5 → psl-1-review]` D1 schema decision and the docs-site schema copy (verbatim).
5. `[psl-1-5 → psl-1-review]` evaluator template's stale "npm run build only rebuilds premium" (verbatim).
6. `[psl-1-6 → psl-4-1]` Makefile default `SITE ?= premium`, `docker/premium-site/` must not ship in the export, `docs-site/` required by `check:docs-links` (new, from the generator's coordination section).

The original session-004:146 and its re-carry session-005:123 are one note; the older open copies stay as found, per the established re-carry precedent.

## Files to stage (monorepo, derived from `git status --porcelain`)

Source and config:
- `.context/praxis/config/commands.json`
- `package.json`
- `playwright.config.ts`
- `scripts/export-docs-links.mjs`
- `scripts/export-docs-links.test.ts`
- `scripts/package-pro.test.ts`
- `scripts/check-free-source.mjs` (new)
- `scripts/check-free-source.test.ts` (new)
- `tests/e2e/shared/global-setup.ts`
- `tests/e2e/shared/global-teardown.ts`
- `tests/e2e/shared/site-config.ts`
- `tests/fixtures/migrations/parity-cases.json`

Spec tree:
- `.context/praxis/specs/public-source-launch/spec.md` (A1 flip)
- `.context/praxis/specs/public-source-launch/progress/session-006.md` (new)
- `.context/praxis/specs/public-source-launch/progress/session-005.md` (note flip)
- `.context/praxis/specs/public-source-launch/progress/index.yaml`
- `.context/praxis/specs/public-source-launch/tasks/index.yaml`
- `.context/praxis/specs/public-source-launch/tasks/psl-1-6/handoffs/` (whole directory: generator, evaluator and documentation results, process reflections, `index.yaml`, `screenshots/`, task-creation files)

Not staged: `test-results/` (gitignored). No nested-repo files changed.

## Deviation notes

- D1 flags copied from the generator (`pre_approved: false`, `budget_counted: true`); no inference.
- In-scope fixes recorded in the session, not as deviations: the `collectContract` JSDoc type, and two prose mentions in the checker caught by its self-containment test.
