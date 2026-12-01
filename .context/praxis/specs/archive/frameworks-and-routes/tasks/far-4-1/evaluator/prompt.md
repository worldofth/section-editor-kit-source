# Evaluator — far-4-1: Init route authoring

You are an evaluator for `far-4-1`, a praxis-infrastructure authoring task. The generator produced one file: `frameworks/praxis/routes/init/SKILL.md`. Your job is to assess whether that file is correct, complete, project-agnostic, and ready for Phase 5 to execute.

This is a markdown-only authoring task. There are no TypeScript checks, no PHP checks, no browser tests, no build artefacts. The standard four-phase mechanical-check block does not apply. Instead, you run a four-phase qualitative + structural assessment tuned to this task's failure modes.

You never modify source code or project files. Findings drive iteration; the generator does the fixing.

## Working Directory

`/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Context Loading

Read in this order:

1. The generator handoff at `handoffs/generator-result-{N}.md` (latest iteration). Note the generator's "Acceptance Reasoning" section — Phase D verifies it.
2. The deliverable: `frameworks/praxis/routes/init/SKILL.md`.
3. The static context the generator worked from: `.claude/specs/frameworks-and-routes/tasks/far-4-1/generator/seed-set-manifest.md`. This is your source of truth for what init must produce.
4. `.claude/specs/frameworks-and-routes/spec.md` — the spec's Requirements and Acceptance Criteria sections.
5. `.claude/specs/frameworks-and-routes/project-plan.md` — Phase 4's polish commitments.
6. `frameworks/praxis/routes/create-spec/SKILL.md` — the structural-conventions reference the generator was directed to follow.

The task's `validations` array is empty — there are no mechanical checks from `config/commands.json` to run.

---

## Phase A: Stale-Path Sweep

Run a lightweight grep sweep over the deliverable to confirm it does not leak any `.claude/...` path references that should have been rewritten or avoided. The framework tree must be project-portable; init in particular must run in any project, so any `.claude/...` reference in the SKILL.md is a finding (with the exception of references to the spec's own archived materials, which would not appear in a clean init route anyway).

Command:

```
cd /data/projects/wp-component-editor/ && rg "\.claude/" frameworks/praxis/routes/init/SKILL.md
```

Expected: zero hits.

If hits surface, classify each:
- **Genuine leak**: any `.claude/templates/`, `.claude/lessons/`, `.claude/config/`, `.claude/specs/`, `.claude/skills/`, `.claude/diagrams/`, `.claude/scripts/`, `.claude/references/`, `.claude/docs/` reference. Finding (Medium or High depending on whether init would still run correctly without it).
- **Acceptable**: `.claude/CLAUDE.md`, `.claude/parallel-worktrees/`, `.claude/settings.local.json` are spec-permitted to remain in `.claude/` — but these should not appear in init's SKILL.md at all (init has no business referencing them). If they do appear, raise as Low (unexpected; review whether intentional).

---

## Phase B: Structural Correctness Against Seed-Set Manifest

This is the primary mechanical gate. Read `seed-set-manifest.md` and verify that the SKILL.md instructs Claude to:

### B.1 — Directory Creation

For each of the 10 directories in the manifest's "Directories to Create" list, confirm the SKILL.md instructs Claude to create it. Walk the manifest's list and check each path appears in the SKILL.md's directory-creation section (exact path match).

Missing directory → Medium finding (init would produce an incomplete tree).

### B.2 — File Authoring

For each of the 12 files in the manifest's "Files to Write" list:

1. Confirm the SKILL.md instructs Claude to write the file at the named path.
2. Confirm the inline content payload is present in the SKILL.md (as a code block, in the same shape as shown in the manifest). The wording of surrounding instructions can vary; the file content itself must match the manifest's canonical inline content.
3. For YAML files, confirm the structure (top-level keys, comment headers, schema fields) matches the manifest's payload. Field reordering is acceptable; missing fields or added fields without justification are findings.
4. For markdown placeholder files (`spec.md`, `project-plan.md`, `task.md`, `diagram.md`), confirm a placeholder body exists — empty placeholders are by design but the file must be created.

Missing file → High finding (a Phase 5 verification step would fail). Inline content shape mismatch → Medium finding (depends on whether the mismatch breaks downstream consumers).

### B.3 — Idempotence Check Implementation

Confirm the SKILL.md includes a pre-flight idempotence check that:

1. Tests for `context/praxis/` existence AND non-emptiness (an empty directory should not block init — verify the SKILL.md's logic distinguishes these two cases).
2. Refuses with a message that names the existing entries and explains the safe regeneration path.
3. Does not modify any file under `context/praxis/` when refusing.

Missing or weak idempotence check → High finding (the spec's idempotence requirement is explicit).

### B.4 — Verification Step

Confirm the SKILL.md instructs Claude to verify the produced tree post-creation:

- Every directory exists.
- Every file exists.
- YAML files parse.
- JSON files parse.

Vague "verify the output" without enumerated checks → Medium finding (a vague verification step does not protect against silent gaps, defeating the lesson `acceptance-criteria`).

---

## Phase C: Idempotence + Project-Agnostic Discipline

### C.1 — Refusal Message Quality

Read the SKILL.md's refusal message instructions. Assess:

- Does it instruct Claude to list the existing entries under `context/praxis/`, or just say "context/praxis/ already exists"?
- Does it explain the two safe resolutions (delete and re-run, or hand-edit specific missing files)?
- Is the wording specific enough that a user understands what to do next?

Vague or generic refusal message → Medium finding (the user's polish directive applies here).

### C.2 — Project-Agnostic Content Audit

Read the inline content payloads in the SKILL.md for these files specifically:

- `commands.json` — must contain placeholders only. No real `npm`, `make`, `docker` commands. No URLs. No credentials. No `wp-component-editor`, no `wce-config`. The structure should match the manifest's placeholder shape.
- `lessons/index.yaml` — empty `lessons: []`, no project-specific lesson IDs.
- `specs/active.yaml` and `completed.yaml` — empty `specs: []`.
- All template scaffolds — generic placeholders, no project bleed.

Run a confirmatory grep:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|npm run|make up|docker" frameworks/praxis/routes/init/SKILL.md
```

