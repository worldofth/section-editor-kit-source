# Implementation Plan: Discovery Framework

**Spec**: `.context/praxis/specs/discovery-framework/spec.md`
**Created**: 2026-04-23
**Total complexity estimate**: ~34 hours across 8 phases

## Approach

We are authoring a new framework at `.frameworks/discovery/` with a paired project-local context tree at `.context/discovery/`, patterned directly on `.frameworks/praxis/` and `.context/praxis/`. Every task in this spec produces praxis-style skill markdown, YAML schemas, or reference documentation — there is no application code, no React, no backend work. The primary generator template is `generator/skill-implementation.md` across nearly every task; the primary evaluator template is `evaluator/prompt.md` with non-runtime validation scoping (type-check and lint do not apply since there is no TypeScript, only markdown and YAML).

We are using direct praxis-pattern borrowing because the Phase 2 research agents during create-spec produced a precise mechanical specification of praxis's shapes — the framework/context split, SKILL.md frontmatter, routes.md grouping with trigger phrases, init's 5-step pattern, index-plus-detail-file state management, and the lessons-style weighted corpus with human-gated compaction. Every one of these maps directly onto a discovery requirement. Authoring by analogy against concrete praxis files is faster, more reliable, and more maintainable than inventing a parallel shape.

### Alternatives Considered

**Greenfield framework shape, no praxis borrowing**: Rejected because the user explicitly asked to model discovery on praxis so learnings transfer and the two frameworks compose. Inventing a parallel shape would lose the compositional property and force every future framework to relearn the same infrastructure problems.

**Single monolithic discovery skill rather than category-split skills**: Rejected during create-spec because the user wants to pick up and put down sessions mid-category, and because different categories have different facilitation rhythms. A single skill would either become unwieldy or force premature convergence.

**Skip the seed-question research pass and let the corpus grow entirely from user sessions**: Rejected because the user explicitly asked for init to produce something usable on day one. Hand-authoring starter questions from memory risks shallow or generic prompts; a web-research pass produces canonical seed content rooted in the established discipline for each framework.

## Implementation Phases

### Phase 1: Framework scaffold and registration

**Goal**: Create the portable infrastructure shell at `.frameworks/discovery/` with all directories, the routes.md index, the shared communication-style reference, a docs stub, and a registry entry in `.frameworks/README.md`. No routes are authored yet — this phase only establishes that the framework exists and is discoverable by the routing protocol.

**Complexity**: 2 hours
**Dependencies**: None

**Tasks**:

1. **disc-1-1**: Create `.frameworks/discovery/` directory tree and author routes.md + communication-style reference (30min)
   - Files created: `.frameworks/discovery/routes.md`, `.frameworks/discovery/references/communication-style.md`, `.frameworks/discovery/docs/README.md` (brief framework-level overview stub)
   - Directories created: `.frameworks/discovery/`, `.frameworks/discovery/routes/`, `.frameworks/discovery/references/`, `.frameworks/discovery/docs/`, `.frameworks/discovery/templates/`
   - Pattern: Follow `.frameworks/praxis/routes.md:1-57` for the routes.md grouping shape (headings by workflow stage, trigger phrases per route, lazy-loading protocol paragraph at top). Follow `.frameworks/praxis/references/communication-style.md:1-12` verbatim for the communication-style reference — prose-over-lists convention applies to discovery outputs identically.
   - The routes.md lists all nine planned routes with trigger phrases even though only init exists after Phase 2 — this is a known discrepancy the plan accepts because it guides subsequent phase authoring. Add a "Status" paragraph at the top noting which routes are currently authored.
   - Validation: Manual read of routes.md to confirm all nine routes grouped under correct workflow stages (Bootstrap, Workshop, Evolution, Synthesis). Manual read of communication-style.md to confirm it matches praxis's exactly. Verify directories exist via `ls .frameworks/discovery/`.
   - Generator template: `generator/skill-implementation.md` — task authors praxis infrastructure markdown under `.frameworks/discovery/`
   - Evaluator template: `evaluator/prompt.md` — markdown-only changes, lightweight validation (lint only, no type-check/test/build)
   - Context files:
     - `.frameworks/praxis/routes.md` -- concrete pattern for routes.md grouping, trigger phrases, and lazy-loading protocol paragraph
     - `.frameworks/praxis/references/communication-style.md` -- verbatim source for the communication-style reference
     - `.context/praxis/specs/discovery-framework/spec.md` -- spec defining the nine routes and four categories

2. **disc-1-2**: Register discovery framework in `.frameworks/README.md` (15min)
   - Files touched: `.frameworks/README.md` (append new `### discovery` section following the existing `### praxis` entry)
   - Pattern: Follow the `### praxis` entry at `.frameworks/README.md:9-13` for heading shape, routes.md link, and description paragraph. The description paragraph names what discovery is for (brand/business discovery via conversational workshops across 12 frameworks in four categories), references long-arc accretion rather than convergence, and points at routes.md for route discovery.
   - Validation: Manual read of `.frameworks/README.md` to confirm the new section matches the praxis entry's shape. Grep for "discovery" to confirm it appears in the registry.
   - Generator template: `generator/skill-implementation.md` — task edits praxis-adjacent infrastructure markdown
   - Evaluator template: `evaluator/prompt.md` — markdown-only change, lightweight validation
   - Context files:
     - `.frameworks/README.md` -- the file being edited, pattern source for the praxis registry entry
     - `.context/praxis/specs/discovery-framework/spec.md` -- spec content informing the description paragraph

**Gotchas**:

The routes.md lists nine routes that do not exist yet. Flagging this explicitly in the routes.md "Status" paragraph prevents the routing protocol from attempting to load an unauthored route. The project-portability discipline (`three-layered-portability-discipline`) applies to both files — no `wp-component-editor`-specific bleed in the framework-level shell. The description paragraph in `.frameworks/README.md` must not mention WordPress, this project's config-editor, or any project-specific terminology.

### Phase 2: Seed question corpus authoring

**Goal**: Run a web-research pass to author seed question files for each of the 12 frameworks, placed under `.frameworks/discovery/templates/questions/{framework-id}/` and `.frameworks/discovery/templates/frameworks/{framework-id}.md`. Each framework gets a starter question pool of 5-10 questions drawn from the discipline's established practice (ikigai's four-circle prompts, Sinek's Why questions, April Dunford's positioning worksheets, Miller's StoryBrand script questions, etc.) plus a framework definition file with purpose, coverage map, and facilitator notes. This phase runs before the init route because init's template-copy step (Phase 3) copies these seed templates into `.context/discovery/` — they must exist as the source before init can consume them.

