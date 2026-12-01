# Operation Design: three operations, four phases each, shared-corpus scope

This file concentrates the load-bearing design decisions for the review-questions SKILL.md so they are re-readable at authoring time rather than dispersed across the generator prompt's prose.

## Three-operation decomposition

review-questions supports three deliberate operations:

1. **add-new-question** — the user proposes a question the corpus doesn't have yet. Skill helps refine text, purpose, expectation, lens. Writes a new detail file and registers it in the framework's index.

2. **update-existing-question** — the user adjusts text, purpose, expectation, lens, weight, or status for an existing question. Records the change in history.

3. **retire-or-merge-question** — the user retires a low-signal question (sets status: retired) or merges two related questions into a consolidated surviving question (with combined history). The retiring question's detail file and index entry stay on disk so historical references resolve.

**One operation per invocation.** The argument shape `<operation> <framework-id> [question-id]` forces operation selection at invocation time; there is no mid-flow operation switch. This keeps each operation's approval gate auditable and each mutation's history entry unambiguous.

**What "does not bundle operations" means — and does not mean.** The one-operation-per-invocation rule forbids combining *different operation types* inside a single invocation's pipeline. A single `/review-questions` run does not do "add question X, then update question Y, then retire question Z" as one sequenced workflow — those are three distinct runs, three separate pipelines, three separate human-approval gates, three separate history entries. This is what "bundling" names and forbids.

The rule does NOT forbid the user from re-invoking the skill in succession with the same operation type. The user is free to `/review-questions add <fw> …`, close the session, then `/review-questions add <fw> …` again for a second new question a moment later. Each invocation is its own one-operation scope; back-to-back invocations of the same operation type are fine and in fact expected when the user has a small cluster of adds to make. The audit chain remains clean because each invocation carries its own gate and its own history entry; the user simply did two of them in a row.

The argument-shape enforcement is the anti-bundling guardrail: because the operation type is fixed at invocation time and the skill has no mid-flow operation switch, a user cannot enter one operation and pivot to a different one without closing and re-invoking. A generator that introduced a mid-flow "would you like to do something else now?" prompt — allowing the current invocation to morph into a second operation — would violate the rule. The evaluator's three-H3-operations check catches this because the structural shape of three parallel operation paths forbids interleaving; a generator that collapsed the three operations into one sequenced flow with per-step operation-type selection would surface structurally during evaluation.

## Four-phase structure per operation

Each operation runs in four phases. Gate sentences follow the canonical praxis form ("Wait for user to explicitly approve moving forward...").

- **Phase 1 — Load and propose**: load current corpus state for the target framework; for update/retire/merge, also load the specific question detail file. Present the current state (if applicable) and the proposal. Exit with a gate.

- **Phase 2 — Refine via dialogue**: iterate on the proposal with the user. For add: refine text, purpose, expectation, lens. For update: confirm the change scope is clarification not drift; clarify-versus-drift is the load-bearing distinction (a "clarification" that changes what the question is actually asking is drift, and drift is better authored as a new question + retirement of the old). For retire/merge: confirm the retirement reason is sound or the merge target actually covers what the retiring question was asking. Exit with a gate.

- **Phase 3 — Execute**: apply the mutation. Write new detail file + register in index (add), edit detail file + index (update), set `status: retired` or `merged-into` and append history (retire/merge). Re-run structural validations (index parses, detail file non-empty, total_questions count correct). Exit with a gate.

- **Phase 4 — Close**: present a mutation summary (file written, index updated, history logged). Closing gate.

The four phases are the same structure for all three operations; the content within each phase is operation-specific. The gates are load-bearing — the Phase 2 → Phase 3 gate is the canonical human-approval-before-mutation moment; collapsing it would break the discipline.

## Shared-corpus scope (no subject)

review-questions has NO subject argument. It operates against the shared question corpus at `.context/discovery/questions/{framework-id}/` and the shared framework definitions at `.context/discovery/frameworks/{framework-id}.md`. Every other discovery skill so far runs scoped to one subject; review-questions is the first that does not.

Consequences of the no-subject scope:

