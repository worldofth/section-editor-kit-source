# Predecessor Output: Canonical mutation schemas and sibling-route pointer

The review-questions route mutates the shared question corpus and framework definitions. The schemas for every file review-questions touches live in init's Files 6/7/8. The sibling Phase 6 skill `category-retrospective` (disc-6-1) mutates the same shared corpus — read its SKILL.md for write-scope convention and human-approval gate placement.

---

## Sibling Phase 6 skill — category-retrospective

Read `.frameworks/discovery/routes/category-retrospective/SKILL.md` in full. It is the first-authored Phase 6 skill and the only other discovery skill that mutates the shared question corpus. Conventions to mirror:

- **Write-scope paragraph shape**: the retrospective enumerates exact mutation targets (paths) in its Boundaries section. review-questions follows the same shape with its two-path scope (questions + frameworks, NO subjects).
- **Human-approval gate placement**: gate language precedes every mutation-target phase. review-questions applies the same discipline per operation (four gates per operation × three operations = twelve gates total, though some closing gates may be a shared form).
- **Canonical-source pin sentences**: the retrospective pins against discovery-identity Element 4, init File 2, and init File 3. review-questions pins against init Files 6/7/8. Use the same pin sentence form: "These schemas mirror init's File N (...); any drift is a finding."
- **History-field mandate**: the retrospective documents the mandate in Element 2 and in Boundaries. review-questions mirrors the discipline with per-operation history entries.

Divergences between category-retrospective and review-questions that matter:

- Subject scope: retrospective has a subject argument, review-questions does not. Do NOT replicate the subject load from retrospective.
- Phase count: retrospective is three phases total, review-questions is four phases per operation (three operations × four phases). Do NOT replicate the three-phase shape.
- Element count: retrospective is three elements, review-questions is also three elements but with different element semantics (Operation Scoping, Human-Approval Gate Per Operation, Mutation Schemas and History Mandate — none of these match the retrospective's Signal Aggregation / Human-Approval Gate / Category Synthesis Format).

If you find any divergence that appears unintentional (e.g., the retrospective uses a key name that drifts from init, or the retrospective's write-scope paragraph is missing a path review-questions should also cover), flag it in the handoff as a deviation rather than silently propagate.

---

## Canonical source 1 — init's File 6 (`questions-index.yaml` template)

The per-framework question-index schema. review-questions's add / update / retire / merge operations all mutate this file.

Read `.frameworks/discovery/routes/init/SKILL.md` at "File 6 of 9" for the verbatim template. Quoted here for reference:

```yaml
# Per-framework question index. Each framework's question corpus directory
# carries one of these at {framework-id}/index.yaml alongside one markdown
# file per question. Workshop skills read this file to discover which
# questions are available for the framework and to consult their weights
# and coverage-lens assignments before deploying them in a session.

total_questions: 0
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: {identity|positioning|audience|messaging}
coverage_lenses: []   # list of lens ids from the framework's coverage map

questions: []
# Entry shape:
#   - id: kebab-case-question-id
#     weight: 2
#     lens: {lens-id-from-coverage_lenses}
#     status: active        # or: draft, retired, merged-into
#     summary: "One-line summary of the question"
#     file: {question-id}.md
```

**Key names review-questions references** — use these exactly, not variants:
- Top-level keys: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`
- Entry keys: `id`, `weight`, `lens`, `status`, `summary`, `file`
- Status enum: `active` | `draft` | `retired` | `merged-into`

**Mutation operations per review-questions operation**:

- **Add**: append a new entry to `questions`. Increment `total_questions`. Write the new detail file separately (see File 7 below).
- **Update (weight)**: edit the entry's `weight` value. Detail-file history appended (see File 7).
- **Update (lens)**: edit the entry's `lens` value. Detail-file history appended. If the new lens is not in the framework's `coverage_lenses`, surface it as an error before mutating — either the user is assigning to a non-existent lens (bug) or the coverage map needs updating first (separate framework-definition mutation).
- **Update (summary/text/purpose/expectation)**: for `summary` field, edit the index entry directly. For the body text/purpose/expectation, those live in the detail file, not the index — edit the detail file and, if the one-line summary should also change, update the index entry's `summary` field too.
- **Retire**: set the entry's `status: retired`. `total_questions` remains unchanged (retired questions are still counted in the total; a separate tally of `active` questions is what matters at session time).
- **Merge**: set the retiring entry's `status: merged-into` and edit its `summary` to name the surviving question id (e.g., `"merged into q-id-xyz"`). Do NOT remove the entry from `questions` — it stays in the index with `status: merged-into` so historical references remain resolvable.

---

## Canonical source 2 — init's File 7 (`question-detail.md` template)

The per-question detail file schema. review-questions writes new detail files (add operation) and appends to existing detail files' History sections (every operation).

Read `.frameworks/discovery/routes/init/SKILL.md` at "File 7 of 9" for the verbatim template. Quoted here:

```markdown
<!--
Per-question detail file. Schema requirements:
  - H1 heading = the question text as asked in a session
  - ## Purpose   — what the question is for; why this question rather than another
  - ## Expectation — what a good answer surfaces; the shape of a generative response
  - ## Deployment hints — optional; advice on when and how to deploy the question
  - ## History — metadata trail with a source: line and a weight history list
No YAML frontmatter; the index.yaml at the framework's root carries the
machine-readable metadata and points at this file via the `file:` pointer.
-->

# {Question text as asked}

## Purpose

What the question is for — the lens it opens, the shape of insight it targets,
why this question rather than a superficially similar one.

## Expectation

What a good answer to this question surfaces. The shape of a generative
response, often contrasted with common shallow or deflective responses the
facilitator should not accept as complete.

## Deployment hints

Optional. When this question lands well (early in a session, after a
warm-up, following a particular other question), when it does not, and
any context the facilitator should hold while deploying it.

## History

- created: {ISO-date}
- source: {primary-source citation describing where the question came from
  and, if adapted, what the adaptation did}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with
  reason}]
