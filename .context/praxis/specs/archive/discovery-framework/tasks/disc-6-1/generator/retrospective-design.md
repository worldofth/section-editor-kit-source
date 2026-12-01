# Retrospective Design: three phases, human-approval gate, tension-holding

This file concentrates the load-bearing design decisions for the category-retrospective SKILL.md so they are re-readable at authoring time rather than dispersed across the generator prompt's prose.

## Three-phase structure (not four)

The session skills run in four phases because they include a framework-filter-and-ordering step specific to workshop facilitation. The retrospective has no equivalent filter step — it reads every completed session in one category for one subject. Its shape is three phases:

1. **Phase 1 — Analysis**: read session artefacts, aggregate structured signal, identify tensions and coverage gaps. Produces in-memory findings. Writes nothing. Ends with gate to Phase 2.
2. **Phase 2 — Dialogic review**: present findings to user, propose specific mutations, iterate until mutation set is agreed. The user's explicit approval at this gate is what makes Phase 3's corpus mutations trustworthy. Ends with gate to Phase 3.
3. **Phase 3 — Execution**: apply approved mutations (with history-field entries), write or update synthesis, re-run structural validations. Ends with closing gate.

Each phase ends with the canonical praxis gate sentence (*"Wait for user to explicitly approve moving forward..."*). Do not collapse any gate — especially not the Phase 2 → Phase 3 gate, which is the human-approval discipline's anchor.

## Human-approval gate as load-bearing

Autonomous mutation of a shared corpus based on one subject's sessions would overfit the corpus to that facilitation context. The gate forces the user to evaluate whether the signal from one subject's sessions is broad enough to act on corpus-wide. This is the same discipline praxis `compact-lessons` applies: the skill reads wide signal (lesson usage across specs), proposes mutations, and waits at an explicit human-review gate before executing.

The retrospective SKILL.md documents this gate as a load-bearing semantic, not an implementation detail. Element 2 (Human-Approval Gate) carries this reasoning in prose. Boundaries restates it. The evaluator grep confirms the gate language precedes every mutation-phase step.

## Tension-holding discipline

The category synthesis document holds tensions — it does NOT resolve them. This is a spec-authority requirement (spec.md Architecture Overview: "The retrospective aggregates across sessions in the category, produces the category synthesis holding tensions explicitly, and writes corpus changes..."). Resolution-oriented prose partially undoes the spec's semantic even when surrounding sentences are correct.

Element 3 (Category Synthesis Format) uses the phrase "hold, not resolve" plainly. The "Tensions held" section names each tension, cites its sources, and leaves it open. The downstream synthesise-foundation route engages with tensions; the next retrospective may add evidence. But the retrospective itself never resolves them.

Watch the tone. "Integrate across frameworks" is correct. "Reconcile frameworks' differences" is wrong. "Surface the tension between ikigai's purpose lens and dharma's values-ranked lens" is correct. "Decide which framework's answer is correct" is wrong.

## Mutation-write-scope (three paths only)

The retrospective's Phase 3 writes to exactly three paths:

1. **Category synthesis document**: `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` — the retrospective's primary output.
2. **Shared question corpus**: `.context/discovery/questions/{framework-id}/` — weight changes via `index.yaml` edits, new questions via new detail files + index entry appends, retirements via `status: retired` in index plus history entry, merges via detail consolidation + combined history.
3. **Shared framework definitions**: `.context/discovery/frameworks/{framework-id}.md` — coverage-map adjustments and facilitator-note refinements.

