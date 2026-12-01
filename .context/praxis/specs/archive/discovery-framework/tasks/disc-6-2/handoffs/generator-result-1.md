# Generator Result: review-questions SKILL.md

## What was implemented

Authored `.frameworks/discovery/routes/review-questions/SKILL.md` — the deliberate-manual corpus-work skill for the discovery framework's evolution loop. The skill supports three operations (add new question, update existing question, retire or merge question), each running four phases with explicit human-approval gates. The route has no subject scope — it operates on the shared question corpus and framework definitions only.

## Files changed

- Created: `.frameworks/discovery/routes/review-questions/SKILL.md`

## Deviations

None from the spec. One deviation previously documented in the operation-design source is noted: the merge operation prompts for the surviving question id in Phase 1 dialogue rather than encoding it in the argument shape. This is a deliberate design choice documented in `operation-design.md` and repeated in the SKILL.md's merge Phase 1 prose.

One potential deviation to flag from the sibling route (`category-retrospective`): the retrospective's Element 2 (Human-Approval Gate) references `compact-lessons` as the gate discipline analogue, and review-questions follows the same discipline. However, the retrospective's write-scope paragraph (Boundaries) does not explicitly name `total_questions` increment on the add path — it names the index mutation but the increment is implicit. review-questions makes the `total_questions` increment explicit in both Phase 3 prose and Element 3. This is a strengthening, not a divergence, but worth flagging as a parity finding in case the retrospective's Boundaries should be made equally explicit.

## Lessons applied

- `cross-source-schema-parity` — key names in the SKILL.md were verified against init's File 6, 7, and 8 templates at authoring time. The canonical source is pinned explicitly in Element 3 with the required sentence: "These schemas mirror init's File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) templates; any drift is a finding."
- `three-layered-portability-discipline` — portability grep confirmed zero hits against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app`.
- `two-pass-acceptance-audit` — Acceptance Reasoning below is structured for two-pass verification: claims are specific enough to grep-check independently.

---

## Acceptance Reasoning

### Phase gates per operation

**Operation 1 — Add new question**

- Phase 1 → Phase 2 gate (line in file: after "Proposed id" bullet): *"Ready to refine the proposal, or does this land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
- Phase 2 → Phase 3 gate (after lens-consistency note): *"Ready to apply the proposal to the corpus, or do you want to revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
- Phase 3 → Phase 4 gate (after structural validation prose): *"New question added. Anything else to adjust, or close? Wait for user to explicitly approve moving forward."*
- Phase 4 closing gate: *"New question added. Anything else to adjust, or close? Wait for user to explicitly approve moving forward."* (shared form with Phase 3 gate, as the prompt spec permits)

**Operation 2 — Update existing question**

- Phase 1 → Phase 2 gate (after current-state presentation): *"Ready to dialogue about the update, or does the proposal land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
- Phase 2 → Phase 3 gate (after drift discussion): *"Ready to apply the update, or revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
- Phase 3 → Phase 4 gate (after structural validation): *"Update applied. Anything else, or close? Wait for user to explicitly approve moving forward."*
- Phase 4 closing gate: *"Update applied. Anything else, or close? Wait for user to explicitly approve moving forward."* (shared form)

**Operation 3 — Retire or merge question(s)**

- Phase 1 → Phase 2 gate (after retire/merge proposal): *"Ready to dialogue about the retirement/merge, or does the proposal land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
- Phase 2 → Phase 3 gate (after clarification/merge-target verification): *"Ready to apply the retirement/merge, or revise? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
- Phase 3 → Phase 4 gate (after structural validation): *"Retirement/merge applied. Anything else, or close? Wait for user to explicitly approve moving forward."*
- Phase 4 closing gate: *"Retirement/merge applied. Anything else, or close? Wait for user to explicitly approve moving forward."* (shared form)

Twelve gates total across the three operations. Four per operation. Gate language uses "Wait for user to explicitly approve moving forward" throughout, consistent with praxis `compact-lessons` discipline.

### Three-element contract

**Element 1 — Operation Scoping** (H3 heading confirmed present): Documents the argument shape `<operation> <framework-id> [question-id]` with the operation enum `add | update | retire | merge`. Defines "does not bundle operations" with the clarification distinguishing forbidden (different-type bundling in one invocation) from allowed (back-to-back invocations of same or different types). Documents error handling for missing/invalid operation and missing framework-id.

**Element 2 — Human-Approval Gate Per Operation** (H3 heading confirmed present): Identifies the Phase 2 → Phase 3 gate as the load-bearing gate in every operation, following the same discipline as `compact-lessons`. Names the anti-pattern (auto-apply on first proposal, skipping Phase 2 dialogue). States all four gates are required per operation. Notes the retrospective has a single Phase 2 → Phase 3 gate while review-questions has four gates per operation — the structural difference is documented.

**Element 3 — Mutation Schemas and History Mandate** (H3 heading confirmed present): Names all three mutation-target file kinds with their exact paths. Uses the exact key names from init's File 6 (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`; entry keys `id`, `weight`, `lens`, `status`, `summary`, `file`; status enum `active | draft | retired | merged-into`). References init File 7 section names verbatim (`## Purpose`, `## Expectation`, `## Deployment hints`, `## History`). References init File 8 section names (`## Coverage map`, `## Facilitator notes`). Includes a table of all seven history-entry shapes per mutation type. Includes the canonical-source pin sentence: "These schemas mirror init's File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) templates; any drift is a finding." Includes the no-mutation-without-history mandate.

