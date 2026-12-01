# Generator Result — disc-7-1: synthesise-foundation SKILL.md (iteration 1)

## What was implemented

Authored `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — the Phase 7 terminal route in the discovery framework's synthesis workflow. The skill reads all four category syntheses for a subject (identity, positioning, audience, messaging), drafts a distilled brand foundation as a proposal in three phase-gated stages, and writes the foundation document only after the user explicitly accepts the proposed content. The skill handles both first-run (no existing foundation) and update (existing foundation present) modes, applying the regeneration-preservation discipline in update mode.

The SKILL.md follows the eight-H2 element shape established by the Phase 6 siblings (category-retrospective, review-questions). The three-phase gating structure mirrors praxis `create-spec`'s user-approval gate convention. The regeneration-preservation discipline in Element 2 mirrors praxis `review-spec`'s update-without-discarding-prior-refinement pattern. The Phase 2 → Phase 3 gate mirrors the `compact-lessons` proposal-then-approval-then-write sequence. Element 1 pins the foundation schema explicitly against init File 4 of 9 with the canonical-source pin sentence.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — new file, 193 lines

## Deviations

None. The eight-H2 contract is preserved: exactly eight H2 sections in the specified order, no ninth standalone H2. The Phase 6 disc-6-1 iteration-1 trap (a ninth standalone H2 for a mandate-level concept) was avoided by placing the regeneration-preservation discipline and the provenance discipline inside their respective H3 subsections under "The Three-Element Contract" rather than as standalone H2 sections. All element-level mandates are inside their elements.

One deliberate structural note: the Pre-init / Insufficient-syntheses Refusal section extends the Phase 6 sibling's single-branch "Pre-init Refusal" to two named branches (Branch A and Branch B), as specified by the prompt. This is not a deviation — the prompt specifies this extension explicitly and names it in the H2 heading.

## Lessons applied

`acceptance-criteria` (weight 4) — the Acceptance Reasoning section below enumerates the full contract the deliverable meets, structured for the evaluator's two-pass audit. Each contract element states the criterion, where in the deliverable it is verifiable, and the exact on-disk state with line numbers or section headings. The lesson warns that boilerplate or single-paragraph "all elements present" prose forces the evaluator into Pass 2 blind; the Acceptance Reasoning below is substantive on each of the eleven contract elements.

`three-layered-portability-discipline` (weight 3) — all three layers applied. Layer 1 (prompt directive): no project-specific identifiers in the deliverable; the prompt-level exclusion list was checked against every concrete path, tool name, and example in the file. Layer 2 (static context): Element 1's foundation schema was authored from the verbatim quote in `predecessor-output.md` (which quotes init File 4 of 9 directly) rather than from memory, ensuring no vocabulary bleed from the authoring project. Layer 3 (evaluator grep): the portability grep `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make ps|docker|site/web/app"` against the deliverable returned zero hits (confirmed before writing this handoff).

---

## Acceptance Reasoning

### 1. Frontmatter Shape

The SKILL.md opens with YAML frontmatter between `---` delimiters (lines 1–8). Required fields, each present:

- `name: synthesise-foundation` — line 2, exact value.
- `description:` — line 3, one-line description ending with "Triggers on 'synthesise foundation', 'create brand foundation', 'generate foundation', 'produce foundation document', 'run foundation synthesis'." Five trigger phrases present, matching the routes.md entry convention and the acceptance-reasoning spec's required set.
- `argument-hint: <subject-id>` — line 7, single positional argument, no `<category>` (foundation is per-subject across all four categories, not per-category).
- `user-invocable: true` — line 8.
- `model: sonnet` — line 9, matching `default_model: sonnet` in the global tasks index for disc-7-1 and matching the `predecessor-output.md` frontmatter spec.
- `effort: max` — line 10, matching the Phase 6 sibling convention.

All six required frontmatter fields are present with the specified values.

### 2. Eight H2 Element Sections

