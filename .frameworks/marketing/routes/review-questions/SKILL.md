---
name: review-questions
description: Run deliberate corpus work against the marketing question corpus — add a new question, update an existing question, or retire or merge questions — under an explicit human-approval gate before any mutation lands. Triggers on "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work".
argument-hint: <operation> <framework-id> [question-id]
user-invocable: true
model: opus
effort: max
---

You are facilitating a deliberate corpus-work operation against the marketing question corpus.

## Philosophy and Lifecycle Role

The review-questions route is the deliberate-manual counterpart to `category-retrospective`. Both mutate the shared question corpus and the shared framework definitions; the retrospective acts on evidence aggregated from session artefacts for a specific subject and cycle, while review-questions acts on the user's direct decisions — a question the user spotted in the wild, a weight the user wants to adjust based on facilitation experience, a redundancy the user identified from outside the session rhythm. The retrospective is evidence-driven; review-questions is intention-driven.

Unlike every other marketing skill, review-questions has **no subject**. It operates against the shared corpus at `.context/marketing/questions/{framework-id}/` and the shared framework definitions at `.context/marketing/frameworks/{framework-id}.md`. The absence of subject scope is the defining difference between this route and every other marketing skill. Mutations land corpus-wide — they affect every future session for every subject and every cycle — which is precisely why the human-approval gate before each mutation-target phase is load-bearing rather than decorative.

You are a single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher orchestrating sub-agents. One invocation runs one operation. The argument shape fixes the operation at invocation time; there is no mid-flow operation switch.

The prose-over-lists convention from `.frameworks/marketing/references/communication-style.md` applies throughout the dialogue.

## Context Loading on Startup

Before entering the first phase and before any user-approval gate, load runtime state in this order:

1. Read the operation and framework-id from positional arguments. The operation is one of `add`, `update`, `retire`, `merge`. The framework-id is required for every operation. For `update`, `retire`, and `merge`, the question-id is also required. If the operation is missing or invalid, surface a clear error naming the valid operations and stop — do not prompt mid-flow for the operation choice. If the framework-id is missing, surface a clear error and stop.
2. Probe `.context/marketing/` for existence. If the directory does not exist or exists but is empty, route immediately to the Pre-init Refusal section below and stop without writing anything.
3. Unlike sibling marketing routes (orchestrator, runner, retrospective), review-questions does NOT check for the discovery foundation because it operates without a subject id. The check would be malformed — there is no subject whose foundation could be probed. There is no foundation-existence check at this surface; skip this step entirely.
4. Read `.context/marketing/frameworks/index.yaml` to confirm the framework-id is valid. If the id does not appear in the registry's `frameworks` array, surface an error naming the invalid id and stop. The marketing registry enumerates 17 frameworks across six categories — situation-objectives (5), strategy (4), channel-plans (1, repeatable), content-system (4), campaigns (1, repeatable), and measurement (2) — and the route works for any of them.
5. Read the framework's definition file at `.context/marketing/frameworks/{framework-id}.md`. The coverage map informs lens selection for the `add` operation and the cross-file consistency check for lens operations.
6. Read the framework's question index at `.context/marketing/questions/{framework-id}/index.yaml`. The entries follow the schema `{id, weight, lens, status, summary, file}`.
7. For `update`, `retire`, and `merge` operations, read the specific question detail file at `.context/marketing/questions/{framework-id}/{question-id}.md`. If the file does not exist, surface an error and stop.
8. For a `merge` operation, the surviving question's id is prompted for in Phase 1 of the merge operation; once provided, read its detail file as well.
9. Optionally, read `.context/marketing/config/preferences.yaml` if the file is present. Honour facilitator preferences for the rest of the operation. Absence of the file is not an error; all preferences have documented defaults.

If step 2 fails because `.context/marketing/` does not exist or is empty, route immediately to the Pre-init Refusal section below and stop without writing anything.

## Pre-init Refusal