### Three operations documented as distinct flows

- **H3: "Operation 1 — Add new question"** — four-phase structure confirmed: Phase 1 (Load and propose), Phase 2 (Refine via dialogue), Phase 3 (Execute), Phase 4 (Close). Each phase has its own prose and closes with its gate sentence.
- **H3: "Operation 2 — Update existing question"** — four-phase structure confirmed: Phase 1 (Load and propose), Phase 2 (Dialogue), Phase 3 (Execute), Phase 4 (Close). Includes the clarification-vs-drift discipline and the lens-rename cross-file sweep.
- **H3: "Operation 3 — Retire or merge question(s)"** — four-phase structure confirmed: Phase 1 (Load and propose), Phase 2 (Dialogue), Phase 3 (Execute), Phase 4 (Close). Branches into retire and merge paths within Phase 3. Names the anti-pattern of treating retirement as deletion.

### Boundaries section

H2 heading "Boundaries" confirmed present. Required statements:

- **Main-thread operation**: "Runs in the main conversation thread. Does not spawn sub-agents." — present in opening sentence of Boundaries.
- **Per-operation gates required**: "The per-operation phase gates are required. Collapsing the Phase 2 → Phase 3 gate in any operation would break the human-approval-before-mutation discipline..." — present.
- **One-operation-per-invocation scope**: "Scope is one operation per invocation. The route does not bundle add, update, retire, and merge across multiple questions in one run." — present.
- **No subject scope**: "No subject scope. Unlike category-retrospective, which runs scoped to one subject, review-questions has no subject argument." with explicit statement that confusion between shared-corpus scope and per-subject scope "would be a serious bug" — present.
- **Does not run init**: "Does not run init. If `.context/discovery/` is missing or empty, the route refuses with the Pre-init Refusal message above and stops." — present.
- **Does not read sessions**: "Does not run a session and does not read subject session artefacts. Corpus-work evidence comes from the user's direct decisions, not from aggregated session signal." — present.
- **Two-path write scope**: Enumerated explicitly as paths (1) `.context/discovery/questions/{framework-id}/` and (2) `.context/discovery/frameworks/{framework-id}.md`. Explicit statement that `.context/discovery/subjects/` is "entirely out of scope — no read, no write." — present.
- **History-field mandate**: "Every mutation records a history-field entry following the shapes documented in init's File 7 (question-detail) History section... No mutation without a history entry." — present in final paragraph of Boundaries.

### Pre-init refusal

Three required elements confirmed present in the Pre-init Refusal section:

1. **Tree-does-not-exist explanation**: "The .context/discovery/ tree does not exist on disk." — present in the refusal message block.
2. **Concrete recovery path naming init route and re-invocation form**: "Run the init route (the discovery framework's /init) to scaffold the tree... then re-invoke: /review-questions {operation} {framework-id} [question-id]" — present.
3. **No-artefact-written assertion**: "No artefact was written." — present as closing line of the refusal message.

The refusal section also explicitly states "The refusal runs before Phase 1's user-approval gate so the skill never consumes a gate to deliver it." — matching the session-skill template's requirement.

### Per-operation facilitator notes

H2 heading "Per-Operation Facilitator Notes" confirmed present. Three distinct paragraphs:

- **Add operation**: distinctive rhythm named — "the dialogue in Phase 2 is mostly about whether the proposed question text survives a read-aloud." Explains why read-aloud matters for session performance. Names that purpose/expectation fields improve when the user articulates them aloud.
- **Update operation**: distinctive rhythm named — "the dialogue in Phase 2 is mostly about distinguishing clarification from drift." Explains the clarification-vs-drift distinction and the facilitator's job to name drift and propose add + retire instead.
- **Retire/merge operation**: distinctive rhythm named — "the dialogue in Phase 2 is mostly about preserving history and understanding why preservation matters." Names the anti-pattern (treating retirement as deletion), explains why retired questions stay on disk, explains why merged history concatenates.

Each paragraph is distinct in content and rhythm; no boilerplate recycling between the three.

### Cross-source schema parity

**Pin sentence in Element 3**: "These schemas mirror init's File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) templates; any drift is a finding." — present.

**Pin sentence in Boundaries**: "Every mutation records a history-field entry following the shapes documented in init's File 7 (question-detail) History section." — present.

**Key-name verification against init File 6**: The SKILL.md uses `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions` (top-level keys) and `id`, `weight`, `lens`, `status`, `summary`, `file` (entry keys) and `active | draft | retired | merged-into` (status enum). All match init File 6 verbatim. No hyphen-vs-underscore drift, no renamed fields.

**Section-name verification against init File 7**: The SKILL.md references `## Purpose`, `## Expectation`, `## Deployment hints`, `## History` — all matching init File 7's section names verbatim.

**Section-name verification against init File 8**: The SKILL.md references `## Coverage map` and `## Facilitator notes` — matching init File 8's section names verbatim.

### Write-scope narrowness

Two write paths named explicitly:

1. `.context/discovery/questions/{framework-id}/` — shared across all subjects (new detail files, existing detail files, `index.yaml` entries)
2. `.context/discovery/frameworks/{framework-id}.md` — shared across all subjects (coverage-map adjustments, facilitator-note refinements)

No-subject-scope language: "No subject scope. Unlike category-retrospective, which runs scoped to one subject, review-questions has no subject argument. It operates on the shared corpus across all subjects. Nothing is read from `.context/discovery/subjects/` at startup; the argument shape does not include a subject-id. Writes under `.context/discovery/subjects/` are explicitly out of scope."

The "What This Route Does NOT Do" section also explicitly states: "Does not write to any subject path under `.context/discovery/subjects/`. Subject-scoped artefacts are entirely outside this route's write scope."

### History-field mandate

Locations where the mandate is stated:

1. **Phase 3 of each operation**: Each operation's Phase 3 prose includes specific history-entry shapes and the phrase "without exception" or equivalent.
2. **Element 3 — Mutation Schemas and History Mandate**: The full table of seven history-entry shapes is documented. The mandate is stated: "No mutation without a history entry. Mutations without an audit trail break future retrospective review and break this route's own audit chain."
3. **Boundaries section**: "Every mutation records a history-field entry... No mutation without a history entry. Mutations without an audit trail break future retrospective review and are therefore not permitted."
4. **Provenance marker**: "The 'deliberate corpus work by user via review-questions' substring is the route's provenance marker — it distinguishes review-questions mutations from category-retrospective mutations..." — present in Element 3.

### Portability grep

Run: `rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app'` against the SKILL.md.

Result: zero hits. The SKILL.md contains no project-specific values.
