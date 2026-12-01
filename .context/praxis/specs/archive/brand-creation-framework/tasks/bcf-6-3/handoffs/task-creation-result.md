# Task Creation Result — bcf-6-3

## Task Overview

- **ID**: bcf-6-3
- **Phase**: 6 (Synthesis + ad-hoc routes)
- **Title**: Author foundation-impact route SKILL (on-demand discovery-change analysis with cited-section comparison)
- **Complexity**: 2hr
- **Default model**: opus

**Position in spec.** Phase 6's third (and last) implementation task. Authors the brand framework's on-demand discovery-change analysis route. After bcf-6-3 closes, ALL 8 brand routes are shipped — the framework is structurally complete at the route level. Closes AC8 (foundation-impact three-verdict shape) and structurally advances A6 (foundation-impact's scoped-to-cited-sections granularity).

## Template Catalogue Patterns Referenced

**Generator template — `templates/generator/skill-implementation.md` (parent template, adapted).** Selected over `session-skill.md` because foundation-impact uses light three-phase structure but is NOT fully phase-gated (no "Wait for user to explicitly approve moving forward" gates). The route is on-demand analysis, not workshop facilitation. session-skill.md would impose unwarranted ceremony. This is the third brand-spec route to use the parent template for a non-session-skill shape (bcf-5-1 orchestrator; bcf-6-2 check; now bcf-6-3 foundation-impact).

**Pattern sources — combining multiple analogues.** foundation-impact has no perfect sibling pattern source; the SKILL combines several:
- **bcf-6-2 check** — sibling user-initiated-only ad-hoc route. Both share: user-initiated-only nature; two-branch Pre-init Refusal; on-demand invocation. foundation-impact mirrors check's Refusal shape (Branch 1 foundation absent + Branch 2 brand tree absent).
- **discovery synthesise-foundation** — Pre-init Refusal text-framing precedent (three required elements: path absence, recovery path, no-write assertion); the foundation H2 section schema (the eight foundation sections citations point at).
- **bcf-5-2 brand-framework runner** — upstream producer of the `provenance-citations` field; the cross-source schema parity anchor.
- **bcf-5-1 brand orchestrator** — user-initiated-only anti-clause precedent for foundation-impact and check.

The generator prompt names "foundation-impact is moderately novel in shape" and prescribes combining the analogues' patterns with three load-bearing brand-specific constraints (cited-section comparison via git history; three-verdict per-artefact shape; analysis-report write + commit). The Four-Element Contract structures the SKILL's auditable surface.

**Evaluator template — `templates/evaluator/prompt-markdown-only.md` (adapted).** validations array is empty; deliverable is one SKILL.md file. Phase Po is skipped with codified rationale (twenty-consecutive-precedent default-skip applies after bcf-6-1 + bcf-6-2 added their skips). Phase A (Two-Pass Acceptance Audit) runs. Phase R does not apply.

Evaluator's Phase S has SEVEN structural sub-checks specific to foundation-impact: S1 file presence + length (200-280 lines reflecting light three-phase + Four-Element Contract); S2 frontmatter with `model: opus` (the comparison logic + verdict reasoning is opus-grade); S3 seven-section H2 spine; S4 Analysis Flow three-phase shape WITHOUT phase gates (verbatim grep for "Wait for user to explicitly approve moving forward" expected zero hits); S5 Pre-init Refusal two-branch shape mirroring bcf-6-2; S6 Four-Element Contract H3 spine + cross-source schema parity verification (`provenance-citations` + `foundation-section` field-name greps against the runner SKILL; three-verdict verbatim greps; report path verbatim grep); S7 Boundaries + What-Route-NOT-Do required statements.

Evaluator's Phase P (Pattern-Parity) has FOUR sub-checks: P1 frontmatter parity against bcf-6-2 check (sibling shape); P2 cross-source schema parity against bcf-5-2 runner Element 3 (load-bearing — broken parity means broken parsing at runtime); P3 user-initiated-only anti-clause mirroring against bcf-5-1 orchestrator; P4 Pre-init Refusal shape parity against bcf-6-2 check.

Evaluator's Phase Q (Qualitative Review) has SIX sub-checks tuning review criteria toward this task's domain: cited-section comparison logic concreteness (git-history retrieval method named; classification rubric concrete; fallback handling for git-unavailable cases); three-verdict shape with concrete-delta-naming discipline + no-fourth-verdict + uncitable-listed-separately; analysis report format (concrete path; structured sections); commit-when-report-produced discipline with narrow staging; user-initiated-only nature; lazy-context-loading at the route level (the route legitimately spans up to 24 artefacts but with bounded per-artefact YAML-appendix reads, not full prose).

**Documentation template — `templates/documentation/standard.md` (the standard variant).** Selected because foundation-impact is well-specified. The contract is clear; deviations are unlikely beyond minor authoring choices in the comparison-logic prose.

## Validations Rationale

`validations: []`. The deliverable is one SKILL.md file (markdown). No type-check, lint, test, or build automation applies. Validation runs structurally via the evaluator's Phase S + P + Q + A.

## Prompt Design Choices

**Generator prompt is optimised for**: (a) cross-source schema parity with bcf-5-2's runner Element 3 (`provenance-citations` field shape; load-bearing — the route's parsing fails if drift exists); (b) the light three-phase structure (Load → Compare → Write Report) WITHOUT session-skill gates (the route runs to completion on invocation with one optional mid-flow clarification); (c) the three-verdict per-artefact shape with concrete-delta-naming discipline (vague reasoning is the failure mode the discipline targets); (d) the git-history retrieval method named concretely (`git log --format='%H %ai' --` + `git show {hash}:`) so the comparison is implementable.

