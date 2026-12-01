# Extraction Targets — df2-3-1 Per-Category Guidance Files

This file names exactly where each new guidance file's content comes from. The discipline is verbatim extraction with light naturalising edits — copy the substance, edit only the phrases that no longer fit the new context (the new files are not skills; references to "this skill" or "the workshop" must read naturally as standalone guidance).

## Output file contract

Eight files total, organised as four byte-identical pairs:

```
Template half (portable seed; init will scaffold these into new projects):
  .frameworks/discovery/templates/categories/identity.md
  .frameworks/discovery/templates/categories/positioning.md
  .frameworks/discovery/templates/categories/audience.md
  .frameworks/discovery/templates/categories/messaging.md

Context half (project-corpus placement; this project's already-bootstrapped tree):
  .context/discovery/categories/identity.md
  .context/discovery/categories/positioning.md
  .context/discovery/categories/audience.md
  .context/discovery/categories/messaging.md
```

The directories `.frameworks/discovery/templates/categories/` and `.context/discovery/categories/` do not yet exist; create them as part of the write step.

Each pair (template half + context half) MUST be byte-identical. The split exists because init seeds the template half into new projects, but this project is already bootstrapped — init will not be re-run — so the context half is the working corpus copy.

## Per-file structure

Every file is exactly three sections:

```markdown
# {Category name capitalised}

## Character

{one prose paragraph}

## Default ordering

{one prose paragraph}
```

