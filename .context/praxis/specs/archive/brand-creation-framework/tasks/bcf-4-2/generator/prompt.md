# Generator Prompt — bcf-4-2: Author 6 System question corpora (index.yaml + per-question detail files)

You are a generator authoring six System question corpora for the brand framework. Each corpus is a directory under `.frameworks/brand/templates/questions/{framework-id}/` containing one `index.yaml` and N per-question detail markdown files. The corpora feed two consumers downstream: the `init` route copies them into `.context/brand/questions/` at scaffold time (via the first of three recursive copy operations bcf-1-3 documented), and the brand-framework runner (Phase 5; bcf-5-2) loads each corpus at workshop runtime to deploy weighted questions and track coverage against the framework's lenses.

The load-bearing discipline for this task is **`cross-source-schema-parity`** (weight 5). The deliverable's `index.yaml` schema must mirror the spec's Data Models / Question corpus section byte-for-byte, and each corpus's `coverage_lenses[]` array must mirror the corresponding bcf-4-1 framework definition's Coverage map lens ids byte-for-byte. The `spacing-shape-motion` three-lens split (`spacing-scale` / `shape-radius` / `motion-easing-and-duration`) is the most critical anchoring pin — drift here is a Critical finding because bcf-4-1's framework definition encoded the three-lens shape as the framework's load-bearing structural feature.

This is the fourth application of the cross-source-schema-parity-briefing pattern (after bcf-1-3, bcf-2-2, and bcf-3-2). The three prior applications landed byte-perfect at evaluator time; the same three-layer defence applies here.

After this task lands, the question-corpus surface reaches 24/24 (Verbal 9 + Visual 9 + System 6) — the full structural closure of the question-corpus surface across the entire spec, matching AC9.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). The briefing's Anchor Facts (Surface 2) carry the load-bearing spec and project-plan extracts verbatim, so the spec.md and project-plan.md reads are supplementary. At minimum:

- `generator/context-references.md` — the four-surface briefing. The Anchor Facts section pre-loads the System-6 enumeration, the cross-source-schema-parity briefing block (canonical schema verbatim + key enumeration table + pin sentences + spacing-shape-motion three-lens pin + paired-grep self-check), the per-question detail file schema, the per-framework question-count targets (5–8 for 4 of 6 frameworks; ~4 for colour-system; ~3–4 for components-and-rules), the System-category structured-form-fill question-shape cue with worked examples per framework, the initial-weight calibration (all weights are 2 — no foundational weight-3 unless justified), the depth-surface discipline with System adaptation, and the per-framework citation pins.
- `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-1/handoffs/generator-result-{N}.md` — the predecessor handoff. Names the six System framework definitions and confirms their Coverage map lens ids.
- `.frameworks/brand/templates/frameworks/{slug}.md` for each of the six System slugs — the live framework definitions. Read each Coverage map directly; the kebab-case lens ids you extract are the strings you copy verbatim into the corresponding corpus's `coverage_lenses[]` array (live-files-win override applies if the briefing diverges). **Particular attention to `spacing-shape-motion.md`**: its Coverage map carries three lens ids that you mirror byte-for-byte and distribute questions across.
- `.context/discovery/questions/ikigai/index.yaml`, `what-makes-time-disappear.md`, `recent-moment-of-aliveness-at-work.md` — canonical question-corpus index + per-question detail shape references.
- At least three of the eighteen prior brand corpora (suggested: `.frameworks/brand/templates/questions/aaker-dimensions/` from bcf-2-2, `aaker-visual-bridge/` from bcf-3-2, `distilled-principles/` from bcf-3-2) — nearest-neighbour brand-shape precedent. Each carries one index.yaml + N detail files; the citation density and depth-surface anchoring discipline are the precedent for your System deliverables.
- `.context/praxis/research/brand-creation-framework/research-summary.md` — design-system section names per-framework method specifics that drive question authoring.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

The spec.md and project-plan.md are backup reads. If you need wider context:

```
rg -n -B0 -A30 'Question corpus' .context/praxis/specs/brand-creation-framework/spec.md
rg -n -B0 -A30 '^### Phase 4' .context/praxis/specs/brand-creation-framework/project-plan.md
```

