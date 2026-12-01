# Evaluator Prompt — bcf-2-2: Author 9 Verbal question corpora

You are an evaluator for a markdown-only task. The deliverable is nine new subdirectories under `.frameworks/brand/templates/questions/` containing one `index.yaml` each plus N per-question detail markdown files (≈55–70 detail files total). The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale; Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

The load-bearing dimension of this evaluation is **cross-source schema parity** — the prescribed lesson for this task is `cross-source-schema-parity` (weight 5). Phase S6 is the dedicated parity audit.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-2/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant and the cross-source-schema-parity customisations are declared.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration). The handoff's Acceptance Reasoning section should name the byte-parity verification per framework.
4. All nine corpus directories under `.frameworks/brand/templates/questions/`.
5. The nine framework definitions at `.frameworks/brand/templates/frameworks/*.md` — these carry the canonical Coverage map lens ids that each corpus's `coverage_lenses[]` array must mirror.
6. The pattern sources for Phase P:
   - `.context/discovery/questions/ikigai/index.yaml`
   - `.context/discovery/questions/ikigai/what-makes-time-disappear.md`
   - `.context/discovery/questions/ikigai/recent-moment-of-aliveness-at-work.md`
7. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Data Models / Question corpus section. Use `rg`-scoped reads if the file exceeds the token limit.
8. The lesson at `.context/praxis/lessons/cross-source-schema-parity.md` — the discipline this evaluator enforces.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — Nine subdirectories present

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/brand-architecture/ .frameworks/brand/templates/questions/naming/ .frameworks/brand/templates/questions/aaker-dimensions/ .frameworks/brand/templates/questions/archetype-expression/ .frameworks/brand/templates/questions/voice-system/ .frameworks/brand/templates/questions/terminology-bank/ .frameworks/brand/templates/questions/do-dont-pairs/ .frameworks/brand/templates/questions/messaging-hierarchy/ .frameworks/brand/templates/questions/ai-voice/
```

All nine directories must exist. A missing directory is a Critical finding (the init route's first recursive copy will leave the corresponding corpus empty at runtime).

### S2 — Nine index.yaml files present

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/questions/*/index.yaml
```

Nine paths returned. A missing index.yaml is Critical.

### S3 — Index.yaml schema verification per corpus

For each of the nine corpora, verify the index.yaml carries the canonical key set:

```
cd /data/projects/wp-component-editor/ && rg -F 'total_questions:' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'weight_scale:' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_id:' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'framework_category: verbal' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'coverage_lenses:' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'questions:' .frameworks/brand/templates/questions/*/index.yaml
```

Each grep must return 9 hits (one per corpus). Missing any key in any corpus is a Critical finding.

Verify the `weight_scale` value is the canonical string verbatim:

```
cd /data/projects/wp-component-editor/ && rg -F '"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"' .frameworks/brand/templates/questions/*/index.yaml
```

Nine hits expected. Paraphrased weight_scale strings are a Medium finding.

### S4 — Per-corpus framework_id consistency with directory name

Read each `framework_id` value and confirm it matches the parent directory name:

```
cd /data/projects/wp-component-editor/ && for d in .frameworks/brand/templates/questions/*/; do echo "=== $d ==="; rg -F 'framework_id:' "$d/index.yaml"; done
```

The `framework_id` value for `brand-architecture/index.yaml` must be `brand-architecture`, etc. Mismatch is a Critical finding (the brand-framework runner uses `framework_id` to resolve the corpus; mismatch breaks the dispatch).

### S5 — Per-corpus question count consistency

For each corpus, the `total_questions` value must equal the count of `questions[]` entries.

```
cd /data/projects/wp-component-editor/ && for d in .frameworks/brand/templates/questions/*/; do echo "=== $d ==="; rg -F 'total_questions:' "$d/index.yaml"; rg -c '^  - id:' "$d/index.yaml"; done
```

