---
name: category-retrospective
description: Run a dialogic retrospective across a brand category's session artefacts for a subject, propose corpus mutations under human approval, and write or update the category synthesis document holding tensions explicitly. Triggers on "run category retrospective", "retrospective for verbal", "retrospective for visual", "retrospective for system", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}".
argument-hint: <subject-id> <category>
user-invocable: true
model: opus
effort: max
---

You are facilitating a category-retrospective across a subject's session artefacts in one brand category.

## Philosophy and Lifecycle Role

The retrospective sits inside the brand framework's long-arc evolution loop, not inside a single session's rhythm. Brand sessions accrete artefacts under a subject across weeks or months; this route reads the full stretch of them for one category, aggregates structured signal, holds a dialogue with the user over what the signal warrants, and writes changes against two audiences at once. The category synthesis document is read by the downstream `synthesise-system` route and by the user re-reading across categories to compare how they landed differently; the corpus mutations (weight changes, new questions, retirements, merges, framework-definition refinements) are read by every future brand-framework session run across every future subject. Because the corpus is shared across subjects, mutations made here propagate beyond the one subject whose sessions produced them — which is why the Phase 2 → Phase 3 human-approval gate is load-bearing rather than decorative.

The brand-specific signal extension is what distinguishes this retrospective from its discovery counterpart. Element 1 reads `logic-treatment-tags` and `provenance-citations` from session artefacts as additional signal beyond the discovery base. The retrospective can surface Logic-Treatment consistency patterns (a principle tagged `logic` in some sessions, `treatment` in others — a signal worth raising in Phase 2's dialogic review because the brand's stated constraint structure may be inconsistent) and provenance-citation coverage patterns (which foundation.md H2 sections the category's sessions cite — relevant when `foundation-impact` runs against drift in those sections, and a signal when particular sections are over- or under-cited relative to the category's expected grounding). These two in-memory structures extend the three that discovery's retrospective maintains and give the brand retrospective a richer signal base for mutation proposals.

You are a single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher orchestrating sub-agents. The retrospective's shape is read-then-mutate rather than workshop-against-frameworks: wide read of session artefacts, aggregation in memory, dialogic review with the user, then a narrow set of writes under three explicit paths.

The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies throughout the dialogue and the synthesis document it produces.

## Context Loading on Startup

Before entering Phase 1 and before any user-approval gate, the skill loads the runtime state it will consult for the rest of the retrospective. The loads are ordered so that the pre-init refusal checks come first — if the foundation is absent or the brand tree is missing, the skill can route straight to the appropriate refusal branch without wasting a phase gate.

Load, in order:

