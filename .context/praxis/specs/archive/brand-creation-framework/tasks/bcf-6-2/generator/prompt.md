# Generator Prompt — bcf-6-2: Author check ad-hoc route SKILL (idea-vs-brand conversational test)

You are a generator authoring the `check` route SKILL — the brand framework's lightweight ad-hoc idea-vs-brand alignment test. This is praxis-style framework infrastructure: the deliverable is one new file at `.frameworks/brand/routes/check/SKILL.md` (plus creation of the parent directory if needed). After Phase 6 closes, the user can invoke `/brand check {subject-id} {idea}` to test a specific idea (tagline, colour choice, button copy, social-post draft, etc.) against the brand work the subject has done — and the route conducts a short conversational evaluation producing a three-outcome verdict (Aligned / Adjustable / Misaligned) with an optional note artefact.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) Route 7 `check` description; Architecture Overview (the lightweight ad-hoc route shape; user-initiated-only nature; load-scope discipline naming the lazy-relevant-framework loading); Acceptance Criteria (AC7 — check route's three-outcome shape with optional note artefact; AC11 lazy context loading).
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6 / bcf-6-2 section names the lightweight conversational route shape (≤ 10 exchanges), the three-outcome verdict (Aligned / Adjustable / Misaligned with Misaligned routing back to brand-framework for workshop rerun), the optional note artefact at `check/{date}-{slug}.md`, and the Gotchas paragraph (lazy-context-loading at the route level — must NOT pre-load all 24 framework artefacts; Misaligned routing must NOT be buried in a footnote).
- `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1's output. Confirms the orchestrator's `check` dispatch contract: `check` is NOT in the lazy-walk priority's six steps; the orchestrator dispatches to `check` only when the user explicitly names it ("I want to run check on this tagline", "run check"). The route's Philosophy section must mirror this user-initiated-only nature.
- `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2's output. Confirms the brand-framework runner's argument signature (`{subject-id} {framework-id}`) — the Misaligned-routes-back recovery path names this exact form.
- `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's output. Confirms the brand tree shape the route's pre-init refusal points at; confirms the framework registry shape the route reads to enumerate per-category framework artefacts the relevance heuristic considers.
- `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
- The predecessor handoff at `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-1/handoffs/generator-result-*.md` (highest-numbered iteration). Confirms the orchestrator's dispatch behaviour for `check` matches what the spec describes. **Live files win over briefing claims** — if the shipped brand orchestrator disagrees with the briefing, the live file is authoritative; flag the divergence in your handoff.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas your output must conform to.

There is no perfect sibling pattern source for `check`. foundation-impact (bcf-6-3) is authored later in the same phase and uses light phase structure (not the lightweight no-phase-gates shape check uses); bcf-5-1 orchestrator is the closest no-phase-gates precedent within brand. The route is genuinely novel in shape. Author from scratch using `skill-implementation.md`'s general SKILL discipline (read it as background), with these load-bearing constraints:

1. **No phase-gated flow.** Check is intentionally lightweight — a single short conversation (≤ 10 exchanges from idea presentation to verdict). Session-skill's phase-gated framing would impose unwarranted ceremony. No `## Phase 1`, `## Phase 2`, `## Phase 3` H3 sub-sections; no "Wait for user to explicitly approve moving forward" gates. The conversational evaluation flow lives in one H2 section as prose, not as gated phases.
2. **Lazy-relevant-framework loading.** Check reads the user's idea, identifies which 2-4 brand frameworks are relevant (heuristic — tagline → Verbal messaging-hierarchy + voice-system; colour → Visual colour decisions + System colour-system; button copy → Verbal voice-system + do-dont-pairs; etc.), and loads ONLY those frameworks' session artefacts and the relevant category synthesis. It does NOT pre-load all 24 framework artefacts. When the relevance heuristic is uncertain, the route asks the user ("Which areas of the brand should this check against?") before loading.
3. **Three-outcome verdict shape.** The evaluation produces exactly one of three outcomes: Aligned (idea fits; no action), Adjustable (idea fits with light edits; name the edits), Misaligned (idea conflicts; signal of a partial workshop rerun). Misaligned routes back to `/brand brand-framework {subject-id} {framework-id}` for the affected framework — explicitly, not buried in a footnote.
4. **Optional note artefact.** At the user's discretion at end of conversation, the route writes a note artefact at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md` containing the idea + the evaluation. The artefact is NOT mandatory; the conversation may close without one.
5. **Commit-when-produced.** Commit fires only if an artefact lands; no artefact = no commit. The route's write-scope is the single note artefact when one is produced.
6. **User-initiated-only.** Check is never surfaced as a default suggestion by the brand orchestrator's lazy-walk. The user explicitly invokes `/brand check {subject-id} {idea}`. The route's Philosophy section names this explicitly.