For each corpus, compare the `total_questions` integer to the `^  - id:` count. Mismatch is a Critical finding.

### S6 — Cross-source coverage_lenses parity (load-bearing — `cross-source-schema-parity` lesson)

This is the lesson-load-bearing audit. For each of the nine corpora, verify the `coverage_lenses[]` array mirrors the corresponding framework definition's Coverage map lens ids byte-for-byte.

For each framework, extract the lens ids from both sources and compare:

```
# Example for brand-architecture
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Coverage map' .frameworks/brand/templates/frameworks/brand-architecture.md
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^coverage_lenses:' .frameworks/brand/templates/questions/brand-architecture/index.yaml
```

Repeat for each of the nine frameworks. The kebab-case lens ids must match byte-for-byte (same order, same spelling, same set). Drift in any framework is a Critical finding.

Per-framework verbatim paired-grep verification — for each lens id named in the framework's Coverage map, confirm presence in the corresponding corpus's index.yaml. Worked sweep for voice-system's five lenses:

```
cd /data/projects/wp-component-editor/ && rg -F 'concepts-vocabulary' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'verbosity-rhythm' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'grammar-punctuation' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'spectra-positions' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
cd /data/projects/wp-component-editor/ && rg -F 'context-tone-map' .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/questions/voice-system/index.yaml
```

Each grep must return at least one hit in BOTH files. Missing a lens id in the corpus side is Critical; missing in the framework side is High (it indicates the framework definition itself drifted from the briefing — which would be a bcf-2-1 finding, not bcf-2-2).

Generalise the sweep across the remaining eight frameworks using the lens ids extracted from each framework's Coverage map.

The semantic of these greps is **verbatim grep auditability — absence in either source is a finding**.

### S7 — Per-question lens membership

For each `questions[].lens` value across all nine corpora, verify the value is a member of the corpus's own `coverage_lenses[]` array. Run a manual spot-check by reading each index.yaml and tracing each `questions[].lens` value to the `coverage_lenses:` block:

```
cd /data/projects/wp-component-editor/ && rg -n 'lens:' .frameworks/brand/templates/questions/*/index.yaml
```

