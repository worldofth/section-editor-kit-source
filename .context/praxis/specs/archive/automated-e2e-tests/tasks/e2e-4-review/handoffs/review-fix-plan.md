# Review-Fix Plan: e2e-4-review

## Decision 1 — Code Findings (REQUEST_CHANGES, fix all)

### L1: Drop "run the tests" trigger phrase

- File: `.frameworks/praxis/routes/run-e2e/SKILL.md` line 3 (frontmatter `description:` field — `Trigger phrases:` clause).
- File: `.frameworks/praxis/routes.md` line 25 (run-e2e entry's `Trigger phrases:` clause).
- Change: remove `"run the tests", ` from both lists. Keep the six remaining phrases. Both lists must remain byte-identical (sweep coordination).

### L2: Acknowledge wall-clock cost in default-behaviour rationale

- File: `.frameworks/praxis/routes/run-e2e/SKILL.md` around line 36 (`Rationale for this default` paragraph).
- Change: add a one-clause acknowledgement of wall-clock cost (~14 minutes) and point to `spot-check` as the fast path.

Complexity: simple, two file edits with one cross-file sweep (L1).

## Decision 3 — Template Catalogue (ACCEPT all four)

### R1: Promote Cross-Source Schema Parity directive into `skill-implementation.md`

- File: `.context/praxis/templates/generator/skill-implementation.md`
- Change: add a first-class section "Cross-Source Schema Parity Directive" specifying:
  1. The prompt directive identifying the schema-overlap surface (the table of identifiers + canonical sources).
  2. The requirement to produce a `predecessor-briefing.md`-style static context file quoting canonical text verbatim.
  3. The requirement that the generator's Acceptance Reasoning section per-element name a cross-source parity claim where applicable.
- Reference: e2e-4-1 task adaptation (prompt section "3. Cross-Source Schema Parity discipline", `predecessor-briefing.md`).

### R2: Add "Phase Po Skip Rationale" template note

- File: `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- Change: add a "Phase Po Skip Rationale" subsection inside Phase Po covering:
  1. When to skip Phase Po (project-bound-by-design content).
  2. What the rationale clause must explicitly state for reviewer auditability.
  3. The alternative (config-reference externalisation against `.context/praxis/config/commands.json`) the human can mandate at phase review.
- Reference: e2e-4-1 evaluator's existing Phase Po skip rationale (lines 88–96).

### R3: NEW catalogue note `skill-frontmatter-conventions.md`

- File: `.context/praxis/templates/skill-frontmatter-conventions.md` (NEW)
- Change: codify
  - Angle brackets for required arguments.
  - Square brackets for optional arguments.
  - Multi-argument acceptable when the dispatch surface naturally requires it.
  - Argument-hint is informational guidance for the human invoker — NOT a routing constraint (routing matches user phrases against `description:`).
- Cite per-route variation: `work-next` `<spec-path>`, `create-plan` `<spec-path>`, `run-e2e` `[suite] [env]`, `create-next-task` `<spec-path>`.
- Update: `composition-diagram.md` template-reference list to mention the new catalogue note.

### R4: Add "Externalise Project Identifiers via Config Lookup" forward-debt section to `skill-implementation.md`

- File: `.context/praxis/templates/generator/skill-implementation.md`
- Change: add a section explicitly marked as forward-debt, gated on a future review mandating project-portability for a praxis route. Describe:
  - How to replace literal project-bound identifiers (e.g., `make up SITE=free`) with config-references against `.context/praxis/config/commands.json` (e.g., `{{ commands.docker.up_free }}`).
  - Distinction from the project-bound default path (which the e2e-4-1 task established as acceptable when content is project-bound by design).

## Sweep table for cross-file coordination (L1)

| Site | Edit |
|---|---|
| `.frameworks/praxis/routes/run-e2e/SKILL.md` line 3 | Remove `"run the tests", ` from `Trigger phrases:` clause inside `description:` |
| `.frameworks/praxis/routes.md` line 25 | Remove `"run the tests", ` from `Trigger phrases:` clause |

## Verifications to re-run

- `rg -F 'run the tests' .frameworks/praxis/routes/run-e2e/SKILL.md .frameworks/praxis/routes.md` — expect zero hits.
- `rg -F` for the ten cross-source parity identifiers (no schema changes — sanity check that the L1/L2 edits did not disturb identifier text).
- `ls .frameworks/praxis/routes/run-e2e/SKILL.md` — sanity check the file still exists.
- `ls .context/praxis/templates/skill-frontmatter-conventions.md` — confirm the new file is present.
