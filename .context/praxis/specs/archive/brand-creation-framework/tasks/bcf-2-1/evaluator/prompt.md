# Evaluator Prompt — bcf-2-1: Author 9 Verbal framework definition files

You are an evaluator for a markdown-only task. The deliverable is nine new files at `.frameworks/brand/templates/frameworks/{slug}.md` for the nine Verbal framework ids. The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale (praxis-style framework content authored AT this project FOR this project's brand framework workflow); Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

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

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-2-1/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The nine deliverables under `.frameworks/brand/templates/frameworks/`.
5. The canonical pattern sources for Phase P (Pattern-Parity):
   - `.frameworks/discovery/templates/frameworks/ikigai.md`
   - `.frameworks/discovery/templates/frameworks/storybrand.md`
   - `.frameworks/discovery/templates/frameworks/three-word-brief.md`
6. The predecessor reference: `.frameworks/brand/templates/categories/verbal.md` — its Default ordering paragraph is the canonical framework-id sequence.
7. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (Verbal 9). Use `rg`-scoped reads if the file exceeds the token limit.
8. The research summary at `.context/praxis/research/brand-creation-framework/research-summary.md` — Verbal-identity section for primary-source citation correctness.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/frameworks/brand-architecture.md .frameworks/brand/templates/frameworks/naming.md .frameworks/brand/templates/frameworks/aaker-dimensions.md .frameworks/brand/templates/frameworks/archetype-expression.md .frameworks/brand/templates/frameworks/voice-system.md .frameworks/brand/templates/frameworks/terminology-bank.md .frameworks/brand/templates/frameworks/do-dont-pairs.md .frameworks/brand/templates/frameworks/messaging-hierarchy.md .frameworks/brand/templates/frameworks/ai-voice.md
```

All nine files must exist. A missing file is a Critical finding (the init route's framework registry references the missing slug; the brand-framework runner will fail to load the missing definition at runtime).

### S2 — File length

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/templates/frameworks/*.md
```

Each file should be roughly 25 to 60 lines. Files exceeding 80 lines are findings (scope drift); files under 15 lines are findings (under-specified Purpose or Facilitator notes).

### S3 — H1 per file

```
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/frameworks/*.md
```

Each file must have exactly one H1, in Title Case, naming the framework. Total expected hits across the nine files: 9 (one per file).

### S4 — Five-section H2 spine per file

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/templates/frameworks/*.md
```

Each file must have exactly four H2 sections, in order: `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`. Missing, renamed, reordered, or extra H2 sections are findings. Total expected hits across nine files: 36.

### S5 — Per-section presence sweep (verbatim grep — absence is a finding)

```
cd /data/projects/wp-component-editor/ && rg -F '## Purpose' .frameworks/brand/templates/frameworks/*.md
cd /data/projects/wp-component-editor/ && rg -F '## Coverage map' .frameworks/brand/templates/frameworks/*.md
cd /data/projects/wp-component-editor/ && rg -F '## Facilitator notes' .frameworks/brand/templates/frameworks/*.md
cd /data/projects/wp-component-editor/ && rg -F '## Primary sources' .frameworks/brand/templates/frameworks/*.md
```

Each grep must return exactly 9 hits (one per file). Fewer hits indicates a missing section in the named file(s) — Critical finding.

### S6 — Voice-system five-lens consolidation (verbatim grep — load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -F 'concepts-vocabulary' .frameworks/brand/templates/frameworks/voice-system.md
cd /data/projects/wp-component-editor/ && rg -F 'verbosity-rhythm' .frameworks/brand/templates/frameworks/voice-system.md
cd /data/projects/wp-component-editor/ && rg -F 'grammar-punctuation' .frameworks/brand/templates/frameworks/voice-system.md
cd /data/projects/wp-component-editor/ && rg -F 'spectra-positions' .frameworks/brand/templates/frameworks/voice-system.md
cd /data/projects/wp-component-editor/ && rg -F 'context-tone-map' .frameworks/brand/templates/frameworks/voice-system.md
```

Each grep must return at least one hit in `voice-system.md`. Missing any of the five lens ids is a Critical finding — bcf-2-2 keys its `coverage_lenses` array against these exact strings, and a drift forces a Layer 2 live-files-win override downstream.

The semantic of these greps is **verbatim grep auditability — absence is a finding**.

### S7 — Ai-voice three-lens output-driven shape (verbatim grep — load-bearing)

The recommended three lens ids for ai-voice are `persona-definition`, `content-type-coverage`, `eval-case-design`. Confirm three Coverage map bullets exist and the recommended lens ids appear:

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A8 '^## Coverage map' .frameworks/brand/templates/frameworks/ai-voice.md
```

Re-read the Coverage map section. Confirm exactly three `- ` bullets. If the lens ids differ from the recommended three, that is acceptable provided the generator handoff's Deviations section documents the deviation with rationale, and the three lenses honour the output-driven framing (persona / content-type / eval shape). Lens count of two or fewer is a Medium finding (under-specified); count of six or more is a Medium finding (scope drift — ai-voice is intentionally smaller than other Verbal frameworks).

Also verify the Facilitator notes paragraph explicitly calls out the output-driven framing:

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Facilitator notes' .frameworks/brand/templates/frameworks/ai-voice.md
```

Re-read. The paragraph must name that ai-voice's deliverable mass lives in the brand-framework runner's session-close output (Phase 5; bcf-5-2), not in the conversation. Missing this framing is a Medium finding.

### S8 — Framework-id slug match (load-bearing reverse-reference check)

The nine file slugs must match the nine framework ids named in the Verbal category template's Default ordering paragraph. Run a paired grep — for each slug, confirm it appears in the predecessor file:

```
cd /data/projects/wp-component-editor/ && rg -F 'brand-architecture' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'naming' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'aaker-dimensions' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'archetype-expression' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'voice-system' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'terminology-bank' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'do-dont-pairs' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'messaging-hierarchy' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'ai-voice' .frameworks/brand/templates/categories/verbal.md
```

Each grep must return at least one hit in the predecessor. A deliverable slug that has no matching id in the predecessor's default ordering is a Critical finding (the orchestrator's category-driven framework lookup will not find the deliverable at runtime).

### S9 — Primary-sources citation density (verbatim grep)

```
cd /data/projects/wp-component-editor/ && rg -n -B0 -A10 '^## Primary sources' .frameworks/brand/templates/frameworks/*.md
```

Re-read each Primary sources block. Each must carry at least two `- ` bullet entries. Each entry must name at least one specific author (full name) and one specific work title plus year, or (for emerging-practice frameworks like ai-voice) at least two named sources with URLs.

Anti-pattern grep — generic attribution is a Medium finding:

```
cd /data/projects/wp-component-editor/ && rg -F -e 'various authors' -e 'the standard literature' -e 'various brand strategists' .frameworks/brand/templates/frameworks/
```

Zero hits expected. Any hit is a Medium finding.

### S10 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/categories/verbal.md .frameworks/discovery/templates/frameworks/ikigai.md .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/three-word-brief.md
```

All four reference files must exist (predecessor + three pattern references). Missing any is a finding (predecessor failure or evaluation infrastructure failure).

### S11 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files must be:

- The nine declared deliverable files (all new).
- Task-folder bookkeeping files (handoffs, process reflections).
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field for bcf-2-1.

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree) must NOT appear. Modifications to existing files in `.frameworks/brand/templates/categories/`, `.frameworks/brand/routes/`, or `.frameworks/brand/templates/questions/` are findings. Out-of-scope modifications are findings.

---

## Phase P — Pattern-Parity

The nine framework definitions mirror discovery's framework-definition shape. Confirm shape parity.

### P1 — H1 + H2 spine parity

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/discovery/templates/frameworks/ikigai.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/discovery/templates/frameworks/storybrand.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/discovery/templates/frameworks/three-word-brief.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/frameworks/*.md
```

Each brand framework definition should have the same heading shape as discovery's references: one H1, four H2s in order (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`). Any deviation is a finding.

### P2 — File length parity

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/discovery/templates/frameworks/*.md .frameworks/brand/templates/frameworks/*.md
```

Discovery's framework definitions range from about 25 to 30 lines. Brand definitions may run slightly longer due to citation richness, but a brand file at 80+ lines is a finding (scope drift); under 15 lines is a finding (under-specified).

### P3 — Prose-over-lists style inside Purpose and Facilitator notes

Spot-check each brand framework's Purpose and Facilitator notes sections. Each is prose paragraphs, not bulleted lists. The Coverage map and Primary sources sections are intrinsically enumerable — bulleted lists are correct there. A bulleted list inside Purpose or Facilitator notes is a Pattern-Parity finding.

### P4 — Coverage-map bullet shape

Discovery's Coverage map entries use the shape `` - `{lens-id}` — {description} `` (backtick-quoted lens id, em-dash separator). Spot-check brand's Coverage map entries follow the same shape. Variant separators (`:`, ` - `, double-dashes) or non-quoted lens ids are Low findings.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (nine Verbal framework-definition reference files under `.frameworks/brand/templates/frameworks/`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is approximately the twenty-first consecutive instance (eight across discovery-framework-v2 + three across brand-creation-framework Phase 1 + this Phase 2 first task — the precedent line is well-established).

**What the deliverable is.** Nine small markdown reference files (one per Verbal workshop framework — brand-architecture, naming, aaker-dimensions, archetype-expression, voice-system, terminology-bank, do-dont-pairs, messaging-hierarchy, ai-voice). Each carries an H1 plus four H2 sections (Purpose, Coverage map, Facilitator notes, Primary sources). The files mirror discovery's framework-definition shape exactly.

**Why project-bound is the correct framing.** The framework definitions carry brand-specific framework ids and category context (verbal). The file paths name `.frameworks/brand/templates/frameworks/`. These are this project's brand-framework identifiers, not portability leakage.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface zero hits in framework-definition prose (the definitions cite external authors and works, not project-internal infrastructure). Running the grep would produce a clean result anyway, but the discipline's overhead does not pay off when the deliverable is intellectually project-internal but content-externally-anchored.

**Why running the phase anyway would be worse than skipping.** Running the grep would consume evaluator iteration budget without surfacing actionable findings.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read all nine deliverables end-to-end. Confirm each makes sense as a self-contained framework-definition file.

2. Confirm the Purpose paragraph for each framework accurately names the framework's role in the Verbal category and the intellectual lineage:
   - `brand-architecture` — Aaker/Olins monolithic↔branded-house spectrum; prerequisite when sub-brands exist.
   - `naming` — Lexicon diamond brief + sound symbolism + descriptive↔abstract × real↔coined taxonomy.
   - `aaker-dimensions` — Aaker's 5 personality dimensions with primary + secondary; bridge to Visual.
   - `archetype-expression` — Mark/Pearson 12 archetypes with pair-allowance per JBR 2022 critique.
   - `voice-system` — Podmajersky 5-row Voice Chart + NN/G 4-dim spectra + per-channel tone-by-context map.
   - `terminology-bank` — Colman-style managed taxonomy.
   - `do-dont-pairs` — minimum 10 side-by-side on-brand vs off-brand pairs, JSON-emittable.
   - `messaging-hierarchy` — Purpose → Values → Key Messages → Proof Points → CTAs with Raskin strategic narrative sub-section.
   - `ai-voice` — YAML voice schema + system-prompt template + content-type prompt library + llms.txt + eval cases.

   Misframing (e.g., voice-system described as a single chart without the spectra or tone-by-context dimensions; ai-voice described as conversation-driven) is a Medium finding.

3. Confirm each Primary sources block cites at least one specific author + work + year (or for ai-voice, named sources with URLs). Generic attribution is a Medium finding (also covered structurally by S9's anti-pattern grep; this is a re-read confirmation).

4. Confirm the Coverage map lens ids are kebab-case and stable. They form the contract bcf-2-2 will index against; instability here forces a Layer 2 override downstream.

5. Confirm `voice-system.md`'s Coverage map uses exactly the five lens ids named in S6 (`concepts-vocabulary`, `verbosity-rhythm`, `grammar-punctuation`, `spectra-positions`, `context-tone-map`). Alternative lens ids in voice-system are a Critical finding regardless of whether the generator documented a deviation, because bcf-2-2 will key against these exact strings; the deviation should have been refused at generator-runtime, not absorbed.

6. Confirm `ai-voice.md`'s Coverage map has three lenses, and the Facilitator notes paragraph explicitly names the output-driven framing (deliverable mass in Phase 5 runner, not in conversation).

7. Confirm the prose-over-lists style holds inside each framework's Purpose and Facilitator notes paragraphs (covered structurally by P3; re-read confirmation).

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, and convention adherence.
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

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, search patterns that needed refinement, working-directory prefix omissions, spec.md token-limit fallback if it surfaced. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