## Step 2 — Predecessor Runtime Read

The predecessor task `bcf-4-1` authored the six System framework definitions at `.frameworks/brand/templates/frameworks/{slug}.md`. Read each one before authoring its corpus:

```
ls .frameworks/brand/templates/frameworks/
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/token-architecture.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/colour-system.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/typography-system.md
rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/spacing-shape-motion.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/imagery-iconography.md
rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/components-and-rules.md
```

Extract the kebab-case lens ids from each framework's Coverage map. These exact strings are the `coverage_lenses[]` array for the corresponding corpus's `index.yaml`. **Read directly from the live framework definition** — if the briefing's Anchor Facts in `generator/context-references.md` name lens ids that differ from the live framework definition, the live file wins. Reflect the live lens ids verbatim in your corpus and flag the divergence in your handoff's Deviations section.

**Particular attention to `spacing-shape-motion.md`**: its Coverage map should carry three lens ids in canonical kebab-case form (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`). The corpus's `coverage_lenses[]` array MUST mirror these three strings byte-for-byte, and the corpus's questions MUST distribute across the three lenses (each lens carries at least one question). If the live framework definition's Coverage map carries different lens ids or fewer/more lenses, use what the live file says and flag the divergence as a Critical-finding-grade Deviations entry (the three-lens split was bcf-4-1's load-bearing structural pin, and divergence means bcf-4-1's evaluator missed something).

If any of the six framework definitions are missing, the predecessor handoff is the authoritative source for what bcf-4-1 actually produced. Read `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-1/handoffs/generator-result-{N}.md` (highest-numbered iteration) and reconcile.

Also read three of the eighteen prior brand corpora before authoring your System files:

```
ls .frameworks/brand/templates/questions/
cat .frameworks/brand/templates/questions/aaker-dimensions/index.yaml
cat .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml
cat .frameworks/brand/templates/questions/distilled-principles/index.yaml
ls .frameworks/brand/templates/questions/distilled-principles/
```

Use these as nearest-neighbour brand-shape precedent — they demonstrate the per-corpus index.yaml shape with `framework_category: verbal` and `framework_category: visual`, and the cross-source coverage_lenses pinning. Treat them as shape exemplars, not as content sources — your System content is sourced from `research-summary.md`'s design-system section and the System framework definitions' Coverage maps, not from the Verbal or Visual corpora.

Also verify the destination directory exists:

```
ls .frameworks/brand/templates/questions/
```

The directory was created by bcf-1-1 and is populated with the eighteen prior brand corpora from bcf-2-2 and bcf-3-2. If it is missing, document the recovery in your handoff's Deviations section before creating any new file.

## Step 3 — Deliverables

For each of the six System frameworks, write:

1. One directory at `.frameworks/brand/templates/questions/{framework-id}/`
2. One `index.yaml` at `.frameworks/brand/templates/questions/{framework-id}/index.yaml`
3. N per-question detail markdown files at `.frameworks/brand/templates/questions/{framework-id}/{question-id}.md`

The six framework-ids are (as enumerated in the predecessor framework definitions and the spec's System-6):

1. `token-architecture` — target 5–8 questions
2. `colour-system` — target ~4 questions (smaller scope; Material 3 algorithmic role generation; four canonical decision surfaces: seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions)
3. `typography-system` — target 5–8 questions
4. `spacing-shape-motion` — target 5–8 questions distributed across the three lenses (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`); each lens carries at least one question
5. `imagery-iconography` — target 5–8 questions
6. `components-and-rules` — target ~3–4 questions (smaller scope; bulk deliverable generated at session-close from prior Verbal + Visual + System outputs; questions anchor brandWeight tagging discipline + session-close-generation context)

Target total: ≈25–40 questions across the six corpora.

**Destination-path-confirmation reminder** (Phase 2 review prompt-evolution recommendation 2): before each Write call, confirm the destination path follows the canonical pattern `.frameworks/brand/templates/questions/{framework-id}/{filename}` — NOT `.frameworks/brand/tasks/...`, NOT `.context/brand/questions/...`. The path-error friction class observed once in bcf-2-2 is preventable with this one-line check before each Write.

