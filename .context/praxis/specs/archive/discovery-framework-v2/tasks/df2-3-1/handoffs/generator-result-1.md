# Generator Result — df2-3-1: Author per-category guidance files

## Outcome

pass-from-generator-perspective. All eight files are present, byte-identical pair-wise, and pass all structural sweeps.

## What was implemented

Eight static markdown guidance files were authored across two byte-identical pairs of four. The template half lives under `.frameworks/discovery/templates/categories/` (the portable seed that init will scaffold into new projects); the context half lives under `.context/discovery/categories/` (this project's already-bootstrapped corpus placement). Each file carries an H1 with the category name, an H2 `## Character` section with a single prose paragraph, and an H2 `## Default ordering` section with a single prose paragraph.

Content was extracted from the four v1 category SKILLs' Philosophy and Lifecycle Role sections (Character paragraph) and Phase 2 Framework Filter and Ordering sections (Default ordering paragraph), applying the verbatim-extraction discipline with naturalising edits only where v1 self-references no longer fit standalone-guidance context.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/templates/categories/` — New directory created
- `/data/projects/wp-component-editor/.context/discovery/categories/` — New directory created
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/categories/identity.md` — New file: identity Character + Default ordering paragraphs extracted from v1 discovery-identity SKILL
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/categories/positioning.md` — New file: positioning Character + Default ordering paragraphs extracted from v1 discovery-positioning SKILL
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/categories/audience.md` — New file: audience Character + Default ordering paragraphs extracted from v1 discovery-audience SKILL
- `/data/projects/wp-component-editor/.frameworks/discovery/templates/categories/messaging.md` — New file: messaging Character + Default ordering paragraphs extracted from v1 discovery-messaging SKILL
- `/data/projects/wp-component-editor/.context/discovery/categories/identity.md` — Byte-identical copy of the identity template
- `/data/projects/wp-component-editor/.context/discovery/categories/positioning.md` — Byte-identical copy of the positioning template
- `/data/projects/wp-component-editor/.context/discovery/categories/audience.md` — Byte-identical copy of the audience template
- `/data/projects/wp-component-editor/.context/discovery/categories/messaging.md` — Byte-identical copy of the messaging template

## Implementation summary

The verbatim-extraction discipline was applied throughout. For identity, the Character paragraph is composed from the substantive sentences of the Philosophy and Lifecycle Role section — specifically the long-arc-accretion opening, the framework-list sentence (ikigai, dharma, golden-circle, archetypes), and the read-widely-write-narrowly discipline — because the v1 identity SKILL's Philosophy section carries no category-specific coaching paragraph beyond these meta-paragraphs; the naturalising edits replaced "the skill facilitates" with "Sessions in this category facilitate" and "this route" with "the category." For positioning, audience, and messaging, the v1 SKILLs each carry a genuine category-specific coaching paragraph in their Philosophy sections (beginning "Positioning conversations tend to converge," "Audience conversations tend to oscillate," and "Messaging conversations tend to converge" respectively); these were lifted substantively with only the phrase "this category" replacing "this route" or omitting SKILL-specific phrasing. The Default ordering paragraphs were extracted from each SKILL's Phase 2 ordering rationale. Registry-order conformance required one substantive adjustment: the v1 positioning SKILL's Phase 2 ordering placed jobs-to-be-done first, but the framework registry records dunford-positioning then three-word-brief then jobs-to-be-done; the Default ordering paragraph for positioning was rewritten to flow with registry order while preserving the same rationale-style prose. All other categories matched registry order exactly (identity: ikigai, dharma, golden-circle, archetypes; audience: ideal-client, empathy-map, cx-journey; messaging: storybrand, value-proposition, three-word-brief-voice).

## Acceptance Reasoning

Clause (a) — four files exist at `.context/discovery/categories/{identity,positioning,audience,messaging}.md`, each with an H1, `## Character`, `## Default ordering`: verified by the `ls` check in pre-publish step 1 (all four context files present) and by the `rg '^# (Identity|Positioning|Audience|Messaging)$'`, `rg '^## Character$'`, and `rg '^## Default ordering$'` sweeps in pre-publish steps 3 and 4 (eight matches each, confirming all eight files carry both H2 headings at exact spelling).

Clause (b) — Character carries a single prose paragraph: verified by end-to-end read of all four template files confirming a single blank line separates the H2 heading from its paragraph, with no double-paragraph runs under the Character section in any file. The `rg '^[*-] '` and `rg '^[0-9]+\. '` sweeps in pre-publish step 6 returned zero matches, confirming no bullets or numbered lists appear in any of the prose paragraphs.

Clause (c) — Default ordering carries a single prose paragraph naming frameworks in registry order with the sequence rationale: verified by end-to-end read of all four template files confirming single-paragraph shape under Default ordering in each file; verified against registry order by cross-referencing `.context/discovery/frameworks/index.yaml` — identity sequence (ikigai, dharma, golden-circle, archetypes) matches registry rows 1–4; positioning sequence (dunford-positioning, three-word-brief, jobs-to-be-done) matches registry rows 5–7; audience sequence (ideal-client, empathy-map, cx-journey) matches registry rows 8–10; messaging sequence (storybrand, value-proposition, three-word-brief-voice) matches registry rows 11–13. The sequence rationale in each paragraph follows the pattern "X opens by..., Y then takes... and..., Z closes by...".

## Deviations

One substantive deviation from v1 prose, permitted by the frameworks-in-registry-order discipline: the positioning Default ordering paragraph was rewritten with dunford-positioning opening (registry order) rather than jobs-to-be-done opening (v1 Phase 2 order). The rationale was adjusted to flow with the registry order: dunford-positioning opens as the structural positioning bet, three-word-brief compresses the bet into a daily decision filter, and jobs-to-be-done closes by grounding the positioning in situational evidence. This is the one class of substantive edit explicitly permitted by the extraction-targets.md's "Frameworks-in-registry-order discipline" section.

## Coordination notes

None. This task is parallel-eligible with Phases 1 and 2 per the project plan and has no sibling dependencies within Phase 3.

## Lessons applied

No lessons were prescribed for Phase 3 in the project plan ("None — static markdown data files, no specific risk pattern matches a lesson's 'when it applies' section"). The task executed cleanly under the verbatim-extraction and registry-order disciplines documented in extraction-targets.md.
