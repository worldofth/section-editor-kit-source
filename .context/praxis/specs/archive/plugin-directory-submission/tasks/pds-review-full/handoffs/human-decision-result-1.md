# Human Decision — pds-review-full (iteration 1)

Recorded by the orchestrator from the main-thread gate transcript, 2026-10-13. Review report: `handoffs/review-result-1.md` (= `reviews/full-spec-review.md`).

Before deciding, the maker asked for every finding to be checked against the successor spec `.context/praxis/specs/go-live/spec.md` + `project-plan.md`, to decide what is already covered and what should be fixed here. The orchestrator's coverage check and recommendations were presented. The maker replied verbatim:

> yes happy with the recomendations
>
> 1 sure lets fix in this spec
> 2 sure
> 3 inline
> 4 b
> 5 approve lessons and templates

## Decision 1: REQUEST_CHANGES

### Finding-by-finding scope (go-live coverage check → disposition)

| Finding | Covered by go-live? | Disposition |
|---|---|---|
| H1 Tailwind auto source detection makes the free ZIP depend on `.context/` and nested-repo prose | No. go-live depends on sha stability (gl-2-3 `project-plan.md:261`, gl-7-1 block A vs downloaded asset `:878`, immutable 1.0.0 digest) | **Fix in this spec via the Task Creation Path:** create phase-998 closure-fix task `pds-998-1` plus `pds-998-review` (which re-runs the full appendix G gate set). `pds-final` depends on `pds-998-review`. Fix shape per report H1: restrict Tailwind sources (`source(none)` + explicit `@source`, or `@source not` for every non-product path), add `vite-plugins` to `SOURCE_STATUS_PATHS`, diff old/new selector sets against `src/`, both plugins' PHP and `starter/`, prove sha stability across a throwaway `.context` edit. |
| M1 No durable home for future wp.org-submission items; Tier A step missing from go-live | Partly (gl-1-2/gl-4-5/gl-5-2 absorb the domain/kit/runbook items; Tier A not in gl-5-2; gl-final stub coarse) | Review-fix: write `follow-up.md` (appendix F, as modified below) and **edit go-live's `project-plan.md` directly** (see "go-live plan edits"). |
| M2 Register not closure-clean (18 notes, 97 `(open)` copies) | No | Review-fix: apply appendix D flips. |
| M3 AVL not terminal (A3/A5 `Pending`; A1/A7 → superseded Phase 6) | No | Review-fix: apply appendix C texts. |
| M4 readme `:61` + `demo-sections.mdx:104-108`, `config-editor.mdx:91-95`, `sek-yml.mdx:76-80` stale since pds-5-2 (`DISALLOW_FILE_MODS` shows a notice, not the form) | No (gl-1-1/1-2 edit other readme lines; orchestrator confirmed `:61` still reads "shows the manual setup form instead") | Review-fix inline: one qualifying clause per surface. |
| L1 `project-plan.md` § Phase 6 has no supersession banner | No | Review-fix inline (banner line only; do not edit the stale 1.2.0 text). |
| L2 Non-object JSON body → `TypeError` in `ConfigFormHandler::handleSubmission()` | No | **Review-fix inline** (maker answer 3): `if (!is_array($data))` guard reusing `invalidJsonData`, plus a PHPUnit case; `make test` + `make check-pot`. Drop follow-up.md P-6. |
| L3 Deviation-ledger metadata drift | No | Review-fix inline: update the band comment; define the `tasks_with_deviations` rule ("every task with a non-empty `deviations` list") and re-derive, or drop the field. |
| L4 `pcp-report.md` § 9 stale rows | In substance (gl-1-2/gl-7-3 own the domain rows) | Review-fix inline: one dated closure line naming gl-1-2/gl-7-3 and recording the AC 6 settlement; do not rewrite the table. |
| L5 Marketing "YAML file plus a Blade template" framing | No (gl-4-1 does not touch `MechanismGrid:37`, `MechanismSpine:60`, `ArticleReadingBody:38`, `CompareMatrix:89`) | **Add to go-live gl-4-1's scope** (it already has a maker copy-approval gate). Not a follow-up.md G-3 item. |

### go-live plan edits (maker answer 2: edit go-live's `project-plan.md` directly)

Review-fix edits `.context/praxis/specs/go-live/project-plan.md` (go-live is active, tasks pending; touch only these entries):

1. **gl-5-2 `release-free.md` shared section:** add the Tier A step: at each release where Pro gained features, re-derive the pro-minus-free identifiers by pds-1-2's method and review new names into `TIER_A_IDENTIFIERS` in `scripts/check-package.mjs`.
2. **gl-final:** its follow-up stub for the future wp.org-submission spec cites `.context/praxis/specs/plugin-directory-submission/follow-up.md` § Future wp.org-submission spec as its item list (rather than restating it).
3. **gl-4-1:** add the "YAML file plus a Blade template" framing at `MechanismGrid.astro:37`, `MechanismSpine.astro:60`, `ArticleReadingBody.astro:38`, `CompareMatrix.astro:89` to its copy scope (classic render is the default; `starter-kit.astro:70,99` describes the Sage kit and may stay). Add the files to its context list.
4. **gl-4-5 (svgPath, maker answer 4 = b):** add an absolute-path (or otherwise working) fix for the kit themes' relative `svgPath` in `starterkit{,-classic}` `hero.yaml:14` and `feature-highlights.yaml:34` before the kit ZIP is regenerated, so the first public kit does not ship a 404ing icon. The general resolution decision for `useSvgSprite` stays in the product backlog (follow-up.md P-2).

