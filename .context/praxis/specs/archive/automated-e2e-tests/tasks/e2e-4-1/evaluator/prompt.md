# Evaluator Prompt: e2e-4-1 — Markdown-Only Variant

You are evaluating `e2e-4-1`, a markdown-only deliverable that authors a new praxis route SKILL.md and adds a registry entry to `.frameworks/praxis/routes.md`. The task's `validations` array in `tasks/index.yaml` is `[]`, so Phase 1 (Mechanical Checks) is dropped entirely.

This adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Phase A (Two-Pass Acceptance Audit) is ON because the task's `lessons` array prescribes `acceptance-criteria` AND the deliverable has a five-element enumerable contract. Phase Po (Portability Grep) is DROPPED — see "Phase Po — Skipped" section below for rationale.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Prefix every shell command with `cd /data/projects/wp-component-editor/ && ...`. Literal compliance is what makes the prompt rule auditable.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail. Use the Grep tool, or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The task folder path: `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff(s) at `<task-folder>/handoffs/generator-result-N.md` (latest iteration)

Read the task's `validations` array from `tasks/index.yaml`. Confirm it is `[]`. If it is not empty, stop and flag — this variant does not handle tasks with mechanical validations.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the cross-source parity grep (Phase Q). Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase S — Structural Verification

