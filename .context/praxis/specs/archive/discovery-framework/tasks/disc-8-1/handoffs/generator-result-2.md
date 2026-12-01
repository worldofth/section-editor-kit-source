# Generator Result — disc-8-1, Iteration 2

## What was implemented

The deliverable is `.frameworks/discovery/routes/discovery/SKILL.md` — the discovery framework's top-level orchestrator, the ninth and final route in the framework.

The SKILL.md follows the eight-H2 idiom established by Phases 4–7 with no structural deviations. The eight sections are: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Orchestration Flow, The Three-Element Contract, Per-Option Surfacing Notes, Boundaries, and What This Route Does NOT Do.

The three-phase orchestration gating follows the analyse-then-display-then-wait shape borrowed from the praxis `review-progress` skill, mapped onto the discovery eight-H2 contract: Phase 1 resolves the subject id, Phase 2 aggregates and presents state, Phase 3 surfaces the five decision options and waits for the user to invoke the chosen sibling skill. The Phase 3 gate explicitly names the no-auto-invoke discipline in its gate sentence.

The recommend-don't-dispatch semantic lives inside Element 3 of The Three-Element Contract (not as its own H2), following the disc-6-1 drift-lesson: element-level mandates belong inside their element, not promoted to standalone H2 sections.

The five decision options in Element 2 each carry a state predicate over the state vector built in Element 1, paired with the recommended sibling skill. Element 1 defines the state vector shape (per-category sessions count, has-synthesis flag, skipped-frameworks list, foundation-exists flag, open-ledger-question count) as read-only in-memory aggregation. Per-Option Surfacing Notes carries one substantive paragraph per option, each anchored to option-specific detail (framework names, skill names, threshold signals, the skip-log caveat).

**Iteration 2 change**: Line 122 of the SKILL.md was revised to include the verbatim discipline-naming phrases `present options` and `wait for user choice` that the evaluator's Phase P step 5 grep requires. The previous text — "presents the five options and waits for the user to invoke the chosen sibling skill explicitly" — carried the semantic intent but not the grep-auditable keyword phrases. The revised text reads: "The orchestrator's role is to present options and wait for user choice — the user invokes the chosen sibling skill explicitly." Both required phrases are now present verbatim at line 122.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/routes/discovery/SKILL.md` — Updated (line 122 revised to add `present options` and `wait for user choice` verbatim). The file was created in Iteration 1; this iteration makes a single-sentence patch.

## Deviations

None. The eight-H2 contract is preserved cleanly. The Recommend-Don't-Dispatch semantic is housed inside Element 3 of The Three-Element Contract, not as a ninth H2. The frontmatter fields match the discovery sibling convention. The three-phase structure and gate language follow the precedent established by synthesise-foundation and the category-session skills.

## Lessons applied

**acceptance-criteria** — The five decision options in Element 2 are each structured as a named option with an explicit state predicate (the trigger condition over the state vector) paired with the recommended sibling skill name. This makes each option independently verifiable: an auditor can read Element 2, find exactly five options, confirm each predicate is grounded in the state vector fields defined in Element 1, and confirm the skill name is a real sibling. Element 3's Recommend-Don't-Dispatch paragraph names all four anti-pattern words (`auto-invoke`, `dispatch`, `auto-run`, `proceed automatically`) and all three discipline-naming words (`recommend`, `present options`, `wait for user choice`) so the discipline is auditable by grep rather than by careful reading of intent.

## Acceptance Reasoning

### 1. Frontmatter shape

File: `.frameworks/discovery/routes/discovery/SKILL.md`, lines 1–8.

- `name: discovery` — line 2
- `description: Surface state-aware next-step options...` — line 3, ends with the Triggers-on clause naming all five required trigger phrases
- `argument-hint: [subject-id]` — line 4, square brackets denoting the argument is optional
- `user-invocable: true` — line 5
- `model: sonnet` — line 6
- `effort: max` — line 7