**Context files chosen**:

- `generator/context-references.md` — the four-surface briefing: (Surface 1) pattern-source pointers naming the combining-multiple-analogues approach (bcf-6-2 check, synthesise-foundation, bcf-5-2 runner, bcf-5-1 orchestrator); (Surface 2) anchor facts naming the four load-bearing brand-specific elements + the git-history retrieval method + the lazy-context-loading bound; (Surface 3) predecessor runtime-reads naming the schemas/contracts to mirror (runner Element 3; orchestrator anti-clause; check sibling shape); (Surface 4) live-files-win override.

- `generator/canonical-sources.md` — the cross-source-schema-parity-briefing pattern. Carries verbatim quotes of (1) bcf-5-2 runner Element 3's `provenance-citations` field schema (load-bearing); (2) the full brand session-artefact YAML appendix six-key schema (cross-confirms with bcf-1-3 File 2); (3) spec.md Routes 8 description; (4) discovery synthesise-foundation Element 1's eight foundation H2 section names; (5) Architecture Overview Provenance discipline paragraph. Includes a verbatim `rg -F` self-check list for the generator to run after authoring Element 1.

**Predecessor deviations reflected**:

- bcf-5-2 (runner) — Element 3 confirmed `provenance-citations` schema verbatim. foundation-impact's Element 1 mirrors this byte-for-byte; the canonical-sources.md briefing quotes the schema with the exact field names (`provenance-citations` with hyphen; `foundation-section` with hyphen) so any underscore variants in the generator's draft surface as a parity-fail.
- bcf-5-1 (orchestrator) — Element 1's user-initiated-only anti-clause for `foundation-impact` (alongside `check`). The generator prompt's Step 4 Philosophy section mirrors this verbatim; the evaluator's Phase P3 cross-source verifies.
- bcf-6-2 (check) — Pre-init Refusal two-branch shape (foundation absent + brand tree absent). foundation-impact mirrors this shape; the evaluator's Phase P4 cross-source verifies.

## Lessons Applied

One prescribed lesson (from `tasks/index.yaml` bcf-6-3 entry):

1. **`cross-source-schema-parity`** (weight 5, brand-spec's SIXTH application — final application of the lesson in the brand spec, completing the producer-and-consumer contract). The three-layer defence: (Layer 1) generator prompt's Step 5 names the schema parity contract explicitly; (Layer 2) canonical-sources.md quotes the runner SKILL's Element 3 verbatim with verbatim greps for the load-bearing field names; (Layer 3) evaluator Phase S6 + P2 run the confirmatory `rg -F` greps cross-checking the foundation-impact SKILL against the runner SKILL. Drift on the field names (`provenance-citations` or `foundation-section`) produces an iterate-rollback because foundation-impact's parsing fails at runtime if the consumer's expectations diverge from the producer's emissions.

## Concerns and Risks

**Cross-source schema parity (load-bearing)**: foundation-impact is the downstream consumer of bcf-5-2's `provenance-citations` field. If the runner's emitted schema drifts (e.g., a future bcf-5-2 retry changes the field name or entry shape), foundation-impact's parsing fails. The cross-source discipline at authoring time is the prevention; the canonical-sources.md briefing pins the schema verbatim and the evaluator's S6 + P2 verifies. If bcf-5-2 ships with a different schema than this task assumes, foundation-impact's authoring will fail-fast at Phase 2 (Predecessor Runtime-Read) and the generator will reconcile.

**Comparison-logic implementability**: the git-history retrieval method (`git log --format='%H %ai' --` + `git show {hash}:`) is concrete but assumes the foundation and session artefacts are git-tracked. When they're not (uncommitted iterations; freshly-init'd subject without first commits), the fallback to "assume Unchanged unless user provides explicit signal" applies. The evaluator's Phase Q1 audits the fallback's presence. If the generator under-specifies the fallback, the route's runtime behaviour is undefined for the unt racked case.

**Verdict quality at scale**: foundation-impact runs on up to 24 session artefacts (the full brand corpus). Each artefact's verdict requires nuanced reading of section deltas. The `model: opus` choice reflects this — sonnet may produce shakier verdict reasoning at scale. The evaluator's Phase S2 flags `model: sonnet` as a Medium finding.

**Uncitable artefacts**: when the runner did not capture citations (the user declined to populate at Phase 3 close; the session predates the cross-source schema-parity discipline; the session ran into an error before Phase 3), the route lists the artefacts separately with a recovery recommendation. The discipline that uncitable artefacts are NOT graded against the three-verdict scale is load-bearing — assigning a default verdict to uncitable artefacts would either produce noise (false-positive verdicts) or silence (the user doesn't notice missing citations).

**Phase 7 dependency**: foundation-impact's behavioural validation is in Phase 7 Scenario 2 (populated subject). The structural realisation at Phase 6 is necessary-but-not-sufficient; the route's contracts (cross-source schema parity; comparison logic; three-verdict shape; uncitable handling) must hold under live invocation against the wp-component-editor subject. If Phase 7 surfaces failures, the recovery is a review-fix scoped to this task's deliverable, not a re-author.

## Files Produced

- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/index.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/manifest.yaml`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/handoffs/index.yaml` (empty entries)
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/generator/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/generator/context-references.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/generator/canonical-sources.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/evaluator/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/documentation/prompt.md`
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/handoffs/task-creation-result.md` (this file)

The generator's deliverable, when bcf-6-3 runs through work-next, will be:

- `.frameworks/brand/routes/foundation-impact/SKILL.md` (new file, ~200-280 lines)
