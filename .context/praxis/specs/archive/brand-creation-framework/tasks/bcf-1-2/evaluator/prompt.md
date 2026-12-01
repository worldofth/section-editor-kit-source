# Evaluator Prompt — bcf-1-2: Author 3 category template files (verbal/visual/system)

You are an evaluator for a markdown-only task. The deliverable is three new files at `.frameworks/brand/templates/categories/verbal.md`, `visual.md`, and `system.md`. The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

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

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The three deliverables:
   - `.frameworks/brand/templates/categories/verbal.md`
   - `.frameworks/brand/templates/categories/visual.md`
   - `.frameworks/brand/templates/categories/system.md`
5. The canonical pattern sources for Phase P (Pattern-Parity):
   - `.frameworks/discovery/templates/categories/identity.md`
   - `.frameworks/discovery/templates/categories/positioning.md`
   - `.frameworks/discovery/templates/categories/audience.md`
   - `.frameworks/discovery/templates/categories/messaging.md`
6. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Workshop categories and sub-frameworks (the canonical framework ordering per category).
7. The predecessor handoff at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-{N}.md` — confirm the brand framework tree exists.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md
```

All three files must exist. A missing file is a finding.

### S2 — File length

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md
```

Each file should be roughly 9 to 15 lines. Files exceeding 25 lines are findings (scope drift); files under 5 lines are findings (under-specified Character or Default ordering paragraphs).

### S3 — H1 per file

```
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -n '^# ' .frameworks/brand/templates/categories/system.md
```

Each file must have exactly one H1 with the category name: `# Verbal` / `# Visual` / `# System`. A missing H1, an extra H1, or a misnamed H1 is a finding.

### S4 — H2 spine per file

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/templates/categories/system.md
```

Each file must have exactly two H2 sections, in order: `## Character` then `## Default ordering`. Missing, renamed, reordered, or extra H2 sections are findings.

### S5 — Default-ordering framework presence (verbatim grep — absence is a finding)

For Verbal (nine framework ids, each must appear at least once):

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

For Visual (nine framework ids):

```
cd /data/projects/wp-component-editor/ && rg -F 'semiotic-positioning' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'aaker-visual-bridge' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'visual-spectra' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'reference-gathering' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'pattern-surfacing' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'distilled-principles' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'fixed-vs-variable-decomposition' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'sensorial-coherence' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'inclusive-inputs' .frameworks/brand/templates/categories/visual.md
```

For System (six framework ids):

```
cd /data/projects/wp-component-editor/ && rg -F 'token-architecture' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'colour-system' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'typography-system' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'spacing-shape-motion' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'imagery-iconography' .frameworks/brand/templates/categories/system.md
cd /data/projects/wp-component-editor/ && rg -F 'components-and-rules' .frameworks/brand/templates/categories/system.md
```

Each grep must return at least one hit. Zero hits on any framework id is a Critical finding — the category template's default ordering is incomplete, and the orchestrator's default-ordering surface will be wrong.

The semantic of these greps is **verbatim grep auditability — absence is a finding**.

### S6 — Default-not-prescription clause (verbatim grep)

```
cd /data/projects/wp-component-editor/ && rg -F 'default, not a prescription' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -F 'default, not a prescription' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -F 'default, not a prescription' .frameworks/brand/templates/categories/system.md
```

Each grep should return exactly one hit. Missing the clause is a Medium finding — the user-preference-overrides framing is part of the category-template contract per discovery's precedent.

### S7 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/categories/ .frameworks/discovery/templates/categories/identity.md
```

The brand categories directory must exist (created by bcf-1-1); the discovery reference must exist. Missing either is a finding (predecessor failure or evaluation infrastructure failure).

### S8 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files must be:

- The three declared deliverable files (all new).
- Task-folder bookkeeping files (handoffs, process reflections, manifest).
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field for bcf-1-2.

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree) must NOT appear. Out-of-scope modifications are findings.

---

## Phase P — Pattern-Parity

The three category templates mirror discovery's four category templates. Confirm shape parity.

### P1 — H1 + H2 spine parity

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/discovery/templates/categories/identity.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/categories/verbal.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/categories/visual.md
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/templates/categories/system.md
```

