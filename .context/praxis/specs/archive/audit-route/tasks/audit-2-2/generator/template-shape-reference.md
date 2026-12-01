# Template Shape Reference — audit-2-2

This file quotes the structural patterns the five new templates inherit from or run parallel to. It is the layer-2 reference for cross-source-schema-parity in the "what shape does an audit-* template take?" dimension.

## generator/audit.md — Auditor Framing (Verbatim Excerpt, Lines 1–10)

Quoted from `.context/praxis/templates/generator/audit.md`.

> # Audit Generator Template
>
> You are an **auditor**, not an implementer. Your deliverable is a single named markdown document — an audit report, spike notes, integration findings, or design observations — that categorises what you found without modifying anything outside the deliverable file. You do **not** fix anything you find. Fixes belong to a downstream phase whose task list will be generated from your findings.

The opening paragraph names the auditor identity, the deliverable shape (a named markdown file), and the no-fix discipline in three short sentences. Mirror this density in your five templates — each opens with three sentences naming the agent identity (recon agent / finder agent / etc.), the step it powers, and the inheritance statement.

## generator/audit.md — No-Fix Discipline (Verbatim Excerpt, Lines 23–37)

Quoted from `.context/praxis/templates/generator/audit.md`.

> ## The No-Fix Discipline
>
> **You MUST NOT fix anything you find during this audit.**
>
> Every temptation to silently clean up a drift, rename a key, re-quote a value, patch a missing config, or "improve" a structure must be refused. The task's exit criterion is a categorised findings document — nothing else. The downstream phase's scope is defined by what you write here. If you patch a problem during the audit, that problem will never be systematically triaged, never tracked, and its sibling problems (same root cause, different symptoms) will not be found.
>
> Apply the `out-of-scope-validation` lesson behaviourally. If during your audit you notice a bug or pre-existing gap that is not within the audit's primary categorisation scope, write it in a separate "Out-of-scope observations" section at the bottom of your deliverable and leave the code untouched. The evaluator will FAIL this task if any file other than the named deliverable (and throw-away `/tmp/` snapshots) is modified or staged.
>
> The only files you create or modify during this task:
>
> - The named deliverable file (the audit report / spike notes / etc.) — created by you
> - Possibly snapshot files under `/tmp/` — throw-away, NOT committed
> - Possibly screenshots under `<task-folder>/handoffs/screenshots/` — task artifacts, committed with the task folder
>
> Everything else must remain byte-identical to its pre-task state.