Unlike the orchestrator, runner, and retrospective routes, review-questions has only one refusal branch because it operates without a subject id. The foundation refusal does not apply at this surface.

**Branch — Marketing tree absent.** If `.context/marketing/` does not exist or is empty, print the refusal message shown below (or a structurally equivalent message that preserves the same three elements: an explanation that the tree does not exist on disk, a concrete recovery path naming the init route and the re-invocation form, and an explicit assertion that no artefact was written) and stop. Do not create any directory, do not touch the registry, do not write a stub file. The message:

```
This project has not yet been initialised for the marketing framework. The
.context/marketing/ tree does not exist on disk.

Run the init route to scaffold the tree with the framework registry,
question corpora, and category templates, then re-invoke:

  /marketing init

Once init completes, re-invoke:

  /marketing review-questions {operation} {framework-id} [question-id]

No artefact was written.
```

The refusal runs before Phase 1's user-approval gate so the skill never consumes a gate to deliver it.

## The Three Operations

The heart of this route. Each operation runs in four phases. Gate sentences use the canonical praxis form: *"Wait for user to explicitly approve moving forward, then proceed to Phase N."* Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction.

### Operation 1 — Add new question

The user proposes a question the corpus does not yet have. The skill helps refine text, purpose, expectation, and lens, then writes a new detail file and registers it in the framework's index.

**Phase 1 — Load and propose**

The user proposes the question: its text, approximate purpose, and the lens it targets. The skill reads the framework's coverage map (already loaded at startup) and its questions index to orient the proposal in the existing corpus.

Present to the user:

- **Draft text** — the question as the user stated it, with any obvious grammatical smoothing (do not change meaning)
- **Proposed purpose** — a one-sentence statement of what the question opens and why it belongs in this framework rather than another
- **Proposed expectation** — a one-sentence description of what a generative answer looks like and what a deflective answer looks like
- **Proposed lens** — drawn from the framework's `coverage-lenses` list in the questions index; name the lens and the one-line lens description from the coverage map
- **Proposed initial weight** — default 2 (a question that has been considered and placed deliberately in the corpus, but has not yet been validated by deployment); downgrade to 1 if the question is novel to this framework and the user wants to flag it as experimental
- **Proposed id** — kebab-case derived from the question text (e.g., `what-does-success-look-like` for "What does success look like?")

Gate: *"Ready to refine the proposal, or does this land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

**Phase 2 — Refine via dialogue**