**Complexity**: 10 hours (roughly 45min per framework including research, authoring, and cross-verification against source material)
**Dependencies**: Phase 1

**Tasks**:

3. **disc-2-1**: Research and author seed questions for Category 1 (Identity & Direction) (3hr)
   - Four frameworks in this category: ikigai, dharma, golden-circle, archetypes
   - Files created: `.frameworks/discovery/templates/questions/ikigai/index.yaml` + ~7 question detail files, `.frameworks/discovery/templates/frameworks/ikigai.md` (framework definition with coverage map listing the four circles plus the integration lens). Repeat for dharma (coverage: what-I-am-here-to-do, values-ranked, dharma-statement), golden-circle (coverage: why, how, what), archetypes (coverage: primary-archetype, secondary-archetype, archetype-behaviour-in-practice).
   - For each framework, run a targeted WebSearch for canonical questions from the discipline's primary source (e.g., Ken Mogi on ikigai, Simon Sinek's "Start With Why", Margaret Mark and Carol Pearson on archetypes). Select 5-10 questions per framework that collectively cover every item in the coverage map. For each selected question, author: id (kebab-case), text (verbatim or lightly adapted from source with attribution in the history field), purpose (what angle it opens), expectation (what a good answer surfaces), initial weight (2 — repeated across source material; not 1 because it came from established practice), lens (which coverage-map item it addresses), status (active), and history entry (created_date, source attribution).
   - Pattern: Follow `.context/praxis/lessons/index.yaml` shape for index.yaml structure (total_questions, weight_scale, questions array with id/weight/lens/status/summary/file). Follow `.context/praxis/lessons/conversational-vs-autonomous.md` or any lesson detail file for the detail-file shape, adapted to the question schema from the spec (text, purpose, expectation, deployment hints, history).
   - The spec-assumption-verification lesson applies here: do not write questions from memory or infer canonical questions from general knowledge. Every question must trace to a specific source, confirmed by reading that source rather than citing what we think the source says.
   - Validation: For each framework, confirm index.yaml parses and `total_questions` matches the count of question files in the directory. Confirm every question in the index has a corresponding detail file. Confirm every coverage-map lens has at least one question addressing it. Run portability grep (wp-component-editor, WordPress, npm, Docker) against all authored content; zero hits expected.
   - Generator template: `generator/skill-implementation.md` — task authors praxis-style YAML indexes and markdown detail files under `.frameworks/discovery/templates/`
   - Evaluator template: `evaluator/prompt.md` — markdown/YAML-only, with acceptance-criteria prescribed; use two-pass acceptance audit (handoff substantiveness + independent re-read) because the deliverable is a multi-file enumerable contract
   - Context files:
     - `.context/praxis/lessons/index.yaml` -- pattern source for index.yaml schema (total_*, weight_scale, array of entries)
     - `.context/praxis/lessons/conversational-vs-autonomous.md` -- pattern source for detail-file shape (markdown structure without frontmatter)
     - `.context/praxis/specs/discovery-framework/spec.md` -- authoritative schema for question detail files (text, purpose, expectation, deployment hints, history)
     - `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md` -- guidance on metadata fields and weight semantics

4. **disc-2-2**: Research and author seed questions for Category 2 (Positioning & Differentiation) (2hr)
   - Three frameworks: dunford-positioning, three-word-brief, jobs-to-be-done
   - Same authoring pattern as disc-2-1. Primary sources: April Dunford's "Obviously Awesome" (five positioning components: competitive alternatives, unique attributes, value, target customers, market category), the 3-word-brief discipline (Frank Luntz / Matthew Luhn adjacent practice), Clayton Christensen and Bob Moesta on jobs-to-be-done (JTBD statements: when [situation] I want to [motivation] so I can [outcome]).
   - Files created: three index.yaml files + question details + three framework-definition markdown files under `.frameworks/discovery/templates/questions/` and `.frameworks/discovery/templates/frameworks/`.
   - Validation: Same as disc-2-1.
   - Generator template: `generator/skill-implementation.md`
   - Evaluator template: `evaluator/prompt.md` with acceptance-criteria and two-pass audit
   - Context files:
     - `.frameworks/discovery/templates/questions/ikigai/index.yaml` -- reference pattern from disc-2-1 (will exist at task runtime)
     - `.frameworks/discovery/templates/frameworks/ikigai.md` -- reference pattern from disc-2-1
     - `.context/praxis/specs/discovery-framework/spec.md` -- schema authority
     - `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md` -- metadata guidance

5. **disc-2-3**: Research and author seed questions for Category 3 (Audience & Customer) (2.5hr)
   - Three frameworks: ideal-client, empathy-map, cx-journey
   - Primary sources: Dave Gray's empathy-map canvas (think/feel, see, hear, say-and-do, pains, gains), established CX-journey mapping practice (awareness → consideration → decision → onboarding → use → advocacy), ideal-client-profile psychographic-over-demographic pattern.
   - Files created: three index.yaml files + question details + three framework-definition markdown files.
   - The user has UX/CX background — the cx-journey framework can push into more granular facilitation than the other two. Note this in cx-journey's facilitator-notes section.
   - Validation: Same as disc-2-1.
   - Generator template: `generator/skill-implementation.md`
   - Evaluator template: `evaluator/prompt.md` with acceptance-criteria and two-pass audit
   - Context files:
     - `.frameworks/discovery/templates/questions/ikigai/index.yaml` -- reference pattern
     - `.context/praxis/specs/discovery-framework/spec.md`
     - `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md`

6. **disc-2-4**: Research and author seed questions for Category 4 (Messaging & Communication) (2.5hr)
   - Three frameworks: storybrand, value-proposition, three-word-brief-voice
   - The spec's implementation-phases narrative says "12 frameworks"; the original brief lists three-word-brief twice (once under Category 2 positioning and once under Category 4 applied-to-voice). We treat them as distinct frameworks since they have different coverage maps, making the true count 13. This is a human-review gate at phase 2 boundary — confirm the 12-vs-13 decision before Phase 3 authors the init route (which embeds the framework registry inline). Primary sources: Donald Miller's StoryBrand (character, problem, guide, plan, call-to-action, avoiding-failure, achieving-success), Alex Osterwalder's Value Proposition Canvas (customer jobs/pains/gains vs products/pain-relievers/gain-creators).
   - Files created: three index.yaml files + question details + three framework-definition markdown files.
   - Validation: Same as disc-2-1.
   - Generator template: `generator/skill-implementation.md`
   - Evaluator template: `evaluator/prompt.md` with acceptance-criteria and two-pass audit
   - Context files:
     - `.frameworks/discovery/templates/questions/ikigai/index.yaml` -- reference pattern
     - `.context/praxis/specs/discovery-framework/spec.md`
     - `.context/praxis/specs/discovery-framework/research/question-corpus-prior-art.md`

