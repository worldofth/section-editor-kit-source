# Human Decision Result: e2e-4-review

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all**

Scope: All findings (high, medium, low). Phase 4's review report has no critical/high/medium findings; the two Low findings constitute the full scope.

- **L1**: Drop "run the tests" trigger phrase from both `SKILL.md` frontmatter `description:` and the `routes.md` entry's `Trigger phrases:` clause. Keep the six unambiguous E2E phrases.
- **L2**: Add a one-clause acknowledgement of wall-clock cost (~14 minutes) to the default-behaviour rationale at lines 32–36 of `SKILL.md`, pointing to `spot-check` as the fast path.

## Decision 2: Lessons

**Verdict: APPROVE — no changes**

The human confirms agreement with the review's "no recommendations" outcome:
- `cross-source-schema-parity` (weight 5): no weight or summary change.
- `acceptance-criteria` (weight 4): no weight or summary change.
- No new lessons added.
- No merges or deprecations.

## Decision 3: Template Catalogue

**Verdict: ACCEPT all four recommendations**

- **R1 (medium)**: ACCEPT. Promote the Cross-Source Schema Parity directive into `.context/praxis/templates/generator/skill-implementation.md` as a first-class section. Specify (1) the prompt directive identifying the schema-overlap surface, (2) the requirement to produce a `predecessor-briefing.md`-style static context file quoting canonical text verbatim, (3) the requirement that the generator's Acceptance Reasoning section per-element name a cross-source parity claim where applicable.
- **R2 (low)**: ACCEPT. Add a "Phase Po Skip Rationale" template note to `.context/praxis/templates/evaluator/prompt-markdown-only.md` covering when to skip Phase Po (project-bound by design), what the rationale must explicitly state for reviewer auditability, and the alternative (config-reference externalisation) that the human can mandate at phase review.
- **R3 (low)**: ACCEPT. Author new catalogue note at `.context/praxis/templates/skill-frontmatter-conventions.md` codifying argument-hint conventions: angle brackets for required arguments, square brackets for optional; multi-argument acceptable when dispatch surface naturally requires it; argument-hint is informational guidance for the human invoker, not a routing constraint.
- **R4 (low, forward-debt only)**: ACCEPT. Add the "Externalise Project Identifiers via Config Lookup" directive to `.context/praxis/templates/generator/skill-implementation.md` as a forward-debt section. Gated on future project-portability mandate; the directive describes how to replace literal project-bound identifiers with config-references against `.context/praxis/config/commands.json` (e.g., `{{ commands.docker.up_free }}`).

## Routing Instruction for Orchestrator

Run review-fix with the scoped changes from Decisions 1 and 3. Decision 2 contributes no work. After review-fix completes, run documentation.

The review-fix subagent MUST honour this scope verbatim:
- Decision 1: L1 + L2 (two SKILL.md / routes.md edits)
- Decision 3: R1 + R2 + R3 + R4 (template catalogue changes — four template files)

No scope creep, no re-scoping.