## Step 2 — Predecessor Runtime-Read

Confirm the predecessors landed at the expected paths:

```
ls .frameworks/brand/routes/brand/SKILL.md
ls .frameworks/brand/routes/brand-framework/SKILL.md
ls .frameworks/brand/routes/init/SKILL.md
ls .frameworks/brand/references/communication-style.md
```

Cross-verify the orchestrator's user-initiated-only dispatch contract:

```
rg -n 'check|foundation-impact' .frameworks/brand/routes/brand/SKILL.md
```

Confirm the orchestrator's Element 1 (Lazy-Walk Suggestion Priority) does NOT surface `check` as a default suggestion — `check` should appear only in the orchestrator's Lazy-Walk Suggestion Flow / Dispatch on acceptance section and Element 1's "user-initiated-only" anti-clause. If the orchestrator surfaces `check` as a default lazy-walk suggestion, that conflicts with the route's user-initiated-only nature — read the orchestrator's handoff and reconcile (the orchestrator's behaviour wins).

Cross-verify the brand-framework runner's argument signature:

```
rg -n 'argument-hint' .frameworks/brand/routes/brand-framework/SKILL.md
```

The Misaligned recovery path in check's Element 2 names `/brand brand-framework {subject-id} {framework-id}` — confirm this matches the runner's actual argument shape.

Create `.frameworks/brand/routes/check/` if it does not exist.

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/check/SKILL.md`** — the brand framework's idea-vs-brand alignment test route.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

Between `---` delimiters at the top:

- `name: check`
- `description:` — naming what the route does and the trigger phrases. Example: "Test a specific idea (tagline, colour, copy, social post, etc.) against the brand work the subject has done — short conversational evaluation producing a three-outcome verdict (Aligned / Adjustable / Misaligned), with optional note artefact at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md`. User-initiated only; the brand orchestrator does not surface this as a default suggestion. Triggers on 'run check', '/brand check', 'check this idea', 'test this against the brand', 'does this align with the brand'."
- `argument-hint: <subject-id> <idea>`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

### Opening Role Statement

One-paragraph framing immediately after the frontmatter:

> You are conducting a lightweight idea-vs-brand alignment test for one subject. The user names an idea — a tagline, a colour choice, a button copy draft, a social-post draft, a UI pattern — and you read the relevant subset of the subject's brand work, run a short conversational evaluation, produce a three-outcome verdict (Aligned / Adjustable / Misaligned) with rationale, and optionally write a note artefact at the user's discretion. Misaligned outcomes signal a partial workshop rerun and route back to the per-framework runner.

### Body H2 Sections (in order)

#### `## Philosophy and Lifecycle Role`

Prose. Required framings:

- Check is the brand framework's lightweight ad-hoc route — a single short conversation (≤ 10 exchanges from idea presentation to verdict) testing one specific idea against the subject's brand work. The route is NOT a workshop; it is a productivity tool for the user mid-design or mid-copy work who wants a quick brand-alignment read on a specific artefact.
- The route is **user-initiated only**. The brand orchestrator does NOT surface `check` as a default suggestion in its lazy-walk priority — the user explicitly invokes `/brand check {subject-id} {idea}`. The orchestrator's Element 1 names this anti-clause; check's runtime mirrors it.
- Single-voice main-thread facilitation. No sub-agents. The SKILL prose IS the route's runtime; its detailedness is what enables Phase 7 behavioural validation via verbatim recording from SKILL prose.
- Lazy context loading is load-bearing at this scale. The route reads only the 2-4 framework artefacts relevant to the idea — NOT all 24. The relevance heuristic surfaces the relevant frameworks; when uncertain, the route asks the user before loading.
- The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies.

#### `## Context Loading on Startup`

A numbered list, ordered so the pre-init refusal checks fire first. The loads:

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not assume.
2. The idea from the second positional argument. The idea may span multiple words; concatenate remaining positional arguments into the idea string. If the idea is missing or empty, ask the user "What idea would you like to check against the brand?" before proceeding.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init Refusal Branch 1 (foundation absent) and stop without writing.
4. Probe `.context/brand/` for existence. If absent or empty, route immediately to Pre-init Refusal Branch 2 (brand tree absent) and stop without writing.
5. **Relevance heuristic — identify 2-4 relevant frameworks based on the idea text.** Read `.context/brand/frameworks/index.yaml` (the framework registry — 24 entries across verbal / visual / system categories). Apply the heuristic:
   - Tagline / strapline / headline / messaging → Verbal: `messaging-hierarchy`, `voice-system`, possibly `archetype-expression`
   - Voice / tone / copy register → Verbal: `voice-system`, `ai-voice`, possibly `terminology-bank`
   - Specific word choice / banned-vs-preferred terms → Verbal: `terminology-bank`, `do-dont-pairs`
   - Button copy / error message / onboarding copy → Verbal: `voice-system`, `do-dont-pairs`, `messaging-hierarchy`
   - Colour choice / palette decision → Visual: `aaker-visual-bridge`, `visual-spectra`; System: `colour-system`
   - Typography choice → System: `typography-system`; possibly Visual: `aaker-visual-bridge`
   - Layout / spacing / shape decision → System: `spacing-shape-motion`; possibly Visual: `visual-spectra`, `distilled-principles`
   - Imagery / icon / illustration decision → System: `imagery-iconography`; possibly Visual: `reference-gathering`
   - Component design / pattern decision → System: `components-and-rules`
   - Social post / blog draft → Verbal: `messaging-hierarchy`, `voice-system`, `ai-voice`
   - Brand-architecture decision (sub-brand naming, monolithic-vs-branded-house choice) → Verbal: `brand-architecture`, `naming`
   When the heuristic is uncertain (the idea spans multiple domains; the idea is abstract enough to relate to several frameworks), **ask the user**: "Which areas of the brand should this check against? Verbal (voice, naming, messaging), Visual (colour, type, layout), or System (tokens, components)?" The user's answer narrows the load.
6. Load the relevant framework artefacts. For each identified framework, read the highest-version session artefact at `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`. If a framework has no session artefact, note its absence in the conversation and proceed with the artefacts that are present.
7. Read the relevant category synthesis (or syntheses) at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` for each category the relevant frameworks span. If a category synthesis is absent, note its absence in the conversation and proceed with session artefacts alone.
8. Optionally read `.context/brand/config/preferences.yaml` if present. Honour facilitator preferences. Absence is not an error.

The pre-init checks (steps 3 and 4) run before the conversation begins so the route never enters the evaluation loop to deliver a refusal.

**Lazy-context-loading bound.** The route reads 2-4 framework artefacts + 1-3 category syntheses + foundation (read implicitly only if relevant to the evaluation — not loaded by default) + the framework registry. **Never all 24 framework artefacts.** Even if the user's idea seems to span all categories, the route caps the load at 4 framework artefacts; if four feels too few, the idea may be too broad for `check` and the route asks the user to narrow.

#### `## Pre-init Refusal`

