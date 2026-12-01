# Generator Prompt — bcf-3-2: Author 9 Visual question corpora (index.yaml + per-question detail files)

You are a generator authoring nine Visual question corpora for the brand framework. Each corpus is a directory under `.frameworks/brand/templates/questions/{framework-id}/` containing one `index.yaml` and N per-question detail markdown files. The corpora feed two consumers downstream: the `init` route copies them into `.context/brand/questions/` at scaffold time (via the first of three recursive copy operations bcf-1-3 documented), and the brand-framework runner (Phase 5; bcf-5-2) loads each corpus at workshop runtime to deploy weighted questions and track coverage against the framework's lenses.

The load-bearing discipline for this task is **`cross-source-schema-parity`** (weight 5). The deliverable's `index.yaml` schema must mirror the spec's Data Models / Question corpus section byte-for-byte, and each corpus's `coverage_lenses[]` array must mirror the corresponding bcf-3-1 framework definition's Coverage map lens ids byte-for-byte. Drift on either axis is a Critical finding.

This is the third application of the cross-source-schema-parity-briefing pattern (after bcf-1-3 and bcf-2-2). The two prior applications landed byte-perfect at evaluator time; the same three-layer defence applies here.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). The briefing's Anchor Facts (Surface 2) carry the load-bearing spec and project-plan extracts verbatim, so the spec.md and project-plan.md reads are supplementary. At minimum:

- `generator/context-references.md` — the four-surface briefing. The Anchor Facts section pre-loads the Visual-9 enumeration, the cross-source-schema-parity briefing block (canonical schema verbatim + key enumeration table + pin sentence + paired-grep self-check), the per-question detail file schema, the per-framework question-count targets (5–8 for 8 of 9 frameworks; 3–4 for reference-gathering), the per-framework question-authoring affordances, the foundational weight-3 calibration (semiotic-positioning square-articulation + distilled-principles principle-testability), the depth-surface discipline (verbatim quote from project-plan Phase 2 Gotchas + four operational surfaces + worked Visual examples), and the per-framework citation pins.
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-1/handoffs/generator-result-{N}.md` — the predecessor handoff. Names the nine Visual framework definitions and confirms their Coverage map lens ids.
- `.frameworks/brand/templates/frameworks/{slug}.md` for each of the nine Visual slugs — the live framework definitions. Read each Coverage map directly; the kebab-case lens ids you extract are the strings you copy verbatim into the corresponding corpus's `coverage_lenses[]` array (live-files-win override applies if the briefing diverges).
- `.context/discovery/questions/ikigai/index.yaml`, `what-makes-time-disappear.md`, `recent-moment-of-aliveness-at-work.md` — canonical question-corpus index + per-question detail shape references.
- At least three of bcf-2-2's nine Verbal question corpora (suggested: `.frameworks/brand/templates/questions/aaker-dimensions/`, `voice-system/`, `ai-voice/`) — nearest-neighbour brand-shape precedent. Each carries one index.yaml + N detail files; the citation density and depth-surface anchoring discipline are the precedent for your Visual deliverables.
- `.context/praxis/research/brand-creation-framework/research-summary.md` — Visual-identity section names per-framework method specifics that drive question authoring.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

The spec.md and project-plan.md are backup reads. If you need wider context:

```
rg -n -B0 -A30 'Question corpus' .context/praxis/specs/brand-creation-framework/spec.md
rg -n -B0 -A30 '^### Phase 3' .context/praxis/specs/brand-creation-framework/project-plan.md
```

## Step 2 — Predecessor Runtime Read

The predecessor task `bcf-3-1` authored the nine Visual framework definitions at `.frameworks/brand/templates/frameworks/{slug}.md`. Read each one before authoring its corpus:

```
ls .frameworks/brand/templates/frameworks/
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/semiotic-positioning.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/aaker-visual-bridge.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/visual-spectra.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/reference-gathering.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/pattern-surfacing.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/distilled-principles.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/fixed-vs-variable-decomposition.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/sensorial-coherence.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/inclusive-inputs.md
```

Extract the kebab-case lens ids from each framework's Coverage map. These exact strings are the `coverage_lenses[]` array for the corresponding corpus's `index.yaml`. **Read directly from the live framework definition** — if the briefing's Anchor Facts in `generator/context-references.md` name lens ids that differ from the live framework definition, the live file wins. Reflect the live lens ids verbatim in your corpus and flag the divergence in your handoff's Deviations section.

If any of the nine framework definitions are missing, the predecessor handoff is the authoritative source for what bcf-3-1 actually produced. Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-1/handoffs/generator-result-{N}.md` (highest-numbered iteration) and reconcile.

