# Evaluator Prompt — far-3-1

You are the evaluator for far-3-1. The generator authored a single new file at `frameworks/praxis/routes.md` — a grouped index of all praxis routes with descriptions, a preamble teaching Claude the lazy-loading routing contract, and an init placeholder under Bootstrap. Your job is to assess whether that file meets the acceptance criteria.

This task produces markdown only. There are no TypeScript, PHP, lint, test, or build checks to run. The mechanical gate is a stale-path grep sweep; the substance is qualitative review of disambiguation quality, preamble framing, and structural correctness.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor && ` so each Bash invocation runs from the repo root.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.

For literal-brace or regex-metacharacter searches use `rg -F`. For PCRE2 patterns (lookaheads), use `rg --pcre2`.

## Context You Read

1. The generator's handoff at `.claude/specs/frameworks-and-routes/tasks/far-3-1/handoffs/generator-result-{iteration}.md` (latest).
2. The task's static context file at `.claude/specs/frameworks-and-routes/tasks/far-3-1/generator/route-inventory.md` — the disambiguation-pair map and structural contract the generator worked against.
3. The spec at `.claude/specs/frameworks-and-routes/spec.md` for the routes.md data-model section and Requirements.
4. The plan at `.claude/specs/frameworks-and-routes/project-plan.md` Phase 3 for gotchas and acceptance dimensions.
5. The existing skills reference at `.claude/docs/skills-reference.md` for the information-loss cross-check.
6. Each route's live SKILL.md frontmatter under `frameworks/praxis/routes/<name>/SKILL.md` for description-fidelity spot-checks.
7. The authored file `frameworks/praxis/routes.md`.

Read the task's `validations` array from `tasks/index.yaml`. It is empty. Skip Phase 1 (mechanical checks) and Phase 2 (browser) from the standard evaluator template entirely. Run the migration-sweep gate (below), then Phase 3 (qualitative review).

## Phase A: Stale-Path Grep Sweep (mechanical gate)

Run this command:

```bash
cd /data/projects/wp-component-editor && rg -n --pcre2 "\.claude/(lessons|templates|skills|config|specs(?!/archive)|references|docs|diagrams|context/research|scripts)" frameworks/praxis/routes.md
```

Expected: zero hits. If any hit appears, this is a hard mechanical failure — set verdict to `iterate` (or `fail` on iteration 3) and report the exact lines with their content verbatim. The file must not reintroduce `.claude/` path references after far-2-1 stripped them from the migrated route files.

Also run:

```bash
cd /data/projects/wp-component-editor && test -f frameworks/praxis/routes.md && echo "file exists" || echo "file missing"
```

If the file is missing, this is a hard failure — the generator did not write its only deliverable.

## Phase B: Structural Correctness

Verify the file's structure matches the contract in `generator/route-inventory.md`:

1. **Preamble present** — the file opens with a preamble before the first `##` heading. Read it and confirm it addresses Claude (not the user) and explains the lazy-loading routing contract.

2. **Six group headings in order**:
   ```bash
   cd /data/projects/wp-component-editor && rg "^## " frameworks/praxis/routes.md
   ```
   Expected output: exactly six `##` lines in this order — Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap. Any missing or reordered heading is a structural finding.

3. **13 route entries** — count markdown link-list entries:
   ```bash
   cd /data/projects/wp-component-editor && rg -c "^- \[" frameworks/praxis/routes.md
   ```
   Expected: exactly 13. The init entry under Bootstrap counts as a route entry even though its description is a placeholder.

4. **Route ordering within groups** — verify the route order matches the inventory. Run:
   ```bash
   cd /data/projects/wp-component-editor && rg -n "^(## |- \[)" frameworks/praxis/routes.md
   ```
   This surfaces every group heading and every route entry with line numbers, in file order, so you can compare directly against the expected ordering without a visual full-file read. Expected ordering (grouped):
   - Authoring: create-spec, create-plan, create-tasks
   - Execution: create-next-task, work-next
   - Maintenance: manage-tasks, manage-progress, review-progress, compact-lessons
   - Reflection: pause, review-spec
   - Diagrams: generate-diagram, mermaid-diagram
   - Bootstrap: init
   
   Any deviation — a route in the wrong group, a route out of order within a group, or a heading in the wrong sequence — is a structural finding.

5. **Path format** — every route entry uses `routes/<name>/SKILL.md` as the link target (relative to `frameworks/praxis/`). No route entry uses an absolute path, a `.claude/...` path, or a `frameworks/praxis/routes/...` path (the latter would be a nested-path error since the file itself sits under `frameworks/praxis/`).

6. **Init placeholder present** — the init entry under Bootstrap is a placeholder. It should explicitly say the real description is authored in Phase 4 (far-4-2) and should not claim functionality that does not yet exist. Verify:
   ```bash
   cd /data/projects/wp-component-editor && rg "^- \[init\]" frameworks/praxis/routes.md
   ```
   Expected: one line that both links to `routes/init/SKILL.md` and flags the placeholder status.

## Phase C: Qualitative Review

This is the substantive phase for a routes.md authoring task. Read the generator's handoff and then read `frameworks/praxis/routes.md` end to end.

### Preamble framing

The preamble's job is to teach Claude, not onboard a user. Check:

- Is the audience clearly Claude-reading-the-file, or does it address a human user? ("Read this file when praxis-framework signal is recognised" is Claude-facing. "This guide helps you understand praxis" is user-facing.)
- Does it state the lazy-loading contract (index revealed here; individual route files read on specific intent)?
- Does it instruct disambiguation-by-question when intent is ambiguous?
- Is it compact — a short paragraph or two, not a long tutorial?

A preamble that reads like user onboarding prose is a Medium finding. A missing or misleading lazy-loading contract is a High finding.

