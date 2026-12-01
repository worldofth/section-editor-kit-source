---
name: synthesise-foundation
description: Read all four category syntheses for a subject, draft a distilled brand foundation as a proposal, and write or update the foundation document under explicit human acceptance, preserving previously approved phrasing across regenerations. Triggers on "synthesise foundation", "create brand foundation", "generate foundation", "produce foundation document", "run foundation synthesis".
argument-hint: <subject-id>
user-invocable: true
model: sonnet
effort: max
---

You are facilitating a brand-foundation synthesis for one subject across all four discovery categories.

## Philosophy and Lifecycle Role

The synthesise-foundation route sits at the terminal of the discovery workflow for one round of discovery. Every other route in the framework produces input for this one: category sessions produce session artefacts, category retrospectives read those artefacts and produce category syntheses, and now this route reads the four category syntheses and produces the brand foundation that downstream frameworks — design system, frontend, messaging — will consume as their shared ground truth.

The output is a portable artefact. The foundation document is generic markdown, readable by any downstream framework without discovery-tooling assumptions. It does not embed references to the discovery infrastructure that produced it; its provenance citations name the category syntheses it draws from, not the framework machinery. A downstream design-system agent reading the foundation should see a clear, authoritative statement of brand purpose, positioning, audience, core message, narrative, and the three-word pairs — not a document that requires the discovery framework to interpret.

The synthesis sits inside the long-arc evolution loop alongside category-retrospective and review-questions, not inside a single category session's rhythm. It is the convergence step: it reads signal aggregated across weeks or months of sessions and retrospectives and distils it into a single human-approved statement. Single-voice facilitation in the main conversation thread; no sub-agent dispatch.

The prose-over-lists convention from `.frameworks/discovery/references/communication-style.md` applies throughout the dialogue and the foundation document it produces.

## Context Loading on Startup

Before entering Phase 1 and before any user-approval gate, the skill loads the runtime state it will need for the rest of the synthesis. The loads are ordered so that the pre-init refusal check comes first — if the tree is missing or the syntheses are incomplete, the skill routes straight to the refusal message without consuming a phase gate.

Load, in order:

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not assume.
2. Probe `.context/discovery/` for existence. If the directory does not exist, or exists but is empty, route immediately to the Pre-init / Insufficient-syntheses Refusal section below and stop without writing.
3. Read each of the four category syntheses at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` for `category` in `identity`, `positioning`, `audience`, `messaging`. If any of the four files is absent, route immediately to the Pre-init / Insufficient-syntheses Refusal section below and stop without writing. The insufficient-syntheses branch names which files are present and which are missing so the user has a concrete recovery target.
4. Read the existing foundation at `.context/discovery/subjects/{subject-id}/foundation.md` if the file is present. Presence signals update mode: the Phase 2 proposal shifts from a first-run draft to a section-by-section diff against the existing foundation (see Element 2 — Regeneration Preservation below). Absence signals first-run mode: Phase 2 produces a full draft proposal.
5. Optionally read `.context/discovery/config/preferences.yaml` if present. Honour facilitator preferences for tone and presentation for the rest of the synthesis. Absence is not an error; all preferences have documented defaults.

The pre-init and insufficient-syntheses checks (steps 2 and 3) run before Phase 1's user-approval gate so the skill never consumes a gate to deliver a refusal.

## Pre-init / Insufficient-syntheses Refusal

Two branches. Each carries a structurally equivalent message preserving three elements: an explanation of what is missing on disk with specific paths named, a concrete recovery path, and an explicit assertion that no artefact was written.

**Branch A — `.context/discovery/` is missing or empty**

```
This project has not yet been initialised for discovery. The
.context/discovery/ tree does not exist on disk.

