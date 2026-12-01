# Evaluator Prompt — bcf-4-2: Author 6 System question corpora

You are an evaluator for a markdown-only task. The deliverable is six new subdirectories under `.frameworks/brand/templates/questions/` containing one `index.yaml` each plus N per-question detail markdown files (≈25–40 detail files total). The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale; Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

The load-bearing dimension of this evaluation is **cross-source schema parity** — the prescribed lesson for this task is `cross-source-schema-parity` (weight 5). Phase S6 is the dedicated parity audit. This is the fourth application of the lesson's three-layer defence in this spec (after bcf-1-3, bcf-2-2, and bcf-3-2); the prior three applications landed byte-perfect at evaluator time. The most critical sub-audit within S6 is the `spacing-shape-motion` three-lens split (the framework definition's three lens ids — `spacing-scale`, `shape-radius`, `motion-easing-and-duration` — must mirror byte-for-byte into the corpus's coverage_lenses and the corpus's questions must distribute across all three lenses).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

> **Lens-id verbatim greps (Phase 2 review prompt-evolution recommendation 4)**: verbatim greps for kebab-case ids check presence (≥1 hit), NOT uniqueness. Lens ids may appear inline in Facilitator notes prose alongside their Coverage map bullet entries on the framework-definition side, AND in `summary:` strings on the corpus side, so 1–3 hits per lens is the expected range in paired greps. Multi-hit returns are not findings; only zero-hit returns are.

> **Parallel framework + corpus batching (Phase 2 review prompt-evolution recommendation 3)**: for the six-framework S6 sweep, batch the framework Coverage map read and the matching corpus coverage_lenses read in pairs within the same message — one paired call per framework rather than two separate sweep passes. This halves the round-trip cost relative to bcf-3-2's evaluator's sweep pattern.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-4-2/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant and the cross-source-schema-parity customisations are declared.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration). The handoff's Acceptance Reasoning section should name the byte-parity verification per framework.
4. All six new corpus directories under `.frameworks/brand/templates/questions/{system-slug}/`.
5. The six System framework definitions at `.frameworks/brand/templates/frameworks/{system-slug}.md` — these carry the canonical Coverage map lens ids that each corpus's `coverage_lenses[]` array must mirror.
6. The pattern sources for Phase P:
   - `.context/discovery/questions/ikigai/index.yaml`
   - `.context/discovery/questions/ikigai/what-makes-time-disappear.md`
   - `.context/discovery/questions/ikigai/recent-moment-of-aliveness-at-work.md`
   - At least three of the eighteen prior brand corpora (suggested: `.frameworks/brand/templates/questions/aaker-dimensions/`, `aaker-visual-bridge/`, `distilled-principles/`) as nearest-neighbour brand-shape precedent.
7. The static context at `tasks/bcf-4-2/generator/context-references.md` — Surface 2 carries the verbatim Anchor Facts (System-6, schema-parity briefing block with spacing-shape-motion three-lens pin, per-framework question-count targets, structured-form-fill question-shape cue, per-framework affordances) the generator was asked to apply.
8. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Data Models / Question corpus section. Use `rg`-scoped reads if the file exceeds the token limit.
9. The lesson at `.context/praxis/lessons/cross-source-schema-parity.md` — the discipline this evaluator enforces.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — Six new subdirectories present

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/token-architecture/ .frameworks/brand/templates/questions/colour-system/ .frameworks/brand/templates/questions/typography-system/ .frameworks/brand/templates/questions/spacing-shape-motion/ .frameworks/brand/templates/questions/imagery-iconography/ .frameworks/brand/templates/questions/components-and-rules/
```

All six directories must exist. A missing directory is a Critical finding (the init route's first recursive copy will leave the corresponding corpus empty at runtime).

### S2 — Six new index.yaml files present

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

Six paths returned. A missing index.yaml is Critical.

### S3 — Index.yaml schema verification per corpus

For each of the six new corpora, verify the index.yaml carries the canonical key set:

```
cd /data/projects/wp-component-editor/ && rg -F 'total_questions:' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'weight_scale:' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_id:' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: system' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'coverage_lenses:' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'questions:' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

