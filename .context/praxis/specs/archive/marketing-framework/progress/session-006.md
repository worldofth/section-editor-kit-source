# Documentation Session — mf-1-review (Phase 1: Foundations & init)

**Session number:** 6  
**Timestamp:** 2026-07-20T14:00:00Z  
**Task:** mf-1-review  
**Type:** review (documentation, post-review-fix)  
**Status:** passed

## Summary

Phase 1 review completed successfully. The review verdict was APPROVE: all four Phase 1 tasks (mf-1-1 dispatch/catalogue/docs/registry, mf-1-2 six category files, mf-1-3 canonical-schema `init` SKILL, mf-1-4 `init-subject` hard-gate route) passed structural and mechanical audits. A human-decision gate was exercised to apply remediation for three findings (one medium, two low severity), after which the phase is clean and Phase 2 unblocked.

The remediation cycle (review → human decision → review-fix) was executed inline (markdown/YAML-only surface). Session-005 recorded the review-fix work; this session documents the complete review + remediation arc for the phase boundary.

Phase 1 is now complete: all foundational infrastructure is in place. The phase-clean state allows Phase 2 (Categories 1–2 definitions & corpora) to proceed without remediation rework.

## Review Findings (Severity Breakdown)

**Critical: 0, High: 0, Medium: 1, Low: 2**

### Medium Findings (1)

**M1** — `editorial-calendar` registry seed summary was restating the framework-level calendar frontmatter schema contract (File 9) rather than describing a subject-facing workshop, risking semantic overlap with `production-workflow`. The review had suggested forward-routing to mf-3-1 (the content-system task, authoritative for calendar id-scoping). The human's "fix all" decision pulled the seed-level fix into this cycle. **Fixed in mf-1-3's init SKILL (File 1 registry, line 254)**: rewrote from schema-restating ("Piece-per-file calendar with frontmatter") to workshop framing ("Works through calendar mechanics — which pillars/channels populate the editorial calendar, publishing rhythm and cadence, campaign/derivative slotting"). The fix was mirrored to `content-system.md` for cross-deliverable coherence (lines 5 and 13), reflecting the subject-facing workshop scope. The `editorial-calendar` id remains registered; counts and portability surface unchanged. Status: **fixed**.

### Low Findings (2)

**L1** — The Lifecycle-Role prose in the init SKILL loosely labeled five routes as "the living-document routes" when only two (`log` and `review`) are classified as Living Documents under `routes.md` taxonomy (the others are Cycle, Synthesis, Ad-hoc). **Fixed in mf-1-3's init SKILL (line 10)**: corrected the label to "the living-document, cycle, synthesis, and ad-hoc routes" to match the taxonomy exactly. Status: **fixed**.

**L2** — The `conversion-hub` registry seed bordered on a definitional term ("Defines the website's role…") rather than a workshop framing. The review had suggested forward-routing to mf-2-1; the human's "fix all" decision pulled the fix here. **Fixed in mf-1-3's init SKILL (line 196)**: reframed from definitional ("Defines the website's role… and the conversion actions") to workshop action ("Works through the website's role… and the conversion actions each audience segment should complete there"). The `strategy.md` terminology reservation for the term "conversion hub" was left untouched (correctly positioned as term documentation, not a workshop). Status: **fixed**.

## Mechanical Verification (Appendix A & B — Schema Parity & Seed-ID Verdicts)

Per the review's independent re-run of all verification greps (not trusting task evaluators):

**Schema parity:** All six session-appendix keys present in fixed order; three-prefix provenance vocabulary in both framework-detail and session templates; cycle.yaml cadence defaults (3/7/14 grace days); 4-stage RACE enum; 7-value calendar status enum; `## Decisions` quarterly-only marker; `total_frameworks: 17`; exactly two `repeatable: true` registry entries; category counts 5/4/1/4/1/2 (situation-objectives / strategy / channel-plans / content-system / campaigns / measurement) — **ALL PASS**.

**Anti-finding greps:** All 15 underscored and replaced-key variants checked (`logic-treatment-tags`, `assumption_tags`, `grace_days`, `race_stage`, `framework_id`, etc.) — **0 hits**. Hyphenated forms all present.