For each `lens: {value}` hit, the `{value}` must be a member of the same file's `coverage_lenses[]`. A lens value that does not appear in the corpus's `coverage_lenses[]` is a Critical finding (the runner's coverage-tracking will not be able to map the question to a lens).

### S8 — Per-question detail-file presence

For each `questions[].file` value, verify the named markdown file exists on disk in the same directory:

```
cd /data/projects/wp-component-editor/ && for d in .frameworks/brand/templates/questions/*/; do echo "=== $d ==="; ls "$d"; done
```

For each corpus, the directory should contain one `index.yaml` plus N markdown files where N equals `total_questions`. The markdown filenames should match the `questions[].file` values. A missing detail file or a `questions[].file` value pointing at a non-existent path is a Critical finding.

### S9 — Per-question detail-file H2 spine

For each detail file, verify it carries the four-section spine (H1 + Purpose + Expectation + Deployment hints (optional) + History):

```
cd /data/projects/wp-component-editor/ && rg -c '^## Purpose' .frameworks/brand/templates/questions/*/*.md | rg -v ':0$'
cd /data/projects/wp-component-editor/ && rg -c '^## Expectation' .frameworks/brand/templates/questions/*/*.md | rg -v ':0$'
cd /data/projects/wp-component-editor/ && rg -c '^## History' .frameworks/brand/templates/questions/*/*.md | rg -v ':0$'
```

For each grep, the returned line count must equal the total detail-file count (≈55–70). A file missing Purpose, Expectation, or History is a finding (missing required H2 section).

Spot-check a sample of 9 detail files (one per corpus) for the H1 question-text-ending-with-question-mark shape:

```
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/questions/brand-architecture/*.md
```

Each detail file's H1 should be the literal question text ending with a question mark. H1s that look like topic labels rather than questions (e.g., `# Brand Architecture` instead of `# When sub-brands emerge, how do they relate to the parent?`) are Medium findings.

### S10 — Per-question History block citation

For each detail file, verify the History block carries `created:`, `source:`, and `weight history:` entries:

```
cd /data/projects/wp-component-editor/ && rg -F 'created:' .frameworks/brand/templates/questions/*/*.md | wc -l
cd /data/projects/wp-component-editor/ && rg -F 'source:' .frameworks/brand/templates/questions/*/*.md | wc -l
cd /data/projects/wp-component-editor/ && rg -F 'weight history:' .frameworks/brand/templates/questions/*/*.md | wc -l
```

Each grep returns a count equal to the total detail-file count. Missing fields are Medium findings.

Anti-pattern grep for generic-attribution citations:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'brand strategy practice' -e 'the standard discipline' -e 'various authors' .frameworks/brand/templates/questions/
```

Zero hits expected. Any hit is a Medium finding.

### S11 — Per-corpus question-count plausibility

```
cd /data/projects/wp-component-editor/ && for d in .frameworks/brand/templates/questions/*/; do echo "=== $d ==="; rg -c '^  - id:' "$d/index.yaml"; done
```

For each of the eight standard frameworks (brand-architecture / naming / aaker-dimensions / archetype-expression / voice-system / terminology-bank / do-dont-pairs / messaging-hierarchy): count must be 5 ≤ count ≤ 8.

For `ai-voice`: count must be 3 ≤ count ≤ 4.

Any corpus outside its range is a finding unless the generator's Deviations section documents the deviation with rationale.

### S12 — Foundational-question weight calibration

The two foundational questions warranting initial weight 3:

- `aaker-dimensions`: one question on primary Aaker dimension identification.
- `archetype-expression`: one question on archetype-pair identification.

Spot-check each corpus's index.yaml. The weight 3 entries should number exactly one per the two foundational corpora; all other questions across all corpora should be weight 2.

```
cd /data/projects/wp-component-editor/ && rg -n 'weight: 3' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: 1' .frameworks/brand/templates/questions/*/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'weight: [45]' .frameworks/brand/templates/questions/*/index.yaml
```

Expect approximately two `weight: 3` hits (in aaker-dimensions and archetype-expression). `weight: 1` and `weight: 4-5` hits are findings (initial weight should be 2 or 3 only; emerging is for retired questions, foundational comes via category-retrospective usage signal).

### S13 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/brand-architecture.md .frameworks/brand/templates/frameworks/ai-voice.md .context/discovery/questions/ikigai/index.yaml
```

The two spot-checked framework definitions plus discovery's reference index must exist. Missing any is a finding (predecessor failure or evaluation infrastructure failure).

### S14 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files must be:

- New directories and files under `.frameworks/brand/templates/questions/` (nine subdirectories, nine index.yaml files, ≈55–70 detail markdown files).
- Task-folder bookkeeping files (handoffs, process reflections).
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field for bcf-2-2.

Modifications to the framework definitions (bcf-2-1's deliverables) under `.frameworks/brand/templates/frameworks/` must NOT appear. If they do, that is a Critical finding (cross-task scope expansion — the framework definitions are not to be edited by this task).

Out-of-scope source code modifications (`.ts`, `.tsx`, `.php`) are also Critical findings.

---

## Phase P — Pattern-Parity

The corpora mirror discovery's `.context/discovery/questions/ikigai/` reference shape. Confirm parity.

### P1 — Index.yaml key-order parity

Read discovery's `ikigai/index.yaml` and compare to a spot-checked brand corpus index.yaml:

```
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .context/discovery/questions/ikigai/index.yaml
cd /data/projects/wp-component-editor/ && rg -n '^[a-zA-Z_]+:' .frameworks/brand/templates/questions/brand-architecture/index.yaml
```

The top-level key order should be byte-stable: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. Reordering is a Low finding (functionally inert but visually inconsistent).

### P2 — Per-question detail-file H1 + H2 spine parity

Spot-check a brand detail file against discovery's `what-makes-time-disappear.md`:

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .context/discovery/questions/ikigai/what-makes-time-disappear.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/questions/brand-architecture/*.md | head -20
```

The heading shape should be: H1 (question text) + `## Purpose` + `## Expectation` + (`## Deployment hints` optional) + `## History`. Drift is a Pattern-Parity finding.

### P3 — Prose-over-lists style inside Purpose, Expectation, Deployment hints

Spot-check a sample of detail files. Each Purpose, Expectation, and Deployment hints section should be prose paragraphs, not bulleted lists. The History block is intrinsically enumerable (bulleted entries are correct there). A bulleted list inside Purpose / Expectation / Deployment hints is a Pattern-Parity finding.

### P4 — Question text style (depth-surface anchoring)

Spot-check a sample of detail files' H1 question text. Each question should anchor in a specific observable phenomenon, a recent moment, a concrete artefact, or a productive constraint — not a generic surface-level prompt.

Surface-level question patterns to flag:

- Generic "what's your X?" or "describe your X" without anchoring
- Multi-question runs in a single H1 (one question per detail file)
- Yes/no questions that close rather than open depth

Sample size: 9 detail files (one per corpus). Flag any surface-level patterns as Medium findings. Reference the depth-surface examples in the generator prompt's Step 4.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (nine question-corpora directories under `.frameworks/brand/templates/questions/`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is approximately the twenty-second consecutive instance.

**What the deliverable is.** Nine YAML index files plus ≈55–70 markdown question-detail files. The files carry brand-specific framework ids and Verbal-category question content. The file paths name `.frameworks/brand/templates/questions/`. These are this project's brand-framework identifiers and seed content, not portability leakage.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface zero hits in question-corpus content (the questions and citations reference external authors and works, not project-internal infrastructure).

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read all nine `index.yaml` files end-to-end. Confirm each makes sense as a self-contained question-corpus index. Confirm the key ordering, naming, and types are consistent across all nine.

2. Read a representative sample of detail files (target: 18 files, two per corpus — the first and last in each `questions[]` array). Confirm:

   - The H1 is a literal question ending with a question mark.
   - The Purpose section names what the question opens and what depth-surface signal it targets.
   - The Expectation section names what a good answer looks like — concrete, generative, not vague.
   - The History block's `source` cites a specific author and work (or named source with URL for emerging-practice citations like ai-voice).
   - The depth-surface anchoring discipline holds (the question is not surface-level).

3. Confirm the voice-system corpus covers all five lenses (`concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`). At least one question per lens; ideally 1–2 questions per lens for the densest coverage. Missing-lens coverage is a Medium finding.

4. Confirm the ai-voice corpus's three or four questions focus on persona definition, content-type coverage, and eval-case design — not on conversational discovery. The corpus respects the output-driven framing established in the framework definition. Misalignment (e.g., five questions, conversational-style probing) is a Medium finding.

5. Confirm the foundational weight-3 questions are correctly placed:
   - `aaker-dimensions`: one weight-3 question targets primary Aaker dimension identification.
   - `archetype-expression`: one weight-3 question targets archetype-pair identification.

   Misplaced weight-3 (e.g., a weight-3 question outside these two corpora, or no weight-3 question in one of these two corpora) is a Medium finding.

6. Confirm each Primary sources (History `source:`) entry cites a specific author + work + year (or named source with URL). Generic attribution is a Medium finding (covered structurally by S10's anti-pattern grep; this is a re-read confirmation).

7. Confirm the prose-over-lists style holds inside each detail file's Purpose, Expectation, and Deployment hints sections (covered by P3; re-read confirmation).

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

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, paired-grep iteration friction, YAML parsing surprises, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating. The framework definitions (bcf-2-1's deliverables) must remain untouched.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