Do not create files outside these six directories. Do not modify any existing file (in particular, do not edit the six System framework definitions — those are bcf-4-1's deliverables; do not edit the nine Verbal corpora — those are bcf-2-2's deliverables; do not edit the nine Visual corpora — those are bcf-3-2's deliverables; do not edit the eighteen prior brand framework definitions — those are bcf-2-1's and bcf-3-1's deliverables).

## Step 4 — Required Structure (per deliverable)

### `{framework-id}/index.yaml` structural contract

YAML keys in canonical order (mirroring discovery's `ikigai/index.yaml` shape + bcf-2-2's Verbal corpora + bcf-3-2's Visual corpora, with `framework_category: system`):

```yaml
total_questions: {N}
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

framework_id: {framework-id}
framework_category: system
coverage_lenses:
  - {lens-id-1}
  - {lens-id-2}
  # ... matching the framework definition's Coverage map verbatim

questions:
  - id: {question-id}
    weight: 2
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
- `framework_category` is the literal string `system` for all six Phase 4 corpora — verify no `verbal` or `visual` slip from copy-paste.
- `coverage_lenses[]` mirrors the framework definition's Coverage map lens ids byte-for-byte (same order, same kebab-case spelling). **For `spacing-shape-motion`, mirror the three lens ids `spacing-scale` / `shape-radius` / `motion-easing-and-duration` byte-for-byte.**
- Each `questions[].id` is kebab-case and unique within the corpus; the `file` value is `{id}.md`.
- Each `questions[].lens` is a member of `coverage_lenses[]` — if it does not appear there, it is a structural failure. **For `spacing-shape-motion`, every question's `lens` value is one of the three lens ids; the question set distributes across all three lenses (each lens carries at least one question).**
- `questions[].weight` is **2 (repeated) by default — no foundational weight-3 for Phase 4 System** unless a clear depth-anchor candidate surfaces and the choice is justified in the handoff's Deviations section. Do not start at 1 (emerging is a retrospective-promotion floor) or 4+ (foundational is established by usage signal via category-retrospective).
- `questions[].status` is `active` for initial authoring.
- `questions[].summary` is a single-line description naming what the question surfaces.
- Order `questions[]` so that questions sharing a lens are clustered together (the orchestrator's coverage-map deployment reads in array order).

### `{framework-id}/{question-id}.md` structural contract

Per-question detail markdown file shape (mirroring discovery's `what-makes-time-disappear.md` and bcf-2-2 + bcf-3-2's brand detail files):

```markdown
# {The question, as asked, ending with a question mark}

## Purpose

{1–2 paragraph: what this question opens, what token-decision capture it produces, what the question targets within the lens}

## Expectation

{1 paragraph: what a good answer looks like (a concrete token-decision value + rationale for the System category, not open reflection), what to listen for, what generative follow-ups it tends to open}

## Deployment hints

{Optional 1 paragraph: when in a session this question lands well, what to do if the answer is rehearsed, what other lens or framework it recruits naturally}

## History

- created: {YYYY-MM-DD using today's date 2026-06-05}
- source: {citation; named source from research-summary.md, or structural citation back to spec.md's Requirements description of the framework}
- weight history: [initial: 2 at 2026-06-05; no prior changes]
```

Rules:

- H1 carries the literal question text including the question mark.
- The four sections appear in the order: Purpose, Expectation, optional Deployment hints, History.
- The History block's `source` cites a specific author and work (or named source with URL) — not generic attribution.
- The `weight history` array carries one entry on initial authoring with the matching weight from `index.yaml` and the creation date.

### Depth-surface question discipline (load-bearing — project plan Phase 2 Gotchas, inherited by Phase 4 with System form-fill adaptation)

Each question must surface depth on its target lens. Surface-level questions ("what's your colour system?", "describe your typography", "what are your tokens") are findings at evaluation. The depth-surface shape anchors in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint. **The System adaptation**: the answer shape is a concrete token-decision value + rationale rather than open reflection. Examples (illustrative, not prescriptive — drawn from briefing Surface 2 worked System examples):

- For `token-architecture` / namespace-lens: "Name your namespace value at the top of the naming grammar and the brand-positioning rationale that anchors why this namespace rather than any alternative." (anchors in concrete artefact + productive constraint; answer is namespace value + rationale)
- For `colour-system` / seed-lens: "What seed colour grounds your colour system, and what brand-positioning anchors the choice?" (anchors in concrete artefact + recent moment; answer is seed value + multi-source rationale)
- For `spacing-shape-motion` / spacing-scale-lens: "What spacing-scale values did you settle on for cluster vs layout per the Atlassian/Polaris pattern?" (anchors in concrete artefact + productive constraint; answer is per-scale-tier values)
- For `components-and-rules` / brandWeight-discipline-lens: "Pick a representative component. Name its brandWeight tag (substrate / functional / expressive) and the rationale grounded in distilled-principles' Logic/Treatment tagging." (anchors in concrete artefact + sibling recruitment; answer is per-component weight + multi-source rationale)

Question authoring is intellectual work. The brand-framework runner's effectiveness at Phase 5 depends on questions that prompt for genuine token-decision capture with rationale, not on questions that collect surface-level token-value labels without grounding.

### Per-framework question-authoring affordances (load-bearing)

The briefing's Surface 2 enumerates per-framework affordances. Honour them in your question authoring:

- **`token-architecture`**: questions cover naming-grammar (namespace + tier-naming convention), tier-model (primitive / semantic / component layers + worked examples), lifecycle (active / deprecated / sunset + replacedBy mapping). All decisions are values + rationale, not open exploration.
- **`colour-system`**: ~4 questions covering the four canonical decision surfaces (seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions). The framework's algorithmic-derivation discipline means most decisions are derived from the seed + role-override choices, not authored question-by-question.
- **`typography-system`**: questions cover pairing-rationale (which typefaces + why, anchored in voice-system register), modular-scale (the scale ratio + step values), weights / line-heights / letter-spacing decisions, hierarchy rules.
- **`spacing-shape-motion`**: questions distribute across the three lenses (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`); each lens carries at least one question. Spacing-scale questions cover cluster vs layout per Atlassian/Polaris pattern. Motion questions cross-check against sensorial-coherence's visual-to-motion mapping.
- **`imagery-iconography`**: questions cover photographic/illustration style + rationale (anchored in reference-gathering aspirational references), tone/treatment decisions, icon stroke style + grid + when used vs not used.
- **`components-and-rules`**: ~3–4 questions anchoring brandWeight tagging discipline (substrate / functional / expressive criteria) + session-close-generation invariants (what carries over verbatim from prior frameworks vs requires component-specific adaptation) + do/don't structured-JSON authoring discipline. The framework's bulk-generated-at-session-close discipline means the corpus's job is to anchor the discipline, not to author per-component metadata question-by-question.

### Colour-system smaller-scope (load-bearing)

The `colour-system` corpus targets ~4 questions only. Per the briefing Surface 2 verbatim Gotcha quote, colour-system's Material 3 algorithmic role generation derives most decisions from the seed colour + the four user-authored decision surfaces (seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions). One question per decision surface = 4 questions baseline. Do not pad the colour-system corpus to 5–8 questions; the smaller scope is intentional. One extra question may be acceptable if a clear depth-anchor surfaces (e.g., an additional question on `surface-variant` density mapping for content-heavy brands) but six or more breaks the algorithmic-derivation discipline.

### Components-and-rules smaller-scope (load-bearing)

The `components-and-rules` corpus targets ~3–4 questions only. Per the briefing Surface 2 verbatim Gotcha quote, components-and-rules' bulk deliverable is generated at session-close from prior outputs (Verbal do-dont-pairs, Visual distilled-principles, all System tokens). The 3–4 questions anchor the brandWeight tagging discipline and the session-close-generation context. Do not pad to 5–8 questions; the smaller scope is intentional and structurally analogous to bcf-3-2's reference-gathering smaller-scope (3–4 questions) and bcf-2-2's ai-voice smaller-scope (3 questions).

### Initial-weight calibration

Default weight: 2 (repeated). **No foundational weight-3 questions for Phase 4 System corpora** unless the generator's authoring surfaces a clear depth-anchor candidate that warrants justification in the handoff's Deviations section.

Rationale: the System category's structured-form-fill bias means the depth-anchor surface is less obvious than in Verbal (voice-system's voice-register) or Visual (semiotic-positioning's four-corner square; distilled-principles' testability); waiting for usage signal via category-retrospective (Phase 5) to promote calibrates better than authoring-time pre-emption. The two foundational weight-3 questions Phase 3 authored (semiotic-positioning's square-articulation + distilled-principles' principle-testability) were anchored in framework-definition Gotcha framings that explicitly named depth-anchor lenses; Phase 4 Gotchas do not name depth-anchor lenses for any System framework.

If you do identify a clear depth-anchor for a particular System corpus, the weight-3 placement is acceptable but must be justified in the Deviations section of the handoff with rationale naming the lens and the depth-anchor argument.

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array names one lesson: **`cross-source-schema-parity`** (weight 5).

Apply it through the three-layer defence:

1. **Prompt directive layer** (this prompt): the cross-source-schema-parity discipline is named in the prompt's opening paragraph and reinforced in Step 4's index.yaml structural contract (the `coverage_lenses` array must mirror the framework definition's Coverage map verbatim; for spacing-shape-motion, the three lens ids must be mirrored byte-for-byte and questions distributed across all three).
2. **Static-context briefing layer** (`generator/context-references.md`, Surface 2): the briefing carries the cross-source-schema-parity briefing block with the canonical schema verbatim, the key enumeration table, the pin sentences (including the spacing-shape-motion three-lens pin), and the paired-grep self-check pattern.
3. **Evaluator confirmatory grep layer** (the evaluator prompt for this task): the evaluator runs paired greps for each `{coverage_lenses entry}` ↔ `{framework Coverage map lens id}` pair to verify byte-for-byte parity, with explicit verification of the spacing-shape-motion three-lens split.

In your handoff's "Lessons applied" section:

- State which lesson was prescribed.
- Cite the three layers where the lesson is realised (this prompt's Step 4, the briefing's Surface 2, the evaluator's S6 check).
- Cite the byte-for-byte verification evidence — for each of the six corpora, name the `coverage_lenses[]` value list and confirm it matches the framework definition's Coverage map lens ids. Particular attention to the spacing-shape-motion three-lens pin.

Per the handoff template's enumeration discipline, state which lesson was prescribed by name. Do not paraphrase as "the cross-source lesson"; name it as `cross-source-schema-parity` (weight 5).

## Step 6 — Style and Self-Containment

- Each `index.yaml` is valid YAML. Use 2-space indentation, no tabs, consistent quoting (prefer double quotes for `summary` strings; bareword for keys and most values).
- Each per-question detail file is self-contained markdown. A future reader (the runner at runtime, the user opening the file standalone) needs no external context to understand the question's purpose and what it surfaces.
- Honour the prose-over-lists convention inside the Purpose, Expectation, and Deployment hints sections. The History block's structure is intrinsically enumerable (bulleted entries with `created`, `source`, `weight history`); the rest is prose.
- Use the date `2026-06-05` for the `created` field and the `weight history` initial entry (today's date per the current date in the conversation context).

## Step 7 — Verify Before Handing Off

Run the following structural greps and checks against your deliverables. Confirm the expected counts.

1. Six subdirectories present:
   ```
   ls .frameworks/brand/templates/questions/token-architecture/ .frameworks/brand/templates/questions/colour-system/ .frameworks/brand/templates/questions/typography-system/ .frameworks/brand/templates/questions/spacing-shape-motion/ .frameworks/brand/templates/questions/imagery-iconography/ .frameworks/brand/templates/questions/components-and-rules/
   ```
   All six directories exist. A missing directory is a Critical finding.

2. Six new index.yaml files present:
   ```
   ls .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   ```
   Six paths returned. Missing any is Critical.

3. Per-corpus framework_category check (verbatim grep — every new index.yaml carries `framework_category: system`):
   ```
   rg -F 'framework_category: system' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   ```
   Six hits expected.

4. Anti-pattern grep — no `framework_category: verbal` or `framework_category: visual` slips into the System corpora (copy-paste hazard from bcf-2-2 or bcf-3-2):
   ```
   rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   rg -F 'framework_category: visual' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   ```
   Zero hits expected from each grep.

5. Cross-source coverage_lenses parity (the load-bearing check). For each of the six corpora, run paired greps. Example for token-architecture:
   ```
   # Read the framework's Coverage map
   rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/token-architecture.md
   # Read the corpus's coverage_lenses
   rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/token-architecture/index.yaml
   ```
   Confirm the kebab-case lens ids match byte-for-byte. Repeat for each of the six frameworks. **For `spacing-shape-motion`, run the paired greps and verify the three lens ids appear in both the framework definition's Coverage map and the corpus's `coverage_lenses[]` (the load-bearing three-lens pin):**
   ```
   rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/spacing-shape-motion.md
   rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
   rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
   ```
   The third grep must return at least three hits (one per lens id in the corpus's coverage_lenses array, plus any references in question lens or summary strings). Document the verification in your handoff's Acceptance Reasoning section, naming the lens ids per framework.

6. Per-corpus total_questions consistency (count `^  - id:` entries under questions; matches total_questions claim):
   ```
   rg -c '^  - id:' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   ```
   Compare the count to each corpus's `total_questions` value. Mismatch is a Critical finding (the runner reads `total_questions` and asserts against the count).

7. Per-corpus question-count plausibility:
   - Four frameworks (token-architecture / typography-system / spacing-shape-motion / imagery-iconography): 5 ≤ count ≤ 8.
   - colour-system: 3 ≤ count ≤ 5 (target ~4; one extra acceptable with rationale).
   - components-and-rules: 3 ≤ count ≤ 5 (target ~3–4; one extra acceptable with rationale).

   Any corpus outside these ranges is a finding unless the generator handoff's Deviations section documents the deviation with rationale.

8. Spacing-shape-motion three-lens question distribution:
   ```
   rg -F 'lens: spacing-scale' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
   rg -F 'lens: shape-radius' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
   rg -F 'lens: motion-easing-and-duration' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
   ```
   Each grep must return at least one hit — every lens carries at least one question. Zero hits for any of the three is a Critical finding (the three-lens distribution discipline is broken; one of the three token-category surfaces has no corpus representation).

9. Weight calibration:
   ```
   rg -n 'weight: 1' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   rg -n 'weight: [45]' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   rg -n 'weight: 3' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
   ```
   First grep: zero `weight: 1` hits expected. Second grep: zero `weight: [45]` hits expected. Third grep: zero `weight: 3` hits expected by default (no foundational weight-3 for Phase 4 System) — any `weight: 3` hit must be justified in the handoff's Deviations section.

10. Per-corpus question-detail-file presence (each `questions[].file` value resolves to an existing file):
    ```
    ls .frameworks/brand/templates/questions/token-architecture/
    ls .frameworks/brand/templates/questions/colour-system/
    ls .frameworks/brand/templates/questions/spacing-shape-motion/
    ls .frameworks/brand/templates/questions/components-and-rules/
    ```
    Spot-check a sample. Each `{question-id}.md` file referenced by `questions[].file` must exist on disk.

11. Per-question detail-file H2 spine (each detail file has Purpose, Expectation, History; Deployment hints is optional):
    ```
    rg -F '## Purpose' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | wc -l
    rg -F '## Expectation' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | wc -l
    rg -F '## History' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | wc -l
    ```
    Each grep returns a count equal to the total question count (≈25–40). Mismatch is a finding.

12. Anti-pattern grep — surface-level question shape (System adaptation: form-fill bias does not excuse surface-level prompts):
    ```
    rg -F -e 'what is your colour system' -e 'what is your token system' -e 'describe your typography' -e 'what are your tokens' .frameworks/brand/templates/questions/
    ```
    Zero hits (case-insensitive variants too — sanity-check by reading H1s in a sample of detail files). Surface-level form-fill prompts without depth anchoring are findings.

13. Scope containment:
    ```
    git status
    git diff --stat .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/brand-architecture/ .frameworks/brand/templates/questions/naming/ .frameworks/brand/templates/questions/aaker-dimensions/ .frameworks/brand/templates/questions/archetype-expression/ .frameworks/brand/templates/questions/voice-system/ .frameworks/brand/templates/questions/terminology-bank/ .frameworks/brand/templates/questions/do-dont-pairs/ .frameworks/brand/templates/questions/messaging-hierarchy/ .frameworks/brand/templates/questions/ai-voice/ .frameworks/brand/templates/questions/semiotic-positioning/ .frameworks/brand/templates/questions/aaker-visual-bridge/ .frameworks/brand/templates/questions/visual-spectra/ .frameworks/brand/templates/questions/reference-gathering/ .frameworks/brand/templates/questions/pattern-surfacing/ .frameworks/brand/templates/questions/distilled-principles/ .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/ .frameworks/brand/templates/questions/sensorial-coherence/ .frameworks/brand/templates/questions/inclusive-inputs/
    ```
    The only modified/new files must be the new directories and files under `.frameworks/brand/templates/questions/{system-slug}/` plus task-folder bookkeeping. The six System framework definitions (bcf-4-1's deliverables) must NOT appear. The nine Verbal corpora (bcf-2-2's deliverables) and nine Visual corpora (bcf-3-2's deliverables) must NOT appear.

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the six new corpus directories, the total question count (sum across all six), the per-corpus question count, colour-system smaller-scope realisation, components-and-rules smaller-scope realisation, spacing-shape-motion three-lens distribution (each lens carries at least one question), all initial weights at 2 (or justified weight-3 placements with rationale).
2. **Files changed** — N entries (6 directories + 6 index.yaml + ≈25–40 detail files; itemise as new files).
3. **Deviations** — any deviation from this prompt's structure, with rationale. Particularly: if any corpus ran outside the count target (5–8 for the four standard System frameworks; ~4 for colour-system; ~3–4 for components-and-rules); if the live framework definition's Coverage map lens ids differed from the briefing's Anchor Facts (live-files-win applied — most critical for spacing-shape-motion's three lens ids); if any weight-3 question was placed (with rationale naming the lens and the depth-anchor argument).
4. **Lessons applied** — name `cross-source-schema-parity` (weight 5). Cite the three layers where the lesson is realised (this prompt Step 4 + briefing Surface 2 + evaluator S6). Cite the byte-for-byte verification evidence — for each of the six corpora, name the `coverage_lenses[]` array and confirm it matches the framework definition's Coverage map. Particular attention to the spacing-shape-motion three-lens parity.
5. **Acceptance Reasoning** (enumerable) — for each spec Acceptance Criterion this task touches: AC9 full closure (24/24 question corpora seeded for Verbal + Visual + System at Phase 4 close — **full structural closure of the question-corpus surface across the entire spec**); per-corpus coverage_lenses byte-parity against the framework definition (one paired verification per framework; spacing-shape-motion's three-lens verification documented explicitly); colour-system smaller-scope realised; components-and-rules smaller-scope realised; spacing-shape-motion three-lens question distribution verified (each lens carries at least one question); all initial weights at 2 with any weight-3 placement justified. Pre-publish: run the paired greps named in Step 7 item 5 and Step 7 item 8; document the verification outcome verbatim.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Write/Bash calls, retries, YAML quoting issues, briefing-vs-live divergence if any surfaced (especially for spacing-shape-motion's three-lens split). Do not describe what you implemented.

## Boundaries

You do not run tests, type-check, or lint. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. Read-only git commands (`git diff`, `git status`, `git log`) are allowed.

You do not modify any file other than the new directories and files under `.frameworks/brand/templates/questions/{system-slug}/`. The six System framework definitions (bcf-4-1's deliverables) must remain untouched; if you find a Coverage map issue in any framework definition (especially spacing-shape-motion's three-lens split), document the issue in your Deviations section but do not edit the framework file. The Verbal corpora (bcf-2-2's deliverables) and Visual corpora (bcf-3-2's deliverables) and Verbal+Visual framework definitions (bcf-2-1's + bcf-3-1's deliverables) and category templates (bcf-1-2's deliverables) must remain untouched.

You do not spawn sub-agents. This is a leaf-level generator dispatch.
