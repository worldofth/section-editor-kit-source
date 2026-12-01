# Route Contract — Enumerable Elements

The `run-e2e` route is a Phase 4 deliverable that documents a contract; it does NOT implement that contract (Phase 5 implements the triage summariser, Phase 6 and 7 author scenarios). The contract has five elements. This file enumerates them so:

1. **The SKILL.md you author** documents each element explicitly (no element omitted, no element folded into another's description).
2. **The Acceptance Reasoning section in your generator-result handoff** maps each element to a specific verifiable location in the deliverable. The markdown-only evaluator runs a Two-Pass Acceptance Audit (Phase A): Pass 1 reads your Acceptance Reasoning section; Pass 2 independently re-reads the SKILL.md to confirm your claims hold structurally. A handoff that summarises ("all elements covered") instead of enumerating is exactly the failure mode Phase A targets.

Use this file as both the SKILL.md content checklist AND the Acceptance Reasoning template. Every element below maps to a section the SKILL.md must contain.

---

## Element 1 — Dispatch Arguments

The route accepts two arguments, each with a discrete value set:

- **Suite selector**: `kitchen-sink` | `spot-check` | `all`
- **Environment selector**: `free` | `premium` | `both`

Document in the SKILL.md:

- Each value's meaning (which Playwright projects fire, which `--project=` flags are passed).
- The interaction matrix — what `all both` means in practice (six projects: `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium` — though `setup-*` projects are dependencies and fire automatically; the human-facing arguments select among the four primary projects).
- The default behaviour if either argument is omitted (recommend an explicit default in the prose; the spec does not pre-specify, so name a sensible default like "`all both` if both arguments are omitted" and explain the choice).
- The literal CLI commands the route dispatches for each combination — at minimum, three worked examples (e.g., `kitchen-sink free`, `spot-check premium`, `all both`).

Project-name parity: the names used in any CLI example must match the six project names in `playwright.config.ts` (see `predecessor-briefing.md` for the verbatim list). Drift on any name is a `cross-source-schema-parity` finding.

---

## Element 2 — Seven-Section Triage Summariser Report Shape

The report is the contract Phase 5's `triage-summariser.ts` will compose; THIS task documents the shape so a Phase 5 implementer (and the `run-e2e` route's caller) reads the same contract from both sides.

The seven sections, in order, with their data-source (informational — Phase 5 implements the actual reading):

1. **Header** — project name, spec path (when invoked from a task context), test title, status, duration, retry count.
2. **Failed step** — the action, selector, and error message, plus a stack trace pointer.
3. **Recent actions** — the last five actions before failure, with timing.
4. **Console** — console errors and warnings within ~5s before failure.
5. **Network** — failed network requests (status, URL, response).
6. **Screenshots** — references (paths or base64) to last-pass and failure-moment screenshots.
7. **DOM snippet** — cropped DOM at failure step, focused on the failing selector.

Document the section names verbatim (Header / Failed step / Recent actions / Console / Network / Screenshots / DOM snippet). The same section list appears in `spec.md` "Data Models" — confirm parity with the spec at authoring time. Do NOT add a section that is not in the spec; do NOT drop a section the spec lists.

---

## Element 3 — Scope-Change-vs-Regression Heuristic

When the route runs in a task context (the orchestrator passes the active spec/task as context), and a test fails, the route must decide whether the failure represents:

- **Intentional scope change** — the spec/task explicitly changed the behaviour the test asserts, so the test needs to be updated. Outcome: report the failure with a `scope-change` flag, do not mark the spec as failing on this signal alone.
- **Genuine regression** — the failing assertion is unrelated to the spec/task's stated scope, so the failure is a regression to fix. Outcome: report the failure with a `regression` flag, treat as a hard failure.
- **Cannot decide** — the heuristic surfaces ambiguity. Outcome: escalate to the human with the evidence both ways.

Document in the SKILL.md:

- The branches above with concrete example sentences for each ("an intentional scope change looks like X; a genuine regression looks like Y").
- The escalation path — what the route prints, what the human is asked to confirm, and what file (if any) carries the escalation marker.
- The constraint: the route runs the heuristic at prompt level, not as algorithmic code. Reading the spec's Acceptance Criteria and the failing assertion is the implementation. THIS section of the SKILL.md is the rubric the route applies; do not pretend it is a function.