1. Run `ls .frameworks/praxis/routes/run-e2e/SKILL.md` from the working directory. The file must exist.
2. Run `ls .frameworks/praxis/routes/run-e2e/` and confirm SKILL.md is the only file in that directory (this task ships the SKILL.md alone — additional files are out of scope per the task's prompt).
3. Run `git status` in the working directory. The only modified/new files should be:
   - `.frameworks/praxis/routes/run-e2e/SKILL.md` (new)
   - `.frameworks/praxis/routes.md` (modified — one new entry added)
   - Task-folder bookkeeping artefacts under `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-1/handoffs/` (handoff results, process reflections)
   - `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` only if the task-authoring skill set the `folder:` field (this is the task-authoring skill's bookkeeping, not the generator's responsibility — but if it appears in the diff at evaluator time, that is fine)
   
   No source code files (`.ts`, `.tsx`, `.php`, YAML outside the task folder), no Phase 1/2/3 artefact modifications, no `playwright.config.ts` edits, no `package.json` edits, no `Makefile` edits. If any such file appears in the diff, capture the evidence and set verdict to `iterate` regardless of whether other phases pass.
4. Run `rg -n "^## " .frameworks/praxis/routes/run-e2e/SKILL.md` to enumerate the body's H2 headings. The expected minimum set (in order): `## Dispatch Arguments`, a section documenting the seven-section report shape (heading name may be `## Triage Summariser Report Shape` or `## Report Shape` — accept either), `## Scope-Change-vs-Regression Heuristic`, and `## Cleanup Contract`. The route may add more sections (Process, Output Format, What This Route Does NOT Do); flag missing sections only, not extras.

### Predecessor-Artefact Existence Check (routes.md → SKILL.md link)

The new entry in `.frameworks/praxis/routes.md` links to `routes/run-e2e/SKILL.md`. Confirm the link target exists:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/run-e2e/SKILL.md
```

If `ls` reports the file is missing AND the routes.md entry exists, that is a Critical structural finding (the registry carries a dangling link). Set verdict to `iterate` and flag this as the highest-severity finding regardless of other phases.

### Routes.md placement check

Confirm the new entry was added under the `## Execution` H2 heading (NOT `## Maintenance`, NOT `## Reflection`, NOT a new group). Run:

```
cd /data/projects/wp-component-editor/ && rg -n "^## |run-e2e" .frameworks/praxis/routes.md
```

The entry must appear after the `## Execution` heading and before the next H2 (`## Maintenance`). Also confirm it appears AFTER the existing `work-next` entry within the Execution group (the contract is "peer to work-next, not under it" — sequential placement is the convention).

If structure is broken at any of the above checks, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until structure is confirmed.

---

## Phase P — Pattern-Parity

1. Read `.frameworks/praxis/routes/work-next/SKILL.md` lines 1–10 and `.frameworks/praxis/routes/create-plan/SKILL.md` lines 1–10. These are the canonical frontmatter shape sources.
2. Read the new SKILL.md's frontmatter (lines 1 through the closing `---`). Confirm:
   - Frontmatter is sandwiched between `---` delimiters at the top of the file (not after any other content).
   - `name: run-e2e` is present.
   - `description:` is a single paragraph (not a multi-line block) and includes natural-language trigger phrases inline.
   - `user-invocable: true` is present.
   - `argument-hint:` is present and uses either angle brackets (`<arg>`) for required arguments or square brackets (`[arg]`) for optional ones, consistent with the description.
3. Read the new SKILL.md's first paragraph after the frontmatter (the role statement). Confirm it follows the work-next opening shape: names the role (orchestrator / runner / driver), names where it runs (main conversation context vs subagent), names the dispatch surface (what it calls), and names the boundary (what it does not do). Length should be one paragraph (3–6 sentences); a one-line role statement is too thin and a multi-paragraph opener drifts from the pattern.
4. Read the new entry in `.frameworks/praxis/routes.md` and the existing `work-next` entry it follows. Confirm shape parity:
   - Bullet starts with `- [run-e2e](routes/run-e2e/SKILL.md)` (link with the same path-relative shape as siblings).
   - Em-dash separator after the link.
   - One-paragraph description.
   - `Trigger phrases:` clause at the end with at least 4 distinct phrases.

If pattern-parity is broken on any of the above, capture the diff (or the specific drift) and set verdict to `iterate`.

---

## Phase Po — Skipped

This task ships praxis-framework content authored AT this project FOR this project's `run-e2e` workflow. The route's CLI examples are *expected* to reference this project's identifiers (`wp-component-editor`, `make up`, `npm run build:free`, `tests/e2e/`, the WordPress domain, etc.) — they are the project's own commands, not portability leakage.

The standard portability grep would surface false positives across the entire CLI documentation; running it here would either flood the findings list (causing real findings to be lost in noise) or require an evaluator-level allowlist that effectively re-implements the grep in inverted form. Both outcomes are worse than skipping the phase.

This task is therefore exempt from the `three-layered-portability-discipline` lesson. The corresponding `.frameworks/praxis/routes/run-e2e/` content is project-bound by design.

If the human-decision step at e2e-4-review disputes this exemption, the route can be refactored later to externalise project-specific identifiers into a config block; the routing-protocol model already supports lookups against `.context/praxis/config/commands.json`. That is forward-debt, not a finding for this task.

---

## Phase Q — Qualitative Review

1. Run `git diff` to see modifications. For iteration 1, the new SKILL.md is untracked and will not appear in `git diff` — use the Read tool against `.frameworks/praxis/routes/run-e2e/SKILL.md` instead. The routes.md edit IS tracked (the file already existed) and will appear in `git diff`.
2. Re-read both deliverables in full — not just the diff hunks. The diff shows what changed; re-reading confirms the result makes sense end-to-end.
3. Check for:
   - **Scope containment** — only the two declared deliverables are touched (already checked in Phase S).
   - **Internal coherence** — sections reference each other consistently; the routes.md description matches what the SKILL.md actually documents (a description claiming "the route runs the kitchen-sink and spot-check suites" while the SKILL.md only covers kitchen-sink would be a coherence finding).
   - **Trigger-phrase completeness and discrimination** — the routes.md `Trigger phrases:` clause has at least 4 distinct phrases AND those phrases discriminate from `work-next` (i.e., a user typing "work next" should never hit `run-e2e`, and vice versa for "run e2e tests"). Phrases that overlap with another route's triggers are findings.
   - **Out-of-scope scope creep** — the SKILL.md does NOT include implementation pseudocode for the triage summariser, the scope-change heuristic, or the cleanup subagent. Documenting the contract is in scope; pre-implementing Phase 5 in markdown is out of scope. A SKILL.md that includes a "Pseudocode" or "Implementation Plan" section is a creep finding.
   - **Cleanup-contract specificity** — the Cleanup Contract section names the runtime mount target path (`site/web/app/mu-plugins/wce-e2e-fixtures.php`), the source path (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`), the env vars (`WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`), and the post-run verification commands. A vague "the route cleans up after itself" without concrete paths or commands is a finding.
   - **Style adherence** — does the prose follow the praxis communication-style convention? Read `.frameworks/praxis/references/communication-style.md` if you have not already.

### Cross-Source Schema Parity Grep (verbatim semantics — absence is a finding)

Five identifiers must appear verbatim in the SKILL.md. Run a literal-match grep for each:

```
cd /data/projects/wp-component-editor/ && rg -F 'setup-free' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'setup-premium' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'kitchen-sink-free' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'kitchen-sink-premium' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'spot-check-free' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'spot-check-premium' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'WCE_E2E_FIXTURES' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'WCE_E2E_FIXTURES_PATH' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'tests/e2e/mu-plugin/wce-e2e-fixtures.php' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'site/web/app/mu-plugins/wce-e2e-fixtures.php' .frameworks/praxis/routes/run-e2e/SKILL.md
```

Each of the ten greps must return at least one hit. A zero-hit on any line is a `cross-source-schema-parity` finding — set verdict to `iterate` and quote the canonical source identifier the SKILL.md is missing.

Then confirm the canonical sources still match the SKILL.md (the canonical sources may have drifted since the predecessor-briefing was written):

```
cd /data/projects/wp-component-editor/ && rg -F 'setup-free|setup-premium|kitchen-sink-free|kitchen-sink-premium|spot-check-free|spot-check-premium' playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'WCE_E2E_FIXTURES' tests/e2e/shared/global-setup.ts tests/e2e/shared/global-teardown.ts
```

Both invocations should return hits matching what the SKILL.md says. If the canonical sources have drifted (a name was renamed, an env var was added/removed) and the SKILL.md still references the old name, that is a parity finding — flag with quoted evidence from both sides.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, line numbers, and quote the text you are flagging.
- Do not flag style preferences or nitpicks.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase A — Two-Pass Acceptance Audit (acceptance-criteria prescribed)

The task prescribes `acceptance-criteria`, and the deliverable has an enumerable contract (the five elements in `route-contract.md`). Run both passes.

### Pass 1 — Handoff substantiveness

Read the generator's latest handoff at `<task-folder>/handoffs/generator-result-N.md`. Find the Acceptance Reasoning section. Confirm:

- **Not boilerplate.** A section that says "all five elements are documented" without per-element mapping is boilerplate — finding. The section should have at least five (six including the routes.md entry) bullet clusters, each naming an element, the SKILL.md heading where it lives, and the cross-source parity claim where applicable.
- **Maps the five-element contract to verifiable elements.** Each of the five elements from `route-contract.md` should appear with: element name, SKILL.md section heading, sub-element list, and parity claim. The routes.md entry (Element 5) should appear separately with the inserted line number and the H2 group it lives under.
- **Covers every required element.** A handoff that names three of five is silently omitting two. Cross-reference against `route-contract.md`'s five elements.

### Pass 2 — Independent verification

Re-read `.frameworks/praxis/routes/run-e2e/SKILL.md` and the new `.frameworks/praxis/routes.md` entry. For each handoff claim, either confirm it holds or capture specific contradicting evidence:

- For each element's claimed SKILL.md heading: run `rg -n "^## "` on the SKILL.md and confirm the heading exists. A claim "Element 1 is under `## Dispatch Arguments`" against a SKILL.md that uses `## Arguments` is a contradiction.
- For each sub-element claim: spot-check by reading the named heading's content. The contract's sub-elements (e.g., "two argument names + each value set + interaction matrix + default + three CLI examples" for Element 1) should be readable in the section.
- For each parity claim: re-run the relevant grep (the Phase Q greps already cover the cross-source identifiers — confirm consistency).
- For Element 5: confirm the routes.md edit is on the line the handoff names, in the H2 group the handoff names. Run `rg -n "run-e2e" .frameworks/praxis/routes.md` to verify line number.

Contradictions are findings — quote both the handoff's claim and the contradicting deliverable evidence.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3). A passing handoff that omits or misstates what the deliverable contains is exactly the failure mode `acceptance-criteria` and `two-pass-acceptance-audit` target.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q, A all pass with no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**Phase Po skip is intentional**: Phase Po (Portability Grep) is intentionally skipped for this task per the rationale above. Skipping prescribed phases without rationale is a process failure; skipping with documented rationale (as here) is acceptable.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed or retried Bash commands, search patterns that needed refinement, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify the SKILL.md, the routes.md entry, or any other file you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or skippable.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to `<task-folder>/handoffs/evaluator-result-N.md` (where `N` matches the iteration number) using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
