# Review Prompt — mf-1-review: Phase 1 Review (Foundations & init)

You are the review step for Phase 1 of the marketing-framework spec. This prompt adapts `.context/praxis/templates/review/phase-review.md` — **read that base template in full first and follow it**; this prompt adds Phase-1-specific context and focus areas on top of it. It does not restate the base template's methodology or output format, and nothing here overrides the three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the four pre-spine headers, or the severity-prefix numbering — those are the base template's non-negotiable contract.

Working directory: `/data/projects/wp-component-editor/`.

## Phase Context

- Spec: `marketing-framework`; spec path: `.context/praxis/specs/marketing-framework`
- Phase under review: **1 — Foundations & init**
- Phase tasks: `mf-1-1` (dispatch skill, routes catalogue, docs, communication-style, `.frameworks/README.md` registration + brand backfill), `mf-1-2` (six category guidance files), `mf-1-3` (init route SKILL — the canonical-schema surface), `mf-1-4` (init-subject route SKILL with the hard discovery-foundation gate)
- Deliverable surface: markdown/YAML only — `.claude/skills/marketing/SKILL.md`, `.frameworks/marketing/` (routes.md, docs, references, templates/categories/, routes/init/, routes/init-subject/), and the `.frameworks/README.md` edit

Follow the base template's Context Loading Procedure in full (task index, progress sessions, task-creation handoffs, previous-review check, git history and diff, lessons, config).

## Validation Results Adaptation

This phase touches zero source code — every task carries `validations: []` per the plan's uniform Evaluator Selection decision (2026-07-20). Do NOT run the product's npm/PHP validation suite; it exercises surfaces this phase never touched. In the report's `## Validation Results` table, record each standard check as `N/A — markdown-only phase (validations [] per plan)`. In its place, the load-bearing mechanical verification for this phase is the parity-and-portability re-run in Appendix A below.

## Phase-1-Specific Focus Areas

Layer these into the base template's analysis dimensions; route resulting findings into Section 1 (severity-categorised) as usual:

1. **Requirements and acceptance coverage at the authored-prose level.** Requirements 1 and 11 and Acceptance Criteria 1–2 are this phase's contract surface. Assess whether the authored SKILL prose, if executed as written, satisfies them: init's idempotence-only refusal with no subject argument and no discovery reads; init-subject's hard foundation gate on the verified path shape; Boundaries + What-This-Route-Does-NOT-Do on both routes; hyphenated YAML keys throughout. Behavioural exercise is Phase 8's job — do not simulate route runs; review the prose contract.
2. **Cross-deliverable coherence.** The same identifiers appear across five surfaces authored by four tasks: route ids (routes.md ↔ dispatch skill ↔ init SKILL prose), category ids (registry File 1 ↔ mf-1-2's six files ↔ copy-ops), convention parity between the two bootstrap routes (frontmatter, sentinel, verification/commit posture), and the registry entries in `.frameworks/README.md`. Any divergence is a finding routed against whichever side diverges from the spec.
3. **Spec-fidelity of route descriptions.** routes.md and docs/README.md describe routes that do not exist yet; check their descriptions against the spec's Requirements (e.g., the orchestrator described as zero-write, the runner's instance-argument contract) — an invented or contradicting mechanism authored now becomes the drift Phases 4–6 inherit.
4. **Portability.** Independent anti-pattern grep across ALL `.frameworks/marketing/` deliverables (`rg -i` for `wp-component-editor`, `section-editor-kit`, `tom-hopkins`, `wce-config`, word-bounded `sek`, and project-tooling strings `npm run|make up|make down|make ps|docker|wp-admin`) — zero hits expected; the dispatch skill and `.frameworks/README.md` are project-surface exempt. Do not trust the per-task evaluators' passes; re-run.
5. **Assumption Validation Log**: per the base template's dimension — confirm the documentation steps recorded grounded "no row closes" dispositions rather than silent skips or false absence claims.

## Phase 1-Specific Analyses (appendices — after Section 3, before the Recommendation)

Per the base template's appendix pattern, include a `## Phase 1-Specific Analyses` header with two appendices:

**Appendix A — Canonical-Schema Parity Audit.** Independently re-run mf-1-3's parity surface against the live init SKILL; do not trust the task evaluator's pass. (a) Re-read the spec's Data Models section and reconcile every schema bullet and tree path to a File block, copy-op, or documented deferral (init-subject/new-cycle) — record the reconcile table. (b) Per-identifier `rg -F` greps: the six appendix keys and their fixed order, the three provenance citation key prefixes (`foundation-section:`, `discovery-session:`, `brand-artefact:` — the spec's "two-namespace citation schema"), cycle.yaml keys with grace values 3/7/14, kpis.yaml keys with the 4-stage RACE enum, the calendar status enum, review section headings with `## Decisions` quarterly-only, `total_frameworks: 17`, exactly two `repeatable: true`. (c) Anti-finding greps: the replaced brand appendix key and the underscored variants (`assumption_tags`, `grace_days`, `race_stage`, `foundation_section`, `discovery_session`, `brand_artefact`, `horizon_months`, `kpi_id`, `cycle_id`, `seeded_from`) — zero hits. Any drift is a Section 1 finding (High by default — Phases 2–7 parity-audit against this surface).

**Appendix B — Registry Seed-Id Sanity Check.** File 1 of the init SKILL seeds 17 framework ids; the spec anchors only some (channel-plan, campaign-plan repeatable; the 1b/1d/1e/6a workshop roles). Review every generator-proposed id against the spec's category descriptions (Architecture Overview + phase 2/3 plan sections): is each id a plausible, kebab-case, well-scoped workshop name within its category's count (5/4/1/4/1/2)? Are the 1b/1d/1e/6a roles recognisably present in Category 1/6 seeds? This is the cheapest moment to catch a bad id — mf-2-1/mf-3-1 hold the backport contract, but an id caught here never needs backporting. Record a per-category verdict table (id | plausible/questionable | note). Questionable ids are Section 1 findings at Medium unless structurally wrong (wrong count, missing anchor role — High).

## Output

Save the report to `.context/praxis/specs/marketing-framework/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior report exists — follow the base template's re-review rules). Use the base template's output scaffold verbatim, with the two appendices under `## Phase 1-Specific Analyses`.