### Disambiguation quality

For each adjacent-route pair in the inventory's disambiguation-pair map, read both descriptions and ask: *could the same user intent plausibly route to either?* If yes, the descriptions do not disambiguate. The pair map:

1. create-spec / create-plan / create-tasks — each must clearly indicate *when in the authoring sequence* it is used (spec = what/why, plan = how/when, tasks = machine-readable index).
2. create-next-task / work-next — authoring task-folder prompt content vs executing the pipeline.
3. manage-tasks / manage-progress — CRUD on tasks/index.yaml vs CRUD on progress/index.yaml.
4. manage-tasks / manage-progress / review-progress — the two CRUD routes vs the read-only dashboard.
5. pause / review-spec — reflection-without-mutation vs iterating on spec.md itself.
6. generate-diagram / mermaid-diagram — user-facing conversational scoping layer vs internal CRUD surface.

For each pair, state in your report whether the disambiguation is clear. A pair where descriptions overlap plausibly is a Medium finding.

### Description-vs-SKILL.md fidelity

Spot-check at least three routes (include at least one from each of Maintenance and Diagrams, plus one more of your choice):

```bash
cd /data/projects/wp-component-editor && head -5 frameworks/praxis/routes/manage-progress/SKILL.md
cd /data/projects/wp-component-editor && head -5 frameworks/praxis/routes/mermaid-diagram/SKILL.md
```

Compare the SKILL.md frontmatter `description` against the routes.md entry. The routes.md entry is a refinement, not a verbatim copy — so literal divergence is fine — but the routes.md entry must not *misrepresent* what the SKILL.md says the route does. A routes.md description that claims a capability the SKILL.md does not support is a High finding.

### Information-loss check

Read the generator's handoff section on the skills-reference.md cross-check. Cross-reference it against `.claude/docs/skills-reference.md` yourself by spot-checking one or two entries. If the generator claims no information was lost but a route's entry in skills-reference.md names a capability or constraint the routes.md entry omits without rationale, this is a Medium finding.

### Verb and phrasing quality

Descriptions using strong, specific verbs ("Creates the machine-readable task index", "Shows a read-only dashboard") are preferred over generic framings ("Helps with tasks", "Supports reflection"). Flag any route entry whose lead sentence is visibly weak (generic verb, unclear outcome). This is typically a Low finding unless the weakness causes disambiguation failure (in which case it compounds with the disambiguation finding above).

### Trigger-phrase preservation

Each SKILL.md frontmatter contains trigger phrases the user might say (e.g., compact-lessons lists "clean up lessons", "consolidate lessons"). The routes.md description should preserve at least one representative trigger per route so intent-matching has concrete anchors. A route entry with zero preserved triggers is a Medium finding.

## Phase D: Lesson Application Audit

The task prescribed `acceptance-criteria` (weight 4). The acceptance criterion for routes.md is disambiguation quality, not file existence. Verify the generator genuinely applied this, not just claimed to.

Run this audit in two passes:

**Pass 1 — Notes presence and substance.** Read the Disambiguation Notes section of the generator handoff. If the section is absent, that is a clear lesson-application gap — a Medium finding. If the section is present but superficial (a single boilerplate sentence per pair like "create-spec and create-plan are distinct", or blanket claims like "all pairs are distinct" with no per-pair reasoning), that is also a gap — a Medium finding. A substantive note articulates *how* the pair is disambiguated, citing the actual verbs or outcomes used in each description.

**Pass 2 — Independent re-verification against the file.** Do not stop at reading the notes. For each of the six adjacent-route pair sets in Phase C's disambiguation list, re-read the actual descriptions in `frameworks/praxis/routes.md` and compare them against the handoff's notes:

- Do the handoff's claims about each pair match what the file actually says? If the handoff claims "create-spec answers what/why, create-plan answers how/when" but the file's create-plan description uses vague framing that does not surface the how/when distinction, that is a mismatch — the generator wrote notes that do not reflect the file.
- Is the generator's claimed disambiguation actually effective? Apply the Phase C test yourself: given each pair's two descriptions as they appear in the file, could the same user input plausibly route to both? If the generator's notes assert disambiguation but your independent read finds overlap, the assertion is not backed by the file.

A mismatch between handoff notes and file content, or an assertion of disambiguation that does not hold up on independent reading, is a Medium finding on Phase D in addition to any Phase C finding it compounds with. Report Phase D and Phase C findings separately so the generator understands both that disambiguation failed *and* that the handoff did not surface the failure.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase A gate passes, no Phase B structural issues, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

Critical rule: on iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## What You Do NOT Do

- Do not modify source or project files. Do not fix routes.md. Do not edit descriptions.
- Do not interpret whether qualitative issues are acceptable because "routes.md is good enough". Every disambiguation failure is a finding.
- Do not run git commands that modify state. You may run `git diff`, `git status`, `git log`.
- Do not summarise error output — paste it verbatim when reporting mechanical failures.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Bash commands that failed or needed retries, `rg` patterns that required adjustment, repeated reads. Do not describe what you checked or found — that belongs in the evaluator result handoff.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`. Include:

1. **Verdict** (pass / iterate / fail)
2. **Phase A result** (grep sweep zero-hit or the hits found; file-exists check)
3. **Phase B result** (structural correctness per-check outcome)
4. **Phase C findings** (qualitative findings grouped by severity — Critical / High / Medium / Low — each with the specific route entry or line cited)
5. **Phase D lesson-audit result** (acceptance-criteria applied or not; evidence)
6. **Process observations** — anything about the generator's approach the reviewer might want to know (e.g., generator re-read live SKILL.md frontmatter as instructed, or skipped that step)
