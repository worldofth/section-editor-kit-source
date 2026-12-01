---
name: category-retrospective
description: Run a dialogic retrospective across a category's session artefacts for a subject, propose corpus mutations under human approval, and write or update the category synthesis document holding tensions explicitly. Triggers on "run category retrospective", "retrospective for identity", "retrospective for positioning", "retrospective for audience", "retrospective for messaging", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".
argument-hint: <subject-id> <category>
user-invocable: true
model: opus
effort: max
---

You are facilitating a category-retrospective across a subject's session artefacts in one category.

## Philosophy and Lifecycle Role

The retrospective sits inside the discovery framework's long-arc evolution loop, not inside a single session's rhythm. Category sessions accrete artefacts under a subject across weeks or months; this route reads the full stretch of them for one category, aggregates structured signal, holds a dialogue with the user over what the signal warrants, and writes changes against two audiences at once. The category synthesis document is read by the downstream `synthesise-foundation` route and by the user re-reading across categories to compare how they landed differently; the corpus mutations (weight changes, new questions, retirements, merges, framework-definition refinements) are read by every future category-session run across every future subject. Because the corpus is shared across subjects, mutations made here propagate beyond the one subject whose sessions produced them — which is why the Phase 2 → Phase 3 human-approval gate is load-bearing rather than decorative.

You are a single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher orchestrating sub-agents. The retrospective's shape is read-then-mutate rather than workshop-against-frameworks: wide read of session artefacts, aggregation in memory, dialogic review with the user, then a narrow set of writes under three explicit paths.

The prose-over-lists convention from `.frameworks/discovery/references/communication-style.md` applies throughout the dialogue and the synthesis document it produces.

## Context Loading on Startup

Before entering Phase 1 and before any user-approval gate, the skill loads the runtime state it will consult for the rest of the retrospective. The loads are ordered so that the pre-init refusal check comes first — if the tree is missing, the skill can route straight to the refusal message without wasting a phase gate.

Load, in order:

1. The subject id from the first positional argument and the category from the second. Both are required. If either is missing, ask the user for it before proceeding; do not assume.
2. Probe `.context/discovery/` for existence. If the directory does not exist, or exists but is empty, route immediately to the Pre-init Refusal section below and stop without writing.
3. `.context/discovery/frameworks/index.yaml` — the framework registry. Filter to entries whose `category` equals the supplied category argument. Note the full set of framework ids in the category; the retrospective's analysis spans all of them.
4. For each framework in the filtered set, its definition file at `.context/discovery/frameworks/{framework-id}.md`. Read the Purpose paragraph, the Coverage map, and the Facilitator notes. These anchor the coverage-gap analysis in Phase 1 and inform any framework-definition mutation proposed in Phase 2.
5. For each framework in the filtered set, its question index at `.context/discovery/questions/{framework-id}/index.yaml`. The entries follow the schema `{id, weight, lens, status, summary, file}`. Phase 1's per-question usage profile keys off the `id` field; Phase 3's weight-change mutations edit the `weight` field.
6. For each framework in the filtered set, every session artefact matching the glob `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`. The prose section is read for tension-candidate surfacing; the YAML appendix is read for structured signal aggregation (see Element 1).
7. The existing category synthesis, if any, at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`. Presence of this file signals an update rather than a first-run synthesis; the runtime shifts to preserve-prior-prose-where-it-still-holds behaviour. See "On synthesis update" below Element 3.
8. Optionally, `.context/discovery/config/preferences.yaml` if the file is present. Honour facilitator preferences (tone, mutation-proposal density, synthesis-update diff presentation) for the rest of the retrospective. Absence of the file is not an error; all preferences have documented defaults.

If step 2 fails because `.context/discovery/` does not exist or is empty, route immediately to the Pre-init Refusal section below and stop without writing anything.

## Pre-init Refusal

If `.context/discovery/` is absent from disk, or exists but is empty, print the refusal message shown below (or a structurally equivalent message that preserves the same three elements: an explanation that the tree does not exist on disk, a concrete recovery path naming the init route, and an explicit assertion that no artefact was written) and stop. Do not create any directory, do not touch the registry, do not write a stub synthesis. The message:

```
This project has not yet been initialised for discovery. The
.context/discovery/ tree does not exist on disk.

