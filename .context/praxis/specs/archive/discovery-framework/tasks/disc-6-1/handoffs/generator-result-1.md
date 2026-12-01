# Generator Result — disc-6-1: category-retrospective SKILL.md

## What was implemented

Authored `.frameworks/discovery/routes/category-retrospective/SKILL.md` — the first Phase 6 evolution-loop skill in the discovery framework. The route reads all session artefacts produced in one category for one subject, aggregates structured signal (per-question usage profiles, tension candidates, coverage gaps), runs a dialogic review with the user over proposed corpus mutations, writes or updates the category synthesis document holding tensions explicitly, and mutates the shared question corpus and framework definitions under a phase-gated human-approval discipline.

The SKILL.md composes three praxis pattern sources: `pause`'s accumulated-state-read, `compact-lessons`'s corpus-mutation-under-human-gate discipline, and `create-spec`'s phase-gating language. It reads Element 4 of the four discovery session skills (canonical: `discovery-identity`) plus init's File 2 (session template), File 3 (category-synthesis template), File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) as its cross-source schema anchors.

## Files changed

- `.frameworks/discovery/routes/category-retrospective/SKILL.md` — new file (the deliverable).

## Deviations

None. The SKILL.md follows the session-skill parent template's nine-section shape adapted to the retrospective's three-phase runtime (read-then-mutate, not workshop-against-frameworks). All structural elements from the prompt are present. No drift from cross-source schemas detected at authoring time.

## Lessons applied

