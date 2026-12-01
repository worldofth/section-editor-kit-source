# Evaluator Prompt — bcf-3-2: Author 9 Visual question corpora

You are an evaluator for a markdown-only task. The deliverable is nine new subdirectories under `.frameworks/brand/templates/questions/` containing one `index.yaml` each plus N per-question detail markdown files (≈45–60 detail files total). The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale; Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

The load-bearing dimension of this evaluation is **cross-source schema parity** — the prescribed lesson for this task is `cross-source-schema-parity` (weight 5). Phase S6 is the dedicated parity audit. This is the third application of the lesson's three-layer defence in this spec (after bcf-1-3 and bcf-2-2); the prior two applications landed byte-perfect at evaluator time.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

> **Lens-id verbatim greps (Phase 2 review prompt-evolution recommendation 4)**: verbatim greps for kebab-case ids check presence (≥1 hit), NOT uniqueness. Lens ids may appear inline in Facilitator notes prose alongside their Coverage map bullet entries on the framework-definition side, AND in `summary:` strings on the corpus side, so 1–3 hits per lens is the expected range in paired greps. Multi-hit returns are not findings; only zero-hit returns are.

> **Parallel framework + corpus batching (Phase 2 review prompt-evolution recommendation 3)**: for the nine-framework S6 sweep, batch the framework Coverage map read and the matching corpus coverage_lenses read in pairs within the same message — one paired call per framework rather than two separate sweep passes. This halves the round-trip cost relative to the bcf-2-2 evaluator's sweep pattern.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-2/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant and the cross-source-schema-parity customisations are declared.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration). The handoff's Acceptance Reasoning section should name the byte-parity verification per framework.
4. All nine new corpus directories under `.frameworks/brand/templates/questions/{visual-slug}/`.
5. The nine Visual framework definitions at `.frameworks/brand/templates/frameworks/{visual-slug}.md` — these carry the canonical Coverage map lens ids that each corpus's `coverage_lenses[]` array must mirror.
6. The pattern sources for Phase P:
   - `.context/discovery/questions/ikigai/index.yaml`
   - `.context/discovery/questions/ikigai/what-makes-time-disappear.md`
   - `.context/discovery/questions/ikigai/recent-moment-of-aliveness-at-work.md`
   - At least three of bcf-2-2's nine Verbal corpora (suggested: `.frameworks/brand/templates/questions/aaker-dimensions/`, `voice-system/`, `ai-voice/`) as nearest-neighbour brand-shape precedent.
7. The static context at `tasks/bcf-3-2/generator/context-references.md` — Surface 2 carries the verbatim Anchor Facts (Visual-9, schema-parity briefing block, per-framework question-count targets, foundational weight-3 calibration, per-framework affordances) the generator was asked to apply.
8. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Data Models / Question corpus section. Use `rg`-scoped reads if the file exceeds the token limit.
9. The lesson at `.context/praxis/lessons/cross-source-schema-parity.md` — the discipline this evaluator enforces.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — Nine new subdirectories present

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/semiotic-positioning/ .frameworks/brand/templates/questions/aaker-visual-bridge/ .frameworks/brand/templates/questions/visual-spectra/ .frameworks/brand/templates/questions/reference-gathering/ .frameworks/brand/templates/questions/pattern-surfacing/ .frameworks/brand/templates/questions/distilled-principles/ .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/ .frameworks/brand/templates/questions/sensorial-coherence/ .frameworks/brand/templates/questions/inclusive-inputs/
```

All nine directories must exist. A missing directory is a Critical finding (the init route's first recursive copy will leave the corresponding corpus empty at runtime).

### S2 — Nine new index.yaml files present

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

Nine paths returned. A missing index.yaml is Critical.

### S3 — Index.yaml schema verification per corpus

For each of the nine new corpora, verify the index.yaml carries the canonical key set:

```
cd /data/projects/wp-component-editor/ && rg -F 'total_questions:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'weight_scale:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_id:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: visual' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'coverage_lenses:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'questions:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

Each grep must return 9 hits (one per corpus). Missing any key in any corpus is a Critical finding.

Verify the `weight_scale` value is the canonical string verbatim:

```
cd /data/projects/wp-component-editor/ && rg -F '"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

Nine hits expected. Paraphrased weight_scale strings are a Medium finding.

### S4 — Anti-pattern grep — no framework_category: verbal slips into the Visual corpora

```
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

