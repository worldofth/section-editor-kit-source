# Session 002: ipd-1-review review-fix

Completed 2026-09-21. Type: review-fix. Status: passed.

## Scope

Remediated the approved Phase 1 review findings under the settled scope in `tasks/ipd-1-review/handoffs/human-decision-result-1.md` (Decision 1 REQUEST_CHANGES fix-all; Decision 2 no lesson changes; Decision 3 approve both template recommendations). No re-scoping with the human.

## Code findings fixed

- **M1 (Medium)** — `spec.md` Assumption Validation Log rows A1 (`spec.md:50`) and A4 (`:53`) read `Pending | - | - | -` despite `progress/session-001.md` carrying full partial-evidence narrative. Populated the three evidence columns (Validated When / Validation Method / Outcome) for both rows from the session-001 narrative. Status left `Pending` for both (evidence-columns-only edit): A1's provisional-until-rewrite premise is moot (rewrite already landed); A4's live self-deactivation proof is deferred to the agent-browser gate.
- **L1 (Low)** — `tasks/ipd-1-1/handoffs/generator-result-1.md:15` self-reported `DocsLinksTest` as 18 methods; corrected to 19 with a breakdown that sums correctly (3 `sek_docs_url()` + 14 registry + 1 `fieldTypeAnchor('map')` + 1 `SEK_VERSION`), matching the evaluator's `--testdox` count.

## Template catalogue changes

- **Rec 1** — Added a "Docker preflight before `make test`" bullet to `templates/generator/general.md` (before the "PHP test invocation in multi-suite projects" guidance) for any `php-test`-validated task: `make ps` liveness check → `make up SITE=free && make up SITE=premium` if down → `make test` → `make down` afterward, plus the `make up` permission-denied fallback. Mirrors the evaluator template's mandatory preflight.
- **Rec 2** — Resolved the stale `coding/general.md` alias at its true source: the create-plan route (`.frameworks/praxis/routes/create-plan/SKILL.md`) and its companion diagram (`.frameworks/praxis/diagrams/template-composition-flow.md`) prescribed the non-existent `coding/` prefix. Corrected all four generator-template citations (`general`, `react-component`, `refactor`, `skill-implementation`) to `generator/*.md` in both files. Downstream already-written project-plan.md files left untouched (derivative artefacts, out of scope; `general.md` Selection Guidance already documents the alias-resolution and every `tasks/index.yaml advisory_template` is already correct).
- **Composition diagram sync** — `general.md` changed materially, so appended an "As of the ipd-1-review update…" note to both `general.md` entries in `templates/composition-diagram.md`.

## Lessons

No lesson-index edits (Decision 2 had no recommendations).

## Validation

`make test` not applicable — no PHP source changed; all edits are documentation/spec/template/route markdown. `git diff --stat -- '**/dist'` empty. Alias sweep over the two source files returns clean. Phase 1 PHP gate (free 569/1805, premium 262/1349) untouched and remains green.
