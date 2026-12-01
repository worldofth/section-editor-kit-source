# Task Creation Result: cef-4-5

## Task Overview

- **ID**: cef-4-5
- **Title**: Resolve empty-array serialisation: choose [] / omit / guard (SD-2b)
- **Phase**: 4
- **Complexity**: 1hr
- **What it accomplishes**: Eliminates `{  }` (empty mapping) from the transformer's serialised YAML output for genuinely-empty arrays. The agent picks one of three remediation shapes (emit `[]`, omit empty key, guard at call site) based on code reading, applies it consistently across sibling sites, and verifies with a constructed test case (the showcase fixture probably no longer triggers SD-2b after cef-4-1 fixed DL-4).

## Template Catalogue Patterns Referenced

### Generator: `templates/generator/general.md` (adapting)

Customisations:

- **Pre-decision exploration phase mandated before implementation**: trace empty-array flow, audit other call sites in `buildNestedFieldsForConfig`, audit load-path symmetry, mentally test all three shapes
- **Three remediation shapes presented as options** the agent picks based on code reading — not pre-decided. The decision-criteria.md context file lays out pros/cons and a default heuristic.
- **Synthetic test case requirement**: showcase fixture probably no longer triggers SD-2b after cef-4-1, so the agent must add a unit test for `transformFieldsToConfig([])` directly OR construct a synthetic fixture
- **Predecessor Output instruction** to read all four prior cef-4 task handoffs at runtime — line numbers from the audit are stale by this point
- **Decision documentation requirement**: agent must articulate which shape was chosen and why in the handoff for the human-review step to assess

### Evaluator: `templates/evaluator/php-evaluator.md` (adapting)

Customisations:

- Validations are `[php-test, browser]` — php-evaluator handles by default
- Pre-filled PHP/WordPress qualitative review dimensions retained
- Browser scenario verifies no `{  }` appears anywhere in showcase.yaml output AND verifies the agent's chosen shape against a triggering test case
- Expected-drift list updated: DL-1/DL-2/DL-3/DL-4/SD-1/SD-2a should already be fixed (regressions are hard failures); SD-2b must be fixed by this task; cosmetic still expected
- **Added Decision-Shape Review** as a task-specific qualitative dimension: assess sweep completeness, shape consistency, load-path symmetry, and reasoning quality
- Explicit instruction: do NOT pass on "showcase round-trip is clean" alone — the synthetic verification is the load-bearing check

### Documentation: `templates/documentation/deviation.md` (adapting)

Customisations:

- **Deviation variant chosen** because the agent makes a design decision the prompt does not pre-specify (which of three shapes to apply)
- Doc agent must capture the chosen shape, scope of application, and verification approach in the session prose — informationally important for Phase 4 architectural understanding
- Added explicit deviation entry format for the task's `deviations` array — captures the design decision as `type: implementation_approach`
- Includes meta-level deviation tracking update step

## Validations Rationale

`[php-test, browser]`

- `php-test`: the chosen shape's effect on `transformFieldsToConfig` and downstream serialisation needs PHPUnit coverage; the agent is required to add a test specifically for the empty-array case
- `browser`: regression check on showcase round-trip (must not regress prior cef-4 fixes; must not introduce `{  }` anywhere)

No TypeScript checks because the change is pure PHP (transformer or serialiser configuration).

## Prompt Design Choices

The prompt is optimised for a generator making a design decision under uncertainty. Key choices:

- **SD-2b extracted to a separate context file** (`generator/findings-extract-sd2b.md`) including the "showcase no longer triggers it" caveat that drives the synthetic-test requirement
- **Decision criteria extracted to its own context file** (`generator/decision-criteria.md`) with each shape's pros/cons and a four-step decision heuristic. The agent reads this before deciding.
- **Pre-decision exploration phase before implementation** is mandatory. The agent must trace flow, audit sites, mentally test shapes, and write the trace into the handoff before writing code. This makes the decision auditable.
- **Verification approach left flexible**: unit test, synthetic fixture, or both. The constraint is that the verification must exercise the empty-array case the showcase no longer triggers.
- **Predecessor handoffs read at runtime** for all four prior cef-4 tasks — line numbers from the audit are stale.
- **Doc agent uses deviation variant** because the design decision is itself a deviation from pre-specified plan. The deviation entry in the task's `deviations` array preserves the decision-trace.

## Concerns and Risks

- **Showcase doesn't naturally trigger SD-2b**: the load-bearing verification is a synthetic test. If the agent skips it and relies on the showcase round-trip alone, the fix is unverified. Both the generator prompt and evaluator prompt explicitly require the synthetic check.
- **Sweep risk**: if the agent picks shape (a) (serialiser-level) but only changes one site, the fix is incomplete. If it picks shape (b) (omit) but updates only one of multiple sites, same issue. The evaluator's Sweep completeness check catches this.
- **Load-path asymmetry**: if the agent picks shape (b) (omit empty key) without confirming the load path tolerates absence, the round-trip becomes asymmetric. The decision-criteria.md heuristic explicitly calls this out.
- **Decision quality assessment is human-judgement-bound**: the evaluator's Decision-Shape Review can flag thin reasoning, but the deeper question of "is this the right choice for this codebase" is the human-review step's domain. The task is flagged `requires_human_review: true` for this reason.
- **No diagram impact**: `diagrams: []`. The change is internal to a serialisation step the architecture diagrams do not show in detail.

## Predecessor Deviations

All four predecessor outcomes (cef-4-1 through cef-4-4) unknown at authoring time. The prompt instructs the generator to read all four handoffs at runtime to understand the current transformer state — line numbers from the original audit are stale by this point in the phase.