**Gotchas**:

Web research must produce citations, not fabrications — the `spec-assumption-verification` lesson's discipline applies strongly here. If the first-pass research on a framework surfaces fewer than 5 viable questions from primary source material, pause and broaden the search rather than fabricating to hit a quota. The three-word-brief versus three-word-brief-voice split is a minor spec deviation worth flagging to the human at phase 2 boundary — either we adjust to 13 across the four categories (clean split), or we merge them into a single three-word-brief framework with coverage items for both brand-filter words and voice-tone words. The decision must be locked before Phase 3 authors init's inline framework registry. Portability enforcement applies — no discovery question can reference wp-component-editor or any project-specific context; questions must be generic enough to run against any brand or business.

### Phase 3: Init route and context scaffold

**Goal**: Author the init route that scaffolds `.context/discovery/` with the full directory tree and all seed files. This includes authoring the scaffold content inline in the SKILL.md (matching praxis's pattern where init embeds every file's canonical content directly in the route body), the framework registry template, index schemas for questions and frameworks, and placeholder stubs for session artefacts, category syntheses, and brand foundation. The init route's template-copy step pulls Phase 2's seed content from `.frameworks/discovery/templates/` into `.context/discovery/`, so that seed content must already exist when this phase runs.

**Complexity**: 6 hours
**Dependencies**: Phase 2

**Tasks**:

7. **disc-3-1**: Author `.frameworks/discovery/routes/init/SKILL.md` with 5-step scaffold pattern (4hr)
   - Files created: `.frameworks/discovery/routes/init/SKILL.md`
   - Pattern: Follow `.frameworks/praxis/routes/init/SKILL.md` end-to-end — its five steps (pre-flight idempotence check, create directories, write scaffold files with canonical content inline, verify in three sub-steps, success report) are the exact structure for discovery's init. The idempotence check must refuse if `.context/discovery/` is non-empty, listing found entries. Directories to create: `.context/discovery/`, `.context/discovery/config/`, `.context/discovery/frameworks/`, `.context/discovery/questions/`, `.context/discovery/subjects/`, `.context/discovery/templates/`. The SKILL.md embeds the exact content of every scaffold file inline in Step 3 code blocks — matching praxis's `File N of M` convention at `.frameworks/praxis/routes/init/SKILL.md:81-100` (and subsequent files).
   - Scaffold files the init route will write (content authored in this task):
     - `.context/discovery/frameworks/index.yaml` — framework registry with `total_frameworks: 12` (or 13, confirmed during Phase 2 disc-2-4 human review), four categories (identity, positioning, audience, messaging), and entries for all frameworks (ikigai, dharma, golden-circle, archetypes, dunford-positioning, three-word-brief, jobs-to-be-done, ideal-client, empathy-map, cx-journey, storybrand, value-proposition, optionally three-word-brief-voice) with placeholder status `active` and file pointers. Coverage maps live in the per-framework detail files (authored in Phase 2 and copied during init), not in the index summary.
     - `.context/discovery/templates/session.md` — template stub for session artefacts with prose section and YAML appendix shape
     - `.context/discovery/templates/category-synthesis.md` — template stub for category synthesis documents
     - `.context/discovery/templates/brand-foundation.md` — template stub for the distilled foundation document
     - `.context/discovery/templates/question-ledger.yaml` — canonical schema for open-question tracking (state enum: open, answered, abandoned, superseded)
     - `.context/discovery/templates/questions-index.yaml` — canonical schema for per-framework question indexes (total_questions, weight_scale, questions array with id/weight/lens/status/summary/file fields)
     - `.context/discovery/templates/question-detail.md` — canonical schema for individual question files (text, purpose, expectation, deployment hints, history)
     - `.context/discovery/templates/framework-detail.md` — canonical schema for per-framework definition files (purpose, coverage map as list of lenses, facilitator notes)
     - `.context/discovery/config/preferences.yaml` — project-local facilitator preferences stub (empty with commented field descriptions)
   - The scaffold deliberately does NOT inline per-framework question files or per-framework detail files in the SKILL.md. Those are copied from `.frameworks/discovery/templates/questions/{framework-id}/` and `.frameworks/discovery/templates/frameworks/{framework-id}.md` which were authored in Phase 2. Init includes a copy step in Step 3 that copies the entire `.frameworks/discovery/templates/questions/` and `.frameworks/discovery/templates/frameworks/` trees into `.context/discovery/questions/` and `.context/discovery/frameworks/` respectively.
   - Validation: Manual read of SKILL.md to confirm 5-step structure matches praxis's init. Verify idempotence refusal message follows the same shape. Verify every scaffold file's inline content is syntactically valid YAML or well-formed markdown. Verify no project-specific values (wp-component-editor, WordPress, npm, Docker) appear anywhere in the SKILL.md or its embedded scaffold content — this is the three-layered portability check.
   - Generator template: `generator/skill-implementation.md` — task authors a new praxis-style skill under `.frameworks/discovery/`
   - Evaluator template: `evaluator/prompt.md` — markdown-only, with acceptance-criteria prescribed; use two-pass acceptance audit pattern (verify handoff's Acceptance Reasoning section maps each scaffold file to a verification step, then re-read the deliverable to confirm the handoff's claims hold against it)
   - Context files:
     - `.frameworks/praxis/routes/init/SKILL.md` -- verbatim pattern source for 5-step bootstrap, idempotence check wording, Step 3 file-by-file scaffold authoring convention
     - `.context/praxis/specs/discovery-framework/spec.md` -- spec defining the 12 frameworks, four categories, directory structure, and artefact types
     - `.context/praxis/specs/discovery-framework/research/praxis-mechanics.md` -- research artefact documenting the mechanical patterns being mirrored

8. **disc-3-2**: Validate init route against a fresh context tree (1hr)
   - This task is end-to-end validation of the init route produced by disc-3-1. Run the init route's procedure manually against a deliberately empty `.context/discovery/` state, then run the init's own Step 4 verification sub-steps (directory existence, file existence and non-emptiness, YAML/markdown parseability). With Phase 2's seeded question corpus and framework definitions in place under `.frameworks/discovery/templates/`, the template-copy step now has real content to copy — verify that `.context/discovery/questions/` and `.context/discovery/frameworks/` are populated end-to-end after init completes.
   - Document any gaps in the init route and feed back to disc-3-1 if corrections are needed.
   - Validation: Run through init Step 4 sub-steps manually; every listed directory exists, every listed file exists and is non-empty where specified, every YAML file parses, every markdown file is non-empty. Confirm every framework listed in the registry index has its detail file copied under `.context/discovery/frameworks/`, and every framework has a populated `.context/discovery/questions/{framework-id}/` subdirectory.
   - Generator template: `generator/audit.md` — read-only audit of init's output against its own success criteria; deliverable is a findings markdown document, no new artefacts produced beyond the audit notes
   - Evaluator template: `evaluator/prompt.md` — markdown-only, lightweight
   - Context files:
     - `.frameworks/discovery/routes/init/SKILL.md` -- the route being audited (will exist after disc-3-1 completes; read at task runtime)
     - `.frameworks/praxis/routes/init/SKILL.md` -- reference pattern for what verification should cover