- Context Loading does not read `.context/discovery/subjects/`. The argument shape does not include a subject-id.
- Boundaries explicitly excludes `.context/discovery/subjects/` as a write target.
- Mutations apply corpus-wide — a weight change here affects every future session for every subject. This is precisely why the human-approval gate per mutation is load-bearing.
- The provenance of a mutation is "deliberate corpus work by user" — not "retrospective session for subject X, category Y" (that is category-retrospective's provenance form).

## Mutation-write-scope (two paths only)

review-questions writes to exactly two paths:

1. **Shared question corpus**: `.context/discovery/questions/{framework-id}/` — new detail files, edits to existing detail files, edits to `index.yaml` entries (including `status` transitions).

2. **Shared framework definitions**: `.context/discovery/frameworks/{framework-id}.md` — coverage-map adjustments and facilitator-note refinements when a cluster of questions has no natural home under existing lenses, or when a lens's description needs clarification.

Every other path in `.context/discovery/` is read-only from review-questions' perspective:
- `.context/discovery/subjects/` — entirely out of scope (see shared-corpus-scope above)
- `.context/discovery/frameworks/index.yaml` — the registry is read-only (session skills mutate skip-log there; review-questions does not)
- `.context/discovery/config/preferences.yaml` — read-only

## History-field mandate per mutation type

Every mutation records a history entry. No exceptions. The history-entry shapes per mutation type are detailed in `predecessor-output.md` against init's File 7 template. Summary:

- **add**: new detail file gets a full History section with `created`, `source`, and `weight history` lines.
- **update (weight)**: append `{ISO-date}: weight changed from {old} to {new} — {reason}. Deliberate corpus work by user via review-questions.`
- **update (text/purpose/expectation/summary)**: append `{ISO-date}: {field} edited — {reason}. Deliberate corpus work by user via review-questions.`
- **update (lens)**: append `{ISO-date}: lens reassigned from {old} to {new} — {reason}. Deliberate corpus work by user via review-questions.`
- **retire**: append `{ISO-date}: retired — {reason}. Deliberate corpus work by user via review-questions.`
- **merge**: retiring question's history gets a `merged into {surviving-id}` entry; surviving question's history gets a `merged in {retired-id}` entry followed by the retired question's concatenated history (each line prefixed with "(from merged question {retired-id})").

The "deliberate corpus work by user via review-questions" substring is the route's provenance marker — it distinguishes review-questions mutations from category-retrospective mutations (which carry "retrospective session for subject X, category Y" instead) when future retrospectives read the history.

## Per-operation facilitator rhythms

Each operation has a distinctive conversational rhythm worth surfacing in Per-Operation Facilitator Notes:

- **Add**: the dialogue is mostly about whether the proposed text survives a read-aloud. If the question does not sound natural when spoken, it will not land in a session. The facilitator pushes the user to say the question aloud before approving the write.

- **Update**: the dialogue is mostly about distinguishing clarification from drift. Clarification = same question, sharper shape. Drift = different question, best authored as an add + retire pair. Drift often wears the mask of clarification — the user thinks they are clarifying but are actually changing the question. The facilitator's job is to name drift when it happens and propose splitting into add+retire rather than rolling an update.

- **Retire/merge**: the dialogue is mostly about preserving history. Retired questions stay on disk and keep their history because future retrospectives read them. A merged question's history concatenates into the survivor so nothing is lost. The anti-pattern is treating retirement as deletion; the facilitator names this and confirms the user understands preservation.

## Argument-shape discipline

The argument shape is `<operation> <framework-id> [question-id]`:

- `operation` — enum: `add` | `update` | `retire` | `merge` (treat merge as its own operation even though it shares infrastructure with retire)
- `framework-id` — required for every operation
- `question-id` — required for update/retire/merge, optional (unused) for add

Missing or invalid operation: surface a clear error and stop. Do NOT prompt the user mid-flow for the operation choice — the operation is fixed at invocation time.

Missing framework-id: surface a clear error and stop.

For merge, a second question-id is needed (the surviving question's id). The argument shape does not encode this; the skill prompts for it in Phase 1 of the merge operation. This is a documented deviation from the one-invocation-one-operation purity — merge inherently involves two question ids — but keeps the argument shape simple by asking the second id mid-Phase 1.

## Cross-file consistency on lens operations

Lens operations that touch multiple files:

- **Add a lens**: insert the new lens id into `coverage_lenses` in the framework's questions-index, AND add a bullet under `## Coverage map` in the framework-detail. Both files change together in Phase 3.
- **Rename a lens**: sweep across (1) the questions-index `coverage_lenses` list, (2) every question entry in `questions` whose `lens:` matches the old id, AND (3) the framework-detail `## Coverage map` bullet. Every change is recorded in history; the rename is a single logical mutation but touches many files.
- **Reassign a single question's lens**: edit the question's entry `lens:` in the index and append a history entry to the detail file. The framework-detail is NOT touched (lenses in the Coverage map are the set of available lenses; an individual question's lens assignment is orthogonal to that set).

The cross-file sweep for rename is the one place review-questions explicitly reads multiple detail files before mutating. Document this in the update operation's Phase 2 dialogue — the user should see the scope of a rename before approving it.

## Portability discipline

The SKILL.md ships as part of `.frameworks/discovery/` — a portable framework. No project-specific values leak. Three-layered defence: prompt directive + static context + evaluator grep.
