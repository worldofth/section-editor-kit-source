# Human Decision — pds-5-review (Phase 5: Plugin Check gate)

Review report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-5-review.md` (reviewer recommendation: APPROVE with 4 Lows).

Maker's reply (verbatim):

> code fix all
> lessons and templates approve

## Decision 1: Code Findings — REQUEST_CHANGES (fix all)

Fix every finding in Section 1 ("fix all" = every severity, including Low):

- **L1** — `Makefile:196` help text: add that `make` itself returns 0 or 2; run `bash scripts/plugin-check.sh` for the 1-vs-2 split.
- **L2** — `commands.json` `notes.package-free`: add the generated production-only `composer.json` sentence (closes the `[pds-5-2 → pds-5-review]` packaging-contract note).
- **L3** — `release-pipeline.md`: "23" → "22 assertions"; reword the stale "Dashed means planned" key point (the flag is now pds-6-1's to drop); re-run the mermaid parse.
- **L4** — `tasks/index.yaml` pds-5-2 D1: `budget_counted: false`, `current_count` 7 → 6, keep the `notes` sentence; same flag change in `session-031.md`.

## Decision 2: Lessons — Approve (all)

Section 2 Suggested Actions 1–4 approved as written:
1. New lesson `scanner-default-ignores-hide-first-party-code` (platform, weight 2).
2. Sharpen `verify-framework-specifics-against-installed-source` with the "environment branches" facet.
3. Rewrite `docker-exec-container-name-hardcoding-coupling` summary into positive form (compose-service addressing); keep weight 2.
4. Sharpen `enumerate-then-reconcile-for-completeness-contracts` with the "domain = what ships" facet.

(Item 5 is a no-action note.)

## Decision 3: Template Catalogue — Approve (all)

Section 3 Specific Recommendations 1–5 approved as written:
1. `templates/base/evaluator-first-pipeline.yaml` — loop rules (a)–(e) in the header.
2. `templates/generator/general.md` — Tool-baseline-then-sweep pairing: Task 0 (harness) shape, assessment-inventory note, recurrence line, "enumerate from what ships".
3. `templates/generator/general.md` § Shell (zsh) hazards — three bullets (`</dev/null` for compose exec in read loops; compose prefix as a function; compose-service php lint).
4. `templates/evaluator/php-evaluator.md` — annotation items (e) prove suppression and (f) audit the shipped domain.
5. `templates/documentation/deviation.md` — the `pre_approved` ⇒ `budget_counted: false` invariant is non-overridable by task prompts.

## Phase-5 sign-off points

The maker's first reply did not address the seven sign-off points individually; the orchestrator confirmed them in a follow-up turn before the documentation step. **All seven are now CONFIRMED — see the Addendum below.** The reviewer's reads, for reference:

1. `composer.json` in the artifact — reviewer: confirm Option 2 (sek-core kept in `require`).
2. AC 6 reading — reviewer: accept (default view + written reasons).
3. Full-spec review timing (record only) — reviewer: keep it last; note `pds-review-full` deps lack `pds-2.5-review`.
4. Third-party vendor findings — reviewer: keep the packages.
5. A7 deferral wording — reviewer: accept.
6. WordPress currency — reviewer: proceed (7.1.3 is a patch release).
7. Readiness for Phase 6 — reviewer: confirm.

### Addendum — sign-off points confirmed by the maker

Maker's reply (verbatim):

> 1. confirm
> 2. accept
> 3. sure
> 4. keep
> 5. accept
> 6. proceed
> 7. confirm

Recorded answers:

1. `composer.json` in the artifact — **CONFIRMED**: Option 2 stands (generated production-only manifest, sek-core kept in `require`). No change.
2. AC 6 reading — **ACCEPTED**: AC 6's "resolved" is satisfied by the default wp.org view (Pass A: 0 items) plus the written reasons for P002–P063. The documentation step records the reading and closes the `[pds-5-2 → pds-5-review]` AC 6 note.
3. Full-spec review timing (record only) — **KEEP IT LAST** (`pds-review-full` waits for every phase review incl. `pds-6-review`). Record for whoever authors `pds-review-full`: its dependencies lack `pds-2.5-review`.
4. Third-party vendor findings — **KEEP** the packages; the report's account stands for the human review.
5. A7 deferral wording — **ACCEPTED** as written.
6. WordPress currency — **PROCEED** on the current pin (7.1.3 is a patch release); re-check before upload per `pcp-report.md` § 9.
7. Readiness for Phase 6 — **CONFIRMED**: Phase 6 may start.

All seven are no-change answers; they stay outside review-fix scope (Decision 1 remains REQUEST_CHANGES only for L1–L4).

## Routing

Decision 1 = REQUEST_CHANGES → review-fix runs (L1–L4 + Decision 2 and 3 approvals applied inline). Documentation always runs afterwards.