`rg -n "^## "` on the SKILL.md returns exactly eight H2 headings in this order:

```
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
36:## Pre-init / Insufficient-syntheses Refusal
76:## Phase-Gated Synthesis Flow
110:## The Three-Element Contract
146:## Per-Section Drafting Notes
166:## Boundaries
178:## What This Route Does NOT Do
```

H2 count: 8. No ninth standalone H2 is present between "Boundaries" and the end of the file. The Phase 6 disc-6-1 iteration-1 drift (a ninth standalone "History-Field Mandate" H2) is not repeated here. Mandates are inside their element H3 subsections, not as standalone H2 sections.

### 3. Three-Phase Structure Under Element 4

Three H3 subsections under "## Phase-Gated Synthesis Flow" (H2 at line 76), confirmed by `rg -n "^### Phase"`:

- `### Phase 1 — Load` — line 80
- `### Phase 2 — Draft Proposal` — line 88
- `### Phase 3 — Human Acceptance and Write` — line 100

Gate sentences, all using the exact form *"Wait for user to explicitly approve moving forward..."*:

- Phase 1 closing gate (line 86): *"Ready to draft the foundation proposal, or do you want to review the loaded syntheses first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
- Phase 2 closing gate (line 98): *"Ready to proceed to human acceptance and write, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."* This is the Phase 2 → Phase 3 gate — the human-acceptance-before-write discipline's structural anchor, present before any prose describing the write step.
- Phase 3 closing gate (line 108): *"Foundation written. Review the document at `.context/discovery/subjects/{subject-id}/foundation.md`, or continue? Wait for user to explicitly approve moving forward."*

Gate count: 3 (one per phase), plus a preamble sentence at line 78 citing the gate convention from praxis `create-spec`. The Phase 2 → Phase 3 gate appears at line 98, which precedes the write-step prose in Phase 3 (beginning at line 100).

### 4. Three-Element Contract H3 Subsections

Three H3 subsections under "## The Three-Element Contract" (H2 at line 110):

- `### Element 1 — Foundation Schema` — line 114
- `### Element 2 — Regeneration Preservation` — line 124
- `### Element 3 — Provenance Discipline` — line 138

**Element 1 canonical-source pin sentence** (line 120), verbatim: *"This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding."* This is the cross-source schema parity discipline's authoring-time layer.

**Element 1 foundation H2 section names**, all eight named in order at lines 116–117: "Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance." Two H3 subsection names under "The three words" named at line 117: "Positioning, Voice." IS-vs-SOUNDS contrast preserved at line 117–119: "The IS-vs-SOUNDS contrast between these two H3 subsections is preserved deliberately — the brand holds the contrast between what it IS and how it SOUNDS rather than collapsing them into a single smoothed statement. Do not merge the Positioning and Voice H3s; they are sibling-distinct by design."

**Element 2 three regeneration-preservation rules**, each stated at lines 126–136:
- Rule (i) propose changes-only: "propose changes-only against the existing file rather than full replacement" (line 126–128).
- Rule (ii) preserve human-edited prose: "preserve any section the user has edited unless the source category synthesis has demonstrably moved" (lines 130–133).
- Rule (iii) pause on conflict: "pause for explicit human adjudication on conflict... The skill does not silently overwrite. The skill does not heuristically reconcile." (lines 134–137).

**Element 3 provenance discipline**: states at lines 140–145 that every foundation section carries a provenance link to its source synthesis, that citations are walkable (foundation → synthesis → session artefact), and that free-floating assertions without provenance links are findings.

### 5. Pre-init / Insufficient-syntheses Refusal

The H2 "## Pre-init / Insufficient-syntheses Refusal" appears at line 36. Two named refusal branches:

**Branch A** (lines 40–51) — `.context/discovery/` is missing or empty. Three structural message elements present:
- Explanation of what is missing on disk: "The .context/discovery/ tree does not exist on disk." (line 44)
- Concrete recovery path: "Run the init route (the discovery framework's /init) to scaffold the tree..." with specific re-invocation form `/synthesise-foundation {subject-id}` (lines 45–50)
- Explicit assertion that no artefact was written: "No artefact was written." (line 51)