Run the init route (the discovery framework's /init) to scaffold
the tree with the seeded question corpus and framework definitions,
run category sessions for each of the four categories (identity,
positioning, audience, messaging), run a category retrospective
for each to produce the four category syntheses, then re-invoke:

  /discovery synthesise-foundation {subject-id}

No artefact was written.
```

**Branch B — tree exists but fewer than four category syntheses are present for the subject**

```
The discovery tree exists but the following category syntheses are
missing for subject {subject-id}:

  {list of missing files: .context/discovery/subjects/{subject-id}/syntheses/{category}.md}

The synthesise-foundation route requires all four category syntheses
(identity, positioning, audience, messaging) before it can produce
a foundation. Run a category session for each missing category, then
run /discovery category-retrospective {subject-id} {category} to produce the
synthesis, then re-invoke /discovery synthesise-foundation {subject-id}.

No artefact was written.
```

The refusal runs before Phase 1's user-approval gate so the skill never consumes a gate to deliver it.

## Phase-Gated Synthesis Flow

The synthesis runs in three phases. Each phase ends with the explicit "wait for user approval" gate using the gating language praxis `create-spec` establishes: *"Wait for user to explicitly approve moving forward..."*. The gates are load-bearing rather than decorative. The Phase 2 → Phase 3 gate in particular is the human-acceptance-before-write discipline's structural anchor — it ensures no foundation is written without the user's explicit acceptance of the proposed content. Do not collapse any gate into an autonomous transition, even when the proposal feels ready or the conversation is flowing in one direction.

### Phase 1 — Load

Read all four category syntheses in full and, if present, the existing foundation. Build an in-memory provenance index: for each synthesis, note which foundation sections it primarily informs and what language, tensions, and patterns it carries. Note any tensions between syntheses — a divergence between positioning's market framing and messaging's audience framing, for instance — and decide whether to surface it in the Brand narrative section or hold it as a finding in the Provenance section.

If the existing foundation is present, read each of its sections and record the provenance citation it carries. These citations map each section to the synthesis it was drawn from. In Phase 2, the provenance citations tell you which sections may need updating (because the source synthesis changed) versus which may be left as the user wrote them (because the source synthesis is unchanged).

Gate: *"Ready to draft the foundation proposal, or do you want to review the loaded syntheses first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

### Phase 2 — Draft Proposal

Produce the foundation draft as a proposal to the user. Follow the Per-Section Drafting Notes (Element 6) for each section's source synthesis and drafting guidance.

**First-run mode** (no existing foundation): produce a full draft of all eight foundation sections in flowing prose. Identify the primary source synthesis for each section and mark it in line with a provenance parenthetical (e.g., "← identity synthesis") so the user can see the citation chain while reviewing. Present the draft section by section, not as a wall of text, to give the user room to react to each part.

**Update mode** (existing foundation present): present a section-by-section diff against the existing foundation rather than a full replacement. For each section, state: (a) what the existing section says, (b) what the current source synthesis says, (c) whether the synthesis has changed since the existing section was written, and (d) the proposed new language if change is warranted. Sections whose source synthesis is unchanged and which appear to carry human-edited language are presented as "no change proposed" — see Element 2 for the preservation discipline.

In both modes, the Brand narrative section is explicitly integrative: note which threads from each of the four syntheses informed it and hold any cross-category tensions in the narrative rather than resolving them.

Gate: *"Ready to proceed to human acceptance and write, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

### Phase 3 — Human Acceptance and Write

The user accepts, revises, or rejects sections from Phase 2. Work through the foundation section by section. When the user accepts a section, mark it as accepted. When the user edits a section, record the human-edited language. When the user rejects a section and proposes alternative language, record the replacement.

When the proposed regenerated prose for a section conflicts with prior human-edited prose from an existing foundation — meaning the source synthesis has demonstrably moved AND the user previously edited the section — surface both versions side by side and ask the user to choose, edit, or defer. Do not silently overwrite the human-edited version. Do not heuristically reconcile the two. The pause is a deliberate constraint anchored in the regeneration-preservation discipline (see Element 2).

Once the user has accepted all sections (with any edits), write the foundation document to `.context/discovery/subjects/{subject-id}/foundation.md`. Follow the schema in Element 1 exactly: the eight H2 sections in order, the two H3 sections under "The three words", and the Provenance section listing one citation per section.

After the foundation write completes, commit it per Element 4's commit discipline. The commit step is a required part of Phase 3, not a downstream user task — leaving the foundation uncommitted exposes it to loss and breaks the audit trail for the Provenance section (which cites the syntheses as they stood at the moment the foundation was produced; uncommitted state can drift before the next read). The foundation commit is one commit covering only the foundation document file, since the route's write-scope is the single foundation file.

Gate: *"Foundation written and committed: {commit hash}. Review the document at `.context/discovery/subjects/{subject-id}/foundation.md`, or continue? Wait for user to explicitly approve moving forward."*

## The Four-Element Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Foundation Schema

The foundation document the synthesise-foundation route writes is the distilled output of the discovery process across all four categories. It is produced as a proposal for human acceptance. Previously approved phrasing survives regenerations so hard-won language is not lost. Every section carries provenance back to the category synthesis or syntheses it draws from.

The foundation document has eight H2 sections in this order: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance. Under "The three words", there are two H3 subsections in this order: Positioning, Voice. The IS-vs-SOUNDS contrast between these two H3 subsections is preserved deliberately — the brand holds the contrast between what it IS and how it SOUNDS rather than collapsing them into a single smoothed statement. Do not merge the Positioning and Voice H3s; they are sibling-distinct by design.

This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding.

The opening paragraph of the foundation document reads: "The brand foundation is the distilled output of the discovery process — the synthesis across all four categories, produced as a proposal for human acceptance. Previously approved phrasing survives regenerations so hard-won language is not lost. Every section carries provenance back to the category synthesis or syntheses it draws from."

### Element 2 — Regeneration Preservation

When a `foundation.md` already exists for the subject, the synthesis shifts to update mode and the following three rules govern how the proposal is constructed and executed.

First, propose changes-only against the existing file rather than full replacement. The Phase 2 proposal is a section-by-section diff: for each section, compare the existing foundation section against the current content of its source category synthesis, determine whether the synthesis has moved, and propose a revision only if it has. Sections where the synthesis is unchanged are not re-proposed.

Second, preserve any section the user has edited unless the source category synthesis has demonstrably moved. "Demonstrably moved" means the synthesis file's content has changed since the foundation's last write — not just the file's modification time. The Phase 1 load reads each category synthesis and the existing foundation. The Phase 2 proposal compares synthesis content against the section's prior provenance citation. If the synthesis is unchanged but the foundation section carries language that differs from the synthesis (indicating human editing), the section stays as the user edited it.

Third, pause for explicit human adjudication on conflict. When the proposed regenerated prose conflicts with prior human-edited prose — the synthesis has moved AND the user previously edited the section — the skill surfaces both versions side by side and asks the user to choose, edit, or defer. The skill does not silently overwrite. The skill does not heuristically reconcile. This pause is the anchor of the regeneration-preservation discipline. Heuristic resolution would erase the human's voice and is the failure mode the discipline exists to prevent.

The first-run case (no existing foundation) is simpler: Phase 2 produces a full draft proposal, Phase 3 captures the user's acceptance, edits, or rejection per section, and the foundation is written. The three rules above reduce to first-run trivialities when no prior file exists.

This discipline mirrors praxis `review-spec`'s update-without-discarding-prior-refinement pattern: compare against the prior artefact, propose changes-only, preserve human-edited prose, pause on conflict rather than silently overwriting.

### Element 3 — Provenance Discipline

Every section in the foundation document carries a provenance link to the category synthesis or syntheses it draws from. The links are explicit, not implied: the Provenance H2 in the foundation document lists one citation per section plus integrative citations for cross-category sections such as Brand narrative.

Citations are walkable: foundation → category synthesis → session artefacts. The Provenance section in the foundation names each synthesis file by path. Each category synthesis names the session artefacts it draws from in its Session citations section. A downstream framework reading the foundation can follow the citation chain from any foundation claim back through the synthesis to the session artefact that produced it.

Free-floating assertions without provenance links are findings. Every substantive claim in the foundation section body — not just the Provenance section's citation list — should be traceable to its source synthesis. Where a section integrates across two or more syntheses (Brand narrative is the primary case), the inline provenance parenthetical names all contributing syntheses, and the Provenance section lists integrative citations for it.

### Element 4 — Commit Discipline

Every foundation write is committed before the Phase 3 close gate fires. The commit step is a required part of Phase 3, not a downstream user task — leaving the foundation uncommitted exposes it to loss and decouples the foundation from the syntheses-as-they-stood that the Provenance section cites. The route's write-scope is one file (`foundation.md`); the commit scope matches.

The commit step:

1. *Stages only the foundation file* — `git add .context/discovery/subjects/{subject-id}/foundation.md`. Do not use `git add .` or `-A`; the foundation is the only file this route writes and the commit should reflect that.
2. *Composes a commit message* of the shape `foundation for {subject-id}` as the subject line on first-run, or `foundation update for {subject-id}` on regeneration. The body summarises which syntheses were drawn from, any sections that were human-edited rather than accepted as proposed (recording which sections deviated from auto-draft), and the regeneration-preservation outcomes if this is an update (which sections were preserved verbatim, which were updated, which conflicts the user resolved).
3. *Runs `git commit`* with the composed message via heredoc. Include the standard Co-Authored-By trailer per the user's project commit conventions if present.
4. *Captures the commit hash* and surfaces it to the user in the Phase 3 close gate.

The structural validations from Phase 3 (foundation file written with the eight H2 sections, two H3 sections under "The three words", Provenance section listing one citation per section) run *before* the commit step. A commit of a broken foundation is harder to recover from than no commit at all; the validation gate prevents broken state from being preserved as a commit. If validation fails, hold the gate open per the existing Phase 3 discipline; do not commit.

On regeneration (the foundation already existed and the route updated it), the commit subject line uses "update" and the body's regeneration-preservation summary becomes load-bearing because it is the audit trail for which prior human-edited prose was preserved and which was changed against the user's explicit approval at the conflict-resolution step.

## Per-Section Drafting Notes

Brand purpose draws primarily from the identity category synthesis. The identity synthesis holds the ikigai integration lens (the intersection of passion, profession, vocation, and mission), the dharma-statement lens (values as a ranked list and the derived dharma statement), and the golden-circle why-inverted lens. The purpose statement should name the why at the level of the golden circle's innermost ring — not what the brand does, not how it does it, but why the work matters in service of something larger. The ikigai integration lens provides the lived-experience texture; the dharma-statement provides the values-ranked backbone. If the identity synthesis holds tensions between the ikigai answer and the dharma answer, note them in the Provenance section rather than arbitrating them in the purpose statement.

Positioning statement draws primarily from the positioning category synthesis. The positioning synthesis holds the dunford-positioning framework's market-category framing and differentiated-value lens, the three-word-brief framework's IS-axis distillation, and the jobs-to-be-done lens that anchors the market category in customer perspective. The positioning statement should name the market category, the ideal customer, and the differentiated value in that category. If the positioning synthesis holds a tension between dunford-positioning's market framing and jobs-to-be-done's customer framing, preserve that tension in the Provenance section rather than smoothing it.

Audience draws primarily from the audience category synthesis. The audience synthesis holds the ideal-client psychographic portrait, the empathy-map pains-and-gains lens, and the customer-journey shape across awareness, consideration, decision, and retention stages. The audience section should characterise who the brand serves at the level of motivation and aspiration (not just demographic), name the core pains and gains from the empathy map, and sketch the journey shape. If the audience synthesis surfaces asymmetric lens-depth (the cx-journey going deeper than the empathy map, for instance), note that asymmetry in the Provenance section rather than papering over it.

Core message draws primarily from the messaging category synthesis. The messaging synthesis holds the StoryBrand external/internal/philosophical problem distinctions, the value-proposition canvas's jobs/pains/gains lens, and the three-word-brief-voice framework's SOUNDS-axis distillation. The core message is the central statement the brand communicates to its audience — it names the problem the brand solves (external), the identity stakes for the audience (internal), and the moral or worldview claim that underpins the brand's position (philosophical). Where StoryBrand and value-proposition signals align, the core message should synthesise them; where they diverge, note the divergence in the Provenance section.

Brand narrative is integrative across all four syntheses. It is the arc that connects purpose, positioning, audience, and message into a coherent story. Draft it last, after the four primary sections have been accepted by the user, so it draws from confirmed language rather than from the proposal. The narrative should name: why the brand exists (from purpose), who it exists for and what category it competes in (from positioning and audience), what problem it solves (from core message), and what the brand's stake in that work is. Tensions held in the individual sections should surface in the narrative as productive contrast rather than unresolved contradiction. The Provenance section lists integrative citations across all four syntheses for this section.

The three words (Positioning H3) draws from the positioning synthesis's three-word-brief framework. The three-word-brief IS axis asks: if the brand were a person, what three words would describe what it is and stands for? The three words should be specific enough to differentiate (not generic descriptors like "innovative" or "trusted") and grounded in language the positioning synthesis actually produced. Present the three words, name the three-word-brief framework explicitly as the source, and note if the positioning synthesis flagged any tension between the market-framing and customer-framing answers.

The three words (Voice H3) draws from the messaging synthesis's three-word-brief-voice framework. The three-word-brief-voice SOUNDS axis asks: if the brand were a person, what three words would describe how it sounds when it speaks? These words describe editorial register and tone, not character — they are the companion-distinct complement to the Positioning three words, not a synonym set. The IS-vs-SOUNDS contrast is preserved deliberately. If the voice three words diverge sharply from the positioning three words, that divergence is itself a finding; record it in the Provenance section and surface it as a signal rather than smoothing it.

Next steps surfaces downstream readiness signals. Name which downstream frameworks are ready to consume this foundation (design system, frontend, messaging architecture) and what each would need to proceed. If any foundation section is thin because a synthesis was thin, note the area where additional discovery would strengthen the foundation.

Provenance enumerates the section-to-synthesis citations explicitly. Follow the schema from init File 4: one citation line per foundation section, using the `←` notation, naming the synthesis file by path. For Brand narrative, list integrative citations across all four syntheses. This section is the citation index; the inline provenance parentheticals in each section body are the navigational layer.

## Boundaries

Runs in the main conversation thread. Does not spawn sub-agents. Single-voice facilitation across all three phases.

The three phase gates are required. Collapsing the Phase 2 → Phase 3 gate in particular would break the human-acceptance-before-write discipline — the foundation must never be written without the user's explicit acceptance of the proposed content. The Phase 1 → Phase 2 gate and the Phase 3 closing gate scaffold close-and-resume across long-arc synthesis sessions where the user may need to step away mid-dialogue; they are required for that reason.

Scope is one subject per invocation. The route reads the four category syntheses for one subject and writes one foundation document for that subject. Cross-subject synthesis is out of scope for every route in v1.

Writes under one path only: `.context/discovery/subjects/{subject-id}/foundation.md`. Every other file in `.context/discovery/` is read-only from the synthesis's perspective. The four category syntheses are immutable inputs; the synthesis does not propose changes to them, does not annotate them, and does not write back to them. The question corpus is read-only. The framework registry is read-only. Session artefacts are read-only. `.context/discovery/config/preferences.yaml` is read-only.

The route commits its own write per Element 4's commit discipline. One foundation, one commit. Staging is scoped to the foundation file only — never `git add .` or `-A`. The commit step is part of the route's responsibility, not a downstream user task.

Does not run init. Does not invoke any other skill (except `git add` / `git commit` for Element 4's commit step, which is the route's own version-control discipline, not an invocation of another skill). Does not spawn sub-agents. Does not write to `.frameworks/` or `.claude/`.

## What This Route Does NOT Do

Does not modify session artefacts, category syntheses, the question corpus, the framework registry, or any other discovery file except the foundation document it writes. The category syntheses are the input authority; the foundation is the downstream consumer. Changes to category syntheses belong to `category-retrospective`; changes to the corpus belong to `review-questions`.

Does not synthesise across subjects. One invocation produces the foundation for one subject's four category syntheses. Cross-subject synthesis is out of scope in v1.

Does not auto-propagate foundation changes back into category syntheses. The category syntheses are the input authority; the foundation is downstream. If the user's editing of a foundation section reveals a gap in a category synthesis, that is a signal to run `/discovery category-retrospective {subject-id} {category}` separately — the synthesise-foundation route does not write back to the syntheses.

Does not run validation commands, tests, or project tooling. No build commands, no linters, no project validation pipelines. The route is a conversational facilitator and a single-file writer of discovery state, not an executor of project-level tooling. The `git add` / `git commit` invocations in Phase 3's commit step are not "project tooling" in this sense — they are the route's own version-control-of-its-own-writes discipline (Element 4), narrowly scoped to the foundation file the route just wrote, and required for every foundation.

Does not skip the commit step. Phase 3 closes only after the foundation has been committed per Element 4. A foundation that was written but not committed is not a closed foundation — it is unfinished work hanging in the working tree, with the Provenance section's citation discipline broken because the foundation is no longer locked to the syntheses-as-they-stood. The user can review and amend the commit after Phase 3 closes if they want a different message; the route's job is to ensure the work is durably captured before close.

Does not embed discovery-tooling assumptions in the foundation document. The foundation must be readable as generic markdown by downstream frameworks — design system, frontend, messaging architecture — that do not depend on discovery's own infrastructure. The provenance citations in the foundation name the category synthesis files by path; they do not name discovery-framework internals, route names, or question corpus machinery. A reader who has never seen the discovery framework should be able to read the foundation and understand the brand without needing any discovery context.
