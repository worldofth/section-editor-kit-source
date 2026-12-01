# Evaluator Prompt — df2-1-1: Author discovery-framework SKILL

You are an evaluator for a markdown-only task. The deliverable is one SKILL.md file at `.frameworks/discovery/routes/discovery-framework/SKILL.md`. The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale (praxis-framework content authored AT this project FOR this project's discovery framework workflow); Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Substitute the literal absolute path everywhere this prompt names `<working-directory>`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails regex parsing — use `rg -F "{ }"`. For PCRE look-around, use `--pcre2`.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/index.yaml` — confirm `validations: []` (markdown-only).
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The deliverable at `.frameworks/discovery/routes/discovery-framework/SKILL.md`.
5. The canonical pattern source `.frameworks/discovery/routes/discovery-identity/SKILL.md` for Phase P (Pattern-Parity).
6. The spec at `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements, Acceptance Criteria, Data Models sections.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery-framework/SKILL.md
```

The file must exist. If absent, set verdict `iterate` (or `fail` on iteration 3) and stop.

### S2 — Frontmatter shape

Read the deliverable's first ~10 lines. Confirm the YAML frontmatter contains exactly:

- `name: discovery-framework`
- `description:` (starts with "Run one conversational discovery framework session against a subject.")
- `argument-hint: <subject-id> <framework-id>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Missing or mistyped fields are findings.

### S3 — H2 section spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/routes/discovery-framework/SKILL.md
```

Verify the following seven H2 sections appear, in this order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## Phase-Gated Session Flow`
5. `## The Four-Element Contract`
6. `## Boundaries`
7. `## What This Route Does NOT Do`

Missing, renamed, reordered, or extra top-level H2 sections are findings. Adapted phrasing is acceptable as long as the section identity is unambiguous (e.g., `## Philosophy and Lifecycle Role` versus `## Philosophy & Lifecycle Role` — the second form is equivalent). The Four-Element Contract heading must explicitly name "Four-Element" (not "Five-Element"); the latter would indicate v1 structural drift.

### S4 — Phase gate count (three, not four)

```
cd /data/projects/wp-component-editor/ && rg -nE '^### Phase [0-9]+' .frameworks/discovery/routes/discovery-framework/SKILL.md
```

Exactly three Phase H3s must appear under `## Phase-Gated Session Flow`:

- `### Phase 1 — Subject Load and Re-entry Check`
- `### Phase 2 — Conversational Workshop Loop`
- `### Phase 3 — Artefact Close`

A fourth phase (e.g., a surviving "Framework Filter and Ordering") is a finding — the orchestrator owns framework selection in v2, not the SKILL.

### S5 — Element count (four, not five)

```
cd /data/projects/wp-component-editor/ && rg -nE '^### Element [0-9]+' .frameworks/discovery/routes/discovery-framework/SKILL.md
```

Exactly four Element H3s must appear under `## The Four-Element Contract`:

- `### Element 1 — Re-entry Detection`
- `### Element 2 — Coverage-Map Tracking` (with optional `(Manual, v1)` suffix)
- `### Element 3 — Session-Artefact Format`
- `### Element 4 — Commit Discipline`

A fifth Element (e.g., a surviving "Skip-with-Reason Logging") is a finding.

### S6 — Deliberate-deletion sweeps (anti-pattern grep — presence is a finding)

Each of the following greps must return **zero hits**:

```
cd /data/projects/wp-component-editor/ && rg -F 'Per-Framework Facilitator Notes' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'multi-framework' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skip-log' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Skip-with-Reason' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nE 'if (category|framework[_-]?id) ==' .frameworks/discovery/routes/discovery-framework/SKILL.md
```

Hits on any of these are deliberate-deletion violations and are findings.

The semantic of these greps is **anti-pattern grep (presence is a finding)**.

A general `rg -F 'skip' .frameworks/discovery/routes/discovery-framework/SKILL.md` is permitted as a hand-inspection pass; the only acceptable hits are generic uses ("do not skip the commit step" / "do not skip this gate"), not the v1 Element 2 surfaces.

### S7 — Predecessor-artefact existence check

The SKILL prose references files the runtime reads at dispatch. Confirm each named path exists:

```
cd /data/projects/wp-component-editor/ && ls .context/discovery/frameworks/ikigai.md .context/discovery/questions/ikigai/index.yaml .frameworks/discovery/routes/discovery/SKILL.md .frameworks/discovery/references/communication-style.md
```

Missing path is a finding; the SKILL would dangle at runtime.

### S8 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files must be:

- `.frameworks/discovery/routes/discovery-framework/SKILL.md` (new)
- Task-folder bookkeeping files (handoffs, process reflections, manifest, etc.)
- The spec's `tasks/index.yaml` (the `folder` field for `df2-1-1` may be set by `create-next-tasks` separately)

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree) must NOT appear. Out-of-scope modifications are findings.