Also read three of bcf-2-2's nine Verbal corpora before authoring your Visual files:

```
ls .frameworks/brand/templates/questions/
cat .frameworks/brand/templates/questions/aaker-dimensions/index.yaml
ls .frameworks/brand/templates/questions/voice-system/
cat .frameworks/brand/templates/questions/ai-voice/index.yaml
```

Use these as nearest-neighbour brand-shape precedent — they demonstrate the per-corpus index.yaml shape with `framework_category: verbal` and the cross-source coverage_lenses pinning. Treat them as shape exemplars, not as content sources — your Visual content is sourced from `research-summary.md`'s visual-identity section and the Visual framework definitions' Coverage maps, not from the Verbal corpora.

Also verify the destination directory exists:

```
ls .frameworks/brand/templates/questions/
```

The directory was created by bcf-1-1 and is populated with the nine Verbal corpora from bcf-2-2. If it is missing, document the recovery in your handoff's Deviations section before creating any new file.

## Step 3 — Deliverables

For each of the nine Visual frameworks, write:

1. One directory at `.frameworks/brand/templates/questions/{framework-id}/`
2. One `index.yaml` at `.frameworks/brand/templates/questions/{framework-id}/index.yaml`
3. N per-question detail markdown files at `.frameworks/brand/templates/questions/{framework-id}/{question-id}.md`

The nine framework-ids are (as enumerated in the predecessor framework definitions and the spec's Visual-9):

1. `semiotic-positioning` — target 5–8 questions (one weight-3 question on the four-corner square articulation)
2. `aaker-visual-bridge` — target 5–8 questions
3. `visual-spectra` — target 5–8 questions
4. `reference-gathering` — target 3–4 questions (smaller scope; session-artefact volume lives in the reference inventory itself)
5. `pattern-surfacing` — target 5–8 questions
6. `distilled-principles` — target 5–8 questions (one weight-3 question on principle testability — the Vignelli is-this-testable discipline)
7. `fixed-vs-variable-decomposition` — target 5–8 questions
8. `sensorial-coherence` — target 5–8 questions (digital-only: visual + motion only; no sonic questions)
9. `inclusive-inputs` — target 5–8 questions (as-constraint-not-as-QA framing)

Target total: ≈45–60 questions across the nine corpora.

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/questions/{framework-id}/{filename}` — NOT `.frameworks/brand/tasks/...`, NOT `.context/brand/questions/...`. The path-error friction class observed once in bcf-2-2 is preventable with this one-line check before each Write.

Do not create files outside these nine directories. Do not modify any existing file (in particular, do not edit the nine Visual framework definitions — those are bcf-3-1's deliverables; do not edit the nine Verbal corpora — those are bcf-2-2's deliverables; do not edit the nine Verbal framework definitions — those are bcf-2-1's deliverables).

## Step 4 — Required Structure (per deliverable)

### `{framework-id}/index.yaml` structural contract

YAML keys in canonical order (mirroring discovery's `ikigai/index.yaml` shape + bcf-2-2's Verbal corpora, with `framework_category: visual`):

```yaml
total_questions: {N}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: visual
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}
  # ... matching the framework definition's Coverage map verbatim

questions:
  - id: {question-id}
    weight: {2 or 3}
    lens: {lens-id from coverage_lenses}
    status: active
    summary: "{one-line description}"
    file: {question-id}.md
  # ... N entries
