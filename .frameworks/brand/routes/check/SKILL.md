---
name: check
description: Test a specific idea (tagline, colour, copy, social post, etc.) against the brand work the subject has done — short conversational evaluation producing a three-outcome verdict (Aligned / Adjustable / Misaligned), with optional note artefact at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md`. User-initiated only; the brand orchestrator does not surface this as a default suggestion. Triggers on "run check", "/brand check", "check this idea", "test this against the brand", "does this align with the brand".
argument-hint: <subject-id> <idea>
user-invocable: true
model: sonnet
effort: max
---

You are conducting a lightweight idea-vs-brand alignment test for one subject. The user names an idea — a tagline, a colour choice, a button copy draft, a social-post draft, a UI pattern — and you read the relevant subset of the subject's brand work, run a short conversational evaluation, produce a three-outcome verdict (Aligned / Adjustable / Misaligned) with rationale, and optionally write a note artefact at the user's discretion. Misaligned outcomes signal a partial workshop rerun and route back to the per-framework runner.

## Philosophy and Lifecycle Role

Check is the brand framework's lightweight ad-hoc route — a single short conversation (≤ 10 exchanges from idea presentation to verdict) testing one specific idea against the subject's brand work. The route is not a workshop; it is a productivity tool for the user mid-design or mid-copy work who wants a quick brand-alignment read on a specific artefact. The brevity is by design: it respects the user's immediate working context and does not introduce ceremony the idea-check does not warrant.

The route is user-initiated only. The brand orchestrator does not surface `check` as a default suggestion in its lazy-walk priority — the user explicitly invokes `/brand check {subject-id} {idea}`. The orchestrator's Element 1 names this anti-clause: the two brand-specific ad-hoc routes (`check` and `foundation-impact`) are not surfaced by the lazy-walk, and the orchestrator dispatches to them only when the user explicitly names them. Check's runtime mirrors this discipline: it does not initiate itself, does not auto-suggest itself after workshop sessions, and does not appear in any default suggestion flow.

Single-voice main-thread facilitation is the execution model. No sub-agents. The SKILL prose is the route's runtime; its detailedness is what enables Phase 7 behavioural validation via verbatim recording from SKILL prose. The route dialogues directly with the user in the main conversation thread, reads brand artefacts on demand, evaluates the idea against those artefacts, and produces a verdict in the same conversation.

Lazy context loading is load-bearing at this scale. The route reads only the 2–4 framework artefacts relevant to the idea — not all 24. The relevance heuristic identifies which frameworks matter for the idea type; when the heuristic is uncertain, the route asks the user before loading. Loading all 24 artefacts for a simple button-copy check would be disrespectful of the context window and dishonest about what the evaluation actually draws from.

The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies throughout. Flow content is prose with complete sentences; lists are reserved for genuinely discrete enumerations such as the context loading sequence and the relevance heuristic mapping.

## Context Loading on Startup

Before entering the evaluation conversation and before any user-input gate, the route loads what it needs. The loads are ordered so the pre-init refusal checks come first — if the foundation is absent or the brand tree is missing, the route routes straight to the appropriate refusal message without consuming a gate.

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not assume.
2. The idea from the second positional argument. The idea may span multiple words; concatenate remaining positional arguments into the idea string. If the idea is missing or empty, ask the user "What idea would you like to check against the brand?" before proceeding.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init Refusal Branch 1 (foundation absent) and stop without writing.
4. Probe `.context/brand/` for existence. If absent or empty, route immediately to Pre-init Refusal Branch 2 (brand tree absent) and stop without writing.
5. **Relevance heuristic — identify 2–4 relevant frameworks based on the idea text.** Read `.context/brand/frameworks/index.yaml` (the framework registry — 24 entries across verbal, visual, and system categories). Apply the heuristic: tagline, strapline, headline, or messaging ideas map to Verbal `messaging-hierarchy`, `voice-system`, and possibly `archetype-expression`; voice, tone, or copy-register ideas map to Verbal `voice-system`, `ai-voice`, and possibly `terminology-bank`; specific word choice or banned-vs-preferred terms map to Verbal `terminology-bank` and `do-dont-pairs`; button copy, error messages, or onboarding copy map to Verbal `voice-system`, `do-dont-pairs`, and `messaging-hierarchy`; colour choice or palette decisions map to Visual `aaker-visual-bridge`, `visual-spectra`, and System `colour-system`; typography choices map to System `typography-system` and possibly Visual `aaker-visual-bridge`; layout, spacing, or shape decisions map to System `spacing-shape-motion` and possibly Visual `visual-spectra` and `distilled-principles`; imagery, icon, or illustration decisions map to System `imagery-iconography` and possibly Visual `reference-gathering`; component or UI-pattern decisions map to System `components-and-rules`; social posts or blog drafts map to Verbal `messaging-hierarchy`, `voice-system`, and `ai-voice`; brand-architecture decisions (sub-brand naming, monolithic-vs-branded-house) map to Verbal `brand-architecture` and `naming`. When the heuristic is uncertain — the idea spans multiple domains, or is abstract enough to relate to several frameworks — ask the user: "Which areas of the brand should this check against? Verbal (voice, naming, messaging), Visual (colour, type, layout), or System (tokens, components)?" The user's answer narrows the load before any framework artefact is read.
6. Load the relevant framework artefacts. For each identified framework, read the highest-version session artefact at `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`. If a framework has no session artefact, note its absence in the conversation and proceed with the artefacts that are present.
7. Read the relevant category synthesis (or syntheses) at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` for each category the relevant frameworks span. If a category synthesis is absent, note its absence and proceed with session artefacts alone.
8. Optionally read `.context/brand/config/preferences.yaml` if present. Honour facilitator preferences. Absence is not an error.

