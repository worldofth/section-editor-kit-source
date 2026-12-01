# Session 011 — e2e-4-review: Phase 4 Review Passed (Post-Review-Fix)

**Timestamp**: 2026-05-08T18:15:00Z

## Summary

Phase 4 review completed with APPROVE recommendation. The human chose REQUEST_CHANGES on Code Findings (Section 1) with scope limited to two Low findings, and ACCEPT on all four Template Catalogue recommendations. Review-fix executed all scoped remediations successfully. Phase 4 now closes cleanly with no carry-forward blockers; Phase 5 (triage summariser implementation) is ready to begin.

## Review Findings

The Phase 4 review examined the lone implementation task (`e2e-4-1`) producing two markdown artefacts: `.frameworks/praxis/routes/run-e2e/SKILL.md` and a route-index entry in `.frameworks/praxis/routes.md`. All verifications ran cleanly across five dimensions: cross-source schema parity (10/10 identifiers verified bidirectional), routes-index integration (entry placement correct, link target resolves), trigger-phrase discrimination (7 phrases declared, 6 unambiguous, 1 generic low-risk), Phase Po skip audit (rationale warranted), and Phase 5 readiness (seven-section report contract complete).

**Critical findings**: 0  
**High findings**: 0  
**Medium findings**: 0  

**Low findings**: 2

- **L1**: "run the tests" trigger phrase is generic and semantically overlaps with hypothetical future test routes (no current collision). Recommendation: drop it, keeping the six unambiguous E2E phrases.
- **L2**: Default-behaviour rationale could acknowledge the wall-clock cost (~14 min for full kitchen-sink suite). Informational improvement pointing to `spot-check` as the fast path.

Both Lows are forward-looking polish items; neither blocks phase closure.

## Phase-4-Specific Analyses Outcome

**Cross-source schema parity audit**: 10/10 identifiers (setup-free, setup-premium, kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium, WCE_E2E_FIXTURES, WCE_E2E_FIXTURES_PATH, tests/e2e/mu-plugin/wce-e2e-fixtures.php, site/web/app/mu-plugins/wce-e2e-fixtures.php) verified bidirectional between SKILL.md and canonical sources (playwright.config.ts, tests/e2e/shared/global-setup.ts, tests/e2e/shared/global-teardown.ts). No drift.

**Routes-index integration verification**: Entry placed at line 25 under `## Execution`, after `work-next`, before `## Maintenance`. Link target resolves (`ls .frameworks/praxis/routes/run-e2e/SKILL.md` succeeds). Shape mirrors `work-next` sibling route. No dangling link, no group misplacement.

**Trigger-phrase discrimination audit**: Seven phrases declared. Six are unambiguous E2E-specific (`"run e2e"`, `"run end-to-end tests"`, `"kitchen-sink"`, `"spot-check"`, `"trigger e2e suite"`, `"check for regressions"`). One generic phrase (`"run the tests"`) raised as L1 — no current collision with competing routes but flagged for future portability. Review concluded no immediate routing collision; the L1 recommendation is preventive polish.

**Phase Po skip audit**: Skip decision audited and found sound. SKILL.md is densely project-bound by design (makes up, make isAccessible, tests/e2e/..., site/web/app/..., /data/projects/wp-component-editor/). Rationale in evaluator prompt is auditable. Forward-debt alternative (externalising project identifiers via config-references) captured as Section 3 Recommendation 4 and accepted for future use if Phase 5+ tasks require cross-project portability.

**Phase 5 readiness**: Seven-section report contract named in order with data sources (header + failed step + last-five actions + console errors + failed network + screenshot refs + DOM snippet). Six project names discoverable from interaction matrix in SKILL.md. Cleanup contract is specific (tests-never-commit invariant; AI cleanup subagent on crash). Phase 5 implementer (triage summariser) can begin without re-deriving from spec.md. One pre-emptive concern noted in review (per-section pwtrace JSON key mapping) — appropriately deferred to e2e-5-2 as forward-debt, not escalated to Phase 4 findings.

## Section 2 (Lessons)

The review examined the two prescribed lessons for e2e-4-1:

- **`cross-source-schema-parity` (weight 5)**: The three-layered cross-source-parity defence (prompt directive + canonical-source static context + evaluator confirmatory grep) held cleanly across the entire Phase 4 deliverable. No weight adjustment, summary rewrite, deprecation, or merge recommended. The lesson remains active and applicable to future praxis-route authoring.
- **`acceptance-criteria` (weight 4)**: The acceptance criteria discipline (verifying the route meets its stated operational contract) produced the phase-specific analyses appendix and verified all five dimensions cleanly. No weight adjustment or summary change recommended.

Human decision confirmed no lesson changes: both remain at their current weights, no merges, no deprecations, no new lessons added.

## Section 3 (Template Catalogue)

The review made four template catalogue recommendations, all accepted by the human:

1. **R1 (medium)**: Promote the Cross-Source Schema Parity directive into `.context/praxis/templates/generator/skill-implementation.md` as a first-class section. The three-layered defence proved robust at e2e-4-1 and warrants template-level codification so future skill-implementation tasks don't re-derive it.