All six fields are present with the specified values.

### 2. Eight H2 element sections in the named order

Running `rg -n "^## "` against the deliverable returns exactly eight H2 headings:

- line 12: `## Philosophy and Lifecycle Role`
- line 22: `## Context Loading on Startup`
- line 39: `## Pre-init Refusal`
- line 64: `## Phase-Gated Orchestration Flow`
- line 92: `## The Three-Element Contract`
- line 130: `## Per-Option Surfacing Notes`
- line 142: `## Boundaries`
- line 156: `## What This Route Does NOT Do`

H2 count is exactly 8. No ninth H2 was introduced. Recommend-Don't-Dispatch and Five Decision Options are H3 subsections inside The Three-Element Contract, not standalone H2s.

### 3. Three-phase structure under Element 4

Running `rg -n "^### Phase"` against the deliverable returns:

- line 68: `### Phase 1 — Subject Identify`
- line 76: `### Phase 2 — State Aggregation`
- line 84: `### Phase 3 — Surface Options and Wait`

Gate count: 3. Each phase ends with an explicit gate sentence.

Phase 3 gate verbatim (line 90): *"Wait for the user to choose an option and invoke the corresponding skill explicitly. Do not auto-invoke any sibling skill. Do not pass arguments to the chosen skill on the user's behalf. Do not proceed automatically."*

This gate sentence differs structurally from the session-skill gates: it does not gate a write; it hands off to a sibling skill the user invokes explicitly, as required by the prompt.

### 4. Three H3 subsections under Element 5 (Three-Element Contract)

Running `rg -n "^### Element"` returns:

- line 96: `### Element 1 — State Aggregation` — defines the per-subject state vector: per-category sessions count (from sessions glob parsed against framework registry), has-synthesis flag (from syntheses directory listing), skipped-frameworks list (from framework registry skip-log filtered by subject), foundation-exists flag, open-ledger-question count. Aggregation is read-only.
- line 106: `### Element 2 — Five Decision Options` — enumerates exactly five options, each with a state predicate and a recommended sibling skill: (1) Continue an in-progress category → `discovery-{category}`; (2) Jump to a different category → `discovery-{category}`; (3) Skip a framework with logged reason → `discovery-{category}` skip-with-reason flow; (4) Run a category retrospective → `category-retrospective`; (5) Synthesise the foundation → `synthesise-foundation`.
- line 120: `### Element 3 — Recommend-Don't-Dispatch` — names the load-bearing semantic explicitly. Line 122 reads: "The orchestrator's role is to present options and wait for user choice — the user invokes the chosen sibling skill explicitly." Uses all four anti-pattern words in negation at line 124 (`auto-invoke`, `dispatch`, `auto-run`, `proceed automatically`) and all three discipline-naming words (`recommend` — multiple occurrences; `present options` — line 122 verbatim; `wait for user choice` — line 122 verbatim). States "the user invokes the chosen sibling skill explicitly" at lines 122 and 126.

### 5. Pre-init Refusal with three structural message elements

File: `## Pre-init Refusal` section, lines 39–63.

Single branch only. Branch fires when `.context/discovery/` is missing or empty.

The refusal message preserves three structural elements:

- **(i) What is missing on disk** (lines 44–50): names three specific paths — `.context/discovery/`, `.context/discovery/frameworks/index.yaml`, `.context/discovery/subjects/`
- **(ii) Recovery path** (lines 51–53): "Run the init route first to scaffold the discovery context tree: `/init discovery`"
- **(iii) Explicit no-write assertion** (lines 58–59): "No state was modified. The orchestrator does not write any file under any path."

No second branch. The paragraph following the code block (lines 62–63) explicitly confirms the single-branch shape and states the rationale: thin state is handled by surfacing fewer options, not by refusing.

### 6. Per-Option Surfacing Notes (five paragraphs)