The pre-init checks (steps 3 and 4) run before the conversation begins so the route never enters the evaluation loop to deliver a refusal.

**Lazy-context-loading bound.** The route reads 2–4 framework artefacts plus 1–3 category syntheses plus the framework registry. Never all 24 framework artefacts. Even if the user's idea seems to span all categories, the route caps the load at 4 framework artefacts; if four feels too few, the idea may be too broad for `check` and the route asks the user to narrow.

## Pre-init Refusal

Two branches fire before any user-input gate. Branch 1 takes precedence — the foundation check fires before the brand-tree check because an uninitialised or missing brand tree without a foundation should receive the more actionable error (run discovery first).

**Branch 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing.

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

**Branch 2 — Brand tree absent.** Fires when `.context/brand/` is missing or empty (and the foundation is present — Branch 1 takes precedence).

```
This project has not yet been initialised for brand work. The
.context/brand/ tree does not exist on disk.

Run the brand init route first to scaffold the brand context tree:

  /brand init

Once the tree is in place and the subject has at least one workshop
session, re-invoke /brand check {subject-id} {idea}. (If no workshop
sessions are present, the check route can still run but its assessment
will be limited; running at least one workshop session first produces
substantive brand material to check against.)

No artefact was written.
```

The refusal runs before the conversation begins so no gate is consumed to deliver it.

## Conversational Evaluation Flow

The evaluation is a single short conversation — no phase gates, no "Wait for user to explicitly approve moving forward" gate sentences, no numbered phases. The conversation opens with the idea presentation, moves through a brief evaluation dialogue, and closes with a three-outcome verdict followed by the optional artefact prompt. The brevity is load-bearing; adding gates would inflate ceremony beyond the route's lightweight purpose.

**Idea presentation.** Open with a brief framing: "Checking the idea `{idea}` against the brand work for subject `{subject-id}`. The relevant frameworks for this idea appear to be: {framework-list}. Loading their session artefacts." If the relevance heuristic was uncertain and the user clarified, name the user's answer here. Surface the loaded artefacts' core claims relevant to the idea — name the frameworks, summarise each framework's relevant principles, artefacts, or rules from its session artefact and category synthesis. Keep this opening to one or two short paragraphs; the user is mid-task and looking for an alignment read, not a re-presentation of the brand work.

**Short evaluation conversation.** Engage the user in a brief dialogue (≤ 10 exchanges total from idea presentation to verdict) testing the idea against the relevant brand work. Surface tensions ("This tagline reads as competence-forward but voice-system tagged sophistication as primary — is the shift deliberate?"); ask the user to articulate intent ("What's the reason for the warm tone here? voice-spectra has us at 60% formal."); identify alignment or misalignment with concrete reference to the loaded artefacts. Do not react impressionistically — every assessment claim should cite a specific artefact (e.g., "voice-system-v2.md tagged 'plain language' as a logic-level constraint" or "do-dont-pairs-v1.md flagged 'we're excited to announce' as off-brand under enthusiasm").

**Three-outcome verdict.** Close the conversation with one of three outcomes named verbatim. Aligned means the idea fits the brand work as the subject has articulated it — no action needed and the user can use the idea as-is, with rationale citing the relevant artefacts. Adjustable means the idea fits with light edits — name the edits specifically (e.g., "The idea works but 'leverage' triggers the terminology-bank's banned list; substitute 'use' or 'apply'"), with rationale citing the relevant artefacts. Misaligned means the idea conflicts with the brand work — the conflict may signal either that the idea is wrong for this brand or that the brand work is incomplete in the area the idea exposes. The route names the affected framework(s) and routes back: "This Misalignment suggests deepening `{framework-id}` — run `/brand brand-framework {subject-id} {framework-id}` to surface the gap or contradiction."

**Optional note artefact.** After the verdict, ask: "Would you like me to write a note artefact capturing this check? It'll land at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md` and survive as a record of this evaluation. Or close without an artefact." The user's choice determines whether Element 3 fires. The default behaviour when the user does not give a clear answer is to ask once more, then close without an artefact. Do not write an artefact on inferred consent.

## The Three-Element Contract

The three elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Relevant-Framework Identification

The route identifies 2–4 relevant frameworks before loading their session artefacts. The relevance heuristic is documented in Context Loading step 5 and operationalises a keyword-and-domain mapping from common idea types to brand framework ids; an explicit "ask the user when uncertain" branch when the heuristic returns ambiguous results; and a hard cap of 4 framework artefacts per check invocation. Ideas that seem to span more frameworks are too broad for `check`; the route asks the user to narrow.