No additional H2 sections. No bullets or numbered lists inside the paragraphs (the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md` applies). No frontmatter.

The H1 names the category in its capitalised form: `# Identity`, `# Positioning`, `# Audience`, `# Messaging`.

## Per-category extraction sources

For each category, the Character paragraph is extracted from the v1 category SKILL's Philosophy and Lifecycle Role section (typically the first or second paragraph that describes how the category tends to move during sessions, in its own voice — not the meta-paragraph about long-arc accretion or about the route reading widely from the tree). The Default ordering paragraph is extracted from the v1 category SKILL's Phase 2 Framework Filter and Ordering section, specifically the paragraph beginning with or containing the phrase "A useful default sequence" — this paragraph names the frameworks in registry order and gives the rationale for the sequence.

### identity (4 frameworks: ikigai, dharma, golden-circle, archetypes)

- Source SKILL: `.frameworks/discovery/routes/discovery-identity/SKILL.md`
- Character source: the Philosophy and Lifecycle Role section's paragraph that characterises identity-category facilitation (the substantive coaching voice paragraph, not the long-arc-accretion or prose-over-lists meta-paragraph). When that section in the v1 SKILL has only the long-arc-accretion paragraph as substantive content, the Character paragraph for identity may need to be composed from the substantive sentences in that section that name the identity-category coaching texture — the discipline is to preserve the v1 substance, not to manufacture new content. If the v1 SKILL's Philosophy and Lifecycle Role section is generic across all four categories, lean on the framework-list sentence ("ikigai, dharma, golden-circle, archetypes") plus the read-narrowly-write-narrowly discipline as the category's lived character, and the Default ordering paragraph carries the bulk of the per-category coaching value.
- Default ordering source: the paragraph at lines 67–70 of `discovery-identity/SKILL.md` (the one beginning with "All four identity frameworks are in scope by default" or continuing into "A useful default sequence … is ikigai then dharma then golden-circle then archetypes"). Lift the substantive ordering-rationale sentences (ikigai opens broadly; dharma deepens the calling-and-values texture; golden-circle sharpens the articulation; archetypes anchors the result in concrete voice and behaviour). Drop the meta-sentence about being a default-not-a-prescription if it adds no information, but preserving it is fine — the v1 substance is what is being kept.

### positioning (frameworks per v1 SKILL's Phase 2 — read the source to confirm the exact ordering)

- Source SKILL: `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
- Character source: the Philosophy and Lifecycle Role section's paragraph that characterises positioning-category facilitation. If the section has the same long-arc-accretion / read-widely-write-narrowly meta-paragraphs as identity, look for the category-specific coaching paragraph (positioning sessions tend to have a discrimination-from-alternatives texture; if v1 names it, lift that substance).
- Default ordering source: the Phase 2 Framework Filter and Ordering paragraph (the one containing "A useful default sequence"). Confirm the framework names against the v1 source before authoring; this file does not pre-name them because the source is canonical.

### audience (3 frameworks: ideal-client, empathy-map, cx-journey)

- Source SKILL: `.frameworks/discovery/routes/discovery-audience/SKILL.md`
- Character source: the paragraph at lines 18 of `discovery-audience/SKILL.md` beginning "Audience conversations tend to oscillate between abstraction and specificity" — this IS the category-specific coaching paragraph. Lift it substantively. Naturalise references to "the ideal-client lens", "the empathy-map lens", "the cx-journey lens" as needed but the framework-naming is part of the substance and should remain.
- Default ordering source: the paragraph at lines 71 of `discovery-audience/SKILL.md` (the one containing "A useful default sequence when all three are in scope is ideal-client then empathy-map then cx-journey"). Lift the substantive ordering rationale (ideal-client opens the category structurally; empathy-map builds the multi-dimensional interior portrait; cx-journey sequences the empathy-mapped ideal client across the relationship lifecycle).

### messaging (frameworks per v1 SKILL's Phase 2)

- Source SKILL: `.frameworks/discovery/routes/discovery-messaging/SKILL.md`
- Character source: the Philosophy and Lifecycle Role section's category-specific coaching paragraph if present, otherwise the substantive sentences that name the messaging-category facilitation texture.
- Default ordering source: the Phase 2 Framework Filter and Ordering paragraph (the one containing "A useful default sequence"). Confirm the framework names against the v1 source.

## Naturalising-edit discipline

The v1 SKILLs refer to themselves with phrases like "this skill facilitates", "the workshop's posture", "the session loop". The new files are not skills and run no workshop; they are static guidance the orchestrator reads when surfacing a category's first framework as a suggestion. Edit such phrases lightly so the prose reads naturally as standalone guidance — for example:

- "This skill facilitates …" → "Sessions in this category facilitate …" or "The category facilitates …"
- "Phase 3's per-framework loop" → "The per-framework workshop" or simply omit if the surrounding sentence reads naturally without it
- "The orchestrator dispatches …" → either drop the orchestrator reference if the surrounding sentence reads naturally without it, or rephrase to describe the category's place in the discovery arc

The discipline is: preserve substance, edit phrasing only where v1's self-reference no longer fits the standalone-guidance context. Do not add new substance; do not rewrite paragraphs to be "better" than v1; do not introduce framing v1 did not carry.

## Frameworks-in-registry-order discipline

The Default ordering paragraph names the frameworks in registry order. The framework registry lives at `.context/discovery/frameworks/index.yaml` — the orchestrator reads it as the source of truth for registry order. If a v1 SKILL's Phase 2 paragraph names frameworks in an order that does not match the registry's current order, prefer the registry order in the new file and adjust the rationale to flow with that order. This is the one place a substantive edit to v1 prose is permitted — registry-order correctness wins over verbatim preservation.

## Pre-publish self-verification (for the generator to run before handoff)

1. `ls .frameworks/discovery/templates/categories/identity.md .frameworks/discovery/templates/categories/positioning.md .frameworks/discovery/templates/categories/audience.md .frameworks/discovery/templates/categories/messaging.md` — confirm all four template files exist.
2. `ls .context/discovery/categories/identity.md .context/discovery/categories/positioning.md .context/discovery/categories/audience.md .context/discovery/categories/messaging.md` — confirm all four context files exist.
3. For each pair, `diff .frameworks/discovery/templates/categories/{cat}.md .context/discovery/categories/{cat}.md` — confirm zero-output (byte-identical).
4. For each file, grep that the H1 and the two H2 headings are present at the exact spellings: `^# (Identity|Positioning|Audience|Messaging)$`, `^## Character$`, `^## Default ordering$`.
5. Grep each file for any of the four v1 category SKILL names — `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging` — and confirm zero matches inside the new files. The SKILL names are scheduled for deletion in Phase 5; referencing them in new files would re-introduce the surface the spec is removing.
6. Grep each file for bullets and numbered lists inside the prose paragraphs: `rg '^[*-] ' .frameworks/discovery/templates/categories/*.md .context/discovery/categories/*.md` and `rg '^[0-9]+\. ' .frameworks/discovery/templates/categories/*.md .context/discovery/categories/*.md` — both should return zero matches (the Character and Default ordering sections are one prose paragraph each).
7. Read the four v1 source SKILLs' relevant sections to confirm the new files carry the v1 substance faithfully — this is the parity self-check before the evaluator's Phase P runs the same check.