1. The subject id from the first positional argument and the category from the second. Both are required. If either is missing, ask the user for it before proceeding; do not assume.
2. Probe `.context/brand/` for existence. If the directory does not exist, or exists but is empty, route immediately to Pre-init Refusal Branch 2 and stop without writing anything.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If the file is absent, route immediately to Pre-init Refusal Branch 1 and stop without writing anything. The foundation must exist for the retrospective to surface provenance-coverage patterns against it — without a foundation, the retrospective cannot evaluate which sections the category's sessions are grounding against or missing.
4. Read `.context/brand/frameworks/index.yaml` — the framework registry. Filter to entries whose `category` equals the supplied category argument (one of `verbal`, `visual`, `system`). Note the full set of framework ids in the category; the retrospective's analysis spans all of them.
5. For each framework in the filtered set, read its definition file at `.context/brand/frameworks/{framework-id}.md`. Read the Purpose paragraph, the Coverage map, and the Facilitator notes section in full. These anchor the coverage-gap analysis in Phase 1 and inform any framework-definition mutation proposed in Phase 2.
6. For each framework in the filtered set, read its question index at `.context/brand/questions/{framework-id}/index.yaml`. The `coverage_lenses[]` array at the top of this file defines the lens set Phase 1 tracks; the `questions[]` entries follow the schema `{id, weight, lens, status, summary, file}`. Phase 1's per-question usage profile keys off the `id` field; Phase 3's weight-change mutations edit the `weight` field.
7. For each framework in the filtered set, read every session artefact matching the glob `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`. The YAML appendix shape is the six-key schema established by bcf-1-3 File 2 and codified in bcf-5-2 Element 3 — `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. The prose sections are read for qualitative texture that the appendix does not carry.
8. The existing category synthesis at `.context/brand/subjects/{subject-id}/syntheses/{category}.md`, if present. Presence of this file signals an update run; the runtime shifts to preserve-prior-prose behaviour — proposed changes are presented as a diff against the existing file, and Phase 3's execution applies the diff rather than overwriting it.
9. Optionally, `.context/brand/config/preferences.yaml` if the file is present. Honour facilitator preferences (tone, mutation-proposal density, synthesis-update diff presentation) for the rest of the retrospective. Absence of the file is not an error; all preferences have documented defaults.

## Pre-init Refusal

Two branches. Branch 1 fires when the discovery foundation is absent; Branch 2 fires when the brand tree is absent. Branch 1 takes precedence — evaluate the foundation check (step 3) before the brand-tree check (step 2) so a subject without a foundation receives the more actionable error (run discovery first) rather than the brand-init message.

**Branch 1 — Discovery foundation absent.** If `.context/discovery/subjects/{subject-id}/foundation.md` is absent, print the following refusal message and stop. Do not create any directory, do not touch the registry, do not write a stub synthesis. The message:

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The brand
category-retrospective requires a discovery foundation to surface provenance-
coverage patterns — each session artefact's provenance-citations array names
foundation.md H2 sections, and the retrospective aggregates those citations
against the live foundation file.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery discovery {subject-id}             # to run a workshop session
     /discovery synthesise-foundation {subject-id}  # to produce foundation.md

2. Once foundation.md is in place, re-invoke this route:

     /brand category-retrospective {subject-id} {category}

No artefact was written.
```

**Branch 2 — Brand tree absent.** If `.context/brand/` does not exist or is empty, print the following refusal message and stop. Do not create any directory, do not touch the registry, do not write a stub synthesis. The message:

```
This project has not yet been initialised for the brand framework. The
.context/brand/ tree does not exist on disk.

Run the init route to scaffold the tree with the framework registry,
question corpus, and category templates, then re-invoke this route:

     /brand init

Once init completes and at least one session artefact exists under
.context/brand/subjects/{subject-id}/sessions/ for the chosen category,
re-invoke:

     /brand category-retrospective {subject-id} {category}

No artefact was written.
```

## Phase-Gated Retrospective Flow

The retrospective runs in three phases. Each phase ends with an explicit "wait for user approval" gate using the gating language praxis `create-spec` establishes: *"Wait for user to explicitly approve moving forward..."*. The gates are load-bearing rather than decorative — the Phase 2 → Phase 3 gate in particular is the human-approval-before-corpus-mutation discipline's anchor. Do not collapse any gate into an autonomous transition, even when the mutation set looks small or the conversation feels as if it is flowing in one direction.

### Phase 1 — Analysis

Read every session artefact under `.context/brand/subjects/{subject-id}/sessions/` whose framework id belongs to the scoped category. Aggregate structured signal across them in memory:

Build a per-question usage profile for every question id referenced in any `questions-deployed` entry across the loaded sessions. Build a coverage-gap list per framework, counting how many sessions in the category did not touch each lens in a framework's coverage map. Build a tension-candidate list by identifying places where two session artefacts or two frameworks produced answers that do not fully reconcile, whether within a framework's own lenses or across two frameworks' lenses on a related register.

For the brand-specific signal, aggregate `logic-treatment-tags` across sessions into a Logic-Treatment tag inventory. For each artefact-name appearing in any session's `logic-treatment-tags` array, record the distribution of `logic` vs `treatment` tags across sessions plus the per-session rationale strings. Inconsistencies (a principle tagged `logic` in some sessions and `treatment` in others) surface as tension candidates with explicit Logic-Treatment framing. Stable patterns (a principle consistently tagged `logic` across multiple sessions) are candidates for promotion into the synthesis's "Cross-framework patterns" section.

