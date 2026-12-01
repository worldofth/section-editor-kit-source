# Full-Spec Review — rsh-review-full: rest-security-hardening

You are conducting the holistic full-spec review that closes the `rest-security-hardening` spec. All six implementation phases are complete and individually reviewed; your job is the cross-phase gate, not a re-run of any single phase review. This is the last security gate before the `sek/v1` surface ships to a WordPress plugin marketplace, so the standard of proof is high: a stored-XSS, broken-access-control, or resource-exhaustion gap that survives here becomes a public CVE indexed against the plugin's name.

This prompt **adapts** `.context/praxis/templates/review/full-spec-review.md` — read that template and follow its methodology, its Context Loading Procedure, its holistic analysis dimensions, its severity scheme (`C{n}`/`H{n}`/`M{n}`/`L{n}`), and its **Output Format verbatim**. The template's three-section spine is the structural contract here and is non-negotiable:

- `## Section 1: Code Findings` (with its severity sub-sections and the holistic sub-analyses the template prescribes: End-to-End Data Flow, Cross-Phase Consistency, Completeness, Component Boundary, Previous Review Integration, Spec Fidelity, Process Observations)
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

with `## Executive Summary`, `## Changes Overview`, and `## What's Good` before Section 1, and the `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the end. Do not re-author the report shape — the base template owns it. This prompt adds the spec's security focus and one phase-specific appendix. Save the report to `.context/praxis/specs/rest-security-hardening/reviews/full-spec-review.md` (a separate file from the six phase reviews — do not overwrite them).

Spec: `rest-security-hardening`. Spec path: `.context/praxis/specs/rest-security-hardening`.

## What this spec did (the arc you are gating)

The spec hardened the `sek/v1` REST surface (plus the `_sek_data` write path and the preview render path) to marketplace-defensible standard, organized around five scanner-real CVE categories. Phase 1 raised the three site-wide global-section writes (create / PATCH / DELETE) from `edit_posts` to `manage_options` via a `manageOptionsPermission()` seam, leaving the reads/clipboard/render-content at their prior caps. Phase 2 built the shared `SEK\SectionDataSanitizer` — a field-type-aware recursive descent mirroring `reconcileFields` — and wired it into every `_sek_data`/`section_data` write callsite (`PostMeta::save`, migrations `apply`/`apply-all`, global-sections create/update), gated to users lacking `unfiltered_html`, with render-time left as pass-through. Phase 3 bounded per-request work (ids[] cap, clipboard + global-sections `LIMIT`, offset/batch pagination on migrations preview/apply-all reusing the `usage/rebuild` pattern, `value_override` validation). Phase 4 ported `containsDangerousToken` + `realpath` confinement to the Sage/Blade `view()` path and added a `.yaml`/`.yml` write whitelist to `ConfigFileManager`. Phase 5 confirmed CSRF/nonce discipline on `admin_post` handlers, documented host/edge DoS ownership in the readme, and swept starter-kit template escaping across sage/starterkit/starterkit-classic. Phase 6 was the pre-ship verification sweep (programmatic-caller grep + five-part checklist walk + agent-browser role matrix) — evidence, not a code change.

Explicitly out of scope and NOT a completeness gap: SQL-injection hardening (the surface was already clean) and rate-limiting (dropped as the wrong tool, replaced by input-bounding).

## Full-spec focus areas (layer these onto the template's holistic dimensions)

### The rsh-6-1 / rsh-review-full distinction (do not conflate)

rsh-6-1 (Phase 6) PRODUCED the pre-ship evidence: an inventory-independent programmatic-caller grep, a five-part scanner-checklist walk with cited artefacts per CVE category, and an agent-browser end-to-end role matrix. rsh-6-review certified that evidence. **You are the separate holistic gate** — walk the whole `sek/v1` surface against the five-part checklist USING rsh-6-1's evidence and the current source, spot-checking rather than re-auditing every route from scratch. If you find yourself re-running the entire Phase 6 sweep, stop: consume the evidence, verify its load-bearing claims against live source, and reserve fresh work for cross-phase seams the phase reviews could not see.

### End-to-end trace of the five CVE categories

Trace each category across the phases that touched it and confirm no cross-phase seam broke:

- **Authorization** — the `manageOptionsPermission()` seam (Phase 1) gates exactly the three global-section writes; the reads, clipboard, and `render-content` stayed at their prior caps; per-object `edit_post($id)` checks are unchanged. Confirm no later phase silently re-gated a route or introduced a new write at the wrong cap.
- **Input sanitization** — `SectionDataSanitizer` (Phase 2) is called at all four write callsites with that site's config, recurses by the same discriminators as `reconcileFields` (`sections`/`children`/`tabs`/`repeater`), and is gated on lacking `unfiltered_html`. Confirm the Phase 5 starter-kit escaping sweep is consistent with (not contradicting) the save-time boundary, and that render stays pass-through so CF7/shortcodes survive.
- **Output escaping** — Phase 5's starter-kit sweep (`esc_url` hrefs, hex-validated color-in-style) plus the still-open hero `<style>` block-padding residual. Confirm the residual is dispositioned to closure (see the appendix).
- **SQL preparation** — the surface was clean; confirm Phase 3's new/modified queries (clipboard + global-sections `LIMIT`, the paginated `LIMIT %d OFFSET %d` sweep) are `prepare()`d and single-table-ref safe (`mysql-temporary-table-reopen`). "No regression" must be genuinely checked, not asserted from the plan.
- **Resource limits** — the ids[] cap, list `LIMIT`s, and migration pagination (Phase 3). Confirm the inert-when-absent optional offset/batch_size params preserve the byte-identical single-shot wire contract (rsh-3-2's deviation and the `inert-when-absent-optional-rest-params` lesson) so A5 holds — zero React/TS edits across the whole spec.

### A5 across the whole spec (hard constraint)

The spec's load-bearing constraint was no React-app regression at any legitimate caller role, achieved with zero React/TypeScript changes — the hardening is entirely server-side. Resolve the spec's commit range first: the spec's commits are prefixed `[rsh-…]`, so `git log --oneline --all | rg '\[rsh-' | tail -1` gives the first spec commit (take its short hash as `<first>`). Then run `git diff <first>~1..HEAD --name-only` and confirm no `.ts`/`.tsx` file appears in the spec's diff. Any React/TS change is a Critical A5 violation unless it was an explicitly recorded, approved deviation (rsh-3-2 re-confirmed A5 holds; there should be none).

### Both PHPUnit suites green at HEAD (no baseline-red pass-through)

Run `make test` at HEAD and confirm BOTH suites (free + premium) are green — `premium-suite-default-test` (the premium suite must not be silently skipped) and `test-failures-never-out-of-scope` (weight 5; a red gate at closure is a finding, never a baseline you roll past). Capture the exit code via a logfile + `$?` read, not a `tail`/`PIPESTATUS` chain (the template's Running Validation note).

## Assumption Validation Log — must be terminal at closure

Read the AVL in `spec.md`. A1, A2, A4, A5, A6 are already `Confirmed`. **A3** ("Save-time-only sanitization — no migration of already-stored content — is acceptable for v1, mirroring `the_content`") is the row most likely still `Pending`: Phase 6 was its natural confirmation point (the end-to-end role matrix demonstrated the save-time boundary neutralizes stored `<script>` while render stays pass-through, no migration required). Confirm every AVL row is in a terminal state (`Confirmed` / `Challenged` / `Invalidated` / `Refined`) with a concrete `Validated When` / `Validation Method` / `Outcome`. A row still reading `Pending` at closure is a finding (ar-review-full M1 precedent — a `Pending` A-row blocked APPROVE until remediated in active.yaml). If A3 is genuinely still open, either the evidence supports flipping it now (route to review-fix to edit `spec.md`) or the spec must record why it remains deferred.

## Phase-specific appendix (after Section 3, before the Recommendation)

Under a single `## Phase 999-Specific Analyses` header, include the following (layered onto the spine — do NOT promote these to top-level sections competing with Sections 1–3):

