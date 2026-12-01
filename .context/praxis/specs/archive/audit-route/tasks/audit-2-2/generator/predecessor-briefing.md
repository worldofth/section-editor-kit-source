# Predecessor Briefing — audit-2-2

Layer-2 of the three-layer cross-source-schema-parity defence. Quoted canonical text from upstream sources. **Live files win** — if a quoted block disagrees with the live file when you Read it, the live file is authoritative; note in your handoff and proceed with the live content.

## Phase 1 Catalogue Entries — Six H2 Section Names (Verbatim)

Quoted from `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` and 13 sibling files. The six H2 section names are the catalogue's structural contract; the finder agent reads four of them (`## Deterministic pre-filter`, `## Prompt fragment`, `## Do NOT flag`, `## Exemplar findings`) at runtime, and `audit-finder.md` must instruct the agent to read those sections **by name** so the runtime read works against the live files.

```markdown
## What it looks for

## Deterministic pre-filter

## Exemplar findings

## Prompt fragment

## Do NOT flag

## Lesson references
```

The order above is the order in every catalogue file. The finder template's `## Inputs You Read` section names the four sections (pre-filter / prompt fragment / do-NOT-flag / exemplars) the agent extracts; the verifier template names the pre-filter section only (the verifier uses deterministic checks when available).

## audit-pipeline.yaml — Step IDs and Handoff Path Patterns (Verbatim)

Quoted from `.context/praxis/templates/base/audit-pipeline.yaml` (audit-2-1's deliverable). The step IDs and handoff paths your five templates must reference verbatim. **Read the live audit-pipeline.yaml to confirm** — if audit-2-1 chose different paths or different markers (e.g., `type: orchestrator` vs an inline comment for the baseline step), the live file wins.

Expected step IDs (kebab-case slugs):

- `baseline` — Phase 0
- `recon` — Phase 1
- `step2-decision` — Phase 2 (human)
- `finder` — Phase 3
- `verifier` — Phase 4
- `vertical-synthesis` — Phase 5
- `horizontal-synthesis` — Phase 6
- `synthesis-review` — Phase 7 (human)
- `overview` — Phase 8

Expected handoff path patterns (the literal strings your `## Output Format` sections cite):

- `finder` → `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`
- `verifier` → `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`
- `vertical-synthesis` → `audit/{date}-{n}/syntheses/vertical/{area}.md`
- `horizontal-synthesis` → `audit/{date}-{n}/syntheses/horizontal/{category}.md`
- `recon` → two named files: `audit/{date}-{n}/recon-plan.yaml` and `audit/{date}-{n}/recon-plan.md`

If the live audit-pipeline.yaml has different patterns (e.g., audit-2-1 chose `audit/{date}-{n}/areas/{area}/finder/{category}.md` instead of nesting under `handoffs/`), mirror the live file's choice in your templates.

## Spec § Finding Format (Verbatim Excerpt)

Quoted from `.context/praxis/specs/audit-route/spec.md` § Data Models. The structured finding format the finder writes and the verifier annotates.

```yaml
- finding_id: react-editor-dead-code-1
  file: src/lib/legacyHelper.ts
  line: 42                              # optional, may be range "42-58" or null for cross-file findings
  category: dead-code
  severity: critical | high | medium | low
  confidence: high | medium | low
  evidence:
    deterministic:                      # present when category has a deterministic check
      - tool: ts-prune
        command: "npx ts-prune --project tsconfig.json"
        result: "src/lib/legacyHelper.ts:42:export const unused"
      - tool: ripgrep
        command: "rg 'unusedHelper' src/"
        result: "0 matches"
    cited_code: |
      export const unusedHelper = (x: number) => x * 2;
    references: []                      # callers/usages searched (file:line list)
  what: "Exported `unusedHelper` has no callers in src/ or tests/"
  why: "Dead exports accumulate as scaffold debt; remove or document why retained"
  suggested_direction: "Confirm no external consumers, then remove. If preserved for API stability, add `@internal` JSDoc."
  tags: [fix]                           # subset of: fix, lesson-candidate, template-candidate
  verifier_status: verified | contradicted | uncertain
  verifier_notes: "ts-prune confirms; ripgrep confirms 0 callers in src/ and tests/."
```

Your `audit-finder.md` and `audit-verifier.md` `## Output Format` sections reference `templates/handoff/audit-finding.md` (forward dependency — audit-2-3 authors that file). For the interim, the templates can summarise the finding shape inline (the field list) or just say "see `templates/handoff/audit-finding.md` for the full schema (authored alongside this template by audit-2-3)". Either choice is defensible; document the choice in your handoff.

## Research 04 — Anti-Patterns Your Templates Embed (Verbatim Excerpt)

Quoted from `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` § "Anti-patterns to avoid". The four research-04 anti-patterns every template's `## Do NOT` section embeds. These are the "do NOT" bullet seeds; per-template variations may add agent-specific additions but the four below are the baseline.

### Null-finding anxiety

> Multi-agent audit research consistently observes a "null-finding anxiety" failure mode: the finder agent's instinct to flag *something* on a subjective category rather than return zero candidates. The remediation is a well-authored `## Do NOT flag` list that gives the agent explicit permission to return zero candidates when no real findings exist. The finder template's `## Do NOT` section names: "if the pre-filter returns zero candidates, write `findings: []` with a notes entry. Do not fabricate findings to fill the void."

### Speculative findings

> A speculative finding is one whose evidence is the agent's reasoning rather than cited code. Speculation drives precision down; verifier rounds catch some but not all. The remediation is the finding format's required `evidence:` block with `cited_code` and `references`. The finder template's `## Do NOT` section names: "every finding must cite specific code (file path, line range, code snippet) or specific references searched. Reasoning-only findings without cited evidence are speculative; do not record them."

### Mandate-a-fix

> A finder that proposes a specific fix (rather than `suggested_direction: <one sentence>`) over-commits the downstream fix phase. The finder's job is to record the finding; the fix phase's job is to scope and execute. The finder template's `## Do NOT` section names: "do not propose specific code changes, file moves, or refactor recipes. The `suggested_direction` field is a one-sentence hint, not a runbook."

### Whole-area dumps

> A finding whose scope is "the entire src/utils/ directory has inconsistent error handling" is unactionable — the downstream phase has no concrete candidate to fix. The remediation is the finding format's `file:line:` granularity. The finder template's `## Do NOT` section names: "each finding has a specific file and line (or line range or cross-file reference); whole-area observations belong in the synthesis layer, not as findings."

The four anti-patterns map to four bullets in each template's `## Do NOT` section. Agent-specific additions (e.g., the verifier's "don't paraphrase the finder's `what` field") are extra bullets on top of these four.