Every other path in `.context/discovery/` is read-only from the retrospective's perspective:
- Session artefacts under `.context/discovery/subjects/{subject-id}/sessions/` are immutable records. Retrospective findings live in the synthesis, with citations back.
- The framework registry at `.context/discovery/frameworks/index.yaml` is NOT a retrospective mutation target (the session skills mutate skip-log entries there; the retrospective doesn't touch it).
- The question ledger at `.context/discovery/subjects/{subject-id}/question-ledger.yaml` is read-only — open questions surfaced during sessions inform the retrospective's tension-analysis but their state transitions belong to the session skills or to a future review-questions operation, not to the retrospective.
- `.context/discovery/config/preferences.yaml` is read-only.

## Signal aggregation per question

Element 1 (Signal Aggregation) describes the per-question usage profile the retrospective builds during Phase 1. Fields:

- `question-id` (kebab-case, matches the id in the framework's questions-index)
- `times-deployed` (integer count across all sessions in the category for this subject that deployed this question id)
- `times-user-depth-flagged` (integer count of deployments where `user-depth-flag: true`)
- `times-flat` (integer count of deployments where `user-depth-flag: false` AND `follow-up-emerged` was null or empty — the signal that the question failed to open anything)
- `follow-ups-emerged` (list of strings, each the text of a follow-up the question produced; deduplicated across sessions)
- `confidence-distribution` (counts of `high`, `medium`, `low` confidence-on-answer values across deployments)

The aggregation is inputs-to-judgment, not a ranking algorithm. The retrospective does not auto-promote based on these counts; it surfaces them to the user in Phase 2 and the user decides (with the retrospective's proposal as a starting point). For example: a question with `times-deployed=4`, `times-user-depth-flagged=3`, and `confidence-distribution: high=3, medium=1` is a weight-promotion candidate, but whether to act depends on whether the subject's sessions were sufficiently varied to trust the signal. That judgment happens in dialogue, not in the profile itself.

## Tension candidate shape

Element 1 also produces tension candidates. Each has:

- `left-source` (a session artefact filename or framework id)
- `right-source` (a session artefact filename or framework id)
- `tension-description` (one-line description of where the two sources diverge)
- `lenses` (the lens id(s) each side touches if applicable)

Example tension candidate in the identity category: `left-source: ikigai-v1.md`, `right-source: dharma-v1.md`, `tension-description: "stated purpose in ikigai integration lens and observed values-ranked answer in dharma imply different prioritisations"`, `lenses: [integration, values-ranked]`. The retrospective presents this in Phase 2 and asks whether it is a real tension worth surfacing in the synthesis or an artefact of partial data.

## Coverage-gap shape

Element 1 also aggregates coverage gaps across sessions. Each has:

- `framework-id`
- `lens-id`
- `sessions-missing-the-lens` (count of sessions in the category that did not touch this lens)

Coverage gaps that recur across multiple sessions are signal for a framework-definition adjustment (clarifying the lens description, refining facilitator notes about how to approach it) or for a new question that explicitly targets the lens. The retrospective surfaces these in Phase 2 and the user decides.

## History-field mandate (every mutation)

Every corpus mutation in Phase 3 records a history entry. No exceptions.

### Weight change history entry

Append to the question's detail file History section:

```
- {ISO-date}: weight changed from {old} to {new} — {reason}. Retrospective session for subject {subject-id}, category {category}. Usage signal: times-deployed={N}, times-user-depth-flagged={M}, confidence-distribution={high:X, medium:Y, low:Z}.
```

### New question history entry

On creation, write the detail file with a full History section:

```
## History

- created: {ISO-date}
- source: surfaced during retrospective for subject {subject-id}, category {category}. {Brief description of the discussion or session that produced the question.}
- weight history: [initial: {N} at {ISO-date}]
```

### Retirement history entry

Append to the detail file History section:

```
- {ISO-date}: retired — {reason}. Retrospective session for subject {subject-id}, category {category}.
```

And set the corresponding index entry's `status: retired`.

### Merge history entry

For merge operations, the surviving question's detail file carries both histories concatenated with a merge header:

```
## History

[concatenated history from retiring question with "(from merged question `{retired-id}`)" marker]
[surviving question's own history]
- {ISO-date}: merged in {retired-id} — {reason}. Retrospective session for subject {subject-id}, category {category}.
```

The retiring question's index entry is set to `status: merged-into` and its summary field names the surviving question id.

## Per-category facilitator-note rhythm

Each category has distinctive rhythm the retrospective should honour. The one-paragraph-per-category section draws from the framework files in each category; do not fabricate category guidance the framework files do not support.

- **identity** — tends to produce the richest tension material because the frameworks deliberately touch different registers (ikigai's four-circle synthesis, dharma's values-as-ranked, golden-circle's why-inverted, archetypes' aspired-vs-inhabited). Expect 2-4 tension candidates in a typical retrospective across two sessions.
- **positioning** — tends to converge more than hold tensions. Three frameworks (dunford, three-word-brief, jobs-to-be-done) pull toward a single sharpened articulation. Weight signals and new-question candidates dominate; tension candidates are rarer.
- **audience** — produces asymmetric lens-depth signals because cx-journey tends to run deeper than ideal-client or empathy-map (the user's UX/CX background is a documented affordance in discovery-audience's facilitator notes). Watch for the depth gradient across frameworks in the same category.
- **messaging** — produces the consistency-or-tension signal between positioning's three-word-brief (character: IS) and messaging's three-word-brief-voice (editorial register: SOUNDS). This is a cross-category signal but often emerges from within-messaging sessions; surface it in the synthesis's "Tensions held" section when the two three-word answers diverge sharply.

## On synthesis update (not first-run)

When the category synthesis already exists (the retrospective has run before for this subject and category), the behaviour shifts from first-write to update:

- Read the existing synthesis in full.
- Identify which prior tensions still hold, which have been resolved by subsequent sessions, and which new tensions have emerged.
- Preserve prior human-edited prose where it still holds. The retrospective proposes changes-only rather than full replacement.
- Phase 2's dialogue includes a diff-style presentation of proposed synthesis changes versus the existing file.
- On execution, apply the diff rather than overwriting the file.

This mirrors the synthesise-foundation route's "regeneration preserves prior human phrasing" discipline, scaled down for the category synthesis.

## Portability discipline

The SKILL.md ships as part of `.frameworks/discovery/` — a portable framework shared across projects. No project-specific values leak into the skill. The evaluator greps for `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app`; zero hits expected. Three-layered defence: prompt directive names the constraint, this static context file concentrates the canonical content, the evaluator's grep is the confirmatory layer.
