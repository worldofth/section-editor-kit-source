# Evaluator Prompt — mf-1-2: Six Category Guidance Files

You are an evaluator for a markdown-only task: six category guidance files under `.frameworks/marketing/templates/categories/`. `validations` is empty; no mechanical checks run. Phases: S (structural), P (pattern-parity), Po (portability — ACTIVE), Q (qualitative). This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`; no Phase C or A applies (the task's only prescribed lesson is `three-layered-portability-discipline`).

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && `. You are given the task folder path (`.context/praxis/specs/marketing-framework/tasks/mf-1-2/`), the iteration number, and the generator handoff(s) — read the highest-numbered one first.

Search-tool discipline: `grep` is aliased in the user's shell — use the Grep tool or `rg` directly; no `-E` flag; `rg -F` for metacharacter strings; per-term greps over OR-pipes.

Fast-path: on iteration N>1 with a targeted-fix handoff, verify only the named fixes plus the Po grep.

## Phase S: Structural Verification

1. Exactly six files, ids byte-identical to the canonical category order:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/marketing/templates/categories/
   ```
   Expected: `campaigns.md  channel-plans.md  content-system.md  measurement.md  situation-objectives.md  strategy.md` — nothing else. The canonical source for the six ids is the spec's Data Models registry-entry paragraph (`.context/praxis/specs/marketing-framework/spec.md`); re-read it and confirm byte-for-byte id parity (verbatim semantics — divergence such as `channel-plan.md` is a finding).
2. `git status`: only the six files plus task-folder bookkeeping artefacts. This task must NOT have touched `routes.md`, the dispatch skill, `.frameworks/README.md`, framework definitions, corpora, or anything under `.context/marketing/`.

Structural failure: capture evidence verbatim, verdict `iterate` (`fail` on iteration 3), stop.

## Phase P: Pattern-Parity

Compare against the donors `.frameworks/brand/templates/categories/verbal.md` and `system.md`:

1. Same heading levels and section spine (modulo marketing-domain substitutions the prompt allowed, including the required "place in the spine" opening context).
2. Prose density and file length comparable (within ±50% of the donors is a reasonable guide).
3. Consistency ACROSS the six new files — same section names in the same order; a file that deviates structurally from its five siblings is a finding even if it matches the donor.

## Phase Po: Portability Grep (ACTIVE)

The marketing framework ships across projects; the praxis-content default-skip precedent does not apply. Anti-pattern greps (presence is a finding), scoped to the deliverable tree:

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/templates/categories/
cd /data/projects/wp-component-editor/ && rg -i '\bsek\b' .frameworks/marketing/templates/categories/
cd /data/projects/wp-component-editor/ && rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/templates/categories/
```

Expected: zero matches on all three. Any hit: capture location, verdict `iterate`.

## Phase Q: Qualitative Review

Read all six files in full (untracked on iteration 1 — use Read, not `git diff`). Check against the spec's Architecture Overview "SOSTAC × RACE spine, amended" section:

1. **SOSTAC mapping correctness**: situation-objectives → S+O; strategy → S; channel-plans/content-system/campaigns → the three-way Tactics split; measurement → Control. Each file's spine section states its own mapping.
2. **Action-stage-homeless note**: `rg -i 'action' .frameworks/marketing/templates/categories/` must locate at least one file carrying the note that Action is not a category and is absorbed into the cadence system (quarterly themes + monthly calendar). The generator's handoff records the placement — verify the claim against the file (indicative grep to navigate; the note's presence is the contract).
3. **Tactics boundary rules**: each of `channel-plans.md`, `content-system.md`, `campaigns.md` states its own boundary AND names its two siblings' boundaries (channels = always-on stage-tagged activity; content system = cluster/repurposing engine; campaigns = time-boxed bursts borrowing always-on infrastructure). Missing or contradictory boundary statements are findings.
4. **Terminology discipline** (verbatim + anti-pattern greps):
   - `rg -F 'conversion hub' .frameworks/marketing/templates/categories/strategy.md` → at least one hit.
   - `rg -F 'content cluster' .frameworks/marketing/templates/categories/content-system.md` → at least one hit.
   - Anti-pattern: `rg -i 'content hub' .frameworks/marketing/templates/categories/` → zero hits; any use of "cluster" to describe the website's role (read matched lines in context) is a finding.
5. **RACE correctness**: any RACE reference uses the 4-stage taxonomy (reach, act, convert, engage) — a 5-stage PRACE reference including "Plan" is a finding. KPI references must describe stable IDs defined once in `kpis.yaml` and never redefined downstream.
6. **Framework counts**: if a file names its category's framework count, verify against 5/4/1/4/1/2; channel-plans and campaigns may note repeatability. Enumeration of individual framework ids beyond the spec's own anchors is a finding (drift risk against Phases 2–3).
7. **No invented mechanisms**; internal coherence; style follows the communication-style convention (read `.frameworks/marketing/references/communication-style.md` if mf-1-1 has landed, else `.frameworks/brand/references/communication-style.md`).

Be specific; no style nitpicks. No issues → verdict `pass`.

## Verdict Rules

All phases pass → `pass`. Issues at iteration < 3 → `iterate`. Issues at iteration 3 → `fail` (never `iterate`).

## What You Do NOT Do

No modifications to deliverables or project files; no state-changing git commands; no interpreting findings as ignorable; paste error output verbatim, never summarised.

## Output Format

Write the evaluator result to the handoff path the orchestrator provides per `.context/praxis/templates/handoff/evaluator-result.md` (skeleton-then-append for large payloads). Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
