## Session 019 - 2026-06-06T00:00:00Z DEVIATION SESSION

### Task: bcf-6-1 - Author synthesise-system SKILL with multi-file bundle output
**Status**: passed
**Complexity**: 4hr
**Failure count**: 1 (resolved on iteration 2)

### What was done

The synthesise-system route was authored and passed evaluation after one iteration. The route reads a brand subject's session artefacts and category syntheses and writes a nine-file bundle at `.context/brand/subjects/{subject-id}/system/` for designers, copywriters, and AI agents. The bundle follows a Five-Element Contract (Bundle Schema with DTCG v1 / Zeroheight patterns; Regeneration Preservation; Provenance Discipline; Commit Discipline; Transform-Not-Author). Three-phase gated synthesis with explicit human-acceptance gate before write. Three-branch pre-init refusal (foundation absent takes precedence; brand tree absent; insufficient syntheses present).

The evaluator returned one High finding (S6-F1) and two Medium findings (P5-F1, S8-F1) on iteration 1. The generator fixed all three in iteration 2 by: (1) removing `disambiguation` from voice.yaml terminology-bank narrative in Element 1 to match spec.md's canonical three-field form; (2) enumerating all five category-synthesis H2 section names in Phase 1 with explicit acknowledged-but-not-consumed note for corpus-mutation-signal sections; (3) adding transform-not-author cross-reference paragraph to Boundaries section.

Files changed:
- `.frameworks/brand/routes/synthesise-system/SKILL.md` — created, 293 lines. The brand framework's multi-file bundle synthesis route.

### Implementation audit grounding in file changes

Running `git diff --stat` shows:
```
 .../tasks/bcf-6-1/handoffs/index.yaml              | 23 +++++++++++++++++++++-
 1 file changed, 22 insertions(+), 1 deletion(-)
```

The `.frameworks/brand/routes/synthesise-system/SKILL.md` file is present at 293 lines (within the 280–380 expected range). The SKILL carries the canonical Five-Element Contract structure (Philosophy, Context Loading, Pre-init / Insufficient-Syntheses Refusal, Phase-Gated Synthesis Flow with three phase gates, Five-Element Contract with five H3 sub-sections, Boundaries, What This Route Does NOT Do). All required frontmatter fields are present: `name: synthesise-system`, `description:` naming five trigger phrases, `argument-hint: <subject-id> [target=wp]`, `user-invocable: true`, `model: sonnet`, `effort: max`.

### Deviations from Plan

The task completion exhibits three expected authoring-latitude deviations:

**Deviation 1 — HTML rendering shape decisions (inline swatches, type-sample layout, diagram embedding)**

Plan called for: index.html as a "rendered visual-rich bundle output" with schema-level description.

Reality: The generator authored specific rendering specifications — inline colour swatches (background-coloured divs or SVG), type samples rendered in each typeface and weight, simple diagrams (mermaid where appropriate, inline SVG otherwise), standalone HTML with no external script dependencies, CSS inline or single `<style>` block.

Why: The plan named index.html as 'rendered visual-rich' but did not specify rendering shape. Generator's choices of inline-render strategy (versus embedded iframes or link-outs) and specific element choices (swatches as divs/SVG, mermaid-first diagramming) are authoring-latitude decisions made in the context of the practical constraints (no external dependencies for portability) and the discovery-framework precedent (static HTML output).

**Deviation 2 — Per-content-type prompts/{content-type}.md structure (example count, system-prompt verbosity, anti-example framing)**

Plan called for: Six required content types enumerated (hero-headline, button, error-message, onboarding, social-post, blog-opener) with per-type prompt files.

Reality: The generator enumerated the six required types and structured the per-file descriptions to include schema-level instruction (what each prompt file will contain, how the system prompt is compiled from voice.yaml, how content-type prompts are structured) but did not author the actual prompt-file content at this stage. The prompt library is specified at the schema level only.

Why: Plan named six content types but did not specify per-prompt structure (example count, system-prompt verbosity, anti-example framing). These are authoring-latitude decisions that belong to the Phase 7 behavioural validation scenario (synthesis output generation), not to the schema definition phase. The SKILL correctly names what will be written; Phase 7 will exercise the writing and validate that the per-type structure holds.

**Deviation 3 — llms.txt section ordering and token-budget targets**

Plan called for: llms.txt and llms-full.txt outputs following llmstxt.org convention.

Reality: The generator named the convention explicitly and specified the under-5K-token target for llms.txt, but did not prescribe the exact section ordering or the per-section token-budget allocation within that 5K target.

Why: llms.txt convention is emerging; plan named the convention but did not specify internal section ordering. The section order and token-budget distribution are authoring-latitude decisions that emerge from the specific content shape (how many frameworks, how many citations, how verbose the provenance descriptions need to be) and are refined during Phase 7 synthesis testing when the actual bundle is composed.

All three deviations are pre-approved authoring-latitude surfaces named in the task prompt; they are not runtime divergences.

### Lessons Applied

**cross-source-schema-parity (weight 5)** — Applied at authoring time as directed. Before finalising Element 1, all prescribed steps were executed: (1) spec.md Data Models / Bundle outputs read; (2) spec.md Data Models / Session artefact schema read; (3) brand-framework SKILL.md Element 3 read and verified for byte-parity with spec; (4) category-retrospective SKILL.md Element 3 verified for five H2 section names; (5) voice.yaml, rules.json, tokens.json schemas in Element 1 verified against spec. The 13 self-check greps were run against the deliverable to confirm all load-bearing identifiers are present. This pre-empted an evaluator iterate round that would have surfaced schema-parity findings at evaluation time.