```

Rules:

- `total_questions` is an integer matching the count of `questions[]` entries. Verify before publishing.
- `weight_scale` uses the canonical string verbatim (do not paraphrase the parenthetical or change the integer→noun glosses).
- `framework_id` matches the parent directory name.
- `framework_category` is the literal string `visual` for all nine Phase 3 corpora — verify no `verbal` slip from copy-paste.
- `coverage_lenses[]` mirrors the framework definition's Coverage map lens ids byte-for-byte (same order, same kebab-case spelling).
- Each `questions[].id` is kebab-case and unique within the corpus; the `file` value is `{id}.md`.
- Each `questions[].lens` is a member of `coverage_lenses[]` — if it does not appear there, it is a structural failure.
- `questions[].weight` is 2 (repeated, default) or 3 (established, foundational). Do not start at 1 (emerging is a retrospective-promotion floor) or 4+ (foundational is established by usage signal via category-retrospective).
- `questions[].status` is `active` for initial authoring.
- `questions[].summary` is a single-line description naming what the question surfaces.
- Order `questions[]` so that questions sharing a lens are clustered together (the orchestrator's coverage-map deployment reads in array order).

### `{framework-id}/{question-id}.md` structural contract

Per-question detail markdown file shape (mirroring discovery's `what-makes-time-disappear.md` and bcf-2-2's Verbal detail files):

```markdown
# {The question, as asked, ending with a question mark}

## Purpose

{1–2 paragraph: what this question opens, what depth-surface signal it produces, what the question targets within the lens}

## Expectation

{1 paragraph: what a good answer looks like, what to listen for, what generative follow-ups it tends to open}

## Deployment hints

{Optional 1 paragraph: when in a session this question lands well, what to do if the answer is rehearsed, what other lens or framework it recruits naturally}

## History

