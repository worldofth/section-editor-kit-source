# Human Decision Result — ffr-review-full (Full-Spec Review)

Gate: terminal full-spec review human-decision (`type: human`).
Decided by: human (Tom), main-thread, recorded verbatim from the transcript by the orchestrator.

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

Verdict: **REQUEST_CHANGES — fix all findings, every severity.**

The reviewer's recommendation was APPROVE with three non-blocking Low items. The human elected to remediate all three rather than defer them. Scope = the complete Low set:

- **L1** — Append a `→ see (closed: …)` back-pointer (or equivalent traceability affordance) to each dispositioned-but-verbatim `COORDINATION-NOTE (open)` origin line so a naive closure grep is trustworthy. Non-destructive; append-only origin sessions.
- **L2** — Genericise the remaining Phase-7 inline-mirror comments in `init/SKILL.md` (Files 3/6 still carry `ffr-*` / "research §" provenance references) to match Files 1/2. Cosmetic; no drift-guard behavioural change — if edited, re-run the affected gate/mirror-parity check.
- **L3** — Correct the ffr-2-3 documentation-result AVL narrative inaccuracy (handoff-only; no shipped deliverable affected).

Live-regression sidebar: **N/A** — this spec's browser gates were agent-browser road-tests against the localhost Astro playground with throwaway subject trees, not live-site named posts with DO-NOT-REVERT markers. Disposition closed, not silently skipped.

BLOCK was not invoked: parity holds, all gates green at HEAD, no premature migration.

## Decision 2 — Lessons: APPROVE

Approve the weight bump: **`astro-underscore-prefix-excludes-pages-routing` 2 → 3.** Rationale (per the review): the lesson predicted recurrence in Phases 5/6/7 and it held — the `_`-prefix guardrail was hand-encoded into the `design`, `wireframe`, and (via `composition-model.md`) init surfaces across three later phases (2nd/3rd/4th de-facto application).

No other lesson action. (`inline-embedded-infra-copy-drifts-without-a-seed-directory` noted as a clean 2nd application at ffr-7-1; no weight change now.)

## Decision 3 — Template Catalogue: APPROVE (all three)

Approve all three recommendations:

- **Rec 1 (medium)** — add a substrate-changed → authorised `description`/trigger-phrase rewrite branch (preserve the identity-key set `name`/`argument-hint`/`user-invocable`/`model`/`effort`) to `.context/praxis/templates/generator/praxis-route-update.md`, alongside the existing no-frontmatter-change discipline.
- **Rec 2 (medium)** — codify "empty `context[]` + annotated runtime-read list (live-files-win)" as a first-class, named generator-template mode + composition-diagram context-selection guidance.
- **Rec 3 (low)** — add two new generator archetypes: a "wholesale route rewrite / substrate migration" template and a "from-scratch framework reference doc" template.

## Routing

All three decisions feed the single `review-fix` step:
- Decision 1 REQUEST_CHANGES (fix all three Lows) → code/doc fixes.
- Decision 2 Approve → apply the lesson weight bump in `.context/praxis/lessons/index.yaml` (+ the lesson detail file if it carries the weight).
- Decision 3 Approve → apply the three template-catalogue edits.

review-fix MUST NOT perform the `active → completed` migration (that is `ffr-final`'s job). Any fix that touches source/scripts re-runs the affected gate; any diagram touch re-runs the mermaid parse. After review-fix, proceed to documentation, then `ffr-final`.