Each grep must return 6 hits (one per corpus). Missing any key in any corpus is a Critical finding.

Verify the `weight_scale` value is the canonical string verbatim:

```
cd /data/projects/wp-component-editor/ && rg -F '"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

Six hits expected. Paraphrased weight_scale strings are a Medium finding.

### S4 — Anti-pattern grep — no framework_category: verbal or visual slips into the System corpora

```
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: visual' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

Zero hits expected from each grep. A `framework_category: verbal` or `framework_category: visual` hit in any of the six System corpora is a Critical finding (the orchestrator's category-driven framework lookup would route a System framework into the wrong category at runtime — silent mis-routing).

### S5 — Per-corpus framework_id consistency with directory name + per-corpus question count consistency

Read each `framework_id` value and confirm it matches the parent directory name:

```
cd /data/projects/wp-component-editor/ && for d in token-architecture colour-system typography-system spacing-shape-motion imagery-iconography components-and-rules; do echo "=== $d ==="; rg -F 'framework_id:' ".frameworks/brand/templates/questions/$d/index.yaml"; rg -F 'total_questions:' ".frameworks/brand/templates/questions/$d/index.yaml"; rg -c '^  - id:' ".frameworks/brand/templates/questions/$d/index.yaml"; done
```

For each corpus: the `framework_id` value must match the parent directory name (Critical if mismatch — the brand-framework runner uses `framework_id` to resolve the corpus); the `total_questions` integer must equal the `^  - id:` count (Critical if mismatch — the runner reads `total_questions` and asserts against the count).

### S6 — Cross-source coverage_lenses parity (load-bearing — `cross-source-schema-parity` lesson)

This is the lesson-load-bearing audit. For each of the six corpora, verify the `coverage_lenses[]` array mirrors the corresponding System framework definition's Coverage map lens ids byte-for-byte.

**Batch framework + corpus reads in pairs** (Phase 2 review prompt-evolution recommendation 3) — one paired call per framework, not two separate sweep passes. Example pairing for token-architecture:

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/token-architecture.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/token-architecture/index.yaml
```

Repeat the paired call for each of the six frameworks: colour-system, typography-system, spacing-shape-motion, imagery-iconography, components-and-rules. The kebab-case lens ids must match byte-for-byte (same order, same spelling, same set). Drift in any framework is a Critical finding.

**Spacing-shape-motion three-lens load-bearing sub-audit** (the single most load-bearing parity check):

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/spacing-shape-motion.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
cd /data/projects/wp-component-editor/ && rg -F -e 'spacing-scale' -e 'shape-radius' -e 'motion-easing-and-duration' .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
```

The framework definition's Coverage map must carry exactly three lens ids in canonical kebab-case form: `spacing-scale`, `shape-radius`, `motion-easing-and-duration`. The corpus's `coverage_lenses[]` array must mirror these three strings byte-for-byte. The third grep verifies all three slugs appear in BOTH the framework definition AND the corpus's index.yaml. Drift here (different slugs, fewer/more lenses, renamed slugs) is a Critical finding — the framework's load-bearing three-lens structural shape collapses if the corpus side flattens or renames.

Per-framework verbatim paired-grep verification — for each lens id named in the framework's Coverage map, confirm presence in the corresponding corpus's index.yaml. Worked sweep template (substitute each framework's lens ids):

```
cd /data/projects/wp-component-editor/ && rg -F '{lens-id}' .frameworks/brand/templates/frameworks/{slug}.md .frameworks/brand/templates/questions/{slug}/index.yaml
```

Each grep must return at least one hit in BOTH files. Missing a lens id in the corpus side is Critical; missing in the framework side is High (it indicates the framework definition itself drifted — which would be a bcf-4-1 finding, not bcf-4-2).

The semantic of these greps is **verbatim grep auditability — absence in either source is a finding**. Lens ids may appear in summary: strings as well as in coverage_lenses, so 1–3 hits per lens is the expected range.

### S7 — Per-question lens membership

For each `questions[].lens` value across all six new corpora, verify the value is a member of the corpus's own `coverage_lenses[]` array. Run a manual spot-check by reading each index.yaml and tracing each `questions[].lens` value to the `coverage_lenses:` block:

```
cd /data/projects/wp-component-editor/ && rg -n 'lens:' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

For each `lens: {value}` hit, the `{value}` must be a member of the same file's `coverage_lenses[]`. A lens value that does not appear in the corpus's `coverage_lenses[]` is a Critical finding (the runner's coverage-tracking will not be able to map the question to a lens).

**Spacing-shape-motion three-lens question distribution sub-check**:

```
cd /data/projects/wp-component-editor/ && rg -F 'lens: spacing-scale' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: shape-radius' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'lens: motion-easing-and-duration' .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml
```

Each grep must return at least one hit — every lens carries at least one question (the three-lens distribution discipline). Zero hits for any of the three is a Critical finding (one of the three token-category surfaces has no corpus representation; the framework's three-lens structural shape collapses on the corpus side).

### S8 — Per-question detail-file presence

For each `questions[].file` value, verify the named markdown file exists on disk in the same directory:

```
cd /data/projects/wp-component-editor/ && for d in token-architecture colour-system typography-system spacing-shape-motion imagery-iconography components-and-rules; do echo "=== $d ==="; ls ".frameworks/brand/templates/questions/$d/"; done
```

For each new corpus, the directory should contain one `index.yaml` plus N markdown files where N equals `total_questions`. The markdown filenames should match the `questions[].file` values. A missing detail file or a `questions[].file` value pointing at a non-existent path is a Critical finding.

### S9 — Per-question detail-file H2 spine

For each detail file, verify it carries the four-section spine (H1 + Purpose + Expectation + Deployment hints (optional) + History):

```
cd /data/projects/wp-component-editor/ && rg -c '^## Purpose' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | rg -v ':0$'
cd /data/projects/wp-component-editor/ && rg -c '^## Expectation' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | rg -v ':0$'
cd /data/projects/wp-component-editor/ && rg -c '^## History' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | rg -v ':0$'
```

For each grep, the returned line count must equal the total detail-file count (≈25–40). A file missing Purpose, Expectation, or History is a finding (missing required H2 section).

Spot-check a sample of 6 detail files (one per corpus) for the H1 question-text-ending-with-question-mark shape:

```
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/questions/token-architecture/*.md
```

Each detail file's H1 should be the literal question text ending with a question mark. H1s that look like topic labels rather than questions (e.g., `# Token Architecture` instead of `# Name your namespace value at the top of the naming grammar and the rationale that anchors it?`) are Medium findings.

### S10 — Per-question History block citation

For each detail file, verify the History block carries `created:`, `source:`, and `weight history:` entries:

```
cd /data/projects/wp-component-editor/ && rg -F 'created:' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | wc -l
cd /data/projects/wp-component-editor/ && rg -F 'source:' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | wc -l
cd /data/projects/wp-component-editor/ && rg -F 'weight history:' .frameworks/brand/templates/questions/token-architecture/*.md .frameworks/brand/templates/questions/colour-system/*.md .frameworks/brand/templates/questions/typography-system/*.md .frameworks/brand/templates/questions/spacing-shape-motion/*.md .frameworks/brand/templates/questions/imagery-iconography/*.md .frameworks/brand/templates/questions/components-and-rules/*.md | wc -l
```

Each grep returns a count equal to the total detail-file count. Missing fields are Medium findings.

Anti-pattern grep for generic-attribution citations:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'design-system practice' -e 'the standard discipline' -e 'various authors' -e 'various design-system practitioners' -e 'various practitioners' .frameworks/brand/templates/questions/token-architecture/ .frameworks/brand/templates/questions/colour-system/ .frameworks/brand/templates/questions/typography-system/ .frameworks/brand/templates/questions/spacing-shape-motion/ .frameworks/brand/templates/questions/imagery-iconography/ .frameworks/brand/templates/questions/components-and-rules/
```

Zero hits expected. Any hit is a Medium finding.

### S11 — Per-corpus question-count plausibility

```
cd /data/projects/wp-component-editor/ && for d in token-architecture colour-system typography-system spacing-shape-motion imagery-iconography components-and-rules; do echo "=== $d ==="; rg -c '^  - id:' ".frameworks/brand/templates/questions/$d/index.yaml"; done
```

For each of the four standard System frameworks (token-architecture / typography-system / spacing-shape-motion / imagery-iconography): count must be 5 ≤ count ≤ 8.

For `colour-system`: count must be 3 ≤ count ≤ 5 (target ~4; one extra acceptable with rationale).

For `components-and-rules`: count must be 3 ≤ count ≤ 5 (target ~3–4; one extra acceptable with rationale).

Any corpus outside its range is a finding unless the generator's Deviations section documents the deviation with rationale.

### S12 — Weight calibration (initial weights are 2; no foundational weight-3 by default)

```
cd /data/projects/wp-component-editor/ && rg -n 'weight: 1' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: [45]' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: 3' .frameworks/brand/templates/questions/token-architecture/index.yaml .frameworks/brand/templates/questions/colour-system/index.yaml .frameworks/brand/templates/questions/typography-system/index.yaml .frameworks/brand/templates/questions/spacing-shape-motion/index.yaml .frameworks/brand/templates/questions/imagery-iconography/index.yaml .frameworks/brand/templates/questions/components-and-rules/index.yaml
```

First grep: zero `weight: 1` hits expected. Second grep: zero `weight: [45]` hits expected. Third grep: zero `weight: 3` hits expected **unless the generator's Deviations section justifies the placement** with rationale naming the lens and the depth-anchor argument. A `weight: 3` hit without justification is a Medium finding (Phase 4 System defaults to weight 2 across all questions; the depth-anchor surface is less obvious for System than for Verbal or Visual, so usage-signal-driven promotion via category-retrospective is the preferred path).

### S13 — System-category specific anti-pattern greps

Surface-level question shape (System adaptation: form-fill bias does not excuse surface-level prompts):

```
cd /data/projects/wp-component-editor/ && rg -F -e 'what is your colour system' -e 'what is your token system' -e 'describe your typography' -e 'what are your tokens' -e 'what is your spacing' .frameworks/brand/templates/questions/
```

Zero hits expected. Surface-level form-fill prompts without depth anchoring are Medium findings.

Colour-system Material-3-algorithmic adherence (the corpus should NOT carry questions assuming the user manually authors all ~26 roles):

```
cd /data/projects/wp-component-editor/ && rg -F -e 'each role' -e 'all 26 roles' -e 'list every role' .frameworks/brand/templates/questions/colour-system/
```

Zero or near-zero hits expected. Hits suggesting role-by-role authoring (rather than algorithmic derivation + targeted overrides) are Medium findings.

Components-and-rules session-close-generation adherence (the corpus should NOT carry questions assuming per-component metadata is authored question-by-question):

```
cd /data/projects/wp-component-editor/ && rg -F -e 'for each component' -e 'list every component' -e 'name each component' .frameworks/brand/templates/questions/components-and-rules/
```

Zero or near-zero hits expected. Hits suggesting per-component authoring (rather than bulk-generated-at-session-close from prior outputs) are Medium findings.

### S14 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/token-architecture.md .frameworks/brand/templates/frameworks/spacing-shape-motion.md .frameworks/brand/templates/frameworks/components-and-rules.md .context/discovery/questions/ikigai/index.yaml .frameworks/brand/templates/questions/aaker-dimensions/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml
```

The three spot-checked System framework definitions (bcf-4-1 deliverables) plus discovery's reference index plus a Verbal precedent corpus plus a Visual precedent corpus must exist. Missing any is a finding (predecessor failure or evaluation infrastructure failure).

### S15 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/brand-architecture/ .frameworks/brand/templates/questions/naming/ .frameworks/brand/templates/questions/aaker-dimensions/ .frameworks/brand/templates/questions/archetype-expression/ .frameworks/brand/templates/questions/voice-system/ .frameworks/brand/templates/questions/terminology-bank/ .frameworks/brand/templates/questions/do-dont-pairs/ .frameworks/brand/templates/questions/messaging-hierarchy/ .frameworks/brand/templates/questions/ai-voice/ .frameworks/brand/templates/questions/semiotic-positioning/ .frameworks/brand/templates/questions/aaker-visual-bridge/ .frameworks/brand/templates/questions/visual-spectra/ .frameworks/brand/templates/questions/reference-gathering/ .frameworks/brand/templates/questions/pattern-surfacing/ .frameworks/brand/templates/questions/distilled-principles/ .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/ .frameworks/brand/templates/questions/sensorial-coherence/ .frameworks/brand/templates/questions/inclusive-inputs/
```

The only modified/new files must be:

- New directories and files under `.frameworks/brand/templates/questions/{system-slug}/` (six subdirectories, six index.yaml files, ≈25–40 detail markdown files).
- Task-folder bookkeeping files (handoffs, process reflections).
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field for bcf-4-2.

Modifications to the six System framework definitions (bcf-4-1's deliverables) under `.frameworks/brand/templates/frameworks/` must NOT appear. Modifications to the nine Verbal corpora (bcf-2-2's deliverables) or the nine Visual corpora (bcf-3-2's deliverables) under `.frameworks/brand/templates/questions/{verbal-or-visual-slug}/` must NOT appear. If they do, that is a Critical finding (cross-task scope expansion).

Out-of-scope source code modifications (`.ts`, `.tsx`, `.php`) are also Critical findings.

---

## Phase P — Pattern-Parity

The corpora mirror discovery's `.context/discovery/questions/ikigai/` reference shape AND the eighteen prior brand corpora (bcf-2-2's Verbal nine + bcf-3-2's Visual nine) as nearest-neighbour brand-shape precedent at full scale. Confirm parity against both sets.

### P1 — Index.yaml key-order parity

Read discovery's `ikigai/index.yaml`, a bcf-2-2 Verbal corpus's index.yaml, a bcf-3-2 Visual corpus's index.yaml, and a spot-checked System corpus's index.yaml:

```
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .context/discovery/questions/ikigai/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .frameworks/brand/templates/questions/aaker-dimensions/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .frameworks/brand/templates/questions/token-architecture/index.yaml
```

The top-level key order should be byte-stable: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. Reordering is a Low finding (functionally inert but visually inconsistent).

### P2 — Per-question detail-file H1 + H2 spine parity

Spot-check a System detail file against discovery's `what-makes-time-disappear.md`, a bcf-2-2 Verbal detail file, and a bcf-3-2 Visual detail file:

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .context/discovery/questions/ikigai/what-makes-time-disappear.md
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/voice-system/ | head -5
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/distilled-principles/ | head -5
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/questions/token-architecture/*.md | head -20
```

The heading shape should be: H1 (question text) + `## Purpose` + `## Expectation` + (`## Deployment hints` optional) + `## History`. Drift is a Pattern-Parity finding.

### P3 — Prose-over-lists style inside Purpose, Expectation, Deployment hints

Spot-check a sample of detail files. Each Purpose, Expectation, and Deployment hints section should be prose paragraphs, not bulleted lists. The History block is intrinsically enumerable (bulleted entries are correct there). A bulleted list inside Purpose / Expectation / Deployment hints is a Pattern-Parity finding.

### P4 — Question text style (depth-surface anchoring with System adaptation)

Spot-check a sample of detail files' H1 question text. Each question should anchor in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint — not a generic surface-level prompt. **The System adaptation**: the answer shape is a concrete token-decision value + rationale rather than open reflection, but the question still anchors in concrete surfaces.

Surface-level question patterns to flag:

- Generic "what's your colour system?" or "describe your typography" without anchoring
- Multi-question runs in a single H1 (one question per detail file; exceptions: the colour-system seed-lens question or the spacing-shape-motion spacing-scale-lens question may legitimately compound related sub-prompts since the underlying decision surface is structured)
- Yes/no questions that close rather than open depth

Sample size: 6 detail files (one per corpus). Flag any surface-level patterns as Medium findings. Reference the depth-surface examples in the generator prompt's Step 4 + briefing Surface 2.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (six System question-corpora directories under `.frameworks/brand/templates/questions/`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is approximately the twenty-sixth consecutive instance.

**What the deliverable is.** Six YAML index files plus ≈25–40 markdown question-detail files. The files carry brand-specific framework ids and System-category question content. The file paths name `.frameworks/brand/templates/questions/`. These are this project's brand-framework identifiers and seed content, not portability leakage.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface zero hits in question-corpus content.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read all six new `index.yaml` files end-to-end. Confirm each makes sense as a self-contained question-corpus index. Confirm the key ordering, naming, and types are consistent across all six.

2. Read a representative sample of detail files (target: 12 files, two per corpus — the first and last in each `questions[]` array). Confirm:

   - The H1 is a literal question ending with a question mark.
   - The Purpose section names what the question opens and what token-decision-capture signal it targets.
   - The Expectation section names what a good answer looks like — a concrete token-decision value + rationale for the System category, not open reflection.
   - The History block's `source` cites a specific author and work (or named source with URL).
   - The depth-surface anchoring discipline holds (the question is not surface-level despite the form-fill bias).

3. Confirm the token-architecture corpus's questions cover naming-grammar, tier-model, and lifecycle as separate dimensions (the three Coverage map lenses bcf-4-1 established). Misalignment (e.g., all questions clustering under one dimension; questions blurring across the three dimensions without lens discipline) is a Medium finding.

4. Confirm the colour-system corpus's ~4 questions cover the four canonical decision surfaces: seed + brand-relevance, role-override rationale, expression-axis settings, WCAG pairing assertions. Misalignment (e.g., questions on individual role definitions rather than role-override rationale; questions assuming manual authoring of all roles rather than algorithmic derivation) is a Medium finding.

5. Confirm the typography-system corpus's questions cover pairing-rationale (anchored in voice-system register), modular-scale, weights / line-heights / letter-spacing, hierarchy rules. Misalignment is a Medium finding.

6. Confirm the spacing-shape-motion corpus's questions distribute across the three lenses (`spacing-scale`, `shape-radius`, `motion-easing-and-duration`) with each lens carrying at least one question. The spacing-scale questions cover cluster vs layout per Atlassian/Polaris; the motion questions cross-check against sensorial-coherence's visual-to-motion mapping. Missing distribution (one or two lenses have no questions) is a Critical finding (covered structurally by S7's three-lens distribution sub-check; this is a re-read confirmation).

7. Confirm the imagery-iconography corpus's questions cover photographic/illustration style + rationale (anchored in reference-gathering aspirational references), tone/treatment, icon stroke style + grid + when used vs not used.

8. Confirm the components-and-rules corpus's ~3–4 questions anchor the brandWeight tagging discipline (substrate / functional / expressive criteria) + session-close-generation invariants + do/don't structured-JSON authoring discipline. Misalignment (e.g., questions on individual component metadata rather than brandWeight criteria; questions assuming per-component authoring rather than bulk-generated-at-session-close) is a Medium finding.

9. Confirm the System-category structured-form-fill question-shape cue holds across all six corpora — questions prompt for concrete token-decision values + rationale, anchored in specific observable phenomena, recent moments, concrete artefacts, or productive constraints. Surface-level form-fill prompts ("what's your colour system?") are findings.

10. Confirm initial weights are 2 across all questions (any weight-3 placement must be justified in the generator's Deviations section with rationale naming the lens and the depth-anchor argument). Unjustified weight-3 placement is a Medium finding.

11. Confirm each Primary sources (History `source:`) entry cites a specific author + work + year (or named source with URL). Generic attribution is a Medium finding (covered structurally by S10's anti-pattern grep; this is a re-read confirmation).

12. Confirm the prose-over-lists style holds inside each detail file's Purpose, Expectation, and Deployment hints sections (covered by P3; re-read confirmation).

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, cross-source schema parity, and depth-surface anchoring.
- If no issues are found, omit the feedback section and set verdict `pass`.
- If issues are found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Q; Po skipped with rationale) pass with no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, paired-grep iteration friction (particularly whether the parallel framework + corpus batching from Phase 2 review rec 3 reduced round-trips as expected — now in its second application after bcf-3-2), YAML parsing surprises, working-directory prefix omissions, spacing-shape-motion three-lens-pin verification surprises. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating. The six System framework definitions (bcf-4-1's deliverables) and the eighteen prior brand corpora (bcf-2-2's nine Verbal + bcf-3-2's nine Visual) must remain untouched.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