2. **R2 (low)**: Add a "Phase Po Skip Rationale" template note to `.context/praxis/templates/evaluator/prompt-markdown-only.md` covering when to skip Phase Po (project-bound-by-design content), what the rationale must explicitly state for reviewer auditability, and the alternative (config-reference externalisation) that the human can mandate at phase review.

3. **R3 (low)**: Author a new catalogue note at `.context/praxis/templates/skill-frontmatter-conventions.md` documenting YAML frontmatter conventions for praxis routes: angle brackets for required arguments, square brackets for optional, multi-argument acceptable when natural, and per-route variation examples.

4. **R4 (low, forward-debt)**: Add an "Externalise Project Identifiers via Config Lookup" directive to `.context/praxis/templates/generator/skill-implementation.md` gated as forward-debt (invoked only when a future review mandates project-portability for a praxis route). Describes the three-step recipe and the distinction from the project-bound default path.

## Human Decisions

**Decision 1 (Code Findings)**: REQUEST_CHANGES — fix all. Scope: the two Low findings (L1 and L2). Human approved fixing both within this phase rather than deferring to Phase 5.

**Decision 2 (Lessons)**: APPROVE — no changes. Human confirmed agreement with the review's "no recommendations" outcome for both `cross-source-schema-parity` and `acceptance-criteria`.

**Decision 3 (Template Catalogue)**: ACCEPT all four recommendations (R1, R2, R3, R4). All template changes approved for immediate application.

## Remediation Applied

The review-fix subagent executed all scoped remediations from the human-decision handoff without scope creep. Six files modified; one new file authored.

### Decision 1 Remediations (Code Findings)

**L1 — "run the tests" trigger phrase dropped from both sources.**

- `.frameworks/praxis/routes/run-e2e/SKILL.md` line 3: Removed `"run the tests", ` from frontmatter `description:` field's `Trigger phrases:` clause. Six remaining phrases preserved verbatim.
- `.frameworks/praxis/routes.md` line 25: Removed `"run the tests", ` from run-e2e entry's `Trigger phrases:` clause to keep parity with SKILL.md frontmatter.
- Cross-file coordination verified: both lists byte-identical via `rg -o` command.

**L2 — Wall-clock cost acknowledgement added to default-behaviour rationale.**

- `.frameworks/praxis/routes/run-e2e/SKILL.md` line 36: Extended the "Rationale for this default" paragraph with a one-clause acknowledgement: "...at the cost of up to ~14 minutes wall-clock (kitchen-sink runs to ten minutes total across both environments; spot-check adds up to two minutes per environment). Pass `spot-check` for the fast path when you want a quick regression read rather than the full suite."

### Decision 3 Remediations (Template Catalogue)

**R1 — Cross-Source Schema Parity Directive added to skill-implementation.md**

Added new `### Cross-Source Schema Parity Directive` section in `.context/praxis/templates/generator/skill-implementation.md` after the Predecessor Output Runtime-Read Pattern section. Codifies the three-layered defence as proven at e2e-4-1:
- Layer 1: Prompt directive identifying the schema-overlap surface as a small table of identifiers with canonical sources, generator-side `rg -F` self-check requirement.
- Layer 2: `predecessor-briefing.md`-style static context file quoting canonical text verbatim with line-number anchors and "live files win" override clause.
- Layer 3: Acceptance Reasoning enumeration with per-element cross-source parity claims, confirming this as the layer the evaluator's Phase Q `rg -F` verifies.

Application sourced from e2e-4-1's prompt "3. Cross-Source Schema Parity discipline" section and `predecessor-briefing.md`.

**R2 — Phase Po Skip Rationale note added to evaluator/prompt-markdown-only.md**