9. **disc-3-3**: Update discovery `routes.md` status and description for init (15min)
   - Files touched: `.frameworks/discovery/routes.md`
   - After init exists, update the routes.md Status paragraph to mark init as authored, and ensure the init route entry under the Bootstrap section has an accurate trigger-phrase list (patterned on praxis's init entry at `.frameworks/praxis/routes.md:54-57`).
   - Validation: Grep for "init" in routes.md; confirm it appears in the Bootstrap section with trigger phrases.
   - Generator template: `generator/skill-implementation.md`
   - Evaluator template: `evaluator/prompt.md` — lightweight, markdown-only
   - Context files:
     - `.frameworks/discovery/routes.md` -- file being edited
     - `.frameworks/praxis/routes.md` -- pattern source for the Bootstrap section entry shape

**Gotchas**:

The init route must NOT hard-code wp-component-editor-specific paths, commands, or URLs. Portability is enforced at three layers: the SKILL.md's prompt directive explicitly names the constraint, the scaffold content is deliberately stripped of project-specific values (no `npm run`, no Docker references, no admin URLs), and the evaluator greps for `wp-component-editor`, `wordpress`, `npm`, `docker` against the deliverable to catch leaks. Separately, the init's directory-creation order matters: parent directories must be created before their children, matching praxis's init ordering at `.frameworks/praxis/routes/init/SKILL.md:60-76`. The template-copy step at the end of Step 3 copies from `.frameworks/discovery/templates/` into `.context/discovery/` — the Phase 2 seed content must already exist under the framework-templates path for this copy to succeed, which is why Phase 2 runs before Phase 3.

### Phase 4: Category session skill prototype

**Goal**: Author the first category skill — `discovery-identity` — implementing the full session loop. This phase validates the session-skill pattern before replicating to the other three categories. The skill loads its category's frameworks and their coverage maps and question corpora, runs a conversational workshop that deploys questions drawing against the coverage map, handles re-entry against existing session artefacts, handles skip-with-reason, and produces a session artefact combining prose reasoning trail with a structured YAML appendix.

**Complexity**: 5 hours
**Dependencies**: Phase 3

**Tasks**:

10. **disc-4-1**: Author `.frameworks/discovery/routes/discovery-identity/SKILL.md` (4hr)
    - Files created: `.frameworks/discovery/routes/discovery-identity/SKILL.md`
    - Pattern: Follow `.frameworks/praxis/routes/create-spec/SKILL.md:1-80` for the conversational skill shape with phase gating ("Wait for user approval before moving to Phase N"), context loading on startup (read relevant state before dialogue), and extended-thinking usage markers. Unlike create-spec which converges on a single spec.md, discovery-identity accretes — it supports re-entry and multi-session continuity. Mirror the phased-dialogue structure but adapt phases to: (a) identify or create subject and load subject state, (b) load category's frameworks and filter by not-skipped, (c) for each framework in the category, load question corpus and coverage map, run session drawing questions against coverage, (d) produce session artefact on closing.
    - The SKILL.md must document: re-entry behaviour (detect existing session artefact for active subject and framework; read the prior state; present a summary and ask whether to continue or start fresh); skip-with-reason behaviour (user declines a framework → log id + reason + timestamp in a skip-log entry on the framework registry); question deployment loop (manually track coverage-map lenses touched during the session; if coverage gaps remain near session end, surface them and let user decide to extend, defer, or log as question-ledger entries); artefact format (prose reasoning trail first, then `---` divider, then YAML appendix listing questions-deployed entries with id/user-depth-flag/confidence-on-answer/follow-up-emerged, lenses-touched array, session-retrospective-notes string, re-entry-markers if applicable).
    - Coverage-vs-emergence balance in v1: manual tracking, no CAT-style algorithm. The skill maintains a coverage vector during the session and surfaces gaps at natural break points; it does not score candidate questions algorithmically. The SKILL.md explicitly notes this is v1 behaviour with CAT as a documented future direction.
    - Validation: Manual read of SKILL.md to confirm frontmatter (name, description with trigger phrases, argument-hint documenting subject-id and optional framework-id, user-invocable: true). Confirm phased structure follows create-spec's pattern. Confirm re-entry, skip-with-reason, coverage-tracking, and artefact-format are all documented. Run portability grep — zero hits for wp-component-editor, WordPress, npm.
    - Generator template: `generator/skill-implementation.md` — task authors a new conversational route under `.frameworks/discovery/routes/`
    - Evaluator template: `evaluator/prompt.md` — markdown-only, with acceptance-criteria prescribed (skill contract is enumerable: re-entry, skip-with-reason, coverage-tracking, artefact-format are all required elements)
    - Context files:
      - `.frameworks/praxis/routes/create-spec/SKILL.md` -- pattern source for conversational skill with phase gating and extended-thinking markers
      - `.frameworks/praxis/routes/pause/SKILL.md` -- pattern source for skills that read accumulated state and produce artefacts (adapted from reflection to session-workshop)
      - `.frameworks/discovery/routes/init/SKILL.md` -- context for what scaffold exists to work against (will exist at task runtime)
      - `.frameworks/discovery/templates/session.md` -- template the session artefact conforms to
      - `.context/praxis/specs/discovery-framework/spec.md` -- session-artefact schema authority

11. **disc-4-2**: End-to-end session dry-run against user's own brand (1hr)
    - Validates the session skill by running a real (if partial) session. Invoke discovery-identity against a test subject (user's own brand; can be abandoned after testing). Observe where friction appears in the dialogue flow, where the coverage-tracking feels tedious versus natural, where the artefact format captures versus loses signal, where re-entry would or would not work if this were the second session.
    - Produce a findings markdown document with per-issue severity and actionable fixes (or confirmation that no fix is needed). This feeds Phase 5's replication — if disc-4-1's pattern has flaws, replicating it three more times bakes them in.
    - Validation: Findings document exists at `.context/praxis/specs/discovery-framework/progress/` or similar, names at least three observed behaviours (can be positive or negative), and recommends fixes-or-accept for each.
    - Generator template: `generator/audit.md` — read-only audit producing findings markdown; no new artefacts beyond the audit deliverable
    - Evaluator template: `evaluator/prompt.md` — markdown-only, lightweight
    - Context files:
      - `.frameworks/discovery/routes/discovery-identity/SKILL.md` -- the route being validated (runtime read)
      - `.context/praxis/specs/discovery-framework/spec.md` -- the acceptance criteria authority

**Gotchas**:

The conversational skill's "Wait for user approval" gating is essential for discovery's long-arc nature — it is what makes re-entry possible mid-session. Do not collapse phase gates into a single autonomous flow even though it appears simpler. Session artefacts must be both prose-readable (for future-self) and structured-parseable (for retrospectives); if the YAML appendix becomes a form-filling exercise rather than a natural signal-capture, the retrospective loop breaks. Coverage tracking in v1 is manual because the corpus is too small to support statistical selection — do not over-engineer with a scoring algorithm before usage data exists. A session can span multiple frameworks in the category; the artefact must distinguish which prose maps to which framework (the skill documents a per-framework section heading convention).

### Phase 5: Remaining category skills

**Goal**: Author the three remaining category skills — `discovery-positioning`, `discovery-audience`, `discovery-messaging` — following the pattern validated in Phase 4. Each loads its category's frameworks, runs sessions with category-appropriate flow, and produces session artefacts conforming to the same schema.

**Complexity**: 3.5 hours
**Dependencies**: Phase 4

**Tasks**:

12. **disc-5-1**: Author `.frameworks/discovery/routes/discovery-positioning/SKILL.md` (1hr)
    - Files created: `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
    - Pattern: Copy `.frameworks/discovery/routes/discovery-identity/SKILL.md` as the structural template. Adapt the skill's name, description (trigger phrases for positioning: "positioning", "three-word brief", "jobs to be done", "what we stand for", "how we differentiate"), and the category filter (frameworks array filtered to category:positioning). The facilitator-notes and rhythm may differ subtly (positioning conversations tend to converge toward a single articulation rather than holding tensions), but the core session-loop mechanics are identical.
    - Any improvements surfaced by disc-4-2's findings should be incorporated here rather than replicating a known-flawed pattern.
    - Validation: Same as disc-4-1. Portability grep — zero hits for project-specific terms.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` with acceptance-criteria; two-pass audit since deliverable is a skill contract
    - Context files:
      - `.frameworks/discovery/routes/discovery-identity/SKILL.md` -- structural template to adapt (runtime read)
      - `.frameworks/discovery/templates/frameworks/dunford-positioning.md` -- category-specific framework definition informing facilitator notes
      - `.context/praxis/specs/discovery-framework/spec.md`

13. **disc-5-2**: Author `.frameworks/discovery/routes/discovery-audience/SKILL.md` (1hr)
    - Files created: `.frameworks/discovery/routes/discovery-audience/SKILL.md`
    - Same adaptation pattern as disc-5-1. Trigger phrases: "audience", "ideal client", "empathy map", "customer journey", "who is this for". The cx-journey framework benefits from the user's UX/CX background — the SKILL.md's facilitator-notes can push deeper on this framework than the defaults.
    - Validation: Same.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` with acceptance-criteria; two-pass audit
    - Context files:
      - `.frameworks/discovery/routes/discovery-identity/SKILL.md`
      - `.frameworks/discovery/templates/frameworks/cx-journey.md`
      - `.context/praxis/specs/discovery-framework/spec.md`

14. **disc-5-3**: Author `.frameworks/discovery/routes/discovery-messaging/SKILL.md` (1hr)
    - Files created: `.frameworks/discovery/routes/discovery-messaging/SKILL.md`
    - Same adaptation pattern. Trigger phrases: "messaging", "storybrand", "value proposition", "brand voice", "tone", "how we sound".
    - Validation: Same.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` with acceptance-criteria; two-pass audit
    - Context files:
      - `.frameworks/discovery/routes/discovery-identity/SKILL.md`
      - `.frameworks/discovery/templates/frameworks/storybrand.md`
      - `.context/praxis/specs/discovery-framework/spec.md`

15. **disc-5-4**: Update `routes.md` to mark all four category skills as authored (30min)
    - Files touched: `.frameworks/discovery/routes.md`
    - Move the four category routes from "planned" to authored in the Status paragraph. Ensure each entry's trigger phrases match what was actually written into the SKILL.md files.
    - Validation: Grep for each of the four route names in routes.md; all four appear under Workshop or equivalent section.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` — lightweight
    - Context files:
      - `.frameworks/discovery/routes.md`
      - All four category SKILL.md files (runtime read for trigger phrases)

**Gotchas**:

Copy-then-adapt is the right pattern here, but it risks stale-reference-bugs if disc-4-1's SKILL.md contains identity-specific phrasing that leaks into the other three skills. Every occurrence of "identity", "ikigai", "dharma", "purpose" in the copied source must be replaced or removed, and a grep against the new skill should surface any missed references. The four category skills share the session-loop mechanics but have meaningfully different facilitator notes — do not treat facilitator-notes as boilerplate.

### Phase 6: Category retrospective and review-questions routes

**Goal**: Author the two evolution-loop routes. `category-retrospective` reads all session artefacts in a category, produces or updates the category synthesis document holding tensions between frameworks, promotes question weights based on usage signal, surfaces new questions emerging from retrospective dialogue, and adjusts framework definitions where patterns suggest coverage-map changes. `review-questions` supports deliberate corpus work outside session rhythm — add/update/retire questions, adjust coverage maps, handle edge cases the retrospective surfaces.

**Complexity**: 4 hours
**Dependencies**: Phase 5

**Tasks**:

16. **disc-6-1**: Author `.frameworks/discovery/routes/category-retrospective/SKILL.md` (2.5hr)
    - Files created: `.frameworks/discovery/routes/category-retrospective/SKILL.md`
    - Pattern: Combine patterns from `.frameworks/praxis/routes/pause/SKILL.md` (reflection-style route that reads accumulated state and produces a reflection document) and `.frameworks/praxis/routes/compact-lessons/SKILL.md` (multi-phase interactive review with human-approval gates before mutating the corpus). Phase 1 is analysis: read all session artefacts for the target subject and category, build a per-question usage profile (times deployed, times user-flagged as depth, times fell flat, derived signal for weight-adjustment proposal), identify emerging-tensions patterns across sessions, identify coverage-map gaps across sessions. Phase 2 is dialogic review: present aggregated findings to user, dialogue about which tensions are real versus artifacts of partial data, confirm which weight changes and new-question-additions to enact. Phase 3 is execution: mutate the shared question corpus (edit index.yaml weight values, add new question files and register them, mark questions as retired or merged-into if the dialogue surfaces redundancy), mutate framework definitions if coverage-map adjustments were agreed, write or update the category synthesis document at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`. Phase 4 is validation: confirm mutations applied correctly (index and detail files stay consistent, total_questions counts match, YAML parses).
    - Tension-holding is the critical semantic: the category synthesis document does NOT resolve tensions between frameworks. It names them explicitly, attributes each side to its source framework, and notes them as generative rather than as problems to solve. This is a spec-authority requirement.
    - Validation: Manual read of SKILL.md to confirm three-phase gating (analysis → dialogic review → execution with validation). Confirm human-approval gate before Phase 3 mutations. Confirm tension-holding is documented as a required property of the synthesis output.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` with acceptance-criteria; two-pass audit since this skill has an enumerable contract (three phases, human gate, mutation list, synthesis format, tension-holding requirement)
    - Context files:
      - `.frameworks/praxis/routes/compact-lessons/SKILL.md` -- pattern source for multi-phase interactive review with human-approval gate and corpus mutation
      - `.frameworks/praxis/routes/pause/SKILL.md` -- pattern source for reflection-style routes that read accumulated state and produce a new document
      - `.frameworks/discovery/templates/category-synthesis.md` -- template the synthesis document conforms to
      - `.context/praxis/specs/discovery-framework/spec.md` -- tension-holding requirement authority

17. **disc-6-2**: Author `.frameworks/discovery/routes/review-questions/SKILL.md` (1.5hr)
    - Files created: `.frameworks/discovery/routes/review-questions/SKILL.md`
    - Pattern: Follow `.frameworks/praxis/routes/compact-lessons/SKILL.md:1-80` for the interactive corpus-work shape — analysis phase reads current corpus state and identifies candidates for change (low-weight questions never promoted, ambiguous lenses, coverage-map gaps), proposal phase presents specific changes for approval, execution phase applies mutations with human gate. Unlike category-retrospective which runs across a specific subject's sessions, review-questions runs against the shared corpus directly — no subject required. Trigger phrases: "review questions", "update corpus", "add a question", "retire a question", "adjust coverage map".
    - The skill supports three deliberate operations: add-new-question (user proposes a question for a framework; skill helps refine text, purpose, expectation, lens; writes detail file and registers in index), update-existing-question (adjust text, purpose, expectation, weight, or status; record change in history field), retire-or-merge-question (low-signal question gets status: retired, or two related questions get merged-into a consolidated question with combined history).
    - Validation: Manual read to confirm three operations are documented with distinct flows, human gate before mutations, history-field updates on every change.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` with acceptance-criteria; two-pass audit
    - Context files:
      - `.frameworks/praxis/routes/compact-lessons/SKILL.md` -- pattern source for multi-phase interactive corpus work with human approval gates
      - `.frameworks/discovery/templates/question-detail.md` -- template the question files conform to
      - `.context/praxis/specs/discovery-framework/spec.md`

**Gotchas**:

The human-approval gate in category-retrospective is load-bearing — autonomous mutation of a shared corpus based on signal from a single subject's sessions would over-fit the corpus to one facilitation context. The gate forces the user to evaluate whether signal is broad enough to act on. Weight promotions and retirements need history-field entries every time — mutations without audit trail make the retrospective's own improvement unreviewable later. The review-questions route operates against the shared corpus (not per-subject); confusion between shared and per-subject state would be a serious bug. Confirm `.context/discovery/questions/` is the mutation target, not any subject-scoped path.

### Phase 7: Synthesise-foundation route

**Goal**: Author `synthesise-foundation`, which reads all four category syntheses for a subject and produces the distilled brand foundation document as a proposal for human acceptance. The route must preserve existing human-approved phrasing across regenerations — a previous foundation edited by the user should not be overwritten with AI-regenerated prose that loses the user's voice. This is the artefact that downstream frameworks (design-system, frontend) will consume.

**Complexity**: 2.5 hours
**Dependencies**: Phase 6

**Tasks**:

18. **disc-7-1**: Author `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` (2hr)
    - Files created: `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`
    - Pattern: Combine patterns from `.frameworks/praxis/routes/create-spec/SKILL.md` (convergent artefact production through dialogue) and `.frameworks/praxis/routes/review-spec/SKILL.md` (update an existing artefact based on current state without discarding prior refinement). Phase 1 is load: read all four category syntheses for the subject; read any existing `foundation.md` for that subject. Phase 2 is proposal generation: produce a draft foundation with brand purpose, positioning statement, audience description, core message, brand narrative (3-5 sentences), the three words, next steps — each element carrying provenance links back to the category synthesis that produced it. If an existing foundation exists, diff against it: propose changes-only rather than full replacement, preserving any section the user has edited unless the syntheses have demonstrably moved. Phase 3 is human acceptance: present proposal with diff context if applicable; user accepts, rejects, or edits specific sections; final artefact is written to `.context/discovery/subjects/{subject-id}/foundation.md`.
    - The three-layered portability discipline applies especially strongly here: the brand foundation is the interface between discovery and downstream frameworks, so its format must be stable and consumable by design-system and frontend frameworks that do not yet exist. The document is generic markdown with well-named sections — no embedded tooling assumptions.
    - Validation: Manual read to confirm three-phase structure, provenance links per element, regeneration-preservation logic, and downstream-consumability (document is readable without requiring discovery tooling).
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` with acceptance-criteria; two-pass audit
    - Context files:
      - `.frameworks/praxis/routes/create-spec/SKILL.md` -- pattern source for convergent artefact production
      - `.frameworks/praxis/routes/review-spec/SKILL.md` -- pattern source for updating an artefact without discarding prior refinement
      - `.frameworks/discovery/templates/brand-foundation.md` -- template the foundation conforms to
      - `.context/praxis/specs/discovery-framework/spec.md`

19. **disc-7-2**: Update routes.md to mark evolution-loop and synthesis routes as authored (30min)
    - Files touched: `.frameworks/discovery/routes.md`
    - Move category-retrospective, review-questions, and synthesise-foundation from planned to authored in the Status paragraph. Confirm each entry's trigger phrases match their SKILL.md.
    - Validation: Grep confirms all three route names in routes.md with trigger phrases matching their source SKILL.md files.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` — lightweight
    - Context files:
      - `.frameworks/discovery/routes.md`
      - Three evolution-loop and synthesis SKILL.md files (runtime read)

**Gotchas**:

Regeneration preservation is subtle: "user edited this section" and "the syntheses produced this section" are both signals, and if they disagree the skill should surface the disagreement rather than silently overwrite. The skill explicitly pauses on conflict — human adjudication is the right resolution, not heuristic reconciliation. Provenance links must be walkable: if a foundation says "brand purpose: X", the reader should be able to click into which category-1 synthesis sentence produced it and from there into which session artefact surfaced the insight. Breaking this chain undermines the three-layer output guarantee from the spec.

### Phase 8: Orchestrator and end-to-end validation

**Goal**: Author the top-level `discovery` orchestrator that surfaces "what's next" options based on current subject state — continue current category, jump to another category, skip a framework, synthesise early, run a retrospective. The orchestrator is a guide not a dispatcher: it presents options and the user decides which subordinate skill to invoke. End-to-end validation then runs a complete flow (init → session → retrospective → foundation draft) against a test subject to confirm the framework actually produces its intended output.

**Complexity**: 1.5 hours
**Dependencies**: Phase 7

**Tasks**:

20. **disc-8-1**: Author `.frameworks/discovery/routes/discovery/SKILL.md` (orchestrator) (1hr)
    - Files created: `.frameworks/discovery/routes/discovery/SKILL.md`
    - Pattern: Follow `.frameworks/praxis/routes/review-progress/SKILL.md` for the dashboard-style state-inspection pattern (read accumulated state, present aggregated status, suggest next step). Adapt: read `.context/discovery/subjects/` to find active subjects, let user pick one if multiple, read that subject's sessions/syntheses/foundation/question-ledger state, aggregate what has been done and what is pending per category, surface five decision options: continue an in-progress category, jump to a different category, skip a framework (with reason prompt), run a retrospective on a category that has sessions but no synthesis, invoke synthesise-foundation if all four categories have syntheses. The orchestrator does not itself invoke subordinate skills — it recommends, the user chooses and invokes explicitly. This matches the spec's "guide not dispatcher" semantic.
    - Trigger phrases: "discovery", "what's next in discovery", "continue discovery", "show my discovery state".
    - Validation: Manual read to confirm state-inspection → aggregation → options-presentation structure. Confirm the five decision options are all documented with trigger conditions. Confirm the orchestrator does not issue commands but surfaces recommendations.
    - Generator template: `generator/skill-implementation.md`
    - Evaluator template: `evaluator/prompt.md` with acceptance-criteria; two-pass audit
    - Context files:
      - `.frameworks/praxis/routes/review-progress/SKILL.md` -- pattern source for dashboard/state-inspection skill
      - `.context/praxis/specs/discovery-framework/spec.md` -- orchestrator requirements authority

21. **disc-8-2**: End-to-end flow validation and routes.md finalisation (30min)
    - Run init against the existing `.context/discovery/` (which Phase 2 populated), confirm idempotence refusal triggers. Wipe `.context/discovery/` and re-run init to confirm clean scaffold. Run discovery-identity against a test subject, produce at least one session artefact. Run category-retrospective on category 1, produce a synthesis document and observe at least one corpus mutation. Run synthesise-foundation (will produce a thin draft since only one category has sessions — this is expected and documented). Run the orchestrator and confirm it correctly reports the subject's state.
    - Update `.frameworks/discovery/routes.md` Status paragraph to mark all nine routes as authored. Remove any "planned" markers.
    - Produce end-to-end findings document at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` with per-step verdict (pass, partial with notes, fail with diagnosis).
    - Validation: Findings document exists, names each of the five flow steps, reports verdict per step.
    - Generator template: `generator/audit.md` — end-to-end audit producing findings markdown
    - Evaluator template: `evaluator/prompt.md` — lightweight, markdown-only
    - Context files:
      - All nine authored SKILL.md files (runtime read during validation)
      - `.context/praxis/specs/discovery-framework/spec.md` -- acceptance criteria authority

**Gotchas**:

The orchestrator's "guide not dispatcher" semantic is load-bearing for user agency — auto-invoking subordinate skills would remove the user's ability to redirect mid-flow, which is central to long-arc accretion. Document this semantic explicitly in the SKILL.md so future changes do not collapse it for convenience. End-to-end validation in disc-8-2 is the first time every piece runs together against real state; expect at least one integration issue to surface (inter-skill state assumptions, path discrepancies, template-stub gaps). Flag these as spec-deviation candidates rather than silent fixes — the assumption validation log in spec.md tracks which initial assumptions proved wrong, and this validation run is the primary evidence source.

## Diagram Impact

No existing diagrams are affected. This spec authors new infrastructure that does not touch the WP component editor's data flow, field registry, or UI. The discovery framework itself may benefit from a framework-level diagram (e.g., sequence diagram for session → retrospective → synthesis flow) but this is optional and can be added post-implementation via `/mermaid-diagram create` if review shows it would help onboarding.

## Lesson Suggestions

- **Phase 2 (seed question corpus authoring)**: `spec-assumption-verification` — question text and provenance must come from primary sources, not from what we think the discipline says; verify against source material rather than inferring. Also `three-layered-portability-discipline` — seed questions must be generic, no project-specific terms. Also `acceptance-criteria` and `two-pass-acceptance-audit` — multi-file enumerable deliverable where the handoff's claims must be independently verified against the files.

- **Phase 3 (init route and context scaffold)**: `three-layered-portability-discipline` — the init route and its embedded scaffold content must ship across projects without carrying wp-component-editor values. Three-layer enforcement (prompt directive + canonical placeholder content + evaluator grep) applies directly. Also `acceptance-criteria` and `two-pass-acceptance-audit` — init's deliverable is a multi-file enumerable contract where markdown/YAML cannot be validated by runtime tests; two-pass audit (handoff substantiveness + independent re-read) is the right discipline.

- **Phase 4 (category session skill prototype)**: `acceptance-criteria` — the skill's contract (re-entry, skip-with-reason, coverage-tracking, artefact-format) is enumerable; ensure acceptance actually verifies each. `conversational-vs-autonomous` — the session skill is conversational with phase gating; do not collapse gates into an autonomous flow. `three-layered-portability-discipline` — skill content must not carry project-specific terms.

- **Phase 5 (remaining category skills)**: `acceptance-criteria` and `two-pass-acceptance-audit` — three skills adapted from disc-4-1; risk is that stale identity-specific references leak across. Independent re-read catches this. `three-layered-portability-discipline` continues to apply.

- **Phase 6 (category retrospective and review-questions routes)**: `acceptance-criteria` and `two-pass-acceptance-audit` — multi-phase skills with enumerable contracts (three phases, human gate, mutation list, synthesis format, tension-holding). `conversational-vs-autonomous` — these are interactive skills with human-approval gates; the gate is load-bearing, not optional.

- **Phase 7 (synthesise-foundation route)**: `acceptance-criteria` — regeneration-preservation logic is a specific contract element that must be verified. `three-layered-portability-discipline` — the foundation document is the interface to downstream frameworks; it must be stable and project-agnostic.

- **Phase 8 (orchestrator and end-to-end validation)**: `acceptance-criteria` — the orchestrator's five decision options are an enumerable contract. The end-to-end validation task itself surfaces whether initial assumptions from the spec's Assumption Validation Log held; treat validation output as input to spec review.

- **Phase 1 (framework scaffold and registration)**: No specific lessons prescribed. The work is mechanical shell creation from clear pattern references; no known risk pattern from the lessons corpus matches.

## Codebase Patterns Identified

This spec does not touch the WP component editor codebase. The relevant "codebase" is `.frameworks/praxis/` — the pattern source for every file authored here. The patterns borrowed are:

- **Framework/context split**: `.frameworks/praxis/` holds portable infrastructure; `.context/praxis/` holds project-local state. Discovery follows the identical split.

- **Routes.md grouping**: `.frameworks/praxis/routes.md:1-57` groups routes by workflow stage with trigger phrases per route entry. Discovery's routes.md follows the same shape with stages: Bootstrap, Workshop, Evolution, Synthesis, Meta.

- **SKILL.md frontmatter**: `name`, `description` (with trigger phrases), optional `model`, `effort`, `argument-hint`, `user-invocable`. Every discovery SKILL.md uses this convention.

- **Init 5-step pattern**: `.frameworks/praxis/routes/init/SKILL.md:18-76` — pre-flight idempotence check, create directories, write scaffold files with canonical content inline, verify in three sub-steps, success report with next-step instructions.

- **Index-plus-detail pattern**: `.context/praxis/lessons/index.yaml` and `.context/praxis/lessons/*.md` — index carries summaries and pointers, detail files carry full content. Discovery uses this for questions (per framework) and frameworks (registry).

- **Multi-phase interactive review with human gate**: `.frameworks/praxis/routes/compact-lessons/SKILL.md:1-80` — analysis, proposal, human review (explicit gate), execution, validation. Discovery uses this for category-retrospective and review-questions.

- **Reflection-style route reading accumulated state**: `.frameworks/praxis/routes/pause/SKILL.md:1-60` — read accumulated state for a scope, extended-thinking reflection, produce new artefact. Discovery adapts this for category-retrospective.

- **Conversational skill with phase gating**: `.frameworks/praxis/routes/create-spec/SKILL.md:1-80` — phased dialogue with explicit "wait for user approval" gates between phases. Discovery uses this for category session skills.

- **Dashboard/state-inspection skill**: `.frameworks/praxis/routes/review-progress/SKILL.md` — read accumulated state, aggregate, present options. Discovery uses this for the orchestrator.

## Deviation Budget

**Expected deviations**: 4-6 across 21 tasks (roughly the top end of healthy exploration)

**Reasoning**: Framework authoring against patterns we have never applied to discovery carries genuine discovery cost — the first category session skill (Phase 4) may reveal that the session-loop pattern needs adjustment, the first category retrospective (Phase 6) may show the session-artefact appendix schema needs tightening, the foundation synthesis (Phase 7) may show provenance links do not survive regeneration cleanly. Each of these is a flagged "What We're Assuming" item in the spec's Epistemic Humility section; deviation is the mechanism by which assumptions get validated or invalidated. A tighter budget would force premature convergence.

## Dependencies & Integration Points

**External dependencies**: None. The framework is pure markdown and YAML with no runtime code, no npm packages, no Docker requirements.

**Integration points**:

- `.frameworks/README.md` — discovery is registered here alongside praxis (disc-1-2)
- `.claude/CLAUDE.md` does not need changes — discovery is discoverable via `.frameworks/README.md` and the lazy-loading routing protocol already documented there
- `.context/praxis/specs/active.yaml` — this spec is registered here and will be moved to `completed.yaml` when Phase 8 completes

## Risk Assessment

**High risk areas**:

Phase 2 (seed question corpus) is the largest single phase at 10 hours. Risk is that web research produces shallow or generic seed questions, or that source citations are weak. Mitigation: strict application of `spec-assumption-verification` (every question traces to a primary source; verify by reading the source, not by recalling). If a framework's research produces fewer than 5 viable questions, broaden search before hitting quota.

Phase 4 (first category session skill) carries pattern-validity risk: if the session-loop shape is wrong, Phase 5 replicates the flaw three times. Mitigation: disc-4-2 is an explicit audit task after disc-4-1; its findings gate whether Phase 5 replicates as-is or incorporates fixes first.

Portability violations are a cross-phase risk — the framework must ship without wp-component-editor-specific bleed. Mitigation: `three-layered-portability-discipline` is prescribed as a phase-crossing lesson; every task's evaluator runs a grep for project-specific identifiers before passing.

**Unknown complexity**:

Category retrospective's signal-aggregation logic (disc-6-1) is the least-precedented piece — praxis has no direct analogue for aggregating structured signal from multiple session artefacts to drive corpus mutation. The pause + compact-lessons composition is the closest available pattern. Expected to surface design adjustments during authoring.

Foundation regeneration preservation (disc-7-1) has no direct precedent. Praxis's review-spec updates a spec based on reality but does not explicitly preserve prior human-edited phrasing across regenerations. Expected to surface design questions during authoring.

## Success Criteria

- [ ] Init produces a complete `.context/discovery/` tree with all 12 (or 13, pending decision in Phase 3) framework definitions and populated question corpora
- [ ] Init refuses to overwrite an existing populated `.context/discovery/` tree
- [ ] All nine user-invocable skills exist with valid frontmatter and are reachable via `.frameworks/discovery/routes.md`
- [ ] A session in at least one category produces a session artefact with both prose reasoning trail and structured YAML appendix
- [ ] A category retrospective produces a category synthesis document holding tensions explicitly and mutates the question corpus (at least one weight change or new question)
- [ ] Synthesise-foundation produces a usable brand foundation proposal with provenance links to category syntheses
- [ ] Re-entry on an existing session picks up prior state rather than starting fresh
- [ ] Skip-with-reason is logged when a framework is passed over, with entry in the framework registry
- [ ] Orchestrator surfaces state-appropriate next-step options without auto-invoking subordinate skills
- [ ] All authored content passes portability grep (zero hits for wp-component-editor, WordPress, npm, Docker)
- [ ] End-to-end flow validation (init → session → retrospective → foundation) succeeds against a test subject