```

**Section names review-questions references** — use these exactly:
- H1 (the question text itself)
- `## Purpose`
- `## Expectation`
- `## Deployment hints` (optional)
- `## History`

**History-entry shapes review-questions appends** (one entry per mutation, always appended to the History section):

```
- {ISO-date}: created. Source: deliberate corpus work by user via review-questions. Initial weight: {N}.
```
(for new questions from the add operation)

```
- {ISO-date}: weight changed from {old} to {new} — {reason}. Deliberate corpus work by user via review-questions.
```
(for weight changes from the update operation)

```
- {ISO-date}: text edited — {reason}. Deliberate corpus work by user via review-questions.
```
(for text/purpose/expectation edits from the update operation; name the field changed)

```
- {ISO-date}: lens reassigned from {old-lens} to {new-lens} — {reason}. Deliberate corpus work by user via review-questions.
```
(for lens changes)

```
- {ISO-date}: retired — {reason}. Deliberate corpus work by user via review-questions.
```
(for retirement)

```
- {ISO-date}: merged into {surviving-id} — {reason}. Deliberate corpus work by user via review-questions.
```
(for merge, appended to the retiring question's history)

```
- {ISO-date}: merged in {retired-id} — {reason}. Deliberate corpus work by user via review-questions.
[concatenated history from retired question, each entry prefixed with "(from merged question {retired-id}) "]
```
(for merge, appended to the surviving question's history)

---

## Canonical source 3 — init's File 8 (`framework-detail.md` template)

The per-framework definition file schema. review-questions may mutate framework definitions when coverage-map adjustments are needed (a lens rename, a lens description clarification, a new lens added because a cluster of questions has no natural home under the existing lenses).

Read `.frameworks/discovery/routes/init/SKILL.md` at "File 8 of 9" for the verbatim template. Quoted here:

```markdown
<!--
Per-framework definition file. Schema requirements:
  - H1 heading = the framework name as commonly written
  - ## Purpose — what the framework is for; its place in the category
  - ## Coverage map — bullet list of lens ids with one-line descriptions each
  - ## Facilitator notes — practical guidance on running a session against
                           this framework; recruitment relationships with
                           other frameworks; subject-state adjustments
Optional sections (present in many Phase 2 files):
  - ## Primary sources — canonical author citations the framework draws from
Consumed by category workshop skills at runtime; not by this route.
-->

# {Framework name}

## Purpose

...

## Coverage map

- `{lens-id}` — One-line description of what the lens surfaces

## Facilitator notes

...
```

**Mutation operations review-questions may apply to framework-detail files**:

- **Add a lens to Coverage map**: insert a new bullet under `## Coverage map`. Also update the framework's `questions-index.yaml` to add the new lens id to `coverage_lenses`. This cross-file consistency is load-bearing — a lens referenced in `coverage_lenses` but missing from the framework-detail Coverage map is a drift finding, and vice versa.
- **Rename a lens**: edit the bullet's lens id. Also update `coverage_lenses` in the index. Then sweep every question detail file in the framework's corpus where the old lens id is referenced (both in the index's `lens:` field for each entry and in the detail files' Purpose/Expectation prose). This is a multi-file mutation the user should understand the scope of before approval.
- **Clarify a lens description**: edit the bullet's description. No cross-file sweep needed.
- **Refine facilitator notes**: edit the `## Facilitator notes` section.

**History for framework-detail mutations**: the framework-detail template does not have a formal History section (unlike question-detail). Record the change as a footer line or as a parenthetical within the affected section, with ISO date and reason. If the framework has accumulated many such changes, recommend a `## History` section be added at the bottom (but do not add it pre-emptively; only add when warranted).

---

## Pin the canonical sources explicitly

In Element 3 (Mutation Schemas and History Mandate) of the review-questions SKILL.md, after documenting the mutation targets, add this sentence:

> These schemas mirror init's File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) templates; any drift is a finding.

In Boundaries, after the write-scope paragraph, add this sentence:

> Every mutation records a history-field entry following the shapes documented in init's File 7 (question-detail) History section.

These pins are what the evaluator confirms via its parity greps.
