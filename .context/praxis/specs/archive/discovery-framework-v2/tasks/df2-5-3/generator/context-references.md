# Context References — df2-5-3

This file carries the reading list, the predecessor anchor facts, the canonical text for the two new Workshop H3 entries, the trigger-phrase migration map, and the two Verbatim-Anchor blocks the surgical Edits will target. Read this file in full before beginning any Edit work.

## Reading List (runtime reads, in order)

1. **Spec and plan**
   - `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements / Acceptance Criteria for Phase 5 (routes.md clause)
   - `.context/praxis/specs/discovery-framework-v2/project-plan.md` — Phase 5 task description (df2-5-3)

2. **The target file**
   - `.frameworks/discovery/routes.md` — the in-place rewrite target

3. **The predecessor outputs**
   - `.frameworks/discovery/routes/discovery-framework/SKILL.md` — read the frontmatter (`description:` field) and the Lifecycle Role / Philosophy section to extract the canonical one-paragraph description for the new H3 entry
   - `.frameworks/discovery/routes/discovery/SKILL.md` — read the frontmatter and Lifecycle Role section to extract the canonical one-paragraph description for the discovery H3 entry. Note: the v1 routes.md's existing discovery H3 entry's description needs to be REPLACED with the v2 framing (the orchestrator is no longer phase-gated five-option; it's now lazy-walk suggestion + dispatch).
   - The four soon-to-be-deleted category SKILLs' SKILL.md files (`discovery-identity/`, `discovery-positioning/`, `discovery-audience/`, `discovery-messaging/`) — read each to extract the trigger phrases for the migration map below. **Pre-flight check**: confirm whether df2-5-2 has already landed at task-execution time. If the four directories still exist, read their SKILL.md frontmatter for the trigger-phrase extraction. If they are already deleted, read the current routes.md's existing H3 entries for the four SKILL names (which include their trigger-phrase lists) as the equivalent source.

4. **Predecessor handoff context (runtime read)**
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/handoffs/generator-result-{latest}.md` — what df2-1-1 actually produced (the SKILL's description text, argument-hint, and any deviation from plan)
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-2-1/handoffs/generator-result-{latest}.md` — what df2-2-1 actually produced
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-2/handoffs/generator-result-{latest}.md` — confirm the four directories are deleted; the V3 cross-grep results should show non-zero hits inside routes.md (which this task now removes)

5. **Handoff schemas (always required)**
   - `.context/praxis/templates/handoff/generator-result.md` — your output schema
   - `.context/praxis/templates/handoff/process-reflection.md` — your process-reflection schema

## Predecessor Anchor Facts

These are anchor reminders, not authoritative claims about line numbers. The live file at `.frameworks/discovery/routes.md` is the source of truth — read it byte-for-byte before each Edit.

- **Status paragraph (line 7-9 in the v1 file)**: begins "All nine routes are now authored and usable. The `init` route under Bootstrap scaffolds ..." and runs as a single paragraph naming the v1 inventory.
- **Bootstrap section (lines 11-15)**: H2 heading `## Bootstrap` plus a one-line description paragraph plus one H3 entry for `[init](routes/init/SKILL.md)`. **Preserved byte-for-byte by this task.**
- **Workshop section (lines 17-29)**: H2 heading `## Workshop` plus a one-line description paragraph plus FIVE H3 entries: `[discovery]`, `[discovery-identity]`, `[discovery-positioning]`, `[discovery-audience]`, `[discovery-messaging]`. **This entire section is rewritten by Edit 2** — the description paragraph reshapes, the five H3 entries collapse to two (`[discovery]` and `[discovery-framework]`).
- **Evolution section (lines 31-37)**: H2 heading `## Evolution` plus a one-line description plus two H3 entries (`[category-retrospective]`, `[review-questions]`). **Preserved byte-for-byte by this task.**
- **Synthesis section (lines 39-43)**: H2 heading `## Synthesis` plus a one-line description plus one H3 entry (`[synthesise-foundation]`). **Preserved byte-for-byte by this task.**
- **Preamble (lines 1-5)**: H1 + two intro paragraphs explaining route-file dispatch / lazy load discipline / ask-clarifying-question rule. **Preserved byte-for-byte by this task.**

## Canonical Text for the Two New Workshop H3 Entries

These are starting-point drafts based on the project plan and the predecessor SKILLs' descriptions. The final wording must be derived from the predecessor SKILL files at runtime (read `.frameworks/discovery/routes/discovery/SKILL.md` and `.frameworks/discovery/routes/discovery-framework/SKILL.md` and use their frontmatter description as the authoritative text). If the runtime read diverges from these drafts, the runtime SKILL is authoritative.

### discovery H3 entry (canonical draft)

```
- [discovery](routes/discovery/SKILL.md) — State-aware orchestrator that loads the registry, per-subject state surface, and a one-line content-surface excerpt from the most-recently-modified artefact in one read, then presents state summary plus suggested-next-framework in a single response with no acknowledge-gate. Dispatches to the `discovery-framework` SKILL on user acceptance, or to `category-retrospective` / `synthesise-foundation` when their preconditions are met. Surfaces a three-options shape (regenerate foundation / deepen a framework via re-entry / open new subject) when the subject's corpus is complete. Use when beginning a discovery work session and wanting guidance on what to do next rather than jumping directly to a specific framework. Trigger phrases: "run discovery", "start discovery", "what should I do next in discovery", "continue discovery", "open discovery", "identity", "purpose", "ikigai", "dharma", "golden circle", "archetype", "positioning", "market", "differentiation", "dunford", "jobs-to-be-done", "jtbd", "three-word brief", "audience", "customer", "client", "ideal-client", "empathy map", "customer journey", "cx journey", "messaging", "narrative", "voice", "tone", "storybrand", "value proposition".
```

### discovery-framework H3 entry (canonical draft)

```
- [discovery-framework](routes/discovery-framework/SKILL.md) — Runs one conversational discovery framework session against one subject and returns control to the orchestrator. Takes `{subject-id} {framework-id}` as positional arguments. Conducts the workshop in three phases (subject load and re-entry probe; conversational workshop loop with manual coverage tracking; artefact close with per-framework commit) and writes one session artefact at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`. Reads facilitator-notes verbatim from the framework's definition at `.context/discovery/frameworks/{framework-id}.md`; contains no category-conditional branching. Use when the orchestrator dispatches a framework choice, or invoke directly with a subject-id and framework-id. Trigger phrases: "run framework session", "run discovery framework", "discovery framework", "framework session against ikigai", "framework session against {framework-id}", "deepen framework", "re-enter framework", "continue framework".
```

### Notes on the trigger phrases

The discovery orchestrator's trigger phrases are the UNION of:

1. The v1 discovery orchestrator's existing trigger phrases (`"run discovery"`, `"start discovery"`, `"what should I do next in discovery"`, `"continue discovery"`, `"open discovery"`)
2. The v1 discovery-identity SKILL's trigger phrases (`"identity"`, `"purpose"`, `"ikigai"`, `"dharma"`, `"golden circle"`, `"why"`, `"archetype"`, `"who we are"`)
3. The v1 discovery-positioning SKILL's trigger phrases (`"positioning"`, `"market"`, `"differentiation"`, `"value-proposition"`, `"competitive-edge"`, `"dunford"`, `"jobs-to-be-done"`, `"jtbd"`, `"three-word brief"`)
4. The v1 discovery-audience SKILL's trigger phrases (`"audience"`, `"customer"`, `"client"`, `"ideal-client"`, `"persona"`, `"empathy map"`, `"customer journey"`, `"cx journey"`, `"who is this for"`)
5. The v1 discovery-messaging SKILL's trigger phrases (`"messaging"`, `"narrative"`, `"voice"`, `"tone"`, `"how we sound"`, `"copywriting"`, `"storybrand"`, `"value proposition"`, `"value-prop"`, `"three-word voice"`)

The orchestrator's suggestion logic routes each user-trigger to the appropriate framework via the registry walk; the trigger-phrase list is informational for the dispatch surface (the slash-command layer at `.claude/skills/discovery.md`).

The "run identity session", "run positioning session", "run audience session", "run messaging session", "continue identity", "continue positioning", "continue audience", "continue messaging", "discovery identity", "discovery positioning", "discovery audience", "discovery messaging" trigger phrases from the v1 category SKILLs do NOT need to migrate verbatim — they were category-session-specific, and v2 frames sessions as per-framework (not per-category). The orchestrator's "start discovery" / "continue discovery" / "what should I do next in discovery" cover the general workflow entrance; specific framework triggers (e.g., "ikigai") cover the specific-framework entrance.

Read all four v1 category SKILLs' frontmatter (or the v1 routes.md's existing H3 entries if the directories are already deleted) at runtime to extract the verbatim trigger phrases and confirm the migration map above. If the runtime extraction surfaces a trigger phrase not in the draft, decide at runtime whether to add it (default: yes, on the inclusion side — better to over-cover than under-cover the orchestrator's trigger surface).

## Discipline: Verbatim-Anchor Pattern

This task is a **surgical Edit** task with two regions. Each Edit's `old_string` must byte-match the live file. Before each Edit:

1. Read the live file's region to confirm the anchor is still present byte-for-byte.
2. If the live text has drifted from the block below, **re-derive the anchor from the live file** — do not improvise.
3. Issue the Edit.
4. Re-Read the touched region to confirm the replacement landed.

---

## Edit 1 of 2 — Status Paragraph Rewrite

**Location**: The Status paragraph below the `## Status` H2 heading (lines 7-9 in the v1 file).

**Anchor (old_string)** — the entire Status paragraph (preserve byte-exact whitespace and trailing newline):

```
All nine routes are now authored and usable. The `init` route under Bootstrap scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks. The five Workshop routes are all authored: the top-level `discovery` orchestrator surfaces state-aware next-step options based on the current subject's state, while the four category-session skills (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging) each run a phased conversational session against their category's frameworks and produce session artefacts. The two Evolution routes (category-retrospective and review-questions) are authored; category-retrospective aggregates session artefacts across a category and drives corpus mutations under human approval, while review-questions supports deliberate corpus work outside the session rhythm. The Synthesis route (synthesise-foundation) is also authored; it reads all four category syntheses and produces the distilled brand foundation document as a proposal for human acceptance.
```

**Replacement (new_string)** — v2-framing rewrite:

```
All six routes are now authored and usable. The `init` route under Bootstrap scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks plus the four per-category guidance files. The two Workshop routes are authored: the top-level `discovery` orchestrator surfaces state-aware next-step suggestions in a single response with no acknowledge-gate, while the unified `discovery-framework` SKILL collapses the v1 four category SKILLs into one shared per-framework runner that conducts a complete conversational workshop against any one framework. The two Evolution routes (category-retrospective and review-questions) are authored; category-retrospective aggregates session artefacts across a category and drives corpus mutations under human approval, while review-questions supports deliberate corpus work outside the session rhythm. The Synthesis route (synthesise-foundation) is also authored; it reads all four category syntheses and produces the distilled brand foundation document as a proposal for human acceptance.
```

**Post-edit verification**: `rg -n "All six routes are now authored" .frameworks/discovery/routes.md` returns exactly one hit. `rg -F "All nine routes" .frameworks/discovery/routes.md` returns zero hits.

---

## Edit 2 of 2 — Workshop Section Rewrite

**Location**: The entire `## Workshop` section, including the H2 heading, the description paragraph, and the five H3 entries (lines 17-29 in the v1 file).

**Anchor (old_string)** — the entire Workshop section through the close of the discovery-messaging H3 entry (preserve byte-exact whitespace; the anchor ends immediately before the `## Evolution` H2 heading):

```
## Workshop

Routes for running structured discovery sessions across the four categories — identity, positioning, audience, and messaging.

- [discovery](routes/discovery/SKILL.md) — Top-level orchestrator that surfaces state-aware next-step options based on the current subject's state: continue a category session, jump to another category, skip a framework, synthesise early, or run a retrospective. Use when beginning a discovery work session and wanting guidance on what to do next rather than jumping directly to a specific category. Trigger phrases: "run discovery", "start discovery", "what should I do next in discovery", "continue discovery", "open discovery".

- [discovery-identity](routes/discovery-identity/SKILL.md) — Runs a conversational session drawing questions from the identity-category frameworks (ikigai, dharma, golden circle, brand archetypes) against their coverage maps. Supports re-entry to continue an existing session, permits skipping frameworks with a logged reason, and produces a session artefact combining a prose reasoning trail with a structured metadata appendix. Trigger phrases: "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "run identity session", "run identity discovery", "start identity session", "continue identity", "discovery identity".

- [discovery-positioning](routes/discovery-positioning/SKILL.md) — Runs a conversational session drawing questions from the positioning-category frameworks (April Dunford positioning, three-word brief, jobs-to-be-done) against their coverage maps. Supports re-entry and skip-with-reason, and produces a session artefact. Trigger phrases: "positioning", "market", "differentiation", "value-proposition", "competitive-edge", "dunford", "jobs-to-be-done", "jtbd", "three-word brief", "run positioning session", "run positioning discovery", "start positioning session", "continue positioning", "discovery positioning".

- [discovery-audience](routes/discovery-audience/SKILL.md) — Runs a conversational session drawing questions from the audience-category frameworks (ideal client, empathy map, customer-experience journey) against their coverage maps. Supports re-entry and skip-with-reason, and produces a session artefact. Trigger phrases: "audience", "customer", "client", "ideal-client", "persona", "empathy map", "customer journey", "cx journey", "who is this for", "run audience session", "run audience discovery", "start audience session", "continue audience", "discovery audience".

- [discovery-messaging](routes/discovery-messaging/SKILL.md) — Runs a conversational session drawing questions from the messaging-category frameworks (StoryBrand, value proposition, three-word brief voice) against their coverage maps. Supports re-entry and skip-with-reason, and produces a session artefact. Trigger phrases: "messaging", "narrative", "voice", "tone", "how we sound", "copywriting", "storybrand", "value proposition", "value-prop", "three-word voice", "run messaging session", "run messaging discovery", "start messaging session", "continue messaging", "discovery messaging".
```

**Replacement (new_string)** — Workshop section with two H3 entries:

```
## Workshop

Routes for running structured discovery sessions across the four categories — identity, positioning, audience, and messaging. The orchestrator surfaces state-aware suggestions; the unified per-framework SKILL conducts the workshop.

- [discovery](routes/discovery/SKILL.md) — State-aware orchestrator that loads the framework registry, per-subject state surface, and a one-line content-surface excerpt from the most-recently-modified artefact in a single read, then presents state summary plus suggested-next-framework in one response with no acknowledge-gate. Dispatches to the `discovery-framework` SKILL on user acceptance, or to `category-retrospective` / `synthesise-foundation` when their preconditions are met. Surfaces a three-options shape (regenerate foundation / deepen a framework via re-entry / open new subject) when the subject's corpus is complete. Use when beginning a discovery work session and wanting guidance on what to do next rather than jumping directly to a specific framework. Trigger phrases: "run discovery", "start discovery", "what should I do next in discovery", "continue discovery", "open discovery", "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "positioning", "market", "differentiation", "value-proposition", "competitive-edge", "dunford", "jobs-to-be-done", "jtbd", "three-word brief", "audience", "customer", "client", "ideal-client", "persona", "empathy map", "customer journey", "cx journey", "who is this for", "messaging", "narrative", "voice", "tone", "how we sound", "copywriting", "storybrand", "value proposition", "value-prop", "three-word voice".

- [discovery-framework](routes/discovery-framework/SKILL.md) — Runs one conversational discovery framework session against one subject and returns control to the orchestrator. Takes `{subject-id} {framework-id}` as positional arguments. Conducts the workshop in three phases: subject load and re-entry probe (route between Continue, Fresh v{n+1}, and Switch framework), conversational workshop loop with manual coverage tracking, artefact close with per-framework commit. Writes one session artefact at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` per the v1 Element 4 format. Reads facilitator-notes verbatim from `.context/discovery/frameworks/{framework-id}.md`; contains no category-conditional branching. Use when the orchestrator dispatches a framework choice, or invoke directly with a subject-id and framework-id. Trigger phrases: "run framework session", "run discovery framework", "discovery framework", "framework session", "deepen framework", "re-enter framework", "continue framework".
```

The replacement preserves the H2 heading and the description paragraph (with the description paragraph slightly expanded to mention the orchestrator-plus-framework-SKILL shape). The five H3 entries collapse to two.

**Note on trigger-phrase finalisation**: the draft above contains the canonical migration list. At runtime, read the four soon-to-be-deleted SKILLs' frontmatter (or, if df2-5-2 has already landed, the live routes.md's existing H3 entries that the Anchor still references) to extract any trigger phrases not represented above. Add any missing phrases to the discovery orchestrator's trigger list in the new H3 entry.

**Post-edit verification**: `rg -c '^### ' .frameworks/discovery/routes.md` (counting H3-level headings — there are NO H3 headings in the file; the route entries are H4-level `-`-prefixed bullets under H2 sections). Use `rg -c '^- \[' .frameworks/discovery/routes.md` to count the route-link bullets — expected: 6 (one each for `init`, `discovery`, `discovery-framework`, `category-retrospective`, `review-questions`, `synthesise-foundation`).

---

## Pre-Handoff Verification Checklist

After both Edits land, run these verifications in sequence. Any failure means the discipline broke; diagnose before writing the handoff.

1. **Six route-link bullets in total**: `cd /data/projects/wp-component-editor/ && rg -c '^- \[' .frameworks/discovery/routes.md` returns exactly `6`.

2. **The six surviving routes are each named in a `[name](routes/name/SKILL.md)` link**:
   ```
   cd /data/projects/wp-component-editor/ && rg -n '^- \[(init|discovery|discovery-framework|category-retrospective|review-questions|synthesise-foundation)\]' .frameworks/discovery/routes.md
   ```
   Expected: six hits, one per surviving route name.

3. **Zero residual hits for the four deleted SKILL names across routes.md**:
   ```
   cd /data/projects/wp-component-editor/ && rg -F "discovery-identity" .frameworks/discovery/routes.md
   cd /data/projects/wp-component-editor/ && rg -F "discovery-positioning" .frameworks/discovery/routes.md
   cd /data/projects/wp-component-editor/ && rg -F "discovery-audience" .frameworks/discovery/routes.md
   cd /data/projects/wp-component-editor/ && rg -F "discovery-messaging" .frameworks/discovery/routes.md
   ```
   Expected: each command returns zero hits.

4. **Status paragraph reflects v2 framing**: `rg -n "All six routes are now authored" .frameworks/discovery/routes.md` returns exactly one hit. `rg -F "All nine routes" .frameworks/discovery/routes.md` returns zero hits. `rg -F "four category-session skills" .frameworks/discovery/routes.md` returns zero hits.

5. **Bootstrap section preserved byte-for-byte**: read lines 11-15 (approximately, post-edit) and confirm the `[init]` entry's description text and trigger phrases are unchanged from the v1 file.

6. **Evolution section preserved byte-for-byte**: read the `## Evolution` section and confirm the `[category-retrospective]` and `[review-questions]` entries are unchanged.

7. **Synthesis section preserved byte-for-byte**: read the `## Synthesis` section and confirm the `[synthesise-foundation]` entry is unchanged.

8. **Workshop section has the v2 two-entry shape**: read the `## Workshop` section. The description paragraph should reflect the orchestrator-plus-framework-SKILL framing. Exactly two route-link bullets should appear: `[discovery]` and `[discovery-framework]`.

9. **discovery orchestrator's trigger surface is the union**: re-read the new `[discovery]` H3 entry's `Trigger phrases:` clause. Confirm it contains at minimum the v1 discovery orchestrator's five trigger phrases plus a representative subset from each of the four deleted category SKILLs' trigger lists (identity / positioning / audience / messaging-themed phrases). The list does not need to be exhaustive — the orchestrator's suggestion logic routes via the registry, not via trigger-phrase matching — but the major category-themed words (`identity`, `positioning`, `audience`, `messaging`) plus the framework-id aliases (`ikigai`, `dunford`, `storybrand`, etc.) should appear.

10. **discovery-framework entry includes positional-args note**: the new `[discovery-framework]` H3 entry's description must name the `{subject-id} {framework-id}` positional argument shape, per the spec's Acceptance Criteria.

## Out-of-Scope

These surfaces are NOT in scope for this task:

- **The preamble (lines 1-5)** — H1 + intro paragraphs about route-file dispatch and lazy load discipline. Preserved byte-for-byte.
- **The Bootstrap H2 section and its `[init]` H3 entry** — `init`'s description and trigger phrases are unchanged.
- **The Evolution H2 section and its two H3 entries** — preserved byte-for-byte.
- **The Synthesis H2 section and its `[synthesise-foundation]` H3 entry** — preserved byte-for-byte.
- **The slash-command dispatch surface at `.claude/skills/discovery.md`** — explicitly out of scope per the spec.
- **The four soon-to-be-deleted category SKILL directories** — df2-5-2 owns their deletion; if they still exist at runtime, do not touch them.
- **Any file outside `.frameworks/discovery/routes.md`** — single-file in-place rewrite.

If a surface looks like it needs touching but is not named in the Edit blocks above, surface it as a deviation in the handoff rather than acting unilaterally.