**Portability sweep** across `.frameworks/marketing/`: No project-specific strings (`wp-component-editor`, `section-editor-kit`, `tom-hopkins`, `wce-config`, word-bounded `sek`) — **0 hits**.

**Registry seed ids:** 15/17 cleanly plausible; both repeatable flags (channel-plan, campaign-plan) correct and exclusive; four anchored roles (`market-landscape-scan`, `capacity-envelope`, `kpi-definition`, `measurement-setup`) recognisably present.

Review's Appendix A and Appendix B verdicts hold: **all pass**.

## Human Decisions

### Gate 1 — Code Findings

**Decision:** REQUEST_CHANGES — "fix all"  
**Human input verbatim:** `code: fix all`

**Scope:** All three findings (M1, L1, L2) — every severity level per the template's "fix all" rule. The human overrode the review's suggested forward-routings to Phase 2 (mf-2-1) and Phase 3 (mf-3-1), pulling all seed-level fixes into the Phase 1 review-fix cycle.

### Gate 2 — Lessons

**Decision:** Approve  
**Human input verbatim:** `lessons approve`

**Scope:** The review's Section 2 recommended no new lessons, no weight changes, no deprecations/merges. All five prescribed lessons (`deterministic-dispatch-vs-dynamic-execution`, `three-layered-portability-discipline`, `cross-source-schema-parity`, `two-pass-acceptance-audit`, `handoff-runtime-read`) confirmed effective by code evidence. Approved as written — no lesson index edits required.

### Gate 3 — Template Catalogue

**Decision:** Approve  
**Human input verbatim:** `templates approve`

**Scope:** Both recommendations accepted:
- **T1 (medium)** — `.context/praxis/templates/evaluator/prompt-markdown-only.md`: disambiguate the registry `repeatable:` count check to entry-scoped greps, citing mf-1-3's unscoped-count-returns-4 ambiguity origin.
- **T2 (low)** — `.context/praxis/templates/generator/skill-implementation.md`: flag inner-fenced inline files up front in the guidance, citing mf-1-3's File 3 nested-fence bookkeeping friction.

## Remediation Applied

The inline review-fix cycle (session-005, already recorded in progress index) applied all three findings and both template updates. Execution path: inline (markdown/YAML-only; 3 code findings across 2 deliverable files + 2 template edits — within inline-path thresholds).

### Findings Fixed

All three findings (M1, L1, L2) were fixed in the review-fix cycle:

- **M1** editorial-calendar seed reframed to workshop scope, with mirror fix to content-system.md; id preserved; counts/portability intact.
- **L1** Lifecycle-Role prose label corrected to match routes.md taxonomy.
- **L2** conversion-hub seed reframed to workshop scope; terminology reservation preserved in strategy.md.

### Template Catalogue Updates

**T1** — Added "Entry-Scoped Count Verification for Registry-Shape Sub-Checks" subsection to `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Prescribes indent-anchored (`rg -c '^    repeatable: true'`) or File-block-range-scoped counts over unscoped whole-file `rg -c`. Cites mf-1-3 origin (unscoped count returns 4 = 2 entries + maintenance comment + verification-table row). Semantic naming and cross-reference to `- id:` entry count included.

**T2** — Added "Inner-Fence Bookkeeping for Inline-Template SKILLs" subsection to `.context/praxis/templates/generator/skill-implementation.md`. Instructs identifying up front which inline `### File k of N` blocks carry inner triple-backtick fences (needing four-backtick outer fence), stating the choice inline, and re-reading each four-backtick block post-Write. Cites mf-1-3 File 3 (`session.md`) origin.

**Composition diagram sync:** Reviewed; no changes needed. Both template files already carry catalogue subsections and Template Reference entries in `composition-diagram.md`. T1/T2 are in-file refinements that do not add/rename/remove/re-scope either template's purpose, so no catalogue-selection metadata changed.

### Wave Commit

The orchestrator committed the review-fix work with commit message:

```
[mf]: fix - Phase 1 review remediation (M1/L1/L2 + templates T1/T2)

Reframe editorial-calendar (M1) and conversion-hub (L2) registry seeds from
schema/term restatements to subject-facing workshop summaries; mirror the
editorial-calendar reframe into content-system.md. Correct the init SKILL's
Lifecycle-Role route-grouping label (L1) to match routes.md taxonomy.

Templates: add entry-scoped registry-count guidance to the markdown-only
evaluator (T1) and inner-fence bookkeeping guidance to the skill-implementation
generator (T2), both cited to mf-1-3.
```

## No Deferrals

The human's "fix all" decision pulled every finding into this cycle. The review's suggested forward-routings (M1→mf-3-1, L2→mf-2-1) were overridden at the seed level per the recorded human decision. No findings remain deferred. The id-owning downstream tasks (mf-3-1 for content-system, mf-2-1 for strategy) remain authoritative for final id/definition selection under the File 1 backport contract, but they inherit no residual findings from this review.

## Follow-On Tasks Suggested

**mf-2-1** (Phase 2 — Nine framework definitions: situation-objectives (5) + strategy (4)). The strategy task inherits the human's note to confirm `conversion-hub` slot (L2 was a confidence boundary about whether it names a terminology entry or a workshop; the fix addresses the seed level, but slot confirmation is appropriate when strategy workshop corpora are authored).

**mf-3-1** (Phase 3 — Eight framework definitions including content-system). The content-system task inherits the human's note to sharpen `editorial-calendar` scope under the File 1 backport contract (the seed-level reframe was applied; the id-owning task remains authoritative for final definition selection).

No post-review tasks are blocked. Phase 2 unblocked: mf-2-1 may proceed.

## Lessons Applied

**None to this session.** The review-fix documented in session-005 applied no lesson edits (the review's Section 2 recommended no new lessons; all five prescribed lessons were confirmed effective). Session-005 carries an empty `lessons_applied` list. This documentation session records the lessons-approval outcome but does not apply new lessons.

## Validation

**Markdown/YAML-only remediation** — spec carries `validations: []` (no npm/PHP gates per the plan's uniform Evaluator Selection decision). The review-fix re-ran all finding-specific greps (before/after evidence recorded in session-005):

- `total_frameworks:` count: **17** (unchanged)
- Registry entries (entry-scoped `^  - id:` in registry range): **17** (line 407 placeholder for File 3 session-template excluded)
- Per-category counts (`^    category:`): **5/4/1/4/1/2** (exact)
- `repeatable: true` entry-scoped grep: **2** (unscoped whole-file `rg -c` returns 4, exactly the T1 case)
- `editorial-calendar` and `conversion-hub` ids: **both present, intact**
- Portability sweep (project strings) on touched files: **0 hits**
- Underscored anti-finding variants in touched files: **0 hits**
- Removed old strings (5 superseded phrases): **0 hits** — all gone

All mechanical checks pass. No runtime source (`src/`, plugin `includes/`) was touched, so post-closure audit gate-re-run clause does not apply.

## Assumption Validation Log (AVL) Disposition

Spec.md carries seven assumptions (A1–A7), all marked Pending. The review's documentation session recorded: "All seven rows correctly remain Pending — documentation sessions recorded grounded 'no row closes at this phase' dispositions (template authorship builds the surface an assumption is later tested against; it does not validate the assumption)."

Phase 1's review-fix surface is markdown-only (specs, templates, guides). No assumption closes at this review:

- **A1** (`--` instance grammar) — Deferred to Phase 4 review (A1 review trigger: instance grammar in completeness model)
- **A2** (17 workshop count) — Deferred to Phase 3 review (A2 review trigger: re-check workshop count and category boundaries before machinery is built)
- **A3–A7** (corpus/cycle machinery, hard/soft gates, etc.) — Deferred to Phase 8 behavioural validation and SEK's first real cycle

**No AVL edits required.** `git diff -- .context/praxis/specs/marketing-framework/spec.md` shows no changes to spec.md rows. Disposition: all seven rows remain Pending, correctly. Not a finding.

## Process Reflection

Friction in this cycle: none significant. The review/human-decision/review-fix handoff pattern is well-structured. The human-decision gate correctly exposed a scoping choice (forward-route vs. seed-level fix) and the decision was explicit and honored. The review-fix cycle's execution was clean (two files touched, two templates refined, validation greps all pass). No structural or process gaps to address. This cycle validates the composition pattern for the review phase.