## generator/audit.md — Auditor Framing and No-Fix Discipline (Verbatim Excerpt)

Quoted from `.context/praxis/templates/generator/audit.md` lines 1–37. This is the parent your five templates inherit from. The auditor framing and no-fix discipline language is what each template's opening paragraph and `## The No-Fix Discipline` section restates.

> # Audit Generator Template
>
> You are an **auditor**, not an implementer. Your deliverable is a single named markdown document — an audit report, spike notes, integration findings, or design observations — that categorises what you found without modifying anything outside the deliverable file. You do **not** fix anything you find. Fixes belong to a downstream phase whose task list will be generated from your findings.
>
> ## Your Task
>
> Read the context files provided to you. They contain the task definition, the audit procedure (typically a separate runbook file in your task folder), the target files or systems to audit, and any predecessor context you need. Execute the procedure exactly. Write the deliverable file.
>
> The deliverable is a written file, not text-to-be-relayed. The deliverable IS the work product of this task.
>
> ## The No-Fix Discipline
>
> **You MUST NOT fix anything you find during this audit.**
>
> Every temptation to silently clean up a drift, rename a key, re-quote a value, patch a missing config, or "improve" a structure must be refused. The task's exit criterion is a categorised findings document — nothing else. The downstream phase's scope is defined by what you write here. If you patch a problem during the audit, that problem will never be systematically triaged, never tracked, and its sibling problems (same root cause, different symptoms) will not be found.

The inheritance sentence in each of your five templates restates this in one sentence. Do not copy the whole no-fix-discipline section verbatim — paraphrase tightly so the template's `## The No-Fix Discipline` section reads as a per-agent restatement of the parent's discipline, with the agent's specific deliverable file named (so the agent doesn't write findings into a different file).

## Anti-Drift Reminders

- The eight required H2 set is per-template; do NOT introduce H3 promoted-to-H2 or rename any of the eight.
- The inheritance sentence wording is "This template **inherits from** `templates/generator/audit.md`" — verbatim; do not paraphrase.
- The step ID is one word (or hyphen-joined kebab-case); the prose phase name from spec.md (e.g., "Phase 3 — Finder wave") is NOT the step ID. Use the kebab-case slug in the opening paragraph and confirm against the live audit-pipeline.yaml.
- The handoff path patterns use `{date}-{n}`, `{area}`, `{category}` placeholders verbatim. Do not substitute concrete values (e.g., `2026-05-11-1`); the orchestrator interpolates at dispatch time.
- The five templates have DIFFERENT shapes overall. Schema parity covers what's shared (the eight H2s, the inheritance sentence, the no-fix discipline, the do-NOT-research-04-four bullets). Per-agent variation is expected on what's per-template (the `## Your Task` content; the `## How to Work` discipline; the `## Output Format` specifics).
- `audit-overview.md` is NOT in this task's deliverable list. audit-2-3 authors it.
- `templates/handoff/audit-finding.md` is NOT in this task's deliverable list. audit-2-3 authors it. The finder and verifier templates reference it by path as a forward dependency.
- `composition-diagram.md` is NOT touched in this task. audit-2-3 inserts all six new audit-* generator entries (your five + the overview) in one coordinated edit.