Each brand category template should have the same heading shape as discovery's identity.md: one H1, two H2s (`## Character` and `## Default ordering`). No H3 or deeper. Any deviation is a finding.

### P2 — File length parity

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/discovery/templates/categories/*.md .frameworks/brand/templates/categories/*.md
```

The brand category templates should be within ±5 lines of discovery's category templates (discovery's are around 9 lines). Brand files at 25+ lines are findings (scope drift); at under 5 lines are findings (under-specified).

### P3 — Prose-over-lists style

Spot-check each brand category template's two paragraphs. Each should be flowing prose, not a bulleted list. The framework-id sequence inside the Default ordering paragraph may use `→` or comma separators inline within the prose; a vertical bulleted list of framework ids is a Pattern-Parity finding.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (three category templates under `.frameworks/brand/templates/categories/`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is the nineteenth.

**What the deliverable is.** Three small markdown reference files (one per brand workshop category — Verbal, Visual, System), each carrying an H1 plus two H2 sections (Character and Default ordering). The files mirror discovery's four category templates exactly in shape.

**Why project-bound is the correct framing.** The category templates carry brand-specific framework ids (`brand-architecture`, `aaker-dimensions`, `token-architecture`, etc.) and brand-specific category names (verbal, visual, system). The file paths name `.frameworks/brand/` and `.context/brand/`. These are this project's brand-framework identifiers, not portability leakage.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface this project's directory anchors (e.g., `.context/brand/subjects/{subject-id}/assets/working/{session-id}/` in the Visual Character paragraph). None of these are portability leakage; they are the project's own filesystem layout anchors that the brand framework defines.

**Why running the phase anyway would be worse than skipping.** Running the grep would surface expected hits and inflate the findings list.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read all three deliverables end-to-end. Confirm each makes sense as a self-contained category-template file.

2. Confirm the Character paragraph for each category accurately names the category's role in the brand-creation process:
   - Verbal: foundational, runs first, downstream categories consume it.
   - Visual: consumes Verbal's Aaker dimensions, archetype, three-words; embeds mermaid / inline HTML / SVG / image references; working assets land under `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`.
   - System: codifies Verbal voice and Visual principles; structured form-fill bias.

   Misframing (e.g., Visual described as running first; System described as fully conversational) is a finding.

3. Confirm the Default ordering paragraph for each category enumerates the spec's framework sequence in the **exact order specified by the spec**. The order matters because the orchestrator surfaces the first framework as the default suggestion when the user enters a category. Out-of-order sequences are findings.

   For Verbal: brand-architecture → naming → aaker-dimensions → archetype-expression → voice-system → terminology-bank → do-dont-pairs → messaging-hierarchy → ai-voice.
   For Visual: semiotic-positioning → aaker-visual-bridge → visual-spectra → reference-gathering → pattern-surfacing → distilled-principles → fixed-vs-variable-decomposition → sensorial-coherence → inclusive-inputs.
   For System: token-architecture → colour-system → typography-system → spacing-shape-motion → imagery-iconography → components-and-rules.

4. Confirm the System Default ordering paragraph explicitly carries the load-bearing rationale that token-architecture runs first because every downstream System framework's outputs are tokens that conform to its naming grammar, tier model, and lifecycle. This rationale is what makes the orchestrator's default-ordering surface meaningful at the System category level. Missing this rationale is a Medium finding.

5. Confirm each Default ordering paragraph ends with the default-not-prescription clause (covered structurally by S6; this is a re-read confirmation).

6. Confirm the prose-over-lists style holds inside each paragraph (covered by P3; re-read confirmation).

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

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, search patterns that needed refinement, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