Two branches (mirroring the brand orchestrator's two-branch shape; Branch 1 takes precedence):

**Branch 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing. Embed the verbatim refusal message:

```
Brand check for subject `{subject-id}` cannot start: the discovery
foundation is missing.

  .context/discovery/subjects/{subject-id}/foundation.md (absent)

The brand framework consumes the discovery foundation as its upstream
input. Run discovery first and produce a foundation before invoking
check:

  /discovery discovery {subject-id}
  /discovery synthesise-foundation {subject-id}

Once `.context/discovery/subjects/{subject-id}/foundation.md` exists,
re-invoke /brand check {subject-id} {idea}.

No artefact was written.
```

**Branch 2 — Brand tree absent.** Fires when `.context/brand/` is missing or empty. Embed the verbatim refusal message:

```
This project has not yet been initialised for brand work. The
.context/brand/ tree does not exist on disk.

Run the brand init route first to scaffold the brand context tree:

  /brand init {subject-id}

Once the tree is in place and the subject has at least one workshop
session, re-invoke /brand check {subject-id} {idea}. (If no workshop
sessions are present, the check route can still run but its assessment
will be limited; running at least one workshop session first produces
substantive brand material to check against.)

No artefact was written.
```

The refusal runs before the conversation begins.

#### `## Conversational Evaluation Flow`

Prose, not phase-gated. Sub-sections:

- **Idea presentation.** Open with a brief framing: "Checking the idea `{idea}` against the brand work for subject `{subject-id}`. The relevant frameworks for this idea appear to be: {framework-list}. Loading their session artefacts." If the relevance heuristic was uncertain and the user clarified, name the user's answer here. Surface the loaded artefacts' core claims relevant to the idea — name the frameworks, summarise each framework's relevant principles / artefacts / rules from its session artefact and category synthesis. Keep this opening to one or two short paragraphs; the user is mid-task and looking for an alignment read, not a re-presentation of the brand work.
- **Short evaluation conversation.** Engage the user in a brief dialogue (≤ 10 exchanges) testing the idea against the relevant brand work. Surface tensions ("This tagline reads as competence-forward but voice-system tagged sophistication as primary — is the shift deliberate?"); ask the user to articulate intent ("What's the reason for the warm tone here? voice-spectra has us at 60% formal."); identify alignment or misalignment with concrete reference to the loaded artefacts. Do NOT just react impressionistically — every assessment claim should cite a specific artefact (e.g., "voice-system-v2.md tagged 'plain language' as a logic-level constraint" or "do-dont-pairs-v1.md flagged 'we're excited to announce' as off-brand under enthusiasm").
- **Three-outcome verdict.** Close the conversation with one of three outcomes. Name the outcome explicitly; provide brief rationale citing the relevant artefacts.
  - **Aligned** — The idea fits the brand work as the subject has articulated it. No action needed. The user can use the idea as-is.
  - **Adjustable** — The idea fits with light edits. Name the edits specifically (e.g., "The idea works but 'leverage' triggers the terminology-bank's banned list; substitute 'use' or 'apply'"). The user takes the suggested edits and uses the adjusted idea.
  - **Misaligned** — The idea conflicts with the brand work. The conflict may signal: (a) the idea is wrong for this brand (user discards the idea); or (b) the brand work is incomplete or inaccurate in the area the idea exposes (user runs a partial workshop rerun to deepen the relevant framework). The route names the affected framework(s) and routes back: "This Misalignment suggests deepening `{framework-id}` — run `/brand brand-framework {subject-id} {framework-id}` to surface the gap or contradiction."
- **Optional note artefact.** After the verdict, ask: "Would you like me to write a note artefact capturing this check? It'll land at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md` and survive as a record of this evaluation. Or close without an artefact." The user's choice determines whether Element 3 fires. The default behaviour on the user's silence (no explicit yes-or-no) is to ask once more, then close without an artefact if no clear answer — do not write an artefact on inferred consent.

#### `## The Three-Element Contract`

The three elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

##### `### Element 1 — Relevant-Framework Identification`

The route identifies 2-4 relevant frameworks before loading their session artefacts. The relevance heuristic is documented in Context Loading step 5 and operationalises:

- A keyword-and-domain mapping from common idea types (tagline / colour / button copy / etc.) to brand framework ids
- An explicit "ask the user when uncertain" branch when the heuristic returns ambiguous results
- A hard cap of 4 framework artefacts per check invocation. Ideas that seem to span more frameworks are too broad for `check`; the route asks the user to narrow.

The relevance-heuristic mapping is not exhaustive; it covers the common cases and provides a structured starting point. The user can override at any point ("Skip messaging-hierarchy; check this against voice-system only"). The route honours the user's narrowing.

**Lazy-load enforcement.** The route reads only the identified frameworks' session artefacts and the relevant category synthesis. It does NOT read all 24 framework artefacts. It does NOT read the question corpus. The bound is AC11 lazy-context-loading compliance at the route level — even at brand framework scale (24 frameworks; ~150 questions in the corpus), `check` reads ≤ 4 session artefacts + ≤ 3 category syntheses + the framework registry. The bound holds regardless of corpus growth in v2 (any future framework additions; any future question additions).

##### `### Element 2 — Three-Outcome Assessment Shape`

The route's evaluation closes with exactly one of three outcomes: **Aligned**, **Adjustable**, **Misaligned**. The route names the outcome verbatim — not synonyms, not paraphrases. The three outcomes are:

- **Aligned** — The idea fits the brand work as it stands. Rationale cites the relevant artefacts (e.g., "voice-system-v2.md logic-tagged 'warm but precise' as the brand's voice; this tagline fits cleanly within that constraint"). No action required.
- **Adjustable** — The idea fits with light edits. Rationale cites the relevant artefacts AND names the specific edits to make (e.g., "do-dont-pairs-v1.md flagged 'leverage' as off-brand; substitute 'use'; otherwise the idea fits voice-system-v2.md's tone-by-context map cleanly").
- **Misaligned** — The idea conflicts with the brand work. Rationale cites the conflict specifically. The route routes back to the per-framework runner explicitly: "This Misalignment suggests deepening `{framework-id}` — run `/brand brand-framework {subject-id} {framework-id}` to surface the gap or contradiction."

**Misaligned-routes-back-to-brand-framework discipline.** The recovery path naming `/brand brand-framework {subject-id} {framework-id}` MUST appear as part of the Misaligned outcome's rationale — not buried in a footnote, not implied. The user reading the verdict sees the next step explicitly. This is the productive use of Misaligned — it surfaces brand-work gaps the workshop can fill.

The route does NOT produce a fourth outcome ("uncertain", "borderline", "neutral"). The three-outcome shape is load-bearing — collapsing or expanding it breaks the contract.

##### `### Element 3 — Optional Note Artefact and Commit Discipline`

At the user's discretion at the end of the conversation, the route writes a note artefact at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md`. The artefact is OPTIONAL — the conversation may close without one and that is a valid outcome.

**Artefact format.** When produced:

```markdown
# Check: {idea-slug-titlecase} — {subject-id} — {date}

**Idea**: {idea-verbatim}

**Outcome**: {Aligned | Adjustable | Misaligned}

**Frameworks consulted**: {framework-id-list}

## Evaluation

{prose: the conversation's substantive findings — what aligned, what didn't, what edits to make if Adjustable, what workshop rerun to consider if Misaligned}

## Rationale

{prose: citations of the specific artefacts the evaluation drew from — session artefacts + category syntheses by path}
```

**Filename convention.** `{date}` is `YYYY-MM-DD`. `{slug}` is a kebab-case slug derived from the idea (e.g., `the-flexible-brand-tagline`, `cta-button-warm-blue`). Maximum 5 words / 50 characters; truncate gracefully.

**Commit discipline (commit-when-produced).** Commit fires ONLY if an artefact lands. The commit step:

1. **Stages only the note artefact** — `git add .context/brand/subjects/{subject-id}/check/{date}-{slug}.md`. Do not use `git add .` or `git add -A`.
2. **Composes a commit message** of the shape `check note: {idea-slug} for {subject-id} — {outcome}`. The body summarises the outcome and the frameworks consulted.
3. **Runs `git commit`** with the composed message via heredoc, including the standard `Co-Authored-By` trailer per the project's commit conventions.
4. **Captures the commit hash** and surfaces it to the user.

When no artefact is produced (user declined or did not request one), no commit fires. The conversation closes; the user has the verdict in conversation but no durable record. This is by design — `check` is a productivity tool, not a journaling system.

#### `## Boundaries`

Runs in the main conversation thread. Does not spawn sub-agents. Single-voice facilitation.

The route is **user-initiated only**. The brand orchestrator does not surface `check` as a default suggestion in its lazy-walk priority. The user invokes `/brand check {subject-id} {idea}` explicitly.

The route is **not phase-gated**. The conversational evaluation flow is prose with a single-conversation rhythm; there are no "Wait for user to explicitly approve moving forward" gates between phases. The brevity is load-bearing — adding gates would inflate ceremony beyond the route's lightweight purpose.

Scope is one subject + one idea per invocation. The route does not batch-check multiple ideas; the user re-invokes for each idea.

**Lazy-context-loading bound** (AC11 compliance at the route level): the route reads at most 4 framework artefacts + 3 category syntheses + the framework registry + optional preferences. The route does NOT pre-load all 24 framework artefacts and does NOT pre-load the question corpus. The cap holds regardless of corpus size.

**Write-scope is optional**: zero files when no artefact is produced; one file (the note artefact) when the user requests one. The write is the only state change the route makes; no other files are modified.

The route commits its own write per Element 3's commit discipline — but only when an artefact lands. No artefact = no commit. Staging is scoped to the note artefact only — never `git add .` or `-A`.

Does not invoke other skills (except `git add` / `git commit` for the optional commit step, which is the route's own version-control discipline). Does not spawn sub-agents. Does not write to `.frameworks/` or `.claude/`.

Communication style follows the prose-over-lists convention at `.frameworks/brand/references/communication-style.md`.

#### `## What This Route Does NOT Do`

Does not modify session artefacts, category syntheses, the foundation, the question corpus, the framework registry, the bundle, or any other brand or discovery file except the optional note artefact at `check/{date}-{slug}.md`. The brand work is the input authority; check is a read-and-evaluate route.

Does not propagate check findings back into brand artefacts. If a Misaligned outcome reveals a gap in the brand work, the recovery is for the user to run `/brand brand-framework {subject-id} {framework-id}` separately — check itself never writes back to session artefacts or syntheses.

Does not pre-load all 24 framework artefacts. The lazy-relevant-framework loading heuristic is the discipline (AC11 compliance at the route level). Even if the user's idea seems to span all categories, the route caps the load at 4 framework artefacts; if more feel necessary, the idea is too broad for `check` and the route asks the user to narrow.

Does not produce a fourth outcome beyond Aligned / Adjustable / Misaligned. The three-outcome shape is the contract. Boundary cases land in Adjustable (the idea fits with edits) or Misaligned (the idea reveals a brand-work gap), not in a "neutral" or "uncertain" fourth verdict.

Does not bury the Misaligned-routes-back-to-brand-framework recovery path in a footnote. The recovery path naming `/brand brand-framework {subject-id} {framework-id}` appears as part of the Misaligned outcome's rationale prose — visible to the user reading the verdict, not requiring them to scroll past the verdict to find it.

Does not write a note artefact on inferred consent. The user must explicitly request the artefact. Silence at the end-of-conversation prompt is asked once more and then closed without an artefact.

Does not commit when no artefact is produced. No artefact = no commit. The commit step is conditional on the artefact landing.

Does not run validation commands, tests, or project tooling. No build commands, no linters. The route is a conversational facilitator and an optional single-file writer, not an executor of project-level tooling.

Does not surface check as a default suggestion. The orchestrator never suggests check via its lazy-walk priority; the user explicitly invokes it. This boundary is shared with `foundation-impact` — both routes are user-initiated only.

Does not embed brand-framework-tooling assumptions in the note artefact. The artefact is generic markdown readable as a standalone evaluation record; it does not require brand-framework infrastructure to interpret.

## Step 5 — Cross-Reference Discipline

When you write the Pre-init Refusal section, confirm the foundation path matches `.context/discovery/subjects/{subject-id}/foundation.md` (the orchestrator's Branch 1 path; the runner's foundation check; the spec's Routes 7 description). When you write the Misaligned recovery path in Element 2, confirm `/brand brand-framework {subject-id} {framework-id}` matches the brand-framework runner's argument signature (bcf-5-2 output) verbatim. When you write the relevance heuristic in Context Loading step 5, confirm the framework ids you name (messaging-hierarchy, voice-system, etc.) match the registry's actual ids — read `.context/brand/frameworks/index.yaml` (or `.frameworks/brand/routes/init/SKILL.md` File 1) and cross-check.

## Step 6 — Acceptance Reasoning Enumeration

When writing your `handoffs/generator-result.md`, the Acceptance Reasoning section must enumerate the contract structurally (boilerplate is a finding). At minimum, include:

- **Frontmatter**: cite the line numbers for `name`, `description`, `argument-hint` (confirming both `<subject-id>` and `<idea>` slots), `user-invocable`, `model`, `effort`.
- **Philosophy section**: cite the heading line and confirm the five required framings (lightweight ad-hoc not workshop; user-initiated-only; single-voice no-subagent; lazy-context-loading at the route level; prose-over-lists communication style).
- **Context Loading**: cite the section heading line and enumerate the 8 numbered loads. Confirm the foundation-check appears at step 3 (before brand-tree check at step 4). Confirm the relevance heuristic in step 5 covers the common idea types AND the user-asks-when-uncertain branch.
- **Two-branch refusal**: cite both branch headings; confirm each carries the three required elements (path absence explanation + recovery path + no-write assertion); confirm Branch 1 (foundation) takes precedence over Branch 2 (brand tree).
- **Conversational Evaluation Flow**: cite the H2 heading and confirm the three required sub-sections (idea presentation; short evaluation conversation; three-outcome verdict close). Confirm the absence of phase-gated H3 sub-sections (no "Phase 1" / "Phase 2" headings; no "Wait for user to explicitly approve moving forward" gates).
- **Three-Element Contract**: cite each H3 heading; for Element 1 enumerate the relevance heuristic + the 4-framework cap + the lazy-load enforcement; for Element 2 enumerate the three outcomes verbatim + the Misaligned-routes-back-to-brand-framework discipline NOT-in-a-footnote; for Element 3 enumerate the artefact format + filename convention + commit-when-produced discipline.
- **Boundaries**: cite each required statement (user-initiated-only, not-phase-gated, one-subject-one-idea-per-invocation, lazy-context-loading-AC11, optional-write-scope, commit-when-produced).
- **What-Route-NOT-Do**: enumerate each required negative-scope statement.
- **Cross-source discipline**: confirm the Misaligned recovery path matches the brand-framework runner's argument signature; confirm the relevance heuristic's framework ids match the registry.

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md` — the standard four-section structure (what was implemented, files changed, deviations, lessons applied) plus the Acceptance Reasoning section.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns and any pattern-source reading overhead (check has no perfect sibling pattern — the route is genuinely novel in shape — so the authoring may surface friction the template catalogue has not yet absorbed).

## What You Do NOT Do

You do not run tests, type-check, or lint. The evaluator handles that.
You do not write progress entries or update task status. The documentation agent handles that.
You do not stage or commit. The orchestrator handles git operations.
You do not spawn sub-agents. You author SKILL.md content in the main conversation thread.