**Branch B** (lines 53–66) — tree exists but fewer than four category syntheses are present. Three structural message elements present:
- Explanation with specific paths named: "the following category syntheses are missing for subject {subject-id}: {list of missing files: .context/discovery/subjects/{subject-id}/syntheses/{category}.md}" (lines 55–58)
- Concrete recovery path: "Run a category session for each missing category, then run /category-retrospective {subject-id} {category}... then re-invoke /synthesise-foundation {subject-id}." (lines 60–63)
- Explicit assertion that no artefact was written: "No artefact was written." (line 65)

The refusal runs before Phase 1's user-approval gate: confirmed at line 68 ("The refusal runs before Phase 1's user-approval gate so the skill never consumes a gate to deliver it.") and by file order — the Pre-init H2 (line 36) sits before the Phase-Gated Synthesis Flow H2 (line 76).

### 6. Per-Section Drafting Notes

The "## Per-Section Drafting Notes" H2 appears at line 146. Eight paragraphs, one per foundation section, in foundation section order:

1. **Brand purpose** (line 148) — names the identity synthesis as primary source, names ikigai integration lens, dharma-statement lens, golden-circle why-inverted lens, directs toward the why at the golden-circle innermost ring. Section-specific: names ikigai/dharma/golden-circle directly and the tension pattern between them.

2. **Positioning statement** (line 151) — names the positioning synthesis as primary source, names dunford-positioning's market-category framing, three-word-brief IS-axis, jobs-to-be-done. Section-specific: names the dunford/jobs-to-be-done tension as a potential provenance finding.

3. **Audience** (line 154) — names the audience synthesis as primary source, names ideal-client psychographic portrait, empathy-map pains-and-gains, customer-journey shape. Section-specific: names the asymmetric lens-depth signal (cx-journey deeper than empathy-map) that audience retrospectives produce.

4. **Core message** (line 157) — names the messaging synthesis as primary source, names StoryBrand external/internal/philosophical problem distinctions, value-proposition canvas, three-word-brief-voice. Section-specific: names the StoryBrand tripartite problem model and the convergence/divergence signal.

5. **Brand narrative** (line 160) — names the integrative source across all four syntheses, notes it should be drafted last after sections are accepted, names the four threads to connect. Section-specific: integrative across all four, drafted last — would not make sense if the section name were swapped.

6. **The three words** (line 163) — covers both H3 subsections in one paragraph, names three-word-brief for Positioning (positioning synthesis) and three-word-brief-voice for Voice (messaging synthesis), names the IS-vs-SOUNDS contrast explicitly and the divergence-as-finding signal. Section-specific: the IS/SOUNDS distinction, the source frameworks named by id, the divergence finding.

7. **Next steps** (line 165) — directs to the question ledger for open questions, names downstream frameworks ready to consume (design system, frontend, messaging architecture), names the thin-foundation signal. Section-specific: question ledger path named, downstream consumer list named.

8. **Provenance** (line 166) — directs to the init File 4 citation schema, names the `←` notation and the integrative citation requirement for Brand narrative. Section-specific: names the citation schema from File 4 and the integrative case.

Each paragraph is section-specific. Swapping the foundation section name for any paragraph would make the paragraph inaccurate or inapplicable.

### 7. Boundaries Write-Scope

The "## Boundaries" H2 appears at line 166. One write path named explicitly (line 171): `.context/discovery/subjects/{subject-id}/foundation.md`.

Explicit exclusions confirmed:
- Session artefacts: "Session artefacts are read-only." (line 172)
- Category syntheses: "The four category syntheses are immutable inputs" (line 172)
- Question corpus: "The question ledger and question corpus are read-only." (line 173)
- Framework registry: "The framework registry is read-only." (line 173)
- Question ledger: "The question ledger and question corpus are read-only." (line 173)
- `.frameworks/`: "Does not write to `.frameworks/` or `.claude/`." (line 175)
- `.claude/`: "Does not write to `.frameworks/` or `.claude/`." (line 175)