---

## Phase P — Pattern-Parity

The new SKILL mirrors v1's `discovery-identity/SKILL.md` shape with the deliberate phase/element collapses. Confirm shape parity at the H2 level; do NOT expect verbatim parity at the H3 level (the collapses make that impossible).

### P1 — H2-level parity

Compare the H2 set:

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/routes/discovery-identity/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/routes/discovery-framework/SKILL.md
```

The v1 SKILL has H2 sections: Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Phase-Gated Session Flow / The Five-Element Contract / Per-Framework Facilitator Notes / Boundaries / What This Route Does NOT Do.

The new SKILL's H2 set should mirror these except:

- `## The Five-Element Contract` → `## The Four-Element Contract`
- `## Per-Framework Facilitator Notes` is deleted (no replacement).

A deviation from this pattern is a finding unless the generator handoff justifies it.

### P2 — Frontmatter shape parity

The frontmatter field set must match the v1 convention (`name`, `description`, optional `argument-hint`, `user-invocable`, `model`, `effort`). A missing or extra field is a finding.

### P3 — Prose-over-lists style

Spot-check the deliverable's prose. The communication-style convention at `.frameworks/discovery/references/communication-style.md` is prose-over-lists. The SKILL body should consist of complete sentences and paragraphs, with bullet lists reserved for genuinely enumerable surfaces (the YAML appendix's keys; the Continue / Fresh v{n+1} / Switch routing options; the Context Loading ordered loads).

A SKILL body that is predominantly bulleted is a Pattern-Parity finding.

---

## Phase Po — Skipped

This task's deliverable is praxis-framework content (`.frameworks/discovery/routes/discovery-framework/SKILL.md`) authored AT this project FOR this project's discovery framework workflow. The default-skip codification at nine-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies.

**What the deliverable is.** A single SKILL.md file at `.frameworks/discovery/routes/discovery-framework/SKILL.md`. It is the unified per-framework conversational facilitation skill that replaces the four v1 category SKILLs.

**Why project-bound is the correct framing.** The SKILL is framework infrastructure for this project's `.frameworks/discovery/` tree. Its prose names this project's directory layout (`.context/discovery/subjects/...`, `.context/discovery/frameworks/...`, `.context/discovery/questions/...`), this project's commit conventions, and this project's data shapes. The deliverable is not authored to ship across projects.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface this project's directory anchors. None of these are portability leakage; they are the project's own identifiers naming the project's own filesystem layout.

**Why running the phase anyway would be worse than skipping.** Running the grep would either flood the findings list with expected hits or require an inverted-grep allowlist that re-implements Phase Po in negative form. Both outcomes are worse than skipping with documented rationale.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson; the project-bound framing is the deliberate scope decision, not a portability oversight.

---

## Phase Q — Qualitative Review

1. Read the deliverable end-to-end. Confirm it makes sense as a self-contained SKILL — runtime references to other files (framework definitions, question indices, preferences) instruct the SKILL's runtime to read them at the appropriate phase rather than assuming their contents.

2. Confirm the three phase gates use the praxis `create-spec` gating language: each gate ends with the form *"Wait for user to explicitly approve moving forward, then proceed to Phase N."* (or structurally equivalent — the load-bearing element is the explicit-approval wait). Gates that collapse into autonomous transitions are findings.

3. Confirm the Boundaries section explicitly states the SKILL runs in the main conversation thread and does not spawn sub-agents — this is the realisation of the `conversational-vs-autonomous` lesson the task prescribed. Absence is a finding.

4. Confirm the Lifecycle Role / Philosophy section explicitly frames the SKILL as single-voice conversational facilitation, dialoguing directly with the user. Absence is a finding.

5. Confirm Element 3's artefact YAML appendix schema matches the spec's Data Models section: `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers` — and NOT `skipped-frameworks`. Any divergence is a finding.

6. Confirm the SKILL's Context Loading is scoped to a single framework — it reads only the dispatched framework's definition and question index, not any sibling framework. A loop or category-iteration over sibling frameworks is a finding (the lazy-context-loading commitment is broken).

7. Confirm Element 4's commit shape (one commit per artefact write; commit subject `{framework-id} session for {subject-id} (v{n})`; `git add` scoped to the one artefact path; never `-A`) survives faithfully from v1.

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

- Do not modify source code, project files, or the deliverable you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