The `acceptance-criteria` lesson is prescribed for this task because this section is the place where the lesson's "verify the goal was achieved, not just the checklist" discipline lands — the heuristic is the route's mechanism for asking that question of every failure.

---

## Element 4 — Cleanup Contract

The `tests-never-commit` invariant is load-bearing for this spec. Document the cleanup contract:

- The mu-plugin lives at `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (source) and is copy-mounted to `site/web/app/mu-plugins/wce-e2e-fixtures.php` (runtime) by `globalSetup`. `globalTeardown` removes the runtime copy.
- The env vars `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` are set on the runner in `globalSetup` and unconditionally cleared in `globalTeardown`'s `finally` block.
- The post-run verification commands the route calls (or the human runs after a manual invocation): `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/` (must NOT contain `wce-e2e-fixtures.php`).
- The crash-cleanup branch — when the suite crashes (SIGKILL, OOM, runaway test), `globalTeardown` does NOT run. The route dispatches an AI cleanup subagent that uses `git status` and `git diff` to identify and remove uncommitted fixtures or theme modifications. Document the cleanup subagent's contract (what it reads, what it removes, what it does NOT remove without human confirmation).

Env-var name parity: `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` must agree byte-for-byte with `tests/e2e/shared/global-setup.ts` and `tests/e2e/shared/global-teardown.ts`. Drift on either name is a `cross-source-schema-parity` finding.

---

## Element 5 — Routes-Index Registration

The route is not discoverable until `.frameworks/praxis/routes.md` lists it under the appropriate group. The new entry:

- Lives under `## Execution` (peer to `create-next-task` and `work-next`).
- Mirrors the work-next entry shape: link line + paragraph description + Trigger phrases clause.
- Trigger phrases: at minimum 4–6 distinct phrases that discriminate from `work-next` ("run e2e", "run end-to-end tests", "kitchen-sink", "spot-check", "run the tests", "trigger e2e suite" — adjust as you see fit).

Predecessor-artefact check: before writing the routes.md entry, run `ls .frameworks/praxis/routes/run-e2e/SKILL.md` from the working directory. If the file does not exist, you have not yet authored it; finish authoring SKILL.md first. The routes.md entry must NEVER point at a non-existent SKILL.md.

---

## Acceptance Reasoning template

Your `handoffs/generator-result-N.md` Acceptance Reasoning section must contain one bullet cluster per element. For each element:

- The element name (1 / 2 / 3 / 4 / 5 from this file).
- The SKILL.md section heading where the element is documented (cite the actual heading, e.g., `## Dispatch Arguments`).
- The contract-elements that section contains (the sub-bullets you wrote — for Element 1, "two argument names + each value set + interaction matrix + default + three CLI examples").
- The cross-source parity claim (where applicable — e.g., for Element 1, "project names match the six in `playwright.config.ts:projects[]`"; for Element 4, "env-var names match `global-setup.ts` lines X–Y").

For the routes.md entry (Element 5), the Acceptance Reasoning bullet cluster cites the line number in `routes.md` where the entry was added and the specific group (`## Execution`).

A boilerplate "all elements documented" sentence is exactly what Phase A is designed to catch. Be enumerable — name section headings, name line ranges, name verbatim identifiers.

---

## Out-of-scope (do NOT do these)

- Do NOT implement `triage-summariser.ts` or any TypeScript code. Phase 5 (`e2e-5-1`) implements it.
- Do NOT add the `tests/e2e/shared/triage-summariser.ts` file or any other source file outside `.frameworks/praxis/routes/run-e2e/`.
- Do NOT modify `playwright.config.ts`, `package.json`, the `Makefile`, the mu-plugin, the fixtures, or any other Phase 1/2/3 artefact.
- Do NOT add a `npm run e2e` or `npm run test:e2e` script — the route dispatches `npx playwright test --project=...` directly.
- Do NOT add `routes/run-e2e/` reference docs beyond the SKILL.md (Phase 8 may add reference docs; Phase 4 ships the SKILL.md only).
- Do NOT register the route in any other index than `.frameworks/praxis/routes.md`. There is no other registry.

If you discover any of these would be useful, propose them in the handoff's Concerns section as deferred follow-ups; do not implement them in this task.