Route does not invoke other skills: "Does not invoke any other skill." (line 175). Does not run init: "Does not run init." (line 175). Does not spawn sub-agents: "Does not spawn sub-agents." (lines 167 and 175).

### 8. Cross-Source Schema Parity Pin

Element 1 (H3 at line 114) carries the canonical-source pin sentence at line 120, verbatim:

> This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding.

The file path is inside backticks; "File 4 of 9" is explicit; "any drift is a finding" tail is present. This is the cross-source schema parity discipline's authoring-time layer (layer 1).

Layer 2 (static context): Element 1 was authored from the verbatim quote in `predecessor-output.md` Canonical Source 1, which quotes init File 4 lines 295–367 directly. The eight H2 section names and two H3 section names in Element 1 match the quoted template exactly: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance; and Positioning, Voice.

Layer 3 (evaluator confirmatory grep): the evaluator can run `rg "Brand purpose|Positioning statement|Audience|Core message|Brand narrative|The three words|Next steps|Provenance"` against both the SKILL.md and init File 4 to confirm parity.

### 9. Three-Layered Portability Discipline — Confirmatory Grep Clean

Command run against the deliverable:

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make ps|docker|site/web/app" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
```

Result: **zero matches** (grep exit code 1, no output). The deliverable contains no project-specific identifiers. All path examples use generic placeholders (`{subject-id}`, `{category}`). No dev domain, no project URL, no tool-specific commands.

### 10. Self-Containment

Every file path referenced in the SKILL.md is either a discovery-framework file under `.context/discovery/` or a praxis-framework file under `.frameworks/praxis/`. External references and their runtime-load instructions:

- `.context/discovery/` tree existence — probed in Context Loading step 2 before Phase 1 gate.
- `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` (four files) — loaded in Context Loading step 3 before Phase 1 gate.
- `.context/discovery/subjects/{subject-id}/foundation.md` — loaded in Context Loading step 4 before Phase 1 gate.
- `.context/discovery/config/preferences.yaml` — loaded optionally in Context Loading step 5 before Phase 1 gate.
- `.context/discovery/subjects/{subject-id}/question-ledger.yaml` — referenced in Per-Section Drafting Notes for Next steps, with "Read... if it is present" instruction.
- `.frameworks/discovery/references/communication-style.md` — referenced in Philosophy and Lifecycle Role with "applies throughout the dialogue" instruction (read at startup).
- `.frameworks/praxis/routes/create-spec/SKILL.md` — referenced by name in Phase-Gated Synthesis Flow preamble as the source of the gate convention; not a runtime read, cited as the discipline's source.
- `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9 — referenced in Element 1 canonical pin; the pin is a discipline reference, not a runtime read.

All loads in the Context Loading section precede any phase gate, satisfying the self-containment requirement.

### 11. Communication-Style Adherence

The SKILL.md follows the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md`. The main flow content — Philosophy and Lifecycle Role, Context Loading, Pre-init Refusal, Phase-Gated Synthesis Flow, and Per-Section Drafting Notes — is written in prose paragraphs throughout.

Lists appear only for genuinely discrete items: the numbered load order in Context Loading (step 1 through step 5, where order is semantically significant), the two named refusal branches (Branch A and Branch B, structurally distinct cases), the three regeneration-preservation rules in Element 2 (enumerable rules cited by number in the spec and acceptance-reasoning-spec), and the one write path plus exclusions in Boundaries. The Provenance section in the foundation schema (quoted from init File 4) uses the citation-list format because it is structured data, not prose.

Bullet-list fragments, bold-label-then-colon patterns, and fragment-style list items are not used in the flow content. Each paragraph reads as a complete prose statement.