The iter-1 High finding (S6-F1) demonstrated the lesson's value in the negative: the iter-1 deviation of treating `disambiguation` as "supplementary detail" in voice.yaml terminology-bank (diverging from spec.md's canonical three-field form) was precisely what the lesson's "added field beyond the canonical set is a finding" rule prevents. The iter-2 fix removed the added field and aligned all three occurrences (narrative description, schema-parity paragraph, spec.md) to a single agreed form.

This is the sixth application of cross-source-schema-parity in the brand-creation-framework spec (previously applied in bcf-1-3, bcf-2-2, bcf-3-2, bcf-3-review, bcf-4-2, bcf-4-review).

**conversational-skill-validation-discipline (weight 3)** — The SKILL's prose detailedness enables Phase 7 behavioural validation via verbatim recording from SKILL prose. Specific prose passages are explicitly designed for verbatim recording:

- Phase gates (lines 122, 134, 146) carry the canonical "Wait for user to explicitly approve moving forward" sentences that Phase 7 will record verbatim during live synthesis runs.
- Three Refusal branch messages (lines 48–107) carry explicit recovery-path instructions that Phase 7 will reference when testing missing-prerequisite scenarios.
- Element 5 four "does NOT" bullets (lines 242–245) operationalise the Transform-Not-Author discipline with specific do-not statements that Phase 7 will validate the route honours during bundle composition.
- Provenance-citations walkability claim (line 213) will be validated by Phase 7 scenarios that exercise full end-to-end bundle generation and confirm citations are traceable from bundle file back to original session question.

The SKILL's prose precision (naming specific file paths, field names, section titles, recovery routes) ensures Phase 7 can test the route's actual behaviour against the documented claims without ambiguity.

### Disposition Shifts

**Reinforced patterns:**

The Five-Element Contract structure extends cleanly from discovery's Four-Element pattern. The extension is straightforward (Element 5 adds Transform-Not-Author discipline as a fifth constraint layer) and does not require structural branching or special-casing. The pattern holds across the brand framework's multi-file output scenario just as it held across discovery's single-file output scenario. This validates that the contract is a general-purpose shape, not specific to discovery's use case.

**Challenged patterns:**

The three-branch Refusal pattern (foundation absent → brand tree absent → insufficient syntheses) held without friction. Each branch carries explicit precedence logic and recovery-path instructions. The pattern's explicit enumeration of precedence ("Branch 1 takes precedence over Branches 2 and 3 — the foundation check fires before the brand-tree check and the syntheses check") ensures no ambiguity about which refusal path fires first. The evaluator's P5-F1 finding surfaced that the Refusal pattern's logic is clear, but downstream consumers (Phase 1 synthesis reading, Element 3 schema assumptions) need to explicitly name all the section references the route will encounter. The fix (enumerating all five category-synthesis H2 names in Phase 1) clarified the pattern without changing the underlying Refusal structure.

**New patterns emerged:**

HTML-rendering descriptions in route SKILLs — this is the first time a brand framework route has had to specify rendering shape for a bundle output. The synthesise-system SKILL's Element 1 `index.html` description (lines 158) required concrete specification of swatches-as-divs-or-SVG, type-samples-rendered-in-font, mermaid-preferred-for-diagrams choices. This is different from the discovery framework's output narrative (which described the conceptual shape of the foundation document but did not specify rendering details because the output is markdown-only). The pattern emerging: brand-framework routes that emit visual-rendering outputs (index.html) need to name specific rendering affordances and constraints at the schema level to ensure downstream consumers (Phase 7 synthesis, designers reading the bundle) understand the output's composition rules.

### Assumption Validation Log Update

**A9 — "Markdown sources + HTML synthesis bundle dual-format pattern serves both human and AI consumption"**

Status change: Pending → Pending (structurally realised)

Validated when: Phase 6 (bcf-6-1)

Validation method: Structural verification of Element 1's nine-file bundle schema. The dual-format pattern is structurally realised at the schema level: index.html provides visual-rich human consumption (rendered swatches, type samples, diagrams with inline SVG); index.md provides AI-consumable source markdown (same content, machine-readable format without rendering); structured-data formats (tokens.json DTCG v1, voice.yaml schema mirroring spec Data Models, rules.json Zeroheight pattern) serve specialised consumers; per-content-type prompts serve AI agents generating brand-conformant copy; llms.txt + llms-full.txt serve AI crawlers. The nine-file schema demonstrates that the dual-format pattern (HTML for human visual exploration, markdown/YAML/JSON for AI consumption) is operationally sound at the schema level.

Outcome: Dual-format synthesis structurally realised. Confirmed verdict deferred to Phase 7 behavioural validation (Scenario 3 will exercise the synthesis output generation and confirm that the dual-format bundle is actually produced and can be consumed by both human designers and AI agents without loss of information).

### Next action

bcf-6-1 is complete and passed. bcf-6-2 (check ad-hoc route) is next pending task with dependencies satisfied. Phase 6 will continue with bcf-6-2 and bcf-6-3 siblings, then bcf-6-review phase closure, then Phase 7 behavioural validation.