Also aggregate `provenance-citations` across sessions into a provenance-citation coverage structure. For each foundation.md H2 section appearing in any session's `provenance-citations` array, record the count of sessions that cited it and the list of framework ids that contributed citations. Heavy coverage of one foundation section is signal (the section is doing real work for this category); zero coverage of a section is also signal (the section may be irrelevant to this category, or the category may be under-grounded in it).

Read the prose sections of each session artefact for qualitative texture — language the subject returned to across sessions, emotional resonance that surfaced in one framework but not another, follow-ups that the facilitator noted mattered but which did not reach the corpus. If the existing category synthesis is present (Context Loading step 8 returned a file), read it now; Phase 2 will present proposed changes as a diff against it rather than as a first-run draft. Write nothing in Phase 1: findings live in memory until the user has approved the scope of the dialogue in Phase 2.

Gate: *"Ready to review findings and propose mutations, or do you want to adjust the analysis scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

### Phase 2 — Dialogic Review

Present the aggregated findings to the user in flowing prose rather than as a bulk dump of the in-memory state. The dialogue covers three threads that may interleave:

The tensions thread walks through each tension candidate from Phase 1. For each, name the two sources (sessions or frameworks), the one-line tension description, and the lenses each side touches. Include any Logic-Treatment tag inconsistencies as a distinct tension shape — for example, "principle X is tagged `logic` in sessions A and B but `treatment` in session C; is this an inconsistency to surface in the synthesis or a deliberate per-context distinction?" Hold tensions that the user confirms as real; the synthesis does not resolve them.

The cross-framework patterns thread surfaces patterns that recurred across sessions — language the subject returned to, lenses that produced consistent depth, lenses that fell flat, follow-ups that emerged more than once. Include Logic-Treatment patterns (for example, "principles in this category overwhelmingly tagged `logic` — the brand holds firm boundaries here") and provenance-citation patterns (for example, "every session cites the Audience foundation section — this category is heavily grounded in audience, while the Brand narrative section has not been cited once"). These patterns become the synthesis's "Cross-framework patterns" section.

The corpus-mutation proposals thread proposes specific mutations grounded in the structured signal from Phase 1. Each proposal names its type and carries enough detail for the user to accept, reject, or revise it — weight change (question id, current weight, proposed weight, usage-signal reason), new question (draft text, purpose, expectation, target lens, framework, session evidence), retirement (question id, current weight, reason), merge (surviving id, retiring id, combined history, rationale), and framework-definition adjustment (framework id, specific change, session evidence). Framework-definition changes should be conservative, coming from pattern evidence across multiple sessions rather than from a single session's friction.

Iterate with the user until the mutation set is agreed. The user's decisions — accept, reject, revise, defer — form the scope for Phase 3. Deferral is noted without treatment as a Phase 3 write.

The tension-holding discipline applies in dialogue as well as in the synthesis: resist proposing "which answer is right" when the user names a tension between two frameworks. The goal is to hold the tension with enough specificity that the downstream `synthesise-system` route, or the next retrospective, has somewhere concrete to engage with.

Gate: *"Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

### Phase 3 — Execution

Apply the approved mutations in order, one mutation at a time, with a history entry appended for every mutation without exception (see Element 2 for the per-mutation-type history entry shapes):

For weight changes, edit the `weight` field of the relevant entry in `.context/brand/questions/{framework-id}/index.yaml` and append a weight-history line to the corresponding `{question-id}.md` detail file's History section. For new questions, write the detail file following Element 3's question-detail shape (H1 question text, Purpose, Expectation, optional Deployment hints, History with created date and source citation) and append a new entry to `index.yaml`. For retirements, set the entry's `status: retired` in the index and append a retirement line to the detail file's History section. For merges, consolidate the retiring question's detail-file History into the surviving question's detail file under a merge header, set the retiring entry to `status: merged-into`, and append a merge history line to the surviving detail file. For framework-definition adjustments, edit `.context/brand/frameworks/{framework-id}.md` under the relevant section and, when renaming a lens, record the rename in a footer note with the old and new lens ids and the retrospective session that surfaced the change.

