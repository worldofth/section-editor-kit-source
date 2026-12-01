# Review-Fix Result — sba-1-review Phase 1 (iteration 1)

step: review-fix
iteration: 1
date: 2026-07-09
verdict_remediated: REQUEST_CHANGES (human decision: fix all code findings, approve all lessons, approve all templates)
execution_path: inline (markdown-only surface; no-rename discipline held — zero source files touched)

## Review Fix: Phase 1 (sek-brand-application)

### Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: inventory-independent completeness gap (class of production/infra `wce`/`wpce` forms with no ledger disposition) | High | Fixed | Ran a fresh inventory-INDEPENDENT distinct-token enumeration per stratum + per-family confirmation greps, reconciled row-by-row, live-verified each form, and added **16 new rename rows** (see list below). Updated the PHP↔JS pairs atomic-change group, the Task assignment summary (101→117), the Sweep Record, and the frontmatter changelog. |
| M1: `wce-mass-migration` BEM-block row under-specifies sibling blocks | Medium | Fixed | Broadened the row to explicitly cover the `-preview-dialog` and `-handle` sibling blocks, clarified the literal `wce-mass-migration`→`sek-mass-migration` prefix replace over all `wce-mass-migration*` identifiers, extended `locations_sample`, and cross-referenced the new `wce-mass-migration-admin` php-js mount-id row. |
| L1: Headline "Hit count" is a matching-line count, not labelled | Low | Fixed | Added a clarification to the Headline counts section: 2787 = `sum(rg -c)` matching lines; occurrence count ≈ 2968; the delta is not drift. |

**OPEN-row targets applied:** none — the ledger has zero `new_form: OPEN` rows (confirmed by the review Appendix 3 and re-confirmed here). No target-name decisions were required at the gate.

### 16 new rename rows (all live-grep verified before recording)

sba-2-1 (14): `wce_gs_action`(+`_id`,`_list_url`) php-js form-field trio; `wce_global_section_data` (emit-only); `wce-gs-save-error` (JS-internal); `wce-pro-rebuild-button`/`-progress` php-js DOM ids; `wcepro-usage-rebuild` + `wcepro-global-sections-edit` asset handles (pro `admin/` plain-JS surface); `wce_preview_post_id`/`wce_preview_mode` rewrite query vars (route backbone, atomic with `/wce-preview`); `wce_sections_dir`/`wce_post_types_dir` config-form fields; `wce-empty-state`; `wce-section-usage-list` (php-js mount id/class); `wce-selector-view`; `wce-mass-migration-admin` (php-js mount id); `wce-feature-flags`; `wce_extension_registry`.

sba-2-2 (2): `wce-kitchen-sink-free`/`-premium` (+ elements) e2e fixture classes; `wpce-free`/`wpce-premium` docker-compose PROJECT `name:` (wpce stratum).

Row count reconciles: 88 sba-2-1 + 26 sba-2-2 + 3 sba-2-3 = 117 pending rows (matching the updated summary).

Two forms surfaced during enumeration that the review's H1 table did not itemise but which belong to the same gap were also rowed: the `wcepro-global-sections-edit` asset handle (sibling of `wcepro-usage-rebuild`), and `wce_global_section_data` (verified emit-only). Both live-verified.

### Deferred Findings

None — all findings at every severity fixed per the human's "fix all".

### Lesson Changes Applied

- **New lesson (Section 2, approved as written):** `enumerate-then-reconcile-for-completeness-contracts` — weight 2, category `process`. Wrote the detail file first, then registered in `lessons/index.yaml` (appended after `spec-assumption-verification`; `total_lessons` 64→65). Captures: for completeness-contract deliverables the prior inventory is a floor whose gaps are invisible to any inventory-anchored check; certify exhaustiveness only via inventory-independent enumeration reconciled row-by-row. Explicitly distinguished from `spec-assumption-verification`.
- **No weight change** to `spec-assumption-verification` (Section 2 recommended none — it applied genuinely within its scope).

### Template Catalogue Changes Applied

- **Rec 1 (high, approved):** Added **Phase E — Completeness-Contract Enumeration (conditional)** to `templates/evaluator/prompt-markdown-only.md`. Mandates, for any deliverable asserting exhaustive token/identifier coverage, an inventory-INDEPENDENT distinct-token enumeration per stratum reconciled row-by-row, every form mapping to exactly one disposition, any unaccounted form a blocking finding; explicitly forbids certifying a completeness contract by sampling and requires the reconcile OUTPUT (not just "the sweep ran") in the handoff.
- **Rec 2 (high, approved):** Added the **Completeness-contract deliverables: the reconcile companion is mandatory** subsection to `templates/generator/audit.md` Default Deliverable Structure. Requires the Sweep Record to show the enumeration was reconciled (per-token disposition), not merely run — closing H1's root cause on the generator side so the evaluator's Phase E is a confirmation. (Note: the sba-1-1 `deliverable-structure.md` is a spent per-task static-context file, not a reusable template; the enduring home for Rec 2 is the audit generator template it drew from.)
- **Composition diagram sync:** `templates/composition-diagram.md` updated — added Phase E to the `evaluator/prompt-markdown-only.md` subsection and its Template Reference entry; added the reconcile-companion capability to the `generator/audit.md` subsection and its Template Reference entry. No template files were added/renamed/removed, so no subsection creation/deletion was needed; verified every subsection still points to an existing file and the Template Reference list agrees.

### Progress Documentation

Recorded `progress/session-002.md` (`type: review-fix`, status passed) and registered it in `progress/index.yaml` (total_sessions 1→2, last_session 2).

### Validation

No mechanical gates (markdown-only phase, empty validations array). Validated by:
- Re-running every enumeration/confirmation `rg` the new rows relied on — all returned live hits at the cited locations (quoted forms verified for `wce_gs_*`, `wce-pro-rebuild-*`, `wce_preview_*`, `wce_sections_dir`/`wce_post_types_dir`, `wce-empty-state`, `wce-section-usage-list`, `wce-selector-view`, `wce-mass-migration-admin`, `wce-feature-flags`, `wce_extension_registry`, `wce-kitchen-sink-*`, `wcepro-usage-rebuild`, `wcepro-global-sections-edit`, `wpce-free`/`wpce-premium`); sibling-family sub-sweeps confirmed no further undispositioned variants.
- Row-count reconcile: `rg -c '\| pending \| sba-2-1 \|'`=88, sba-2-2=26, sba-2-3=3, total 117 — matches the summary.
- `git status`: only the ledger, `lessons/index.yaml` + the new lesson detail file, `progress/index.yaml` + `session-002.md`, the three template files, and task-folder handoff artifacts changed. No source/config/test/docker/docs file touched.
- Did NOT run `git commit` — the orchestrator commits after the documentation step.

### Recommendation

Recommend a **re-review** (save as `phase-1-re-review.md`). H1 was a completeness finding remediated with multiple added rows (16) plus a lesson and two template changes — non-trivial remediation warranting verification via the inventory-independent enumeration the review recommended institutionalising. After re-review approval, Phase 2 (sba-2-1/2-2/2-3) is unblocked.

next_step: re-review
