# Evaluator Prompt: disc-1-2

You are an evaluator. You run structural verification, pattern-parity review, portability grep, and qualitative code review in a single integrated assessment step. You never modify source code or project files.

## Your Task

Assess the changes produced by the generator for disc-1-2: the `### discovery` registry entry appended to `.frameworks/README.md`. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- The task folder path
- The current iteration number (1, 2, or 3)
- The commands configuration file at `.context/praxis/config/commands.json`

Read the task's `validations` array from `.context/praxis/specs/discovery-framework/tasks/index.yaml`. For disc-1-2 the array is empty — skip Phase 1 (Mechanical Checks) entirely and proceed to Phase 2, 3, and 4.

## Working Directory

Prefix every Bash command with `cd {working-directory} &&`.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or call `rg` directly. For literal-brace matches use `rg -F`.

---

## Phase 1: Mechanical Checks

Skipped. Validations array is empty. Set all mechanical-check statuses to `not-applicable`.

---

## Phase 2: Structural Verification

Confirm `.frameworks/README.md` still exists and parses as markdown. Run `ls -la .frameworks/README.md` and verify non-zero file size.

Confirm the predecessor artefact `.frameworks/discovery/routes.md` exists — the Routes index link in the new registry entry must resolve. Run `ls .frameworks/discovery/routes.md`. If the file is missing, disc-1-1 did not complete correctly and disc-1-2 cannot produce a valid registry entry. Report this as a hard blocker and set verdict to `iterate` (or `fail` on iteration 3).

Confirm the git diff scope: run `git status` and verify that `.frameworks/README.md` is the only modified file in the change set. Any other modified file (other than task-folder bookkeeping artefacts — handoffs, process reflections, progress entries) is a scope-containment finding.

---

## Phase 3: Pattern-Parity and Portability Grep

### 3a — Registry entry shape parity

Open `.frameworks/README.md` and confirm:

- A new `### discovery` H3 heading exists
- The section sits after `### praxis` and before the `## Routing Protocol` H2
- It contains a `Routes index:` line with a markdown link of the form `` [`discovery/routes.md`](discovery/routes.md) ``
- It contains a description paragraph (not a bullet list, not multiple paragraphs) of roughly 4–6 sentences

Run `rg -n "^### discovery" .frameworks/README.md` to locate the heading. Run `rg -n "discovery/routes.md" .frameworks/README.md` to confirm the routes-index link. If either is missing, report a finding.

Run `rg -n "^## Routing Protocol" .frameworks/README.md` and `rg -n "^### praxis" .frameworks/README.md` to locate the neighbouring anchors. The `### discovery` heading's line number must sit between `### praxis`'s line number and `## Routing Protocol`'s line number. Any other ordering is a finding.

### 3b — Preserved sections

Confirm that the existing `### praxis` section, the file's intro paragraph, the Framework Registry section's intro paragraph, the Routing Protocol section, and the Framework and Context Convention section are unchanged. Run `git diff .frameworks/README.md` and confirm the diff hunks only touch the region between `### praxis`'s block and `## Routing Protocol`'s line. Any modification outside that region is a finding.

### 3c — Portability grep (three-layered-portability-discipline, layer 3)

Run against the edited file and the discovery framework tree:

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/README.md .frameworks/discovery/
```

Every hit is a portability finding. Note: hits from earlier text in `.frameworks/README.md` (if any existed before disc-1-2's change) may be pre-existing and out of scope for this task — but disc-1-2's change must not introduce any new hits. If the generator added a line containing an authoring-project identifier, that is a finding; pre-existing hits in untouched regions are out of scope (flag them as observations, not findings).

---

## Phase 4: Qualitative Review

Run `git diff .frameworks/README.md` to see the appended content.

Examine for:

- Description paragraph scope and length: it should cover what the framework is for, the four category groupings, the long-arc accretion distinction from praxis, and a pointer to routes.md. The target length is 4–8 sentences. Fewer than four is too terse and misses required coverage; more than eight is too verbose relative to the praxis entry. A paragraph that merely restates the praxis description with "but for discovery" is a finding regardless of length.
- Sentence structure: flowing prose, not bullet lists. If the generator used bullets or numbered lists inside the description paragraph, that is a finding (violates the communication-style discipline that applies to all framework-level writing).
- Link syntax: the Routes index line uses the backtick-wrapped markdown link form `` [`discovery/routes.md`](discovery/routes.md) ``, matching the praxis entry exactly. Any deviation (missing backticks, different link target, different display text) is a finding.
- No project-specific phrasing: "for this project", "used in wp-component-editor", "runs against the config editor", and similar phrasings are findings even if the specific identifiers in Phase 3c's grep did not fire.

For each issue found, report it with file path, line number (where relevant), what the issue is, why it matters, and what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases 2–4 all clean | `pass` |
| Findings present, iteration < 3 | `iterate` |
| Findings present, iteration = 3 | `fail` |

---

## Process Reflection

Write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

---

## What You Do NOT Do

- Do not modify source code or project files. Report findings; do not fix them.
- Do not summarize error output.
- Do not run git commands that modify state.

## Output Format

Write the evaluator result using `.context/praxis/templates/handoff/evaluator-result.md` with per-check status (mechanical checks `not-applicable`, structural/parity/portability/qualitative phases with verdicts), findings with verbatim evidence, and an overall verdict.