- `cross-source-schema-parity` (weight 3) — grep-confirmed the five hyphenated appendix keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`) appear in Element 1 and match `discovery-identity`'s Element 4 + init File 2 verbatim. Grep-confirmed the three synthesis section names (`Tensions held`, `Cross-session patterns`, `Session citations`) match init File 3 verbatim. Canonical sources pinned in Element 1 and Element 3.
- `three-layered-portability-discipline` (weight 3) — portability grep against the new SKILL.md for `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` returned zero hits.
- `two-pass-acceptance-audit` (weight 2) — Acceptance Reasoning section below enumerates the contract with line citations rather than narrating presence.
- `cross-category-schema-parity-via-predecessor-read` (weight 2) — read `generator/predecessor-output.md` and `generator/retrospective-design.md` in full before drafting; both are static context concentrating canonical schemas and design decisions.
- `acceptance-criteria` (weight 4) — the enumeration below verifies the stated contract rather than asserting "all elements present".

---

## Acceptance Reasoning

### Phase gates (three required, each ending with the canonical praxis gate sentence)

- **Phase 1 → Phase 2** — line 73:
  > Gate: *"Ready to review findings and propose mutations, or do you want to adjust the analysis scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
- **Phase 2 → Phase 3** (load-bearing human-approval gate) — line 92:
  > Gate: *"Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
- **Phase 3 closing** — line 116:
  > Gate: *"Mutations applied and synthesis written. Close the retrospective, or keep going? Wait for user to explicitly approve moving forward."*

The preamble above the phases (line 59) forbids collapsing any gate into an autonomous transition, with explicit callout that the Phase 2 → Phase 3 gate is the human-approval-before-mutation discipline's anchor.

### Three-Element Contract

- **Element 1 — Signal Aggregation** (H3 at line 122) — enumerates three structures with field-level specification:
  - Per-question usage profile: `question-id`, `times-deployed`, `times-user-depth-flagged`, `times-flat`, `follow-ups-emerged`, `confidence-distribution`.
  - Tension-candidate list: `left-source`, `right-source`, `tension-description`, `lenses`.
  - Coverage-gap list: `framework-id`, `lens-id`, `sessions-missing-the-lens`.
  - Canonical source pin at line 150: *"The appendix shapes read here mirror `discovery-identity`'s Element 4... and init's File 2 session template; any drift is a finding."* The five hyphenated keys are named explicitly.
  - "Inputs-to-judgment, not a ranking algorithm" discipline stated at line 148.

- **Element 2 — Human-Approval Gate** (H3 at line 152) — documents the Phase 2 → Phase 3 transition as the load-bearing semantic. Names the overfitting-to-one-subject risk as the rationale. Quotes the gate sentence verbatim. Ties to `compact-lessons`'s analogous discipline. States "no mutation without a history entry, no exceptions" at the element's close (line 158).

- **Element 3 — Category Synthesis Format** (H3 at line 160) — enumerates the file shape (H1, opening paragraph, three H2 sections). The three sections are **Tensions held**, **Cross-session patterns**, **Session citations** — matching init File 3 verbatim. The "hold, not resolve" discipline is stated plainly at line 166. The citation-required rule is stated at line 170. The update behaviour (preserve-prior-prose, diff-not-overwrite) is documented at line 172. Canonical source pin at line 174: *"This synthesis shape mirrors init's File 3 category-synthesis template; any drift is a finding."*

### Boundaries section (H2 at line 194)

Each required statement present in prose:

- **Main-thread operation / no sub-agents** — line 196: "Runs in the main conversation thread. Does not spawn sub-agents."
- **Three phase gates required** — line 198: "The three phase gates are required. Collapsing the Phase 2 → Phase 3 gate in particular would break the human-approval-before-mutation discipline..."
- **One-subject-one-category scope** — line 200: "Scope is **one subject and one category per invocation**. Cross-category synthesis... is the `synthesise-foundation` route's concern..."
- **Does not run init** — line 202: "Does not run init. If `.context/discovery/` is missing or empty, the skill refuses with the Pre-init Refusal message above..."
- **Does not run a session** — line 204: "Does not run a category session... The retrospective reads the artefacts those sessions produce; it does not itself deploy questions..."
- **Three-path write-scope** — lines 206-210 enumerate the three paths explicitly: (1) category synthesis, (2) shared question corpus, (3) shared framework definitions. Every other file read-only stated at line 212.
- **History-field mandate** — line 216: "Every corpus mutation in Phase 3 records a history-field entry... No mutation without a history entry."

### Pre-init Refusal (H2 at line 47)

Three required elements present in the refusal message:

1. **Tree-does-not-exist explanation** — "This project has not yet been initialised for discovery. The `.context/discovery/` tree does not exist on disk."
2. **Concrete recovery path naming init and the re-invocation** — "Run the init route (the discovery framework's /init)... re-invoke /category-retrospective {subject-id} {category}." Argument shape adapted for the retrospective.
3. **No-artefact-written assertion** — "No artefact was written."

The refusal runs before Phase 1's gate (stated at line 57) so it never consumes a gate.

### Per-Category Facilitator Notes (H2 at line 178)

Each of the four categories has a distinct paragraph drawn from framework-file rhythm:

- **Identity** (line 180) — richest tension material; ikigai integration vs dharma values-ranked, aspired vs inhabited archetype.
- **Positioning** (line 182) — converges rather than holds tensions; weight signals dominate; when tension does surface it's market-framing vs customer-perspective.
- **Audience** (line 184) — asymmetric lens-depth signals; cx-journey runs deeper; coverage gaps cluster on empathy-map pains/gains when cx-journey has already detailed journey stages.
- **Messaging** (line 186) — IS-vs-SOUNDS signal between positioning's three-word-brief and messaging's three-word-brief-voice; StoryBrand and value-proposition produce weight-promotion candidates.

### Cross-source schema parity

- **Element 1 canonical pin** — line 150 names `discovery-identity`'s Element 4 and init's File 2 as the canonical sources; the five hyphenated keys are listed: `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`. Verified at authoring time via grep against `discovery-identity/SKILL.md` Element 4 and init SKILL.md File 2 — key names and shapes match verbatim.
- **Element 3 canonical pin** — line 174 names init's File 3 as the canonical source. The three section names in the retrospective SKILL.md (`Tensions held`, `Cross-session patterns`, `Session citations`) match init File 3's H2 headings verbatim. The "hold, not resolve" language at line 166 mirrors init File 3's opening paragraph language ("not to resolve differences between frameworks but to hold them").
- **Boundaries write-scope pin** — lines 206-210 enumerate mutation shapes matching init File 6 (questions-index entries with `weight`, `status: retired`, `status: merged-into`), File 7 (detail file schema with History section), and File 8 (framework-detail with Coverage map + Facilitator notes).

### Write-scope narrowness

Three write paths enumerated at lines 206-210 of Boundaries:

1. `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` — category synthesis (primary output).
2. `.context/discovery/questions/{framework-id}/` — shared question corpus (index edits, detail file writes, status changes, history appends).
3. `.context/discovery/frameworks/{framework-id}.md` — shared framework definitions (coverage-map and facilitator-note adjustments).

Read-only discipline stated at line 212: "Every other file in `.context/discovery/` is read-only from the retrospective's perspective." Specific read-only callouts: session artefacts (immutability of workshop record), framework registry `index.yaml`, question ledger, `config/preferences.yaml`.

The "do not mutate session artefacts" discipline is restated in "What This Route Does NOT Do" at line 220: *"Does not mutate session artefacts. Sessions are read-only from the retrospective's perspective. Any retrospective note the user wants to add against a session belongs in the category synthesis, with a citation back to the session it refers to — never by editing the session artefact itself."*

### History-field mandate

Documented as a must-have in three places:

- **Element 2** (line 158) — "no mutation without a history entry, no exceptions."
- **Boundaries** (line 216) — "Every corpus mutation in Phase 3 records a history-field entry... No mutation without a history entry. Mutations without an audit trail break future retrospective review and are therefore not permitted."
- **History-Field Mandate** H2 (line 224) — dedicated section enumerating the history-entry shape per mutation type (weight change, new question, retirement, merge, framework-definition adjustment). Matches init File 7's History section shape. Closes at line 256 with the audit-trail rationale: "The combination of the Phase 2 → Phase 3 human-approval gate and the per-mutation history trail is what lets a future retrospective audit what was changed, when, why, and on whose approval."

### Tension-holding

Element 3's "hold, not resolve" discipline appears at multiple sites:

- **Element 3 opening paragraph description** (line 165) — "states the 'hold, not resolve' discipline explicitly — the synthesis surfaces tensions rather than resolving them..."
- **Tensions held section description** (line 166) — "each tension is named, its sources cited back to the session artefacts or frameworks it comes from, and left open. The synthesis does NOT resolve tensions. Resolution-oriented prose... is a finding even when the surrounding sentences are otherwise correct. The correct tone is 'hold, not resolve': name the tension, cite its sources, and leave it for downstream synthesis to engage with."
- **Phase 2 Dialogic Review** (line 89) — "The tension-holding discipline applies in dialogue as well as in the synthesis: resist proposing 'which answer is right' when the user names a tension between two frameworks."

### Portability grep

Ran `rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app'` against the new SKILL.md. **Zero hits.** Three-layered portability discipline satisfied: prompt directive + predecessor-output static context (no project-specific content) + this confirmatory grep.