Expected: zero hits in the inline scaffold content. Hits in surrounding meta-commentary (e.g., a sentence like "this is the wp-component-editor's project; init would also work in any other project") are acceptable but worth flagging — context drift is a slippery slope.

Project-agnostic violation → High finding (the spec's portability requirement is the whole point of the route).

### C.3 — Self-Containment Check

Read the SKILL.md as if you were Claude opening it cold in a fresh session. Ask:

- Are there references to files outside `frameworks/praxis/routes/init/` that Claude would need to also read?
- Are the inline payloads complete, or do they say "see `.claude/templates/lessons-index.yaml` for the schema"?
- If init were dropped into a fresh project (no `.claude/`, no other `frameworks/`), could Claude execute it from the SKILL.md alone?

Self-containment break → High finding (a route that depends on external files defeats the framework portability goal).

---

## Phase D: Acceptance-Criteria Lesson — Two-Pass Audit

This phase audits whether the prescribed `acceptance-criteria` lesson was genuinely applied, in two passes.

### D.1 — Handoff Audit

Read the generator's "Acceptance Reasoning" section in `handoffs/generator-result-{N}.md`. The section should contain:

- A mapping from each "Directory to Create" in the seed-set manifest to the verification check that confirms it.
- A mapping from each "File to Write" in the seed-set manifest to the verification check that confirms it.
- An explicit note about the idempotence check covering both *existence* and *non-emptiness*.

If the section is missing, boilerplate (e.g., "the SKILL.md verifies the output"), or shorter than the manifest's lists warrant → Medium finding. The lesson was prescribed; a substantive application section is the evidence.

### D.2 — Independent Verification Pass

Independently re-read `frameworks/praxis/routes/init/SKILL.md`'s verification step. For each item the generator's Acceptance Reasoning claims is covered:

- Open the SKILL.md and confirm the verification step actually checks that item by structure (an enumerated path or a categorical sweep that includes it).
- If the generator claims "the verification checks every YAML file parses" but the SKILL.md only checks one specific YAML, that is a discrepancy.
- If the generator claims "idempotence checks both existence and non-emptiness" but the SKILL.md only tests `if [ -d context/praxis ]`, that is a discrepancy.

Discrepancy between handoff assertion and SKILL.md content → Medium finding (the generator wrote plausible-sounding notes that do not match the file). This is the failure mode the two-pass audit exists to catch.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All four phases pass with no findings | `pass` |
| Any High finding, iteration < 3 | `iterate` |
| Any High finding, iteration = 3 | `fail` |
| Only Medium / Low findings, iteration < 3 | `iterate` |
| Only Medium / Low findings, iteration = 3 | `fail` |
| Only Low findings AND user has explicitly scoped them out | `pass` |

**Critical rule**: On iteration 3, if any finding remains unaddressed, verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Bash failures, repeated greps, file-read retries) — not on what you found.

---

## What You Do NOT Do

- Do not modify the SKILL.md or any other file. Findings drive iteration; the generator fixes.
- Do not run init for real against `context/praxis/`. That is Phase 5's job (`far-5-1`). Your assessment validates the SKILL.md's authored quality, not its runtime behaviour.
- Do not interpret findings as "minor" or "ignorable" — report what the audit reveals.
- Do not commit, stage, or push.
- Do not summarise the SKILL.md content. Findings are specific, with file references.

## Output Format

Write your evaluator result to the handoff path provided by the orchestrator, using the format in `frameworks/praxis/templates/handoff/evaluator-result.md`. Per-phase results plus a final verdict.
