# Handoff — sba-1-review (Phase 1 review result)

## Verdict: REQUEST_CHANGES

Full report: `.context/praxis/specs/sek-brand-application/reviews/phase-1-review.md`
Process reflection: `.context/praxis/specs/sek-brand-application/tasks/sba-1-review/handoffs/process-reflection-review.md`

This is a first review (no prior `phase-1-review.md`), so the report was saved as `phase-1-review.md` (not a re-review).

## What was reviewed

Phase 1's sole deliverable: the SEK rename ledger at `.context/praxis/specs/sek-brand-application/rename-ledger.md` (101 rename rows across the `wce`/`WCE`, `wpce`/`WPCE`, `cf-` strata), authored by `sba-1-1` over three generator↔evaluator iterations. Reviewed against the base phase-review template spine plus the five Phase-1-specific appendix mandates.

## Validation

- **Scope check: PASS.** Phase commit `1b43c615` touches only paths under `.context/` (ledger + progress + tasks/index + task-folder handoffs); zero source/config/test/docker/docs changes. No-rename discipline held.
- **Reproducibility: PASS per command.** All three headline counts reproduce exactly using the ledger's `rg -c` matching-line method (wce 2787/200, wpce 111/40, cf-section-editor 112/33); the A1 collision command 1 reproduces (0 hits/0 files); the iter-3 doubled-backslash composer sweep confirmed.
- Type-check/lint/test/build: N/A (markdown-only phase, empty validations array).

## Headline finding (why REQUEST_CHANGES)

**H1 (High) — systematic ledger completeness gap.** An inventory-*independent* enumeration re-sweep (the deeper pass this review exists to run) found a class of production/infrastructure `wce`/`wpce`-token forms with **no ledger disposition** — not a row, not consolidated, not verified-absent, not excluded. Highest-signal misses:
- `wce_gs_action` — a genuine PHP-emit/JS-read pair (`pro/includes/AdminPages.php:403` echoes `<input name="wce_gs_action">`; `pro/admin/global-sections-edit.js:41` reads it). Partial rename silently breaks the global-sections save form — exactly the atomic-change hazard the ledger exists to authorise.
- The entire `wp-component-editor-pro/admin/` plain-JS tree (`global-sections-edit.js`, `usage-rebuild.js`) — never referenced by the ledger, which focused on the React `src/` tree.
- `wce_preview_post_id`/`wce_preview_mode` — WP rewrite query vars in `PreviewController.php` (77 occurrences), the backbone of the already-rowed `/wce-preview/…` route.
- `wce_sections_dir`/`wce_post_types_dir` — PHP-emitted HTML form-field name/id round-trips in the config-editor setup form.
- Production CSS classes `wce-empty-state` (PHP-echoed), `wce-section-usage-list` (php-js), `wce-selector-view`; e2e fixture classes `wce-kitchen-sink-*`; docker-compose project names `wpce-free`/`wpce-premium`; plus `wce_extension_registry`, `wce_global_section_data`, `wce-feature-flags`, `wcepro-usage-rebuild`.

Root cause: all three prior completeness layers (generator broad sweep, evaluator C2 inventory cross-check, evaluator C3 discovery *sample*) keyed off the research inventory as the floor — but the inventory never names these forms, so an inventory-anchored check structurally could not surface them. The ledger's own contract ("nothing renames in Phase 2 unless a row here authorises it") is therefore materially incomplete: at Phase 2 these forms either fail the zero-grep gate or get renamed unauthorised.

Not BLOCK — no security/data-loss; fix is additive (disposition every enumerated form; Appendix 1 of the report lists them) and Phase 2 has downstream zero-grep + php-test + browser backstops.

## Other findings

- **M1 (Medium)** — the `wce-mass-migration` BEM-block row under-specifies its sibling blocks (`-preview-dialog`/`-handle`/`-admin`), relying on an unstated substring reading. Fold into H1 remediation.
- **L1 (Low)** — Headline "Hit count" column is a `rg -c` matching-line count (2787) not labelled as such; occurrence count is 2968. Add a one-line clarification.

## What passed cleanly (appendices)

- Atomic-change groups match source (version-guard duplication at priority 10/20 confirmed in `wp-component-editor-pro.php`; three-layer env vars; php-js pairs carry non-`none`) — **but the pairs group is incomplete** (missing `wce_gs_action`, `wce_preview_*`, per H1).
- Task-assignment sanity: every row assigned once; **0 OPEN rows** (no undecided targets to escalate at the human gate); split rows carry explanations.
- Keep-forever/consumer/scope-boundary: `cf-turnstile` third-party verified; Yoast `.cf-section-editor` MutationObserver consumer rowed (ledger line 176); scope-boundary section present naming the React do-not-touch identifiers.
- **A1 disposition: correct.** Collision check clean (reproduced 0 hits) with quoted commands+output, so A1 correctly remains `Pending` (its validation spans this ledger + Phase 2) — an unadvanced A1 on a clean ledger is not a finding.

## Lesson & template recommendations

- **Section 2**: recommend a new weight-2 process lesson "enumerate-then-reconcile for completeness contracts" — distinct from `spec-assumption-verification` (which was prescribed and genuinely, effectively applied; no weight change). Completeness cannot be established by expanding a prior inventory.
- **Section 3**: two high-priority template changes — (1) the markdown-only/audit **evaluator** prompt's C3 should mandate a full distinct-token enumeration reconciled row-by-row, not a sample; (2) the ledger `deliverable-structure.md` should require the reconcile output as a companion artefact.

## Human decision required

Per this task's pipeline (`requires_human_review: true`), the REQUEST_CHANGES verdict is a decision gate. Present the H1/M1/L1 findings to the human and await APPROVE / REQUEST_CHANGES / REDO before dispatching a review-fix on `sba-1-1`. Do not pre-apply fixes. Recommended path: review-fix `sba-1-1` to disposition the Appendix-1 forms, resolve M1, and add the L1 label, then re-review (saved as `phase-1-re-review.md`).