Zero hits expected. A `framework_category: verbal` hit in any of the nine Visual corpora is a Critical finding (the orchestrator's category-driven framework lookup would route a Visual framework into the Verbal category at runtime — silent mis-routing).

### S5 — Per-corpus framework_id consistency with directory name + per-corpus question count consistency

Read each `framework_id` value and confirm it matches the parent directory name:

```
cd /data/projects/wp-component-editor/ && for d in semiotic-positioning aaker-visual-bridge visual-spectra reference-gathering pattern-surfacing distilled-principles fixed-vs-variable-decomposition sensorial-coherence inclusive-inputs; do echo "=== $d ==="; rg -F 'framework_id:' ".frameworks/brand/templates/questions/$d/index.yaml"; rg -F 'total_questions:' ".frameworks/brand/templates/questions/$d/index.yaml"; rg -c '^  - id:' ".frameworks/brand/templates/questions/$d/index.yaml"; done
```

For each corpus: the `framework_id` value must match the parent directory name (Critical if mismatch — the brand-framework runner uses `framework_id` to resolve the corpus); the `total_questions` integer must equal the `^  - id:` count (Critical if mismatch — the runner reads `total_questions` and asserts against the count).

### S6 — Cross-source coverage_lenses parity (load-bearing — `cross-source-schema-parity` lesson)

This is the lesson-load-bearing audit. For each of the nine corpora, verify the `coverage_lenses[]` array mirrors the corresponding Visual framework definition's Coverage map lens ids byte-for-byte.

**Batch framework + corpus reads in pairs** (Phase 2 review prompt-evolution recommendation 3) — one paired call per framework, not two separate sweep passes. Example pairing for semiotic-positioning:

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/semiotic-positioning.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml
```

Repeat the paired call for each of the nine frameworks: aaker-visual-bridge, visual-spectra, reference-gathering, pattern-surfacing, distilled-principles, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs. The kebab-case lens ids must match byte-for-byte (same order, same spelling, same set). Drift in any framework is a Critical finding.

Per-framework verbatim paired-grep verification — for each lens id named in the framework's Coverage map, confirm presence in the corresponding corpus's index.yaml. Worked sweep template (substitute each framework's lens ids):

```
cd /data/projects/wp-component-editor/ && rg -F '{lens-id}' .frameworks/brand/templates/frameworks/{slug}.md .frameworks/brand/templates/questions/{slug}/index.yaml
```

Each grep must return at least one hit in BOTH files. Missing a lens id in the corpus side is Critical; missing in the framework side is High (it indicates the framework definition itself drifted — which would be a bcf-3-1 finding, not bcf-3-2).

The semantic of these greps is **verbatim grep auditability — absence in either source is a finding**. Lens ids may appear in summary: strings as well as in coverage_lenses, so 1–3 hits per lens is the expected range.

### S7 — Per-question lens membership

For each `questions[].lens` value across all nine new corpora, verify the value is a member of the corpus's own `coverage_lenses[]` array. Run a manual spot-check by reading each index.yaml and tracing each `questions[].lens` value to the `coverage_lenses:` block:

```
cd /data/projects/wp-component-editor/ && rg -n 'lens:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

For each `lens: {value}` hit, the `{value}` must be a member of the same file's `coverage_lenses[]`. A lens value that does not appear in the corpus's `coverage_lenses[]` is a Critical finding (the runner's coverage-tracking will not be able to map the question to a lens).

### S8 — Per-question detail-file presence

For each `questions[].file` value, verify the named markdown file exists on disk in the same directory:

```
cd /data/projects/wp-component-editor/ && for d in semiotic-positioning aaker-visual-bridge visual-spectra reference-gathering pattern-surfacing distilled-principles fixed-vs-variable-decomposition sensorial-coherence inclusive-inputs; do echo "=== $d ==="; ls ".frameworks/brand/templates/questions/$d/"; done
```

For each new corpus, the directory should contain one `index.yaml` plus N markdown files where N equals `total_questions`. The markdown filenames should match the `questions[].file` values. A missing detail file or a `questions[].file` value pointing at a non-existent path is a Critical finding.

### S9 — Per-question detail-file H2 spine

For each detail file, verify it carries the four-section spine (H1 + Purpose + Expectation + Deployment hints (optional) + History):

```
cd /data/projects/wp-component-editor/ && rg -c '^## Purpose' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | rg -v ':0$'
cd /data/projects/wp-component-editor/ && rg -c '^## Expectation' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | rg -v ':0$'
cd /data/projects/wp-component-editor/ && rg -c '^## History' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | rg -v ':0$'
```

For each grep, the returned line count must equal the total detail-file count (≈45–60). A file missing Purpose, Expectation, or History is a finding (missing required H2 section).

Spot-check a sample of 9 detail files (one per corpus) for the H1 question-text-ending-with-question-mark shape:

```
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/questions/semiotic-positioning/*.md
```

Each detail file's H1 should be the literal question text ending with a question mark. H1s that look like topic labels rather than questions (e.g., `# Semiotic Positioning` instead of `# When you name your primary positioning axis as A, what is not-A?`) are Medium findings.

### S10 — Per-question History block citation

For each detail file, verify the History block carries `created:`, `source:`, and `weight history:` entries:

```
cd /data/projects/wp-component-editor/ && rg -F 'created:' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | wc -l
cd /data/projects/wp-component-editor/ && rg -F 'source:' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | wc -l
cd /data/projects/wp-component-editor/ && rg -F 'weight history:' .frameworks/brand/templates/questions/semiotic-positioning/*.md .frameworks/brand/templates/questions/aaker-visual-bridge/*.md .frameworks/brand/templates/questions/visual-spectra/*.md .frameworks/brand/templates/questions/reference-gathering/*.md .frameworks/brand/templates/questions/pattern-surfacing/*.md .frameworks/brand/templates/questions/distilled-principles/*.md .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/*.md .frameworks/brand/templates/questions/sensorial-coherence/*.md .frameworks/brand/templates/questions/inclusive-inputs/*.md | wc -l
```

Each grep returns a count equal to the total detail-file count. Missing fields are Medium findings.

Anti-pattern grep for generic-attribution citations:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'visual design practice' -e 'the standard discipline' -e 'various authors' -e 'various visual strategists' .frameworks/brand/templates/questions/semiotic-positioning/ .frameworks/brand/templates/questions/aaker-visual-bridge/ .frameworks/brand/templates/questions/visual-spectra/ .frameworks/brand/templates/questions/reference-gathering/ .frameworks/brand/templates/questions/pattern-surfacing/ .frameworks/brand/templates/questions/distilled-principles/ .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/ .frameworks/brand/templates/questions/sensorial-coherence/ .frameworks/brand/templates/questions/inclusive-inputs/
```

Zero hits expected. Any hit is a Medium finding.

### S11 — Per-corpus question-count plausibility

```
cd /data/projects/wp-component-editor/ && for d in semiotic-positioning aaker-visual-bridge visual-spectra reference-gathering pattern-surfacing distilled-principles fixed-vs-variable-decomposition sensorial-coherence inclusive-inputs; do echo "=== $d ==="; rg -c '^  - id:' ".frameworks/brand/templates/questions/$d/index.yaml"; done
```

For each of the eight standard frameworks (semiotic-positioning / aaker-visual-bridge / visual-spectra / pattern-surfacing / distilled-principles / fixed-vs-variable-decomposition / sensorial-coherence / inclusive-inputs): count must be 5 ≤ count ≤ 8.

For `reference-gathering`: count must be 3 ≤ count ≤ 4.

Any corpus outside its range is a finding unless the generator's Deviations section documents the deviation with rationale.

### S12 — Foundational-question weight calibration

The two foundational questions warranting initial weight 3:

- `semiotic-positioning`: one question on the four-corner square articulation (A / not-A / B / not-B with axes).
- `distilled-principles`: one question on principle testability (the Vignelli is-this-a-testable-rule discipline).

Spot-check:

```
cd /data/projects/wp-component-editor/ && rg -n 'weight: 3' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: 3' .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: 1' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: [45]' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml .frameworks/brand/templates/questions/aaker-visual-bridge/index.yaml .frameworks/brand/templates/questions/visual-spectra/index.yaml .frameworks/brand/templates/questions/reference-gathering/index.yaml .frameworks/brand/templates/questions/pattern-surfacing/index.yaml .frameworks/brand/templates/questions/distilled-principles/index.yaml .frameworks/brand/templates/questions/fixed-vs-variable-decomposition/index.yaml .frameworks/brand/templates/questions/sensorial-coherence/index.yaml .frameworks/brand/templates/questions/inclusive-inputs/index.yaml
```

First grep: each of semiotic-positioning and distilled-principles must have at least one `weight: 3` hit. Second grep: zero `weight: 3` hits expected in the other seven corpora (a weight-3 question outside semiotic-positioning or distilled-principles is a Medium finding — misplaced foundational calibration). Third and fourth greps: `weight: 1` and `weight: 4-5` hits are findings (initial weight should be 2 or 3 only).

### S13 — Visual-category specific anti-pattern greps

Sensorial-coherence stays digital-only (no sonic questions):

```
cd /data/projects/wp-component-editor/ && rg -F 'sonic' .frameworks/brand/templates/questions/sensorial-coherence/
```

Zero hits expected in the question content. A sonic-flavoured question or summary is a Critical finding (the framework's digital-only-v1 scope is broken). A passing reference to "sonic" in a History `source:` block citing Spence's full crossmodal body of work may be contextually acceptable; verify by reading the surrounding context. The default verdict is finding-unless-justified-in-handoff.

Inclusive-inputs stays as-constraint, not-as-QA:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'accessibility QA' -e 'WCAG audit' -e 'axe-core' -e 'Pa11y' .frameworks/brand/templates/questions/inclusive-inputs/
```

Zero hits expected. A QA-framed question is a Critical finding (the framework's as-constraint framing is broken).

### S14 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/semiotic-positioning.md .frameworks/brand/templates/frameworks/distilled-principles.md .frameworks/brand/templates/frameworks/sensorial-coherence.md .frameworks/brand/templates/frameworks/inclusive-inputs.md .context/discovery/questions/ikigai/index.yaml .frameworks/brand/templates/questions/aaker-dimensions/index.yaml
```

The four spot-checked Visual framework definitions (bcf-3-1 deliverables) plus discovery's reference index plus a Verbal precedent corpus must exist. Missing any is a finding (predecessor failure or evaluation infrastructure failure).

### S15 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/brand-architecture/ .frameworks/brand/templates/questions/naming/ .frameworks/brand/templates/questions/aaker-dimensions/ .frameworks/brand/templates/questions/archetype-expression/ .frameworks/brand/templates/questions/voice-system/ .frameworks/brand/templates/questions/terminology-bank/ .frameworks/brand/templates/questions/do-dont-pairs/ .frameworks/brand/templates/questions/messaging-hierarchy/ .frameworks/brand/templates/questions/ai-voice/
```

The only modified/new files must be:

- New directories and files under `.frameworks/brand/templates/questions/{visual-slug}/` (nine subdirectories, nine index.yaml files, ≈45–60 detail markdown files).
- Task-folder bookkeeping files (handoffs, process reflections).
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field for bcf-3-2.

Modifications to the Visual framework definitions (bcf-3-1's deliverables) under `.frameworks/brand/templates/frameworks/` must NOT appear. Modifications to the nine Verbal corpora (bcf-2-2's deliverables) under `.frameworks/brand/templates/questions/{verbal-slug}/` must NOT appear. If they do, that is a Critical finding (cross-task scope expansion).

Out-of-scope source code modifications (`.ts`, `.tsx`, `.php`) are also Critical findings.

---

## Phase P — Pattern-Parity

The corpora mirror discovery's `.context/discovery/questions/ikigai/` reference shape AND bcf-2-2's nine Verbal corpora as nearest-neighbour brand-shape precedent. Confirm parity against both sets.

### P1 — Index.yaml key-order parity

Read discovery's `ikigai/index.yaml`, a bcf-2-2 Verbal corpus's index.yaml, and a spot-checked Visual corpus's index.yaml:

```
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .context/discovery/questions/ikigai/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .frameworks/brand/templates/questions/aaker-dimensions/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .frameworks/brand/templates/questions/semiotic-positioning/index.yaml
```

The top-level key order should be byte-stable: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. Reordering is a Low finding (functionally inert but visually inconsistent).

### P2 — Per-question detail-file H1 + H2 spine parity

Spot-check a Visual detail file against discovery's `what-makes-time-disappear.md` and a bcf-2-2 Verbal detail file:

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .context/discovery/questions/ikigai/what-makes-time-disappear.md
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/voice-system/ | head -5
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/questions/semiotic-positioning/*.md | head -20
```

The heading shape should be: H1 (question text) + `## Purpose` + `## Expectation` + (`## Deployment hints` optional) + `## History`. Drift is a Pattern-Parity finding.

### P3 — Prose-over-lists style inside Purpose, Expectation, Deployment hints

Spot-check a sample of detail files. Each Purpose, Expectation, and Deployment hints section should be prose paragraphs, not bulleted lists. The History block is intrinsically enumerable (bulleted entries are correct there). A bulleted list inside Purpose / Expectation / Deployment hints is a Pattern-Parity finding.

### P4 — Question text style (depth-surface anchoring)

Spot-check a sample of detail files' H1 question text. Each question should anchor in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint — not a generic surface-level prompt.

Surface-level question patterns to flag:

- Generic "what's your visual identity?" or "describe your visual style" without anchoring
- Multi-question runs in a single H1 (one question per detail file; exception: the semiotic-positioning square-articulation question may legitimately compound A / not-A / B / not-B into one prompt since the four corners are the framework's load-bearing shape)
- Yes/no questions that close rather than open depth

Sample size: 9 detail files (one per corpus). Flag any surface-level patterns as Medium findings. Reference the depth-surface examples in the generator prompt's Step 4 + briefing Surface 2.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (nine Visual question-corpora directories under `.frameworks/brand/templates/questions/`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is approximately the twenty-fourth consecutive instance.

**What the deliverable is.** Nine YAML index files plus ≈45–60 markdown question-detail files. The files carry brand-specific framework ids and Visual-category question content. The file paths name `.frameworks/brand/templates/questions/`. These are this project's brand-framework identifiers and seed content, not portability leakage.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface zero hits in question-corpus content (the questions and citations reference external authors and works, not project-internal infrastructure).

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read all nine new `index.yaml` files end-to-end. Confirm each makes sense as a self-contained question-corpus index. Confirm the key ordering, naming, and types are consistent across all nine.

2. Read a representative sample of detail files (target: 18 files, two per corpus — the first and last in each `questions[]` array). Confirm:

   - The H1 is a literal question ending with a question mark.
   - The Purpose section names what the question opens and what depth-surface signal it targets.
   - The Expectation section names what a good answer looks like — concrete, generative, not vague.
   - The History block's `source` cites a specific author and work (or named source with URL).
   - The depth-surface anchoring discipline holds (the question is not surface-level).

3. Confirm the semiotic-positioning corpus carries the four-corner square-articulation question explicitly. The question should prompt the user to articulate A AND not-A AND B AND not-B as part of the answer — not just A. This question is the foundational weight-3 question and the framework's depth-anchor.

4. Confirm the distilled-principles corpus carries the principle-testability question explicitly. The question should test whether each principle survives the Vignelli is-this-a-testable-rule discipline. This question is the foundational weight-3 question and the framework's depth-anchor.

5. Confirm the reference-gathering corpus's 3–4 questions focus on the categorisation discipline + per-category reasoning, not on naming the references themselves. The COLLINS non-design adjacency requirement should be named in at least one question (typically the adjacent-lens question). Misalignment (e.g., 5–8 questions matching the standard target; questions naming specific references) is a Medium finding.

6. Confirm the sensorial-coherence corpus stays digital-only (visual + motion only; no sonic questions). The Spence crossmodal citations in History blocks may reference his broader body of work that includes sonic research, but the question content stays digital-only. Sonic-flavoured questions are a Critical finding.

7. Confirm the inclusive-inputs corpus frames questions as visual-direction constraints, not as accessibility QA. The Microsoft IDT three principles (recognise exclusion / learn from diversity / solve for one, extend to many) should anchor the corpus's question shape — questions surface the IDT-derived constraints alongside the visual-direction work. QA-framed questions are a Critical finding.

8. Confirm the foundational weight-3 questions are correctly placed:
   - `semiotic-positioning`: one weight-3 question targets four-corner square articulation.
   - `distilled-principles`: one weight-3 question targets principle testability.

   Misplaced weight-3 (e.g., a weight-3 question outside these two corpora, or no weight-3 question in one of these two corpora) is a Medium finding.

9. Confirm each Primary sources (History `source:`) entry cites a specific author + work + year (or named source with URL). Generic attribution is a Medium finding (covered structurally by S10's anti-pattern grep; this is a re-read confirmation).

10. Confirm the prose-over-lists style holds inside each detail file's Purpose, Expectation, and Deployment hints sections (covered by P3; re-read confirmation).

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

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, paired-grep iteration friction (particularly whether the parallel framework + corpus batching from Phase 2 review rec 3 reduced round-trips as expected), YAML parsing surprises, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating. The Visual framework definitions (bcf-3-1's deliverables) and the Verbal corpora (bcf-2-2's deliverables) must remain untouched.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