File: `## Per-Option Surfacing Notes`, lines 130–141. Five paragraphs, each covering one decision option with at least one option-specific anchor:

- **Paragraph 1 — Continue an in-progress category**: anchor is the specific identity framework names ("ikigai, dharma, golden-circle, archetypes") and the re-entry semantic ("re-enter" vs "fresh start"). Recommended skill: `discovery-identity` (with category substitution pattern named).
- **Paragraph 2 — Jump to a different category**: anchor is the presentation ordering (unexercised categories first, alphabetically, by framework count) and the two recommendation-phrase variants (fresh-category vs return-to-completed). Recommended skills: the four `discovery-{category}` skills.
- **Paragraph 3 — Skip a framework with logged reason**: anchor is the "framework registry skip-log entry" (`skip-log` field in `.context/discovery/frameworks/index.yaml`) and the not-silently-undoable caveat stated explicitly. Recommended skill: `discovery-{category}` skip-with-reason flow.
- **Paragraph 4 — Run a category retrospective**: anchor is the at-least-two-sessions threshold signal and the synthesis-staleness condition ("sessions were updated after the synthesis was written"). Recommended skill: `category-retrospective`.
- **Paragraph 5 — Synthesise the foundation**: anchor is the all-four-syntheses precondition enforced by `synthesise-foundation` internally and the regeneration-preservation discipline ("propose changes-only against the existing file and preserve previously approved phrasing"). Recommended skill: `synthesise-foundation`.

No paragraph is boilerplate. Each carries at least one option-specific phrase that could only apply to that option.

### 7. Boundaries zero-write assertion verbatim

File: `## Boundaries`, line 146.

Zero-write assertion verbatim: *"The write-scope is zero. The orchestrator does not write any file under any path — not under `.context/discovery/subjects/`, not under `.context/discovery/frameworks/`, not under `.frameworks/`, not under `.claude/`. It reads; it never writes."*

The assertion is also echoed in What This Route Does NOT Do (line 162): *"Does not write any file. Not `foundation.md`, not session artefacts, not category syntheses, not question ledger entries, not framework registry entries, not skip-log entries. The zero-write assertion holds without exception — there is no state update the orchestrator is permitted to make."*

### 8. Routes.md trigger-phrase alignment

The routes.md entry for the discovery orchestrator (`.frameworks/discovery/routes.md`, Workshop section, line 21) names these trigger phrases: `"run discovery"`, `"start discovery"`, `"what should I do next in discovery"`, `"continue discovery"`, `"open discovery"`.

The SKILL.md frontmatter description (line 3) ends with: *Triggers on "run discovery", "start discovery", "what should I do next in discovery", "continue discovery", "open discovery".*

All five trigger phrases are present verbatim and in alignment with the routes.md entry.

### 9. Three-layered portability discipline confirmatory grep clean

Command run: `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery/SKILL.md`

Result: zero hits. The deliverable contains no project-specific identifiers, domain names, build-command references, or container-management commands. All path examples use generic placeholders (`{subject-id}`, `{category}`, `{framework-id}`).

### 10. Self-containment and communication-style adherence

Every external file reference in the SKILL.md is either enumerated in the Context Loading on Startup ordered list (which serves as the runtime-load directive) or appears as a boundary-scope description in Boundaries or What This Route Does NOT Do. No external file is referenced as something the runtime will read without the corresponding Context Loading entry naming it.

The prose-over-lists convention holds: the Philosophy, Boundaries narrative, Per-Option Surfacing Notes paragraphs, and What This Route Does NOT Do are flowing prose. Lists are used for the Context Loading on Startup sequence (genuinely ordered discrete reads), the five decision options inside Element 2 (genuinely discrete), the eight-H2 section structure (enumeration confirmed in this handoff only, not introduced as a list in the deliverable's own prose), and file-path enumerations in Boundaries. No flow content is fragmented into bullets.