- created: {YYYY-MM-DD using today's date 2026-06-05}
- source: {citation; named source from research-summary.md, or structural citation back to spec.md's Requirements description of the framework}
- weight history: [initial: {N} at 2026-06-05; no prior changes]
```

Rules:

- H1 carries the literal question text including the question mark.
- The four sections appear in the order: Purpose, Expectation, optional Deployment hints, History.
- The History block's `source` cites a specific author and work (or named source with URL) — not generic attribution.
- The `weight history` array carries one entry on initial authoring with the matching weight from `index.yaml` and the creation date.

### Depth-surface question discipline (load-bearing — project plan Phase 2 Gotchas, inherited by Phase 3)

Each question must surface depth on its target lens. Surface-level questions ("what's your visual identity?", "describe your visual style", "what's your brand's look and feel") are findings at evaluation. The depth-surface shape anchors in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint. Examples (illustrative, not prescriptive — drawn from briefing Surface 2 worked Visual examples):

- For `semiotic-positioning` / square-articulation lens: "Name your primary positioning axis as A. What is not-A — the position your brand actively rejects? What's the orthogonal axis B (and not-B) that holds tension with A vs not-A?" (anchors in productive constraint, surfaces the four-corner discipline)
- For `reference-gathering` / aspirational lens: "When you scan your aspirational reference collection, what's the visual quality that keeps recurring across the collection — not in any single reference, but across all of them?" (anchors in observable phenomenon, surfaces pattern recognition)
- For `distilled-principles` / principle-testability lens: "Take your draft principle. Could a junior designer apply it tomorrow to a layout decision and know whether they did or didn't follow it? If not, what makes it untestable?" (anchors in concrete artefact + productive constraint, surfaces testability discipline)
- For `aaker-visual-bridge` / dimensional-translation lens: "Your primary Aaker dimension is X. Pick a recent piece of visual work you reject as off-brand. Where specifically does it fail to express X visually?" (anchors in concrete artefact, surfaces the translation discipline)

Question authoring is intellectual work. The brand-framework runner's effectiveness at Phase 5 depends on questions that open depth, not on questions that collect surface-level answers.

### Per-framework question-authoring affordances (load-bearing)

The briefing's Surface 2 enumerates per-framework affordances. Honour them in your question authoring:

- **`semiotic-positioning`**: questions surface not-A and B axes explicitly, not just A. The four-corner square-articulation lens-keyed question is the foundational weight-3 question.
- **`aaker-visual-bridge`**: questions surface dimensional translation per Aaker dimension; can reference user's bcf-2-2 Verbal outputs as anchoring.
- **`visual-spectra`**: questions surface % position on each axis with rationale, not just a value.
- **`reference-gathering`**: questions cover aspirational, adjacent, and anti-references as separate concerns. COLLINS non-design adjacency requirement applies to adjacent. Focus on categorisation discipline + per-category reasoning, NOT on naming references themselves (references go into the session artefact).
- **`pattern-surfacing`**: questions guide the AI's cross-reference analysis (Barthes denotation / connotation / myth grammar). Prompt the analytical work, not raw reference collection.
- **`distilled-principles`**: questions test principle quality. Vignelli-style is-this-a-testable-rule discipline. Principle-testability lens-keyed question is the foundational weight-3 question.
- **`fixed-vs-variable-decomposition`**: questions surface invariant-vs-parameterised tag per principle + AI-applicability implications.
- **`sensorial-coherence`**: questions stay digital-only (visual + motion; sonic deferred). No sonic-flavoured questions.
- **`inclusive-inputs`**: questions surface IDT constraints alongside visual-direction work, not after it. Cover the three IDT principles as visual-direction constraints, not QA checks.

### Reference-gathering smaller-scope (load-bearing)

The `reference-gathering` corpus targets 3–4 questions only. Per the briefing Surface 2 verbatim Gotcha quote, reference-gathering's session-artefact volume lives in the reference inventory itself (minimum 8 aspirational + 5 adjacent + 5 anti-references with reasoning), not in the question corpus. Question authoring focuses on the categorisation, the COLLINS non-design adjacency requirement, and the per-category reasoning prompt. Do not pad the reference-gathering corpus to 5–8 questions; the smaller scope is intentional and is structurally analogous to bcf-2-2's ai-voice smaller-scope.

### Initial-weight calibration

Default weight: 2 (repeated). Two foundational questions warrant weight 3 (established):

- `semiotic-positioning`: the question that prompts the four-corner square articulation (A / not-A / B / not-B with axes) warrants weight 3.
- `distilled-principles`: the question that tests principle quality (the Vignelli is-this-testable-rule discipline) warrants weight 3.

All other questions across all nine corpora start at weight 2. Category-retrospective (Phase 5) promotes to 3+ once usage signal accumulates.

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array names one lesson: **`cross-source-schema-parity`** (weight 5).

Apply it through the three-layer defence:

1. **Prompt directive layer** (this prompt): the cross-source-schema-parity discipline is named in the prompt's opening paragraph and reinforced in Step 4's index.yaml structural contract (the `coverage_lenses` array must mirror the framework definition's Coverage map verbatim).
2. **Static-context briefing layer** (`generator/context-references.md`, Surface 2): the briefing carries the cross-source-schema-parity briefing block with the canonical schema verbatim, the key enumeration table, the pin sentences, and the paired-grep self-check pattern.
3. **Evaluator confirmatory grep layer** (the evaluator prompt for this task): the evaluator runs paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair to verify byte-for-byte parity.

In your handoff's "Lessons applied" section:

- State which lesson was prescribed.
- Cite the three layers where the lesson is realised (this prompt's Step 4, the briefing's Surface 2, the evaluator's S6 check).
- Cite the byte-for-byte verification evidence — for each of the nine corpora, name the `coverage_lenses[]` value list and confirm it matches the framework definition's Coverage map lens ids.

Per the handoff template's enumeration discipline, state which lesson was prescribed by name. Do not paraphrase as "the cross-source lesson"; name it as `cross-source-schema-parity` (weight 5).

## Step 6 — Style and Self-Containment

- Each `index.yaml` is valid YAML. Use 2-space indentation, no tabs, consistent quoting (prefer double quotes for `summary` strings; bareword for keys and most values).
- Each per-question detail file is self-contained markdown. A future reader (the runner at runtime, the user opening the file standalone) needs no external context to understand the question's purpose and what it surfaces.
- Honour the prose-over-lists convention inside the Purpose, Expectation, and Deployment hints sections. The History block's structure is intrinsically enumerable (bulleted entries with `created`, `source`, `weight history`); the rest is prose.
- Use the date `2026-06-05` for the `created` field and the `weight history` initial entry (today's date per the current date in the conversation context).

## Step 7 — Verify Before Handing Off

Run the following structural greps and checks against your deliverables. Confirm the expected counts.

1. Nine subdirectories present:
   ```
   ls .frameworks/brand/templates/questions/semiotic-positioning/ .frameworks/brand/templates/questions/aaker-visual-bridge/ .frameworks/brand/templates/questions/visual-spectra/ .frameworks/brand/templates/questions/reference-gathering/ .frameworks/brand/templates/questions/pattern-surfacing/ .frameworks/brand/templates/questions/distilled-principles/ .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/ .frameworks/brand/templates/questions/sensorial-coherence/ .frameworks/brand/templates/questions/inclusive-inputs/
   ```
   All nine directories exist. A missing directory is a Critical finding.

2. Nine new index.yaml files present:
   ```
   ls .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
   ```
   Nine paths returned. Missing any is Critical.

3. Per-corpus framework_category check (verbatim grep — every new index.yaml carries `framework_category: visual`):
   ```
   rg -F 'framework_category: visual' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
   ```
   Nine hits expected.

4. Anti-pattern grep — no `framework_category: verbal` slips into the Visual corpora (copy-paste hazard from bcf-2-2):
   ```
   rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
   ```
   Zero hits expected.

5. Cross-source coverage_lenses parity (the load-bearing check). For each of the nine corpora, run paired greps. Example for semiotic-positioning:
   ```
   # Read the framework's Coverage map
   rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/semiotic-positioning.md
   # Read the corpus's coverage_lenses
   rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml
   ```
   Confirm the kebab-case lens ids match byte-for-byte. Repeat for each of the nine frameworks. Document the verification in your handoff's Acceptance Reasoning section, naming the lens ids per framework.

6. Per-corpus total_questions consistency (count `^  - id:` entries under questions; matches total_questions claim):
   ```
   rg -c '^  - id:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
   ```
   Compare the count to each corpus's `total_questions` value. Mismatch is a Critical finding (the runner reads `total_questions` and asserts against the count).

7. Per-corpus question-count plausibility:
   - Eight frameworks (semiotic-positioning / aaker-visual-bridge / visual-spectra / pattern-surfacing / distilled-principles / fixed-vs-variable-decomposition / sensorial-coherence / inclusive-inputs): 5 ≤ count ≤ 8.
   - reference-gathering: 3 ≤ count ≤ 4.

   Any corpus outside these ranges is a finding unless the generator handoff's Deviations section documents the deviation with rationale.

8. Foundational weight-3 calibration:
   ```
   rg -n 'weight: 3' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml
   rg -n 'weight: 3' .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
   ```
   First grep: each of semiotic-positioning and distilled-principles must have at least one `weight: 3` hit. Second grep: zero `weight: 3` hits expected in the other seven corpora.

   ```
   rg -n 'weight: 1' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
   rg -n 'weight: [45]' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
   ```
   Zero hits expected for both. Initial weights are 2 or 3 only.

9. Per-corpus question-detail-file presence (each `questions[].file` value resolves to an existing file):
   ```
   ls .frameworks/brand/templates/questions/semiotic-positioning/
   ls .frameworks/brand/templates/questions/reference-gathering/
   ```
   Spot-check a sample. Each `{question-id}.md` file referenced by `questions[].file` must exist on disk.

10. Per-question detail-file H2 spine (each detail file has Purpose, Expectation, History; Deployment hints is optional):
    ```
    rg -F '## Purpose' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | wc -l
    rg -F '## Expectation' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | wc -l
    rg -F '## History' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | wc -l
    ```
    Each grep returns a count equal to the total question count (≈45–60). Mismatch is a finding.

11. Anti-pattern grep — surface-level question shape + sonic-in-sensorial-coherence + accessibility-QA-in-inclusive-inputs:
    ```
    rg -F -e 'what is your visual identity' -e 'describe your visual style' -e 'what is your brand about' .frameworks/brand/templates/questions/
    rg -F 'sonic' .frameworks/brand/templates/questions/sensorial-coherence/
    rg -F -e 'accessibility QA' -e 'WCAG audit' -e 'axe-core' .frameworks/brand/templates/questions/inclusive-inputs/
    ```
    First grep zero hits (case-insensitive variants too — sanity-check by reading H1s in a sample of detail files); second grep zero hits (sensorial-coherence stays digital-only visual + motion; if Spence crossmodal citation mentions "sonic" or similar in passing, that's contextually acceptable in a History `source:` block, otherwise it's a finding); third grep zero hits (inclusive-inputs is constraint-not-QA).

12. Scope containment:
    ```
    git status
    git diff --stat .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/brand-architecture/ .frameworks/brand/templates/questions/naming/ .frameworks/brand/templates/questions/aaker-dimensions/ .frameworks/brand/templates/questions/archetype-expression/ .frameworks/brand/templates/questions/voice-system/ .frameworks/brand/templates/questions/terminology-bank/ .frameworks/brand/templates/questions/do-dont-pairs/ .frameworks/brand/templates/questions/messaging-hierarchy/ .frameworks/brand/templates/questions/ai-voice/
    ```
    The only modified/new files must be the new directories and files under `.frameworks/brand/templates/questions/{visual-slug}/` plus task-folder bookkeeping. The nine Visual framework definitions (bcf-3-1's deliverables) must NOT appear. The nine Verbal corpora (bcf-2-2's deliverables) must NOT appear.

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the nine new corpus directories, the total question count (sum across all nine), the per-corpus question count, semiotic-positioning + distilled-principles foundational weight-3 placement, reference-gathering smaller-scope realisation, sensorial-coherence digital-only-scope adherence, inclusive-inputs as-constraint framing adherence.
2. **Files changed** — N entries (9 directories + 9 index.yaml + ≈45–60 detail files; itemise as new files).
3. **Deviations** — any deviation from this prompt's structure, with rationale. Particularly: if any corpus ran outside the count target (5–8 or 3–4), or if the live framework definition's Coverage map lens ids differed from the briefing's Anchor Facts (live-files-win applied).
4. **Lessons applied** — name `cross-source-schema-parity` (weight 5). Cite the three layers where the lesson is realised (this prompt Step 4 + briefing Surface 2 + evaluator S6). Cite the byte-for-byte verification evidence — for each of the nine corpora, name the `coverage_lenses[]` array and confirm it matches the framework definition's Coverage map.
5. **Acceptance Reasoning** (enumerable) — for each spec Acceptance Criterion this task touches: AC9 partial closure (18/24 question corpora seeded for Verbal + Visual at Phase 3 close; remaining 6 are Phase 4 System); per-corpus coverage_lenses byte-parity against the framework definition (one paired verification per framework); reference-gathering smaller-scope realised; semiotic-positioning + distilled-principles foundational weight-3 placement; sensorial-coherence digital-only-scope (no sonic content); inclusive-inputs as-constraint framing (no accessibility-QA content). Pre-publish: run the paired greps named in Step 7 item 5 and Step 7 item 8; document the verification outcome verbatim.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Write/Bash calls, retries, YAML quoting issues, briefing-vs-live divergence if any surfaced. Do not describe what you implemented.

## Boundaries

You do not run tests, type-check, or lint. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. Read-only git commands (`git diff`, `git status`, `git log`) are allowed.

You do not modify any file other than the new directories and files under `.frameworks/brand/templates/questions/{visual-slug}/`. The Visual framework definitions (bcf-3-1's deliverables) must remain untouched; if you find a Coverage map issue in any framework definition, document the issue in your Deviations section but do not edit the framework file. The Verbal corpora (bcf-2-2's deliverables) and the Verbal framework definitions (bcf-2-1's deliverables) and the category templates (bcf-1-2's deliverables) must remain untouched.

You do not spawn sub-agents. This is a leaf-level generator dispatch.