Added new `### Phase Po Skip Rationale` subsection in `.context/praxis/templates/evaluator/prompt-markdown-only.md` (inside Phase Po, after "Pre-existing matches in untouched regions..." and before Phase C). Covers:
- When to skip Phase Po: project-bound-by-design content (e.g., `.frameworks/<framework>/` content authored at a project for that project's workflow).
- Required rationale elements for reviewer auditability: artefact name + path, why project-bound framing is correct, what standard grep would surface and why not findings, why running anyway is worse than skipping, exemption claim against three-layered-portability-discipline.
- Alternative path: config-reference externalisation against `.context/praxis/config/commands.json`, with pointer to R4.

**R3 — NEW catalogue note skill-frontmatter-conventions.md authored**

Created `.context/praxis/templates/skill-frontmatter-conventions.md`. Codifies:
- Angle brackets `<...>` for required arguments; square brackets `[...]` for optional.
- Multi-argument acceptable when dispatch surface naturally requires it.
- `argument-hint` is informational guidance for invoker, NOT a routing constraint.
- Per-route variation examples: `work-next <spec-path>`, `create-plan <spec-path>`, `create-next-task <spec-path>`, `run-e2e [suite] [env]`.

Also updated `.context/praxis/templates/composition-diagram.md` Template Reference section: added new `### Catalogue Notes` group at the bottom, listing `skill-frontmatter-conventions.md` with one-line summary so future praxis-route authors discover the note via the composition-diagram.

**R4 — Externalise Project Identifiers section added to skill-implementation.md**

Added new `### Externalise Project Identifiers via Config Lookup (Forward-Debt)` section in `.context/praxis/templates/generator/skill-implementation.md` immediately after R1 (Cross-Source Schema Parity Directive). Marked explicitly as forward-debt — invoked only when a future review mandates project-portability. Codifies:
- Three-step recipe: replace literal identifiers with config-references against `.context/praxis/config/commands.json` using `{{ commands.<key> }}` syntax; extend config schema if needed.
- Distinction from project-bound default (e2e-4-1 framing remains acceptable; no pre-emptive externalisation).
- Reference forward to R2, which names externalisation as the alternative the human can mandate.

### Coordinated Edits and Verifications

L1 required coordination across two files (SKILL.md and routes.md) — both trigger-phrase lists verified byte-identical via `rg -o`.

L2 was single-file in SKILL.md (no cross-file coordination).

R1 and R4 both edit `generator/skill-implementation.md` but address orthogonal concerns (active discipline vs. forward-debt); placed in sensible order with R1 first.

R3 required authoring new catalogue note AND updating `composition-diagram.md` to reference it — coordinated change applied in both sites.

**Cross-source schema parity sanity check**: L1/L2 edits did not touch identifier text. Confirmed all ten identifiers still present in SKILL.md verbatim post-edit (project-name counts may differ from review-time due to L2 adding one prose reference to `spot-check`, but identifier integrity preserved).

## Deferrals

None. All scoped findings from the human-decision handoff were remediated in this phase. No findings deferred to Phase 5 or later. The one pre-emptive concern surfaced during review (per-section pwtrace JSON key mapping complexity) was appropriately captured as forward-debt for e2e-5-2, not as a Phase 4 finding.

## Follow-On Tasks Suggested

None. The review-fix step identified no out-of-scope work or cascaded fixes. All remediations stayed within the human-decision scope (Decision 1 L1/L2 code findings, Decision 3 R1/R2/R3/R4 template changes). No issues surfaced during the edits suggesting follow-on work beyond what Phase 5's triage-summariser task will execute.

## Assumption Validation Log Audit

Phase 4 does not directly validate any A-row scoped to it. The review examined the route contract and verified Phase 5 readiness, but the key assumption that must move is A8 ("scope-change-vs-regression heuristic implemented at the prompt level reliably distinguishes intentional spec-driven changes from genuine regressions"). A8 **stays at Pending** through Phase 4 — the heuristic is documented in the SKILL.md route contract as Element 3 of the delivery spec, but it is not exercised. A8 cannot move until Phase 7's deliberate-regression sanity test runs the kitchen-sink against a known regression and confirms the heuristic catches it. Confirmed A8 remains at **Pending** status in the Assumption Validation Log.

All other A-rows belong to earlier phases (A1–A5 confirmed/refined in Phases 1–3) or later phases (A6–A10 pending, validated in Phases 5–9). No A-row drift detected at review-time.

## Lessons Applied

Decision 2 confirmed no lesson changes. The two prescribed lessons (`cross-source-schema-parity` weight 5, `acceptance-criteria` weight 4) remain active and applicable as-is. No new lessons added, no weights adjusted, no merges or deprecations. The template-level promotions (R1, R2, R3, R4) codify patterns these lessons capture but do not modify the lessons themselves.

**No lessons applied during remediation** because the human-decision's Decision 2 outcome was APPROVE with no changes.

## Validation

No mechanical validations apply to Phase 4. The deliverable is markdown-only (SKILL.md and routes.md entry); review-fix remediations are markdown/template edits. The review's work was verification-heavy (parity greps, ls checks, structural greps), all documented in the review report. Verifications re-run post-remediation confirmed:

- L1: "run the tests" fully eliminated from both files (zero hits on `rg -F "run the tests"` across both sources).
- L1: Six-phrase list byte-identical between SKILL.md and routes.md via `rg -o`.
- L2: Wall-clock cost clause landed at SKILL.md line 36 with expected phrasing.
- Cross-source schema parity sanity check: all ten identifiers still present in SKILL.md verbatim; no new identifier introduced by L2's prose reference to `spot-check` (already used as suite-selector in other contexts).
- Link target still resolves: `ls .frameworks/praxis/routes/run-e2e/SKILL.md` succeeds.
- New file exists: `ls .context/praxis/templates/skill-frontmatter-conventions.md` succeeds.

All verifications passed.

## Phase 5 Readiness

Phase 4 closes cleanly with no carry-forward blockers. The Phase 4 review passed; all scoped remediation completed successfully. The route contract is complete and documented. The seven-section triage-summariser report shape is named with data sources. Six project names are discoverable from the SKILL.md interaction matrix. Cleanup contract is specific.

Phase 5 can begin immediately. The triage-summariser implementation task (`e2e-5-1`) can read the complete Phase 4 route contract and implement against it without re-deriving from the spec. The route is ready to serve as the dispatcher in Phase 5's prompt and subsequent phases.

No deferred findings, no outstanding issues, no contingencies. Phase 4 complete.