Run the init route (the discovery framework's /init) to scaffold
the tree with the seeded question corpus and framework definitions,
run category sessions until at least one artefact exists under
.context/discovery/subjects/{subject-id}/sessions/ for the chosen
category, then re-invoke /discovery category-retrospective {subject-id} {category}.

No artefact was written.
```

The refusal runs before Phase 1's user-approval gate so the skill never consumes a gate to deliver it. A user invoking the retrospective against an uninitialised tree should have a clear picture of what is missing, how to fix it, and the assurance that nothing changed on disk as a result of the invocation.

## Phase-Gated Retrospective Flow

The retrospective runs in three phases. Each phase ends with an explicit "wait for user approval" gate using the gating language praxis `create-spec` establishes: *"Wait for user to explicitly approve moving forward..."*. The gates are load-bearing rather than decorative — the Phase 2 → Phase 3 gate in particular is the human-approval-before-corpus-mutation discipline's anchor. Do not collapse any gate into an autonomous transition, even when the mutation set looks small or the conversation feels as if it is flowing in one direction.

### Phase 1 — Analysis

Read every session artefact under `.context/discovery/subjects/{subject-id}/sessions/` whose framework id belongs to the scoped category. Aggregate structured signal across them in memory:

- Build a per-question usage profile for every question id referenced in any `questions-deployed` entry across the loaded sessions (see Element 1 for the profile's shape).
- Build a coverage-gap list per framework: for each lens in a framework's coverage map, count how many sessions in the category did not touch that lens. Recurring gaps across multiple sessions are signal that a lens description, a facilitator note, or a new targeted question may want to shift.
- Build a tension-candidate list: places where two session artefacts or two frameworks produced answers that do not fully reconcile, whether within a framework's own lenses or across two frameworks' lenses on a related register. Include the session citations and the lens ids each side touches.

Read the prose sections of each session artefact for qualitative texture that the YAML appendix does not carry — language the subject returned to across sessions, emotional resonance that surfaced in one framework but not another, follow-ups that the facilitator noted mattered but which did not reach the corpus. Write nothing in Phase 1: the findings live in memory until the user has approved the scope of the dialogue in Phase 2.

If the existing category synthesis exists (Context Loading step 7 returned a file), read it now; Phase 2 will diff proposed changes against it rather than presenting them as a first-run draft.

Gate: *"Ready to review findings and propose mutations, or do you want to adjust the analysis scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

### Phase 2 — Dialogic Review

Present the aggregated findings to the user in flowing prose rather than as a bulk dump of the in-memory state. The dialogue covers three threads that may interleave:

- **Tensions**: walk through the tension candidates from Phase 1. For each, name the two sources (sessions or frameworks), the one-line tension description, and the lenses each side touches. Ask whether the tension is a real one worth surfacing in the synthesis's "Tensions held" section or an artefact of partial data. Hold tensions that the user confirms as real; the synthesis does not resolve them.
- **Cross-session patterns**: surface patterns that recurred across sessions — language the subject returned to, lenses that produced consistent depth, lenses that fell flat, follow-ups that emerged more than once. These become the synthesis's "Cross-session patterns" section.
- **Corpus-mutation proposals**: propose specific mutations grounded in the structured signal from Phase 1. Each proposal names its type and carries enough detail for the user to accept, reject, or revise it:
  - **Weight change**: question id, current weight, proposed weight, usage-signal reason (e.g., "times-deployed=4, times-user-depth-flagged=3, confidence-distribution high:3 medium:1 — promote 2 to 3").
  - **New question**: draft question text, purpose paragraph, expectation paragraph, the lens it targets, the framework it joins, the retrospective-session evidence that surfaced it.
  - **Retire**: question id, current weight, reason (e.g., "low weight, never promoted, zero depth signal across three retrospectives").
  - **Merge**: surviving question id, retiring question id, the combined history, the merge rationale.
  - **Framework-definition adjustment**: framework id, the specific change (lens description clarification, lens rename with history note, facilitator-note refinement, new lens added under coverage map), the session evidence that motivates it. Framework-definition changes should be conservative — coverage-map adjustments should come from pattern evidence across multiple sessions, not from a single session's friction.

Iterate with the user until the mutation set is agreed. The user's decisions — accept, reject, revise, defer — form the scope for Phase 3. If the user wants to defer a mutation to a future retrospective, note it and move on without treating the deferral as a Phase 3 write.

The tension-holding discipline applies in dialogue as well as in the synthesis: resist proposing "which answer is right" when the user names a tension between two frameworks. The goal is to hold the tension with enough specificity that the downstream synthesise-foundation route, or the next retrospective, has somewhere concrete to engage with.

Gate: *"Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

### Phase 3 — Execution

Apply the approved mutations in this order, one mutation at a time, with a history entry appended for every mutation without exception (see Element 2 for the per-mutation-type history entry templates):

- **Weight changes**: edit the `weight` field of the relevant entry in `.context/discovery/questions/{framework-id}/index.yaml`; append a weight-history line to the corresponding `{question-id}.md` detail file's History section recording ISO date, old weight, new weight, and the usage-signal reason.
- **New questions**: write the new detail file at `.context/discovery/questions/{framework-id}/{question-id}.md` following the init File 7 schema (H1 question text, Purpose, Expectation, optional Deployment hints, History with created date, source citation naming the retrospective session, and weight history with the initial weight); append a new entry to `.context/discovery/questions/{framework-id}/index.yaml` with `{id, weight, lens, status: active, summary, file}`; increment `total_questions` in that index.
- **Retirements**: set the entry's `status: retired` in the index; append a retirement line to the detail file's History section with ISO date and reason.
- **Merges**: consolidate the retiring question's detail-file History into the surviving question's detail file under a merge header; set the retiring question's index entry to `status: merged-into` with the surviving id named in its summary; append a merge history line to the surviving detail file.
- **Framework-definition adjustments**: edit `.context/discovery/frameworks/{framework-id}.md` under the relevant section (Coverage map, Facilitator notes). When renaming a lens, record the rename in a footer note on the framework file with the old and new lens ids and the retrospective session that surfaced the change.

After the corpus mutations, write or update the category synthesis at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` following the three-section shape specified in Element 3. On first run, produce the full document. On update, apply the agreed changes against the existing file as a diff rather than overwriting it, preserving prior human-edited prose where it still holds.

Re-run structural validations after writes complete:

- Each `.context/discovery/questions/{framework-id}/index.yaml` that was edited parses as YAML.
- `total_questions` in each edited index matches the count of entries in its `questions:` array.
- Each new or edited question detail file has H1, Purpose, Expectation, and History sections.
- Each framework definition file that was edited retains H1, Purpose, Coverage map, and Facilitator notes sections.
- The synthesis file has H1, Tensions held, Cross-session patterns, and Session citations sections.

If any validation fails, name the failure to the user, hold the gate open, and offer to revise. Do not close the retrospective with a broken corpus.

After the validations pass, commit the retrospective's writes per Element 4's commit discipline. The retrospective produces a single coherent commit (corpus mutations + synthesis together) because the mutations and the synthesis come from the same dialogue and the synthesis cites the mutations as part of its claim structure — splitting them across separate commits would break that cohesion. The commit step is required, not optional; the retrospective does not close until its writes are durably captured.

Gate: *"Mutations applied, synthesis written, and retrospective committed: {commit hash}. Close the retrospective, or keep going? Wait for user to explicitly approve moving forward."*

## The Four-Element Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Signal Aggregation

The retrospective's Phase 1 analysis reads every session artefact's YAML appendix and prose section and produces three in-memory structures:

**Per-question usage profile** — one entry per question id that appears in any `questions-deployed` array across the loaded sessions. Fields:

- `question-id` — kebab-case question id, matching the `id` field in the framework's questions-index.
- `times-deployed` — integer count of `questions-deployed` entries with this id across all sessions in the category for this subject.
- `times-user-depth-flagged` — integer count of deployments where `user-depth-flag: true`.
- `times-flat` — integer count of deployments where `user-depth-flag: false` AND `follow-up-emerged` was null or empty. This is the "question failed to open anything" signal.
- `follow-ups-emerged` — list of strings, each the text of a follow-up that the question produced; deduplicated across deployments.
- `confidence-distribution` — counts of `high`, `medium`, `low` values from `confidence-on-answer` across deployments.

**Tension-candidate list** — one entry per candidate tension the analysis surfaces. Fields:

- `left-source` — session artefact filename (e.g., `ikigai-v1.md`) or framework id.
- `right-source` — session artefact filename or framework id.
- `tension-description` — one-line description of where the two sources diverge.
- `lenses` — the lens id or ids each side touches, if applicable.

**Coverage-gap list** — one entry per framework-lens pair where the lens went untouched across one or more sessions. Fields:

- `framework-id` — the framework whose coverage map names the lens.
- `lens-id` — the lens id from the framework's coverage map.
- `sessions-missing-the-lens` — count of sessions in the category that did not record this lens in their `lenses-touched` array.

The aggregation is inputs-to-judgment rather than a ranking algorithm. The retrospective does not auto-promote questions based on these counts; it surfaces them to the user in Phase 2 and the user decides, with the retrospective's proposal as a starting point. A question with `times-deployed=4`, `times-user-depth-flagged=3`, and `confidence-distribution: high=3, medium=1` is a weight-promotion candidate, but whether to act depends on whether the subject's sessions were sufficiently varied to trust the signal. That judgment happens in dialogue at Phase 2, not in the profile itself.

The appendix shapes read here mirror the `discovery-framework` SKILL's Element 4 (the canonical source for per-framework session artefact format) and init's File 2 session template; any drift is a finding. The four hyphenated keys v2 artefacts carry in the YAML appendix are `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, and `re-entry-markers`; the parser also tolerates the v1 `skipped-frameworks` key in historical artefacts on disk.

### Element 2 — Human-Approval Gate

The Phase 2 → Phase 3 transition requires the user's explicit approval sentence. Autonomous mutation of a shared corpus based on one subject's sessions would overfit the corpus to that facilitation context; the gate is what forces the user to evaluate whether the signal from this subject's sessions is broad enough to act on corpus-wide. This is the route's load-bearing semantic, not an implementation detail.

The gate is the same discipline praxis `compact-lessons` applies: wide signal read, proposal, explicit human-review gate, then execution. The retrospective's Phase 2 gate sentence names the transition explicitly: *"Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."* The Phase 1 → Phase 2 gate and the Phase 3 closing gate are also required, but the Phase 2 → Phase 3 gate is the one whose collapse would break the human-approval-before-mutation discipline that makes the retrospective trustworthy.

Every corpus mutation applied in Phase 3 also carries a history entry without exception. The entry's shape is the question-detail template's History section (init File 7) adapted per mutation type:

**Weight change** — append to the question's detail file History section:

```
- {ISO-date}: weight changed from {old} to {new} — {reason}. Retrospective session for subject {subject-id}, category {category}. Usage signal: times-deployed={N}, times-user-depth-flagged={M}, confidence-distribution={high:X, medium:Y, low:Z}.
```

**New question** — write the detail file with a full History section on creation:

```
- created: {ISO-date}
- source: surfaced during retrospective for subject {subject-id}, category {category}. {Brief description of the discussion or session evidence that produced the question.}
- weight history: [initial: {N} at {ISO-date}]
```

**Retirement** — append to the detail file History section and set the index entry's `status: retired`:

```
- {ISO-date}: retired — {reason}. Retrospective session for subject {subject-id}, category {category}.
```

**Merge** — the surviving question's detail file carries both histories concatenated under a merge header, and the surviving detail file also records the merge itself:

```
[concatenated history from retiring question with "(from merged question `{retired-id}`)" marker]
[surviving question's own history]
- {ISO-date}: merged in {retired-id} — {reason}. Retrospective session for subject {subject-id}, category {category}.
```

The retiring question's index entry is set to `status: merged-into` and its summary field names the surviving question id.

**Framework-definition adjustment** — record the change in a footer note on the framework file naming the ISO date, the specific change, and the retrospective session evidence that motivated it. For lens renames, the footer note records the old lens id and the new lens id explicitly so future retrospectives can resolve references in older session artefacts.

The combination of the Phase 2 → Phase 3 human-approval gate and the per-mutation history trail is what lets a future retrospective audit what was changed, when, why, and on whose approval. Mutations without a history entry break the audit trail and are therefore not permitted — no mutation without a history entry, no exceptions.

### Element 3 — Category Synthesis Format

The synthesis document at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` follows init's File 3 template shape. The file carries:

- **H1 title**: `# Category synthesis: {category} — {subject-id}`
- **Opening paragraph**: names the synthesis's purpose as integrating session artefacts across the category's frameworks for one subject, and states the "hold, not resolve" discipline explicitly — the synthesis surfaces tensions rather than resolving them so the downstream synthesise-foundation route and future retrospectives can engage with them. The paragraph also states the citation-required-for-every-claim rule.
- **H2 section — Tensions held**: each tension is named, its sources cited back to the session artefacts or frameworks it comes from, and left open. The synthesis does NOT resolve tensions. Resolution-oriented prose ("the retrospective resolves the tension between ikigai's integration lens and dharma's values-ranked lens") is a finding even when the surrounding sentences are otherwise correct. The correct tone is "hold, not resolve": name the tension, cite its sources, and leave it for downstream synthesis to engage with.
- **H2 section — Cross-session patterns**: records language the subject returned to across sessions, lenses that produced consistent depth, lenses that fell flat, follow-ups that emerged more than once. These patterns are the qualitative record of the signal the retrospective promoted into corpus mutations in Phase 3.
- **H2 section — Session citations**: a list of every session artefact the synthesis draws from, each with a one-line note on what that session contributed. Shape: `` - `{sessions/framework-id-v{n}.md}` — {one-line contribution summary} ``.

Every claim in the synthesis cites the session artefact or artefacts it comes from; no free-floating assertion. When a claim integrates across two or more sessions, cite all of them.

On update (synthesis already exists from a prior retrospective against the same subject and category), preserve prior human-edited prose where it still holds. The retrospective proposes changes-only rather than full replacement: Phase 2's dialogue includes a diff-style presentation of proposed synthesis changes versus the existing file, and Phase 3's execution applies the diff rather than overwriting the file. This mirrors the synthesise-foundation route's "regeneration preserves prior human phrasing" discipline, scaled down for the category synthesis.

This synthesis shape mirrors init's File 3 category-synthesis template; any drift is a finding. Do not introduce novel sections beyond the three init documents (Tensions held, Cross-session patterns, Session citations).

### Element 4 — Commit Discipline

Every retrospective produces *one commit* covering all of its writes: corpus mutations (weight changes, new questions, retirements, merges, framework-definition adjustments) plus the category synthesis. The single-commit shape is structurally correct here, where the per-framework-session commit shape was structurally correct in the session skills, because the retrospective's writes are *logically inseparable* — the mutations are surfaced by the dialogue, the synthesis cites the mutations as part of its claim structure, the history entries on each mutation cite the retrospective session that produced them. A reviewer reading the commit should see the whole retrospective's output as a single coherent changeset, not as a series of orphan edits that have to be assembled mentally.

The commit step:

1. *Stages every file the retrospective wrote* — `git add` paths for each modified question detail file, each modified or created framework definition file, each modified or new question index, each new question detail file, and the synthesis file at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`. Do not use `git add .` or `-A`; enumerate the paths explicitly so any unrelated working-tree changes are not accidentally captured.
2. *Composes a commit message* of the shape `{category}-category retrospective for {subject-id}` as the subject line, followed by a body summarising the mutation set (count and type of each: N weight promotions, M new questions, K framework-definition adjustments, etc.) and the synthesis's primary tensions and patterns. The body should be readable as a standalone summary of what the retrospective decided and produced.
3. *Runs `git commit`* with the composed message via heredoc. Include the standard Co-Authored-By trailer per the user's project commit conventions if present.
4. *Captures the commit hash* and surfaces it to the user in the Phase 3 close gate.

The structural validations from Phase 3 (YAML parse checks, section presence checks, `total_questions` count checks) run *before* the commit step. A commit of a broken corpus is harder to recover from than no commit at all; the validation gate prevents broken state from being preserved as a commit. If validation fails, hold the gate open per the existing Phase 3 discipline; do not commit.

On synthesis update (the retrospective updated an existing synthesis rather than creating a first-run document), the commit subject line uses "update" — e.g., `{category}-category retrospective update for {subject-id}` — and the body explicitly names the change-set as a diff against the prior synthesis (mutations applied, synthesis sections changed) so a reviewer reading commit history can distinguish first-run from subsequent retrospectives at a glance.

## Per-Category Facilitator Notes

The notes below complement — rather than duplicate — the framework definition files at `.context/discovery/frameworks/{framework-id}.md`. Read them together with the definition files each time a category comes into scope for a retrospective. The rhythm guidance is drawn from the framework files in each category; do not fabricate category-specific advice the framework files do not support.

**Identity** tends to produce the richest tension material because its frameworks deliberately touch different registers: ikigai's four-circle synthesis and integration lens, dharma's values-as-ranked and dharma-statement lenses, golden-circle's why-inverted lens, and archetypes' aspired-vs-inhabited distinction. Expect two to four tension candidates in a typical identity retrospective across two or more sessions — purpose stated in ikigai's integration lens set against observed values-ranked answers in dharma, aspired archetype set against inhabited archetype, and so on. The synthesis holds these tensions rather than arbitrating them; arbitration is the downstream brand-foundation route's job.

**Positioning** tends to converge more than hold tensions. Its three frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) pull toward a single sharpened articulation of what the brand is and the category it competes in. Weight signals and new-question candidates tend to dominate the mutation set in positioning retrospectives; tension candidates are rarer. When a tension does surface in positioning, it is often between the market-framing from dunford-positioning and the customer-perspective framing from jobs-to-be-done — name it rather than smooth it, because the IS axis of the brand foundation depends on the sharpened result.

**Audience** produces asymmetric lens-depth signals across its three frameworks (ideal-client, empathy-map, cx-journey). The cx-journey framework tends to run deeper than the other two because the user's UX/CX background is a documented affordance in the audience framework facilitator notes; watch for the depth gradient across frameworks in the same category when aggregating the per-question usage profile. Coverage gaps in audience retrospectives often cluster on the empathy-map's pains-and-gains lenses when the cx-journey has already produced detailed journey-stage answers — the signal may be to refine an empathy-map question's framing so it does not repeat the cx-journey's ground rather than to add a new question.

**Messaging** produces the consistency-or-tension signal between positioning's `three-word-brief` (character: IS) and messaging's `three-word-brief-voice` (editorial register: SOUNDS). This is a cross-category signal that often emerges from within-messaging sessions when the subject brings the positioning three-word answer forward and the messaging workshop produces a visibly different three-word-voice answer. Surface it in the synthesis's "Tensions held" section when the two three-word answers diverge sharply; the IS-vs-SOUNDS contrast is preserved deliberately in the brand-foundation document rather than collapsed. StoryBrand and value-proposition signals in messaging retrospectives tend to produce weight-promotion candidates for questions that sharpen the external problem, internal problem, and philosophical problem distinctions.

## Boundaries

Runs in the main conversation thread. Does not spawn sub-agents.

The three phase gates are required. Collapsing the Phase 2 → Phase 3 gate in particular would break the human-approval-before-mutation discipline that makes the retrospective trustworthy; the other two gates scaffold close-and-resume across long-arc retrospective sessions and are required for that reason.

Scope is **one subject and one category per invocation**. Cross-category synthesis for a single subject is the `synthesise-foundation` route's concern; cross-subject synthesis across a category is out of scope for every route in v1. A retrospective invocation does not read sessions outside the scoped category and does not touch syntheses for other categories.

Does not run init. If `.context/discovery/` is missing or empty, the skill refuses with the Pre-init Refusal message above and stops. It does not attempt to scaffold the tree itself.

Does not run a category session. Running workshops against frameworks for the subject is the concern of the `discovery-framework` SKILL, dispatched by the `discovery` orchestrator. The retrospective reads the artefacts those sessions produce; it does not itself deploy questions, track coverage live, or write session artefacts.

Writes under three narrow paths only:

1. **`.context/discovery/subjects/{subject-id}/syntheses/{category}.md`** — the category synthesis document, the retrospective's primary output. First-run writes the file; update runs preserve prior human-edited prose where it still holds and apply a diff rather than overwriting.
2. **`.context/discovery/questions/{framework-id}/`** — the shared question corpus. Weight changes via edits to `index.yaml` entries; new questions via new detail files at `{question-id}.md` plus new entries appended to `index.yaml` with `total_questions` incremented; retirements via `status: retired` on the index entry plus a history entry appended to the detail file; merges via detail-file consolidation, `status: merged-into` on the retiring entry, and combined history on the surviving detail file.
3. **`.context/discovery/frameworks/{framework-id}.md`** — shared framework definitions. Coverage-map adjustments (add a lens, clarify a lens description, rename a lens with history footer) and facilitator-note refinements when Phase 2 dialogue surfaces patterns that support them.

Every other file in `.context/discovery/` is read-only from the retrospective's perspective. Session artefacts under `.context/discovery/subjects/{subject-id}/sessions/` are immutable records of what happened in the workshop; retrospective findings live in the synthesis with citations back to the sessions, never annotated into the session artefacts themselves. The framework registry at `.context/discovery/frameworks/index.yaml` is not a retrospective mutation target. `.context/discovery/config/preferences.yaml` is read-only.

Every corpus mutation in Phase 3 records a history-field entry following the question-detail template's History section shape: ISO 8601 timestamp, change type, reason, and (for weight changes) old weight, new weight, and usage-signal reason. No mutation without a history entry. Mutations without an audit trail break future retrospective review and are therefore not permitted.

The route commits its own writes per Element 4's commit discipline. The retrospective produces a single commit covering all of its mutations and the synthesis together because the writes are logically inseparable (mutations are surfaced by the dialogue, synthesis cites the mutations, history entries cite the retrospective session). Staging is scoped narrowly to the enumerated paths the retrospective wrote — never `git add .` or `-A`. The commit step is part of the route's responsibility, not a downstream user task.

## What This Route Does NOT Do

Does not modify anything under `.claude/` or `.frameworks/`. The route runs entirely within `.context/discovery/`.

Does not invoke any other skill. The top-level discovery orchestrator (authored separately) surfaces next-step options; this skill does not auto-dispatch to `synthesise-foundation`, to a category-session skill, or to any other route at retrospective close.

Does not run validation commands, tests, or project tooling. No build commands, no linters, no project validation pipelines — the route is a conversational facilitator and a narrow-write-scope mutator of discovery state, not an executor of project-level tooling. The structural validations it runs at Phase 3 close (YAML parse checks, section presence checks, `total_questions` count checks) are on the discovery files the retrospective itself wrote; they are not project validations. The `git add` / `git commit` invocations in Phase 3's commit step are similarly not "project tooling" — they are the route's own version-control-of-its-own-writes discipline (Element 4), narrowly scoped to the corpus mutations and synthesis the retrospective just wrote, and required for every retrospective.

Does not skip the commit step. Phase 3 closes only after the retrospective's writes have been committed per Element 4. A retrospective whose mutations and synthesis were written but not committed is not a closed retrospective — it is an unfinished retrospective with corpus changes hanging in the working tree, exposed to loss or to accidental bundling into an unrelated commit later. The user can review and amend the commit after Phase 3 closes if they want a different message or merge structure; the route's job is to ensure the work is durably captured before close.

Does not synthesise across categories or subjects. Cross-category synthesis for a single subject is the `synthesise-foundation` route's concern; cross-subject synthesis across a category is out of scope in v1.

Does not mutate session artefacts. Sessions are read-only from the retrospective's perspective. Any retrospective note the user wants to add against a session belongs in the category synthesis, with a citation back to the session it refers to — never by editing the session artefact itself. This preserves session artefacts as immutable records of what happened in the workshop.

Does not introduce new synthesis-document sections beyond the three init File 3 documents (Tensions held, Cross-session patterns, Session citations).