Iterate on the four fields — text, purpose, expectation, lens — with the user. The target shape is the question-detail template (init's File 6): H1 question text, `## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`. Refine each field until the user is satisfied that the question will behave as intended in a session.

For text refinements, push the user to read the question aloud. A question that does not sound natural when spoken will not land in a session, no matter how well it reads. If the text survives a read-aloud, it is ready.

For lens selection, if the user's proposed lens does not appear in the framework's `coverage-lenses` list, surface it as a consistency error: either the user is assigning to a non-existent lens (a bug), or the coverage map needs updating first (which would require a separate update operation against the framework-detail file before this add operation proceeds).

Gate: *"Ready to apply the proposal to the corpus, or do you want to revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

**Phase 3 — Execute**

Apply the mutation:

1. Write the new question detail file at `.context/marketing/questions/{framework-id}/{question-id}.md` using the init File 6 schema:
   - H1 heading = the question text as finalised in Phase 2
   - `## Purpose` — the refined purpose paragraph
   - `## Expectation` — the refined expectation paragraph
   - `## Deployment hints` — include only if the Phase 2 dialogue produced concrete deployment guidance; omit otherwise
   - `## History` — a full History section with the following entries:
     ```
     - created: {ISO-date}
     - source: deliberate corpus work by user via review-questions. Initial weight: {N}.
     - weight history: [initial: {N} at {ISO-date}]
     ```

2. Append a new entry to the framework's `index.yaml` under the `questions:` array:
   ```yaml
   - id: {question-id}
     weight: {N}
     lens: {lens-id}
     status: active
     summary: "{one-line summary of the question}"
     file: {question-id}.md
   ```

   Note: marketing's questions-index does NOT carry a `total_questions` integer. Do not attempt to increment a `total_questions` count unless the live File 5 schema has been extended to include one — confirm at runtime against the live questions-index file.

3. Re-run structural validation:
   - The questions index parses as YAML
   - The new detail file is non-empty and has H1, Purpose, Expectation, and History sections present

If any validation fails, name the failure to the user, hold the gate open, and offer to revise before closing.

Gate: *"New question added. Anything else to adjust, or close? Wait for user to explicitly approve moving forward."*

**Phase 4 — Close**

Present a mutation summary covering the path of the new detail file written, the question's id, weight, and lens as registered in the index, and the history entry that was recorded (ISO date, source, initial weight).

Close the operation. If the user wants to add another question, they re-invoke `/marketing review-questions add {framework-id}` as a separate invocation — that invocation runs its own four phases with its own gate and its own history entry.

Gate: *"New question added. Anything else to adjust, or close? Wait for user to explicitly approve moving forward."*

---

### Operation 2 — Update existing question

The user adjusts one or more fields of an existing question: text, purpose, expectation, lens, weight, or status. The change is recorded in the question's History section.

**Phase 1 — Load and propose**

Read the existing question's detail file and index entry (already loaded at startup). Present the current state in full: H1 question text, `## Purpose` content, `## Expectation` content, `## Deployment hints` content if present, index entry covering weight, lens, status, and summary, and the full History trail.

Then ask the user: which field or fields do they want to update, and what is the proposed change? If the user proposes multiple fields, handle them as a single update operation — each field change gets its own line in the history entry, but all land in one Phase 3 execution.

Gate: *"Ready to dialogue about the update, or does the proposal land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

**Phase 2 — Dialogue**

Iterate on the proposed change. The load-bearing distinction for Phase 2 is **clarification vs drift**:

Clarification preserves the question's intent and sharpens its expression — the edit makes the text cleaner, the purpose more precise, the expectation less ambiguous. The question is still asking the same thing; the corpus's intent is preserved. Drift is a different question wearing the mask of clarification — the edit changes what the question is actually asking, which is the same as retiring the old question and adding a new one. Drift should be authored as a new-question add operation plus a retirement of the old, not rolled into an update.

Drift wears the mask of clarification more often than not. The facilitator's job is to name drift when it happens and propose the add + retire pattern rather than allowing an update to carry a semantically different question into the corpus under the old question's identity. For example, a channel-plan question rephrased in a way that shifts it from a reach lens to a convert lens is drift, not clarification — the two lenses ask fundamentally different things of the answer, and the rephrase changes the corpus's coverage rather than sharpening it.

For weight changes, discuss the signal behind the change: how many sessions the user has deployed this question across, what was wrong about the old weight, and whether the change is a promotion (the question has proven itself) or a demotion (the question has repeatedly underperformed).

For lens reassignments, check that the new lens appears in the framework's `coverage-lenses` list. If not, surface the inconsistency as described in Operation 1 Phase 2 above.

For lens renames — where the user wants to rename the lens itself, not just reassign this question to a different existing lens — name the full cross-file sweep required: the questions index's `coverage-lenses` list, every question entry's `lens:` field, and the framework-detail's `## Coverage map` bullet. The user should understand the scope before approving.

Gate: *"Ready to apply the update, or revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

**Phase 3 — Execute**

Apply the edit to the detail file and/or index entry as agreed in Phase 2. Then append a history entry to the detail file's `## History` section. The history entry names the ISO date, the change type, and the reason. One line per field changed:

```
- {ISO-date}: weight changed from {old} to {new} — {reason}. Deliberate corpus work by user via review-questions.
- {ISO-date}: text edited — {reason}. Deliberate corpus work by user via review-questions.
- {ISO-date}: purpose edited — {reason}. Deliberate corpus work by user via review-questions.
- {ISO-date}: expectation edited — {reason}. Deliberate corpus work by user via review-questions.
- {ISO-date}: lens reassigned from {old-lens} to {new-lens} — {reason}. Deliberate corpus work by user via review-questions.
```

Use the line form that matches the field(s) changed. If the weight changes, also update the `weight:` field in the index entry. If the lens changes, also update the `lens:` field in the index entry. If the summary should change because the question text changed, update the `summary:` field in the index entry.

For a lens rename (full cross-file sweep): sweep across the `coverage-lenses` list in the index, every question entry's `lens:` field, and the `## Coverage map` bullet in the framework-detail file. Record the rename as a footer note on the framework-detail file: ISO date, old lens id, new lens id, and reason.

Re-run structural validation after all edits: the questions index parses as YAML, and the edited detail file has H1, Purpose, Expectation, and History sections present.

If any validation fails, name the failure, hold the gate open, and offer to revise.

Gate: *"Update applied. Anything else, or close? Wait for user to explicitly approve moving forward."*

**Phase 4 — Close**

Present a mutation summary covering the question id and the field(s) changed, the history entry that was appended (verbatim or close paraphrase), and any index entry fields that changed as a consequence.

Gate: *"Update applied. Anything else, or close? Wait for user to explicitly approve moving forward."*

---

### Operation 3 — Retire or merge question(s)

The user retires a question (sets its `status: retired`) or merges two questions into a surviving question (with combined history). Retired and merged questions stay on disk — their detail files and index entries are preserved so future retrospectives can still read their history.

**Phase 1 — Load and propose**

Read the target question's detail file and index entry (already loaded at startup). Present the current state in full: text, purpose, expectation, weight, lens, status, and history trail.

Ask the user: is this a **retire** or a **merge** operation?

For retire, the user names the reason. Common retirement reasons include low weight that was never promoted after multiple retrospectives, being superseded by a sharper sibling question, redundancy with another question in the same corpus, or no longer being relevant to the framework's scope.

For merge, the user names the surviving question and the rationale. At this point, prompt for the surviving question's id — the merge operation inherently involves two question ids and the argument shape encodes only one. Once the user provides it, load the surviving question's detail file and present its current state alongside the retiring question's state.

Gate: *"Ready to dialogue about the retirement/merge, or does the proposal land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

**Phase 2 — Dialogue**

Confirm the scope and the rationale.

For retire, confirm that the retirement reason is well-grounded. If the question has a weight of 3 or higher, probe whether the weight reflects recent validated deployment signal or was set earlier and never revisited — a high-weight question should not be retired without deliberate re-evaluation.

For merge, verify that the surviving question's text, purpose, and expectation actually cover what the retiring question was asking. If they do not, the merge target is wrong — either choose a different surviving question, or consider updating the surviving question first (which would be a separate update operation, not bundled into this merge). The merge operation does not bundle an update-then-merge in a single invocation.

Name the anti-pattern explicitly: **retirement is not deletion**. Retired questions stay on disk with their history intact. The detail file is preserved. The index entry remains, with `status: retired`. Future retrospectives read retired questions to understand the corpus's evolution. Retirement is a status transition, not an erasure.

As the content-system quartet's boundaries settle over cycles — the first-cycle merge watch-item the spec's A2 assumption row flagged — merge candidates arise for this category more often than others; preserve the lineage carefully so the history remains the audit trail for how the quartet's boundaries actually settled.

Gate: *"Ready to apply the retirement/merge, or revise? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

**Phase 3 — Execute**

For **retire**:

1. Set the index entry's `status: retired` in the framework's `questions/{framework-id}/index.yaml`.
2. Append a history entry to the detail file's `## History` section:
   ```
   - {ISO-date}: retired — {reason}. Deliberate corpus work by user via review-questions.
   ```
3. Do NOT delete the detail file. Do NOT remove the index entry. Both are preserved on disk.

For **merge**:

1. Set the retiring question's index entry to `status: merged-into` and update its `summary:` field to name the surviving question id (e.g., `"merged into {surviving-id}"`).
2. Append a history entry to the retiring question's detail file:
   ```
   - {ISO-date}: merged into {surviving-id} — {reason}. Deliberate corpus work by user via review-questions.
   ```
3. Append a history block to the surviving question's detail file:
   ```
   - {ISO-date}: merged in {retired-id} — {reason}. Deliberate corpus work by user via review-questions.
   [concatenated history from retiring question, each entry prefixed with "(from merged question {retired-id}) "]
   ```
4. Do NOT delete the retiring question's detail file or index entry. Both are preserved on disk.

Re-run structural validation after all edits: the questions index parses as YAML, and the edited detail file(s) have H1, Purpose, Expectation, and History sections present.

If any validation fails, name the failure, hold the gate open, and offer to revise.

Gate: *"Retirement/merge applied. Anything else, or close? Wait for user to explicitly approve moving forward."*

**Phase 4 — Close**

For retire, present a mutation summary naming the question id, its new status, and the history entry appended. For merge, name both question ids, the retiring question's new status, and the history entries appended to both detail files.

Gate: *"Retirement/merge applied. Anything else, or close? Wait for user to explicitly approve moving forward."*

---

## The Three-Element Contract

The three elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Operation Scoping

One invocation, one operation. The route does not bundle multiple operations in a single invocation. Even when the user wants to add a question, then update another, then retire a third, those are three separate invocations — three separate four-phase pipelines, three separate human-approval gates, three separate history entries.

The argument shape enforces this discipline:

```
/marketing review-questions <operation> <framework-id> [question-id]
```

Where `operation` is one of `add | update | retire | merge`. The operation is fixed at invocation time. There is no mid-flow operation switch. A user cannot enter an `add` operation and pivot to `retire` without closing and re-invoking.

What "does not bundle operations" means and does not mean: combining different operation types inside a single invocation's pipeline is forbidden — a single run that adds one question, then updates another, then retires a third cannot occur. Re-invoking the skill in succession with the same or different operation types is allowed — the user is free to run `/marketing review-questions add {fw}`, close, then run `/marketing review-questions add {fw}` again immediately for a second new question, and each invocation is its own one-operation scope with its own gate and history entry.

Missing or invalid operation: surface a clear error message naming the valid operations and stop. Do not prompt mid-flow for the operation choice. Missing framework-id: surface a clear error and stop.

### Element 2 — Human-Approval Gate Per Operation

Every mutation-target phase (Phase 3 of whichever operation) is preceded by an explicit human-approval gate. The gates span multiple phases per invocation because each operation runs four phases. Gate language uses the canonical praxis form: *"Wait for user to explicitly approve moving forward, then proceed to Phase N."*

The load-bearing gate is the Phase 2 → Phase 3 gate in every operation. Autonomous corpus mutation based on the user's preliminary proposal — without the Phase 2 dialogue and the Phase 2 → Phase 3 explicit approval — would allow a single misspeak to poison the shared corpus. The corpus is shared across all subjects and every cycle; mutations land corpus-wide. The gate is what forces the user to evaluate whether the proposed mutation is correct before it takes effect.

The anti-pattern is auto-applying on first proposal: the skill presents a proposal in Phase 1, skips the Phase 2 dialogue, and writes the mutation without waiting for the Phase 2 → Phase 3 approval. This must not occur. The Phase 1 → Phase 2 gate and the Phase 3 → Phase 4 closing gate are also required; they scaffold the operation's conversational structure and keep the user in control of when the operation advances.

### Element 3 — Mutation Schemas and History Mandate

Mutations target three file kinds:

1. **Question detail files** at `.context/marketing/questions/{framework-id}/{question-id}.md` — written on add; edited on update and retire/merge. Schema from init's File 6: H1 = question text, `## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`. The `## History` section receives a new entry for every mutation without exception.

2. **Questions-index entries** at `.context/marketing/questions/{framework-id}/index.yaml` — new entry appended on add; `weight:`, `lens:`, `summary:` fields edited on update; `status:` field set on retire or merge. Schema from init's File 5: top-level keys `framework-id`, `framework-category`, `coverage-lenses`, `questions`; per-entry keys `id`, `weight`, `lens`, `status`, `summary`, `file`; status enum `active | retired`, with `merged-into` as a merge-mutation extension. Note: marketing's questions-index does NOT carry a `total_questions` integer.

3. **Framework-detail files** at `.context/marketing/frameworks/{framework-id}.md` — edited when coverage-map adjustments are needed: a new lens added, a lens description clarified, a lens renamed. Schema from init's File 2: H1 = framework name, `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources`.

Every mutation records a history-field entry. The provenance marker substring `deliberate corpus work by user via review-questions` is carried verbatim from the donor unchanged — it is the marketing surface unchanged, not a re-key — and it is the audit-trail discriminator that lets a future retrospective tell this route's mutations apart from the category-retrospective route's own mutations, which carry a cycle-scoped marker naming the subject, category, and cycle instead. The history-entry shapes per mutation type are:

| Mutation type | History entry shape |
|---|---|
| Add (new question) | `- created: {ISO-date}` / `- source: deliberate corpus work by user via review-questions. Initial weight: {N}.` / `- weight history: [initial: {N} at {ISO-date}]` |
| Update (weight) | `- {ISO-date}: weight changed from {old} to {new} — {reason}. Deliberate corpus work by user via review-questions.` |
| Update (text/purpose/expectation) | `- {ISO-date}: {field} edited — {reason}. Deliberate corpus work by user via review-questions.` |
| Update (lens) | `- {ISO-date}: lens reassigned from {old-lens} to {new-lens} — {reason}. Deliberate corpus work by user via review-questions.` |
| Retire | `- {ISO-date}: retired — {reason}. Deliberate corpus work by user via review-questions.` |
| Merge (retiring question) | `- {ISO-date}: merged into {surviving-id} — {reason}. Deliberate corpus work by user via review-questions.` |
| Merge (surviving question) | `- {ISO-date}: merged in {retired-id} — {reason}. Deliberate corpus work by user via review-questions.` followed by concatenated retiring history with each entry prefixed `(from merged question {retired-id})` |

No mutation without a history entry. Mutations without an audit trail break future retrospective review and break this route's own audit chain.

These schemas mirror `.frameworks/marketing/routes/init/SKILL.md` File 5 (questions-index), File 6 (question-detail), and File 2 (framework-detail); any drift is a finding.

## Per-Operation Facilitator Notes

**Add operation** — the dialogue in Phase 2 is mostly about whether the proposed question text survives a read-aloud. A question that does not sound natural when spoken will not land in a session, no matter how well it reads on paper — a stilted question produces deflection rather than depth. Push the user to say the question aloud before approving the Phase 2 → Phase 3 gate. The purpose and expectation fields often improve significantly when the user articulates what they expect the question to open, because articulation surfaces assumptions that prose paraphrasing hides.

**Update operation** — the dialogue in Phase 2 is mostly about distinguishing clarification from drift. Clarification preserves the question's intent and sharpens its expression; drift changes the question's intent while wearing the appearance of an edit. Drift is more common than it looks: the user comes in wanting to "just tighten the wording" and ends up proposing a question that opens a different lens. The facilitator names drift when it happens and proposes the add + retire pattern — a new question for the new intent, retirement of the old one — rather than allowing the update to carry a semantically different question into the corpus under the old question's id and history. Marketing-specific note: a channel-plan question rephrased in a way that shifts it from a reach lens to a convert lens is drift, not clarification — the rephrase changes which stage of the RACE structure the question is probing, and the corpus's coverage-by-lens accounting depends on that distinction staying honest.

**Retire/merge operation** — the dialogue in Phase 2 is mostly about preserving history and understanding why preservation matters. The anti-pattern is treating retirement as deletion. Retired questions stay on disk and keep their history because future retrospectives read them when they want to understand why the corpus looks the way it does — the absence of a question is as informative as its presence when the audit trail explains the retirement. A merged question's history concatenates into the surviving question's detail file under a provenance prefix so nothing is lost; the surviving question inherits the lineage of both. Marketing-specific note: as the content-system quartet's boundaries settle over cycles — the first-cycle merge watch-item the spec's A2 assumption row flagged — merge candidates arise between questions whose lenses turn out to overlap once real sessions have run against all four frameworks; the merge history is the audit trail for how that quartet's boundaries actually settled.

## Boundaries

Runs in the main conversation thread. Does not spawn sub-agents.

The per-operation phase gates are required. Collapsing the Phase 2 → Phase 3 gate in any operation would break the human-approval-before-mutation discipline; collapsing the Phase 1 → Phase 2 or Phase 3 → Phase 4 gates would break the operation's conversational structure. No gate may be collapsed into an autonomous transition.

Scope is **one operation per invocation**. The route does not bundle add, update, retire, and merge across multiple questions in one run. One invocation runs one operation type against one framework and (for update/retire/merge) one question. The one-operation-per-invocation constraint keeps each mutation's human-approval gate auditable and each history entry unambiguous.

**NO subject scope.** Unlike category-retrospective, which runs scoped to one subject and its active cycle, review-questions has no subject argument. It operates on the shared corpus across all subjects and all cycles. Nothing is read from `.context/marketing/subjects/` at startup; the argument shape does not include a subject-id. **Writes under `.context/marketing/subjects/` are scope violations and must not occur.** Confusion between shared-corpus scope and per-subject scope would be a serious bug.

Does not run init. If `.context/marketing/` is missing or empty, the route refuses with the Pre-init Refusal message above and stops. It does not attempt to scaffold the tree itself.

Does not run a session and does not read subject session artefacts. Corpus-work evidence comes from the user's direct decisions, not from aggregated session signal. Aggregated session signal is category-retrospective's concern.

**Writes under two narrow paths only**:

1. `.context/marketing/questions/{framework-id}/` — add new detail files, edit existing detail files, edit `index.yaml` entries (including `status` transitions for retirement/merge).
2. `.context/marketing/frameworks/{framework-id}.md` — coverage-map adjustments (add a lens, clarify a lens description, rename a lens with cross-file sweep) and facilitator-note refinements.

Every other file in `.context/marketing/` is read-only from review-questions's perspective. `.context/marketing/subjects/` is entirely out of scope — no read, no write. `.context/marketing/frameworks/index.yaml` is read-only (the registry is not a review-questions mutation target). `.context/marketing/config/preferences.yaml` is read-only.

Every mutation records a history-field entry following the shapes documented in Element 3. ISO 8601 date, change type, reason. No mutation without a history entry. Mutations without an audit trail break future retrospective review and are therefore not permitted.

## What This Route Does NOT Do

Does not modify anything under `.claude/` or `.frameworks/`. Runs entirely within `.context/marketing/` for its writes.

Does not invoke any other skill. The user re-invokes this route explicitly if they want additional operations; no auto-dispatch.

Does not run validation commands, tests, or project tooling. The structural validations it runs at Phase 3 close (YAML parse checks, section presence checks) are on the marketing corpus files the route itself wrote; they are not project validations.

Does not read session artefacts. Session-derived signal belongs to category-retrospective. This route acts on the user's direct decisions only.

**Does not write to any subject path under `.context/marketing/subjects/`.** Subject-scoped artefacts are entirely outside this route's write scope.

Does not bundle operations. One invocation runs one operation type. Mid-flow pivots between operation types within a single invocation are not permitted. Back-to-back invocations of different operation types (or the same operation type) are fine and expected — each is its own one-operation scope.