### Dual-Write Retroactive Sweep

Walk `.context/praxis/specs/rest-security-hardening/reviews/` against `tasks/index.yaml`'s `meta.phases`. For every phase (1–6), confirm a canonical `reviews/phase-{N}-review.md` exists. (At authoring time all six were present — `phase-1-review.md` … `phase-6-review.md`.) Mechanical sweep: `for phase in 1 2 3 4 5 6; do test -f ".context/praxis/specs/rest-security-hardening/reviews/phase-${phase}-review.md" || echo "MISSING: phase-${phase}-review.md"; done`. A missing canonical file (present only as a per-task `handoffs/review-result-1.md`) is typically a High finding — route review-fix to copy the per-task handoff into the canonical path.

### Five-Part Scanner Checklist Closure Re-Walk

Re-walk the five CVE categories at closure, one row per category, each grounded in a landed artefact + guarding test (consume rsh-6-1's checklist, spot-check at least two citations against live source):

| Category | Hardening (landed artefact `file:function`/`file:line`) | Guarding test | Verified at closure? | Verdict |
|---|---|---|---|---|

Rows: authorization (incl. object-level), input sanitization, output escaping, SQL preparation (no-regression), resource limits. A category asserted clean without a cited artefact + test verified against current source is a finding recorded here and in Section 1. A genuine hardening gap (an un-gated route, a missed sanitizer callsite, an unbounded query, a reachable traversal) surfaced here is correctness-first and may be BLOCK-severity — the closure gate is the last place to catch it.

### Assumption Validation Log Terminal-State Audit

| Assumption | Status at HEAD | Terminal? | Action |
|---|---|---|---|

One row per A1–A6. Any non-terminal (`Pending`) row is a finding; name the review-fix action (flip with evidence, or record the deferral rationale in `spec.md`).

### Coordination-Note Closure Sweep

Grep the spec's progress sessions and `project-plan.md` for open notes: `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/rest-security-hardening`. The known candidate is the hero `<style>` block-padding residual (an output-escaping surface neither the `style=`-attribute sweep nor `SectionDataSanitizer`'s pass-through `block-padding` type covers), carried from rsh-5-2 through Phase 6. Each open note must be dispositioned to closure — flipped to `(closed: rsh-review-full …)` if resolved, or explicitly recorded as a named, owned post-ship follow-up. An open note shipped silently into closure is a finding (`enumerate-then-reconcile-for-completeness-contracts`); assess whether the residual's disposition (out-of-this-spec follow-up vs. ship-blocking) is defensible and say so with rationale.

## Output

Save the report to `.context/praxis/specs/rest-security-hardening/reviews/full-spec-review.md`. Populate all three spine sections (Section 2 and Section 3 keep their required sub-headers even when the outcome is "no new lessons recommended" / "no template changes recommended"). End with the `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` decision and its rationale.