If go-live's tasks for these entries already have task folders with prompts, apply the same addition to the prompt and note it; otherwise the plan edit is sufficient.

### Closure sign-offs

1. **AVL dispositions:** accept the reviewer's exact replacement texts for A1, A3, A5, A7 (appendix C.1–C.4), with `follow-up.md` written.
2. **The seven review-addressed notes:** reviewer's split, with svgPath also handed to go-live:
   - Close → `(closed: pds-review-full)`: form-handle keys (row 13), children-stub behaviour (row 16).
   - Defer → product backlog token + follow-up.md: sub-object keys (row 12), relative `svgPath` (row 14, general decision; kit YAML fix also goes to go-live gl-4-5 per the plan edit and the go-live token), Multiple switch display (row 15), English labels (row 17), file-mod consistency (row 18).
   - Fix now: none.
3. **Closure tokens:** approve appendix D's tokens with these modifications:
   - go-live token: item (3) wording reflects that the Tier A step is now in go-live's plan (gl-5-2); add item (4) gl-4-1: the marketing "YAML plus Blade" copy (pds-review-full L5); add item (5) gl-4-5: the kit themes' relative `svgPath` fix in `hero.yaml`/`feature-highlights.yaml`.
   - Future wp.org-submission token: approve as written.
   - Product backlog token: approve as written (P-6/L2 is not in it; it is fixed inline).
   - Add a fourth token naming `pds-998-1` for H1 in the same shape; `pds-998-1`'s documentation step flips it to `(closed: pds-998-1)`.
   - Approve the ownership sentence appended after `spec.md:184` (line 184 byte-for-byte).
4. **go-live inbound pointer:** replaced by the direct `project-plan.md` edits above. No new entry in `go-live/spec.md`.
5. **`follow-up.md`:** approve appendix F with modifications: G-3 drops the marketing-copy sentence (now gl-4-1) and records the Tier A step as in go-live's plan; G-2 (or P-2) notes the kit YAML svgPath fix is in gl-4-5; P-6 removed (L2 fixed inline); Process Notes closure gate waivers: the browser spot-check waiver below. Fill `<date +%F>` with the real date.
6. **Browser spot-check:** (b) waived at this gate. Rationale: the closure re-proof's Playwright spot-checks (25+2 / 33) passed at HEAD and cover the pds-5-2 changed screens, and the H1 fix changes the shipped admin CSS, so the live check is moved into `pds-998-review`: agent-browser on the free dev site, load-only, starter install screen by direct URL (`/wp/wp-admin/admin.php?page=sek-starter-install`) and the config editor, after the Tailwind source change, no saves.
7. **Unrun gates:** none.

### Gates review-fix must run for its own product edits

M4 (readme + docs-site) and L2 (PHP) touch product files: `npm run package:free`, `npm run check:package -- --allow-placeholder-urls`, `make plugin-check` (with in-container teardown checks), `make test`, `make check-pot`, and the four docs gates (`docs-build`, `docs-test`, `docs-type-check`, `docs-check-field-reference`). Any red is in scope (lesson `test-failures-never-out-of-scope`). The sha will move (readme + H1 unfixed); that is expected and is re-baselined by pds-998.

## Decision 2: Lessons — approve all

1. New lesson `build-input-set-is-what-the-toolchain-reads` (platform, weight 4) — Approve.
2. Supersession facet on `enumerate-then-reconcile-for-completeness-contracts` ("supersession re-addresses the register in the same change") — Approve, as a facet (not a new id).
3. Sharpen `enumerate-then-reconcile-for-completeness-contracts` with the review-observation facet ("addressed to a later review" must be a token) — Approve.
4. `lossless-transform-boundaries-pass-unknown-keys-through` weight 3 → 4 — Approve.
5. `spec-trajectory-decisions-in-spec-durable-records` weight +1, cross-referencing item 2 — Approve.

## Decision 3: Template catalogue — approve all seven Specific Recommendations

1. create-next-tasks R1 live-tree fact check, delta re-review from R2, stop rule, saved per-round output — Approve.
2. Shared `templates/shared/shell-hazards.md`, referenced from the listed templates; remove per-template copies; update `composition-diagram.md` — Approve.
3. `php-evaluator.md`: replace the 13 `docker exec sek_premium_php_cli` examples with `docker compose -f … exec -T php-cli` — Approve.
4. `node-build-script.md` "enumerate the build's real input set" + `phase-review.md` rule on unexplained hash changes — Approve.
5. Supersession re-addressing practice, full-spec-review superseded-owner sweep, `*-final` sets phase Status column — Approve.
6. Severity/verdict reconciliation in `phase-review.md` and `human-decision.md` — Approve.
7. Composition diagram: merge documentation templates (or make selection runtime), promote `type: human` gate step to a base pipeline, reconcile evaluator-selection rule — Approve.

The Customisation Frequency table's "incorporate" candidates were NOT separately approved; out of scope for this review-fix.

## Routing

REQUEST_CHANGES → review-fix (Decision 1 scope above, Task Creation Path for H1 → `pds-998-1` + `pds-998-review`, plus Decision 2 and 3 edits) → documentation. On pass, `next_task` → `pds-998-1`; `pds-final` depends on `pds-998-review`.