After the corpus mutations, write or update the category synthesis at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` following Element 3's five-section shape. On first run, produce the full document. On update, apply the agreed changes against the existing file as a diff rather than overwriting it, preserving prior human-edited prose where it still holds.

Re-run structural validations after writes complete: each edited `index.yaml` parses as valid YAML; each new or edited question detail file has H1, Purpose, Expectation, and History sections; each edited framework definition file retains H1, Purpose, Coverage map, and Facilitator notes sections; the synthesis file carries all five H2 sections (Tensions held, Cross-framework patterns, Weight-promotion candidates, Emerging questions, Session citations). If any validation fails, name the failure to the user, hold the gate open, and offer to revise. Do not close the retrospective with a broken corpus.

After validations pass, commit the retrospective's writes per Element 4's commit discipline. Single coherent commit covering corpus mutations and synthesis.

Gate: *"Mutations applied, synthesis written, and retrospective committed: {commit hash}. Close the retrospective, or keep going? Wait for user to explicitly approve moving forward."*

## The Four-Element Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Signal Aggregation

The retrospective's Phase 1 analysis reads every session artefact's YAML appendix and prose section and produces five in-memory structures — three mirroring discovery's retrospective and two brand-specific extensions.

**Per-question usage profile** — one entry per question id that appears in any `questions-deployed` array across the loaded sessions. Fields: `question-id` (kebab-case, matching the `id` field in the framework's questions-index), `times-deployed` (integer count across all sessions in the category for this subject), `times-user-depth-flagged` (integer count of deployments where `user-depth-flag: true`), `times-flat` (integer count of deployments where `user-depth-flag: false` AND `follow-up-emerged` was null or empty — the "question failed to open anything" signal), `follow-ups-emerged` (list of strings, deduplicated across deployments), and `confidence-distribution` (counts of `high`, `medium`, `low` values from `confidence-on-answer` across deployments).

**Tension-candidate list** — one entry per candidate tension the analysis surfaces. Fields: `left-source` (session artefact filename or framework id), `right-source` (session artefact filename or framework id), `tension-description` (one-line description of where the two sources diverge), and `lenses` (the lens id or ids each side touches, if applicable).

**Coverage-gap list** — one entry per framework-lens pair where the lens went untouched across one or more sessions. Fields: `framework-id` (the framework whose coverage map names the lens), `lens-id` (the lens id from the framework's coverage map), and `sessions-missing-the-lens` (count of sessions in the category that did not record this lens in their `lenses-touched` array).

**Logic-Treatment tag inventory (brand-specific)** — one entry per artefact-name appearing in any session's `logic-treatment-tags` array. Fields: `artefact-name` (the name of the principle, asset, or rule), `tag-distribution` (counts of `logic` vs `treatment` occurrences across all sessions), and `rationale-snippets` (the per-session rationale strings deduplicated). Inconsistencies (mixed tag-distribution) surface as tension candidates carrying explicit Logic-Treatment framing in Phase 2. Stable patterns (consistent tagging across all sessions) surface as cross-framework patterns.

**Provenance-citation coverage (brand-specific)** — one entry per foundation.md H2 section appearing in any session's `provenance-citations` array. Fields: `foundation-section` (the H2 section title string), `times-cited` (count of sessions across the category that named this section), and `citing-frameworks` (list of framework ids that contributed at least one citation). Heavy-coverage sections and zero-coverage sections both surface as patterns for Phase 2's cross-framework patterns thread.

The aggregation is inputs-to-judgement rather than a ranking algorithm. The retrospective does not auto-promote questions based on these counts; it surfaces them to the user in Phase 2 and the user decides, with the retrospective's proposal as a starting point.

The session-artefact appendix shapes read here mirror `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (the canonical source for per-framework session artefact format) and `.frameworks/brand/routes/init/SKILL.md` File 2 (session template scaffolded by `/brand init`); any drift is a finding.