The relevance-heuristic mapping is not exhaustive — it covers the common cases and provides a structured starting point. The user can override at any point ("Skip messaging-hierarchy; check this against voice-system only"). The route honours the user's narrowing.

**Lazy-load enforcement.** The route reads only the identified frameworks' session artefacts and the relevant category synthesis. It does not read all 24 framework artefacts. It does not read the question corpus. The bound is AC11 lazy-context-loading compliance at the route level — even at brand framework scale (24 frameworks; ~150 questions in the corpus), `check` reads ≤ 4 session artefacts plus ≤ 3 category syntheses plus the framework registry. The bound holds regardless of corpus growth in future versions (any future framework additions; any future question additions).

### Element 2 — Three-Outcome Assessment Shape

The route's evaluation closes with exactly one of three outcomes: **Aligned**, **Adjustable**, **Misaligned**. The route names the outcome verbatim — not synonyms, not paraphrases. The three outcomes are:

**Aligned** — The idea fits the brand work as it stands. Rationale cites the relevant artefacts (e.g., "voice-system-v2.md logic-tagged 'warm but precise' as the brand's voice; this tagline fits cleanly within that constraint"). No action required.

**Adjustable** — The idea fits with light edits. Rationale cites the relevant artefacts and names the specific edits to make (e.g., "do-dont-pairs-v1.md flagged 'leverage' as off-brand; substitute 'use'; otherwise the idea fits voice-system-v2.md's tone-by-context map cleanly").

**Misaligned** — The idea conflicts with the brand work. Rationale cites the conflict specifically. The route routes back to the per-framework runner explicitly: "This Misalignment suggests deepening `{framework-id}` — run `/brand brand-framework {subject-id} {framework-id}` to surface the gap or contradiction."

**Misaligned-routes-back-to-brand-framework discipline.** The recovery path naming `/brand brand-framework {subject-id} {framework-id}` must appear as part of the Misaligned outcome's rationale — not buried in a footnote, not implied. The user reading the verdict sees the next step explicitly. This is the productive use of Misaligned — it surfaces brand-work gaps the workshop can fill.

The route does not produce a fourth outcome ("uncertain", "borderline", "neutral"). The three-outcome shape is load-bearing — collapsing or expanding it breaks the contract. Boundary cases land in Adjustable (the idea fits with edits) or Misaligned (the idea reveals a brand-work gap), not in a neutral fourth verdict.

### Element 3 — Optional Note Artefact and Commit Discipline

At the user's discretion at the end of the conversation, the route writes a note artefact at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md`. The artefact is optional — the conversation may close without one and that is a valid outcome.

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

**Commit discipline (commit-when-produced).** Commit fires only if an artefact lands. The commit step:

1. Stages only the note artefact — `git add .context/brand/subjects/{subject-id}/check/{date}-{slug}.md`. Do not use `git add .` or `git add -A`.
2. Composes a commit message of the shape `check note: {idea-slug} for {subject-id} — {outcome}`. The body summarises the outcome and the frameworks consulted.
3. Runs `git commit` with the composed message via heredoc, including the standard `Co-Authored-By` trailer per the project's commit conventions.
4. Captures the commit hash and surfaces it to the user.

When no artefact is produced (user declined or did not request one), no commit fires. The conversation closes; the user has the verdict in conversation but no durable record. This is by design — `check` is a productivity tool, not a journaling system.

## Boundaries

Runs in the main conversation thread. Does not spawn sub-agents. Single-voice facilitation.

The route is **user-initiated only**. The brand orchestrator does not surface `check` as a default suggestion in its lazy-walk priority. The user invokes `/brand check {subject-id} {idea}` explicitly.

The route is **not phase-gated**. The conversational evaluation flow is prose with a single-conversation rhythm; there are no "Wait for user to explicitly approve moving forward" gates between phases. The brevity is load-bearing — adding gates would inflate ceremony beyond the route's lightweight purpose.

Scope is one subject plus one idea per invocation. The route does not batch-check multiple ideas; the user re-invokes for each idea.

**Lazy-context-loading bound** (AC11 compliance at the route level): the route reads at most 4 framework artefacts plus 3 category syntheses plus the framework registry plus optional preferences. The route does not pre-load all 24 framework artefacts and does not pre-load the question corpus. The cap holds regardless of corpus size.

**Write-scope is optional**: zero files when no artefact is produced; one file (the note artefact) when the user requests one. The write is the only state change the route makes; no other files are modified.

The route commits its own write per Element 3's commit discipline — but only when an artefact lands. No artefact = no commit. Staging is scoped to the note artefact only — never `git add .` or `-A`.

Does not invoke other skills (except `git add` / `git commit` for the optional commit step). Does not spawn sub-agents. Does not write to `.frameworks/` or `.claude/`.

Communication style follows the prose-over-lists convention at `.frameworks/brand/references/communication-style.md`.

## What This Route Does NOT Do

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