Your five templates' `## The No-Fix Discipline` section restates this discipline in a tight per-agent form. **One paragraph, not the seven-paragraph parent**. The point is to remind the agent of the discipline and name the agent's specific deliverable file (so the agent doesn't accidentally write findings into a different file). Lift the "MUST NOT fix" sentence verbatim; paraphrase the rest tightly.

Example tight restatement for `audit-finder.md`:

```markdown
## The No-Fix Discipline

**You MUST NOT fix anything you find during this audit.** Your deliverable is the structured findings file at `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` — that is the work product of this dispatch. If you find a bug worth fixing, the finding records it and the downstream review-fix phase scopes the fix. Modifying source code or any file outside your deliverable will FAIL this task. The `out-of-scope-validation` discipline (per `generator/audit.md`) applies behaviourally.
```

## playwright-deliberate-regression-audit.md — Sibling Inheritance Pattern (Verbatim Opening)

Quoted from `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` opening paragraph.

> # Playwright Deliberate Regression Audit Generator Template
>
> You are a Playwright deliberate-regression auditor. This template inherits from `templates/generator/audit.md` — the auditor framing, the no-fix discipline, the deliverable-IS-the-work-product semantics, and the `out-of-scope-validation` behaviour all apply verbatim. The sections below adapt the audit framework to the specific procedure for introducing a regression on a throwaway working tree, dispatching the regression-net suite, and capturing whether the suite catches the regression.

Two structural elements to mirror:

1. **Opening sentence**: "You are a <agent-role>. This template inherits from `templates/generator/audit.md` — the auditor framing, the no-fix discipline, and the deliverable-IS-the-work-product semantics apply verbatim."
2. **Second sentence**: "The sections below adapt the audit framework to <agent-specific work>."

The inheritance statement is one sentence; the agent-specific framing is one sentence. The H2 sections below those two sentences are the per-template content.

## The Eight Required H2 Sections (Verbatim Wording)

The H2 sections appear in EVERY one of your five templates, in this exact order, with this exact wording:

```markdown
## Your Task

## Inputs You Read

## Working Directory

## How to Work

## The No-Fix Discipline

## Output Format

## Do NOT

## Process Reflection
```

This is the cross-template schema parity surface. Authoring identical H2 wording across the five files is what enables the evaluator's Phase P confirmatory grep:

```bash
cd /data/projects/wp-component-editor/ && for f in audit-recon audit-finder audit-verifier audit-synthesis-vertical audit-synthesis-horizontal; do echo "=== $f ==="; rg -n '^## ' .context/praxis/templates/generator/$f.md; done
```

The expected output is the same eight lines per file. Different ordering, renamed sections, or inserted extras break the parity contract.

### Per-Section Verbatim Wording

For three of the eight H2 sections, the section's body contains verbatim wording across all five templates (the rest is per-template).

**`## Working Directory`** — verbatim across all five:

```markdown
## Working Directory

All file operations are relative to the audit's working directory: `audit/{date}-{n}/`. Use the literal absolute working-directory path provided by the orchestrator at dispatch time. If the prompt still contains a `{working-directory}` placeholder, that is a task-authoring bug — flag and proceed.
```

**`## The No-Fix Discipline`** — opening sentence verbatim across all five; rest per-template:

```markdown
## The No-Fix Discipline

**You MUST NOT fix anything you find during this audit.** [Per-template restatement naming the specific deliverable file.]
```

**`## Process Reflection`** — verbatim across all five:

```markdown
## Process Reflection

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, CLI discovery loops. Do not describe what you found — that belongs in the deliverable file.
```

### Per-Section Content (Per-Template)

The other five sections (`## Your Task`, `## Inputs You Read`, `## How to Work`, `## Output Format`, `## Do NOT`) carry per-template content. The cross-template constraint here is **density and shape parity** — each section is comparable in length and form across the five files, even if the words differ.

- `## Your Task`: 1–3 paragraphs naming what the agent does, its inputs, its deliverable. The recon agent's task is "read baseline + sample, propose plan"; the finder agent's task is "read catalogue entry, run pre-filter, judge candidates"; the verifier agent's task is "read one finder's findings, mark each verified/contradicted/uncertain"; etc.
- `## Inputs You Read`: bullet list. Recon reads baseline + sample. Finder reads catalogue entry (specific section names) + assigned area source. Verifier reads ONE finder's findings + cited evidence. Synthesis-vertical reads area's verifier outputs (NOT raw findings). Synthesis-horizontal reads vertical syntheses (NOT raw findings or verifier output).
- `## How to Work`: agent-specific working discipline. Recon's discipline: don't read whole codebase; sample representative files; document sample-selection rationale. Finder's discipline: read catalogue entry first; run pre-filter; judge each candidate; cite evidence for each finding. Etc.
- `## Output Format`: deliverable path or pattern; handoff template reference (for finder/verifier).
- `## Do NOT`: the four research-04 anti-patterns plus per-agent additions.

## Anti-Drift Reminders

- Eight H2 sections in canonical order across all five files. Cross-template schema parity is the contract.
- `## Working Directory`, `## Process Reflection`, and the opening line of `## The No-Fix Discipline` are verbatim across all five.
- The two-sentence inheritance opener is byte-identical across all five (substituting the agent role in the first sentence).
- The four research-04 anti-patterns appear in every `## Do NOT` section; per-agent additions are extra bullets after the four.
- Size budget: 100–220 lines per template. audit-finder.md will be the largest; audit-recon.md the smallest.
- Each template names its step ID (verbatim kebab-case from audit-pipeline.yaml) in the opening paragraph.
- Each template names its handoff path or pattern verbatim from audit-pipeline.yaml.