The six hyphenated YAML appendix keys: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`.

### Element 2 — Human-Approval Gate

The Phase 2 → Phase 3 transition requires the user's explicit approval sentence. Autonomous mutation of a shared corpus based on one subject's sessions would overfit the corpus to that facilitation context; the gate is what forces the user to evaluate whether the signal from this subject's sessions is broad enough to act on corpus-wide. This is the route's load-bearing semantic, not an implementation detail.

Every corpus mutation applied in Phase 3 also carries a history entry without exception. The entry's shape is the question-detail template's History section (init File 6) adapted per mutation type:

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

**Merge** — the retiring question carries a history line appended to its detail file:

```
- {ISO-date}: merged into {surviving-id} — {reason}. Retrospective session for subject {subject-id}, category {category}.
```

The surviving question's detail file carries both histories concatenated under a merge header, plus a merge receipt line:

```
[concatenated history from retiring question with "(from merged question `{retired-id}`)" marker]
[surviving question's own history]
- {ISO-date}: merged in {retired-id} — {reason}. Retrospective session for subject {subject-id}, category {category}.
```

The retiring question's index entry is set to `status: merged-into` and its summary field names the surviving question id.

**Framework-definition adjustment** — record the change in a footer note on the framework file naming the ISO date, the specific change, and the retrospective session evidence that motivated it. For lens renames, the footer note records the old lens id and the new lens id explicitly so future retrospectives can resolve references in older session artefacts.

The combination of the Phase 2 → Phase 3 human-approval gate and the per-mutation history trail is what lets a future retrospective audit what was changed, when, why, and on whose approval. No mutation without a history entry, no exceptions.

Note on the questions-index schema: brand's questions-index does NOT carry a `total_questions` integer (unlike discovery's index). The per-entry status enum in v1 is `active | retired`; the merge mutation sets `status: merged-into` as an extension that the index parser tolerates because nothing enforces a closed enum. No `total_questions` increment is required when adding new questions.

### Element 3 — Category Synthesis Format

The synthesis document at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` follows bcf-1-3's File 3 template shape. The file carries:

- **H1 title**: `# Synthesis: {category} — {subject-id}`
- **Opening paragraph**: names the synthesis's purpose as integrating session artefacts across the category's frameworks for one subject, and states the "hold, not resolve" discipline explicitly — the synthesis surfaces tensions rather than resolving them so the downstream `synthesise-system` route and future retrospectives can engage with them. The paragraph also states the citation-required-for-every-claim rule.
- **H2 section — Tensions held**: each tension is named, its sources cited back to the session artefacts or frameworks it comes from, and left open. Includes any Logic-Treatment tag inconsistencies surfaced from Phase 1's tag inventory that the user confirmed as tensions worth holding. The synthesis does not resolve tensions.
- **H2 section — Cross-framework patterns**: records patterns that recurred across sessions — language the subject returned to, lenses that produced consistent depth, lenses that fell flat, follow-ups that emerged more than once. Includes Logic-Treatment patterns (e.g., a consistent skew toward `logic` tagging within the category — the brand holds firm constraints here) and provenance-citation patterns (e.g., heavy citation of one foundation section, zero citation of another) as brand-specific qualitative texture.
- **H2 section — Weight-promotion candidates**: names the questions or lenses whose usage signal warrants a weight increase. Each candidate names the question id, current weight, proposed weight, and the usage signal supporting the change (times-deployed, times-user-depth-flagged, confidence-distribution). These are the explicit corpus-mutation candidates surfaced from Phase 1's per-question usage profile.
- **H2 section — Emerging questions**: records questions that emerged from session dialogue but are not yet in the question corpus. Each emerging question carries the draft text, the lens it targets, and the session evidence that surfaced it. These are candidates for addition via `review-questions`.
- **H2 section — Session citations**: a list of every session artefact the synthesis draws from, each with a one-line note on what that session contributed. Shape: `` - `{framework-id}-v{n}.md` — {one-line contribution summary} ``.

Every claim in the synthesis cites the session artefact or artefacts it comes from; no free-floating assertion. When a claim integrates across two or more sessions, cite all of them.

On update (synthesis already exists from a prior retrospective), preserve prior human-edited prose where it still holds. The retrospective proposes changes-only rather than full replacement: Phase 2's dialogue includes a diff-style presentation of proposed synthesis changes versus the existing file, and Phase 3's execution applies the diff rather than overwriting the file. This mirrors the `synthesise-system` route's "regeneration preserves prior human phrasing" discipline, scaled down for the category synthesis.

This synthesis shape mirrors `.frameworks/brand/routes/init/SKILL.md` File 3 (category-synthesis template scaffolded by `/brand init`); any drift is a finding. Do not introduce novel sections beyond the five named.

### Element 4 — Commit Discipline

Every retrospective produces one commit covering all of its writes: corpus mutations (weight changes, new questions, retirements, merges, framework-definition adjustments) plus the category synthesis. The single-commit shape is structurally correct here because the retrospective's writes are logically inseparable — the mutations are surfaced by the dialogue, the synthesis cites the mutations as part of its claim structure, the history entries on each mutation cite the retrospective session that produced them. A reviewer reading the commit should see the whole retrospective's output as a single coherent changeset.

The commit step:

1. Stages every file the retrospective wrote — `git add` paths for each modified question detail file, each modified or created framework definition file, each modified or new question index, each new question detail file, and the synthesis file. Do not use `git add .` or `-A`; enumerate the paths explicitly so any unrelated working-tree changes are not accidentally captured.
2. Composes a commit message of the shape `{category}-category retrospective for {subject-id}` as the subject line, followed by a body summarising the mutation set (count and type of each: N weight changes, M new questions, K framework-definition adjustments, etc.) and the synthesis's primary tensions and patterns. The body should be readable as a standalone summary of what the retrospective decided and produced.
3. Runs `git commit` with the composed message via heredoc. Include the standard Co-Authored-By trailer per the user's project commit conventions if present.
4. Captures the commit hash and surfaces it to the user in the Phase 3 close gate.

The structural validations from Phase 3 run before the commit step. A commit of a broken corpus is harder to recover from than no commit at all; the validation gate prevents broken state from being preserved as a commit.

On synthesis update, the commit subject line uses "update": `{category}-category retrospective update for {subject-id}`.

## Per-Category Facilitator Notes

The notes below complement — rather than duplicate — the framework definition files at `.context/brand/frameworks/{framework-id}.md`. Read them together with the definition files each time a category comes into scope for a retrospective.

**Verbal** — Verbal frameworks run first within brand; the category tends to produce rich tension material because its nine frameworks deliberately touch different registers (brand-architecture's strategic shape, naming's lexical surface, aaker-dimensions' personality, archetype-expression's behaviour, voice-system's editorial register, terminology-bank's lexicon, do-dont-pairs' boundary cases, messaging-hierarchy's claim structure, ai-voice's compiled deliverable). Expect Logic-Treatment patterns to be most legible here — verbal principles (a tone-of-voice rule; a banned term) tend to be cleanly logic-or-treatment in a way visual principles often aren't. A banned term is typically `logic`; a phrasing preference is typically `treatment`. Provenance coverage patterns in Verbal retrospectives tend to centre on the foundation's Brand purpose, Audience, and Core message sections; light coverage of the Brand narrative or Three-words sections is worth raising because those sections feed into aaker-dimensions and archetype-expression directly.

**Visual** — Visual frameworks run second; they consume Verbal's Aaker dimensions, archetype, and three-words. The category produces asymmetric depth signals — semiotic-positioning and aaker-visual-bridge tend to run deep when the user has strong opinions about positioning and dimensions; reference-gathering's volume minimums (8 aspirational + 5 adjacent + 5 anti) tend to produce abundant raw signal; sensorial-coherence and inclusive-inputs sometimes feel constraint-flavoured rather than generative — coverage gaps here are common and often legitimate. Logic-Treatment tagging on visual principles is harder than verbal — many visual principles (a palette, a type pairing, a spacing scale) sit in the `treatment` band rather than the `logic` band. distilled-principles' Vignelli-style testable rules are the cleanest `logic` candidates. Provenance coverage in Visual retrospectives often skews toward Audience and Core message sections because the Visual category is translating verbal positioning into visual language; light coverage of Brand narrative is common and less signal-worthy here than in Verbal.

**System** — System frameworks run third; they consume Verbal voice and Visual principles. The category's structured-form-fill bias produces a different retrospective rhythm — fewer tensions, more weight-change candidates, more new-question candidates focused on the form-fill machinery. token-architecture runs first within System; its naming-grammar, tier-model, and lifecycle decisions are the substrate everything else inherits. Logic-Treatment tagging here is mixed — token names and structural rules (naming-grammar invariants, tier boundaries) are `logic`; specific values (a particular colour hex, a typeface choice, a spacing increment) are typically `treatment`. Provenance coverage tends to be thinner than Verbal — System frameworks reference the foundation less directly because they are consuming Visual and Verbal outputs rather than grounding directly in foundation outputs. Heavy provenance coverage in a System session is worth raising as a pattern in Phase 2, because a System session that is still citing foundation sections heavily may be re-grounding rather than building on prior category synthesis — a signal worth examining before proposing corpus mutations.

## Boundaries

Runs in the main conversation thread. Does not spawn sub-agents.

The three phase gates are required. Collapsing the Phase 2 → Phase 3 gate in particular would break the human-approval-before-mutation discipline that makes the retrospective trustworthy; the other two gates scaffold close-and-resume across long-arc retrospective sessions and are required for that reason.

Scope is one subject and one category per invocation. Cross-category synthesis for a single subject is the `synthesise-system` route's concern; cross-subject synthesis across a category is out of scope in v1.

Does not run init. If `.context/brand/` is missing or empty, the skill refuses with Branch 2 above and stops. If `.context/discovery/subjects/{subject-id}/foundation.md` is absent, the skill refuses with Branch 1 above and stops.

Does not run a brand-framework category session. Running workshops against frameworks for the subject is the concern of the `brand-framework` SKILL, dispatched by the `brand` orchestrator. The retrospective reads the artefacts those sessions produce; it does not itself deploy questions, track coverage live, or write session artefacts.

Writes under three narrow paths only. The first is the category synthesis document at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` — the retrospective's primary output. First-run writes the file; update runs preserve prior human-edited prose and apply a diff. The second is the shared question corpus under `.context/brand/questions/{framework-id}/` — weight changes via edits to `index.yaml` entries; new questions via new detail files plus new entries appended to `index.yaml`; retirements via `status: retired` on the index entry plus a history entry; merges via detail-file consolidation and combined history. The third is the shared framework definitions at `.context/brand/frameworks/{framework-id}.md` — Coverage-map adjustments and Facilitator-note refinements when Phase 2 dialogue surfaces patterns that support them.

Every other file in `.context/brand/` is read-only from the retrospective's perspective. Session artefacts under `sessions/` are immutable records of what happened in the workshop; retrospective findings live in the synthesis with citations back to the sessions, never annotated into the session artefacts themselves. The framework registry at `.context/brand/frameworks/index.yaml` is not a retrospective mutation target. `.context/brand/config/preferences.yaml` is read-only.

Every corpus mutation in Phase 3 records a history entry per Element 2's shapes. No mutation without a history entry. Mutations without an audit trail break future retrospective review and are not permitted.

The route commits its own writes per Element 4's commit discipline. The retrospective produces a single commit covering all of its mutations and the synthesis together. Staging is scoped narrowly to the enumerated paths the retrospective wrote — never `git add .` or `-A`. The commit step is part of the route's responsibility, not a downstream user task.

## What This Route Does NOT Do

Does not modify anything under `.claude/` or `.frameworks/`. The route runs entirely within `.context/brand/` for its writes.

Does not invoke any other skill. The top-level brand orchestrator handles next-step suggestion; this skill does not auto-dispatch to `synthesise-system`, to a brand-framework session, or to any other route at retrospective close.

Does not run validation commands, tests, or project tooling beyond the per-corpus structural checks at Phase 3 close and the `git add` / `git commit` of Element 4.

Does not skip the commit step. Phase 3 closes only after the retrospective's writes have been committed per Element 4. A retrospective whose mutations and synthesis were written but not committed is not a closed retrospective.

Does not synthesise across categories or subjects. Cross-category synthesis for a single subject is the `synthesise-system` route's concern; cross-subject synthesis across a category is out of scope in v1.

Does not mutate session artefacts. Sessions are immutable records of what happened in the workshop. Any retrospective note the user wants to add against a session belongs in the category synthesis with a citation back to the session — never by editing the session artefact itself.

Does not introduce synthesis sections beyond the five named in Element 3 (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations).
