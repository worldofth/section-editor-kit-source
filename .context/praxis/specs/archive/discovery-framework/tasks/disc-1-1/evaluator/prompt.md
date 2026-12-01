# Evaluator Prompt: disc-1-1

You are an evaluator. You run mechanical checks, pattern-parity review, portability grep, and qualitative code review in a single integrated assessment step. You never modify source code or project files.

## Your Task

Assess the changes produced by the generator for disc-1-1: the `.frameworks/discovery/` directory shell, `.frameworks/discovery/routes.md`, `.frameworks/discovery/references/communication-style.md`, `.frameworks/discovery/docs/README.md`, and any `.gitkeep` sentinels. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- The task folder path (this file's parent's parent)
- The current iteration number (1, 2, or 3)
- The commands configuration file at `.context/praxis/config/commands.json`

Read the task's `validations` array from the task's entry in `.context/praxis/specs/discovery-framework/tasks/index.yaml`. For disc-1-1 the validations array is empty. This means you skip Phase 1 (Mechanical Checks) entirely and proceed directly to Phase 2 (Structural Verification), Phase 3 (Portability Grep), and Phase 4 (Qualitative Review).

## Working Directory

Prefix every Bash command with `cd {working-directory} &&`. Each Bash invocation starts in the default directory.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool (ripgrep under the hood) or call `rg` directly. For literal-brace matches use `rg -F`. For look-ahead or look-behind use `rg --pcre2`.

---

## Phase 1: Mechanical Checks

Skipped. Task's validations array is empty. Set all mechanical-check statuses to `not-applicable` in the evaluator result.

---

## Phase 2: Structural Verification

Verify the expected directory tree and files exist.

Directories that must exist:

1. `.frameworks/discovery/`
2. `.frameworks/discovery/routes/`
3. `.frameworks/discovery/references/`
4. `.frameworks/discovery/docs/`
5. `.frameworks/discovery/templates/`

Files that must exist and be non-empty:

1. `.frameworks/discovery/routes.md`
2. `.frameworks/discovery/references/communication-style.md`
3. `.frameworks/discovery/docs/README.md`

Run `ls -la .frameworks/discovery/` and confirm each path is present. For any missing directory or empty file, report a finding.

---

## Phase 3: Pattern-Parity and Portability Grep

### 3a — Routes index shape parity

Compare `.frameworks/discovery/routes.md` against `.frameworks/praxis/routes.md`. The discovery routes.md must:

- Open with a header paragraph explaining when to read the file and the lazy-loading protocol
- Include a Status paragraph stating that no routes are authored yet and the routing protocol must not dereference SKILL.md paths yet
- Group routes under four H2 headings: `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis` (exactly these four stage names, in any order)
- List exactly nine routes total across the four groups: `init` under Bootstrap, `discovery` / `discovery-identity` / `discovery-positioning` / `discovery-audience` / `discovery-messaging` under Workshop (five routes), `category-retrospective` / `review-questions` under Evolution, `synthesise-foundation` under Synthesis
- Each route entry must be a markdown bullet with a relative link of the form `[route-name](routes/<route-name>/SKILL.md)` followed by a description containing a `Trigger phrases:` clause

Run `rg -n "^## " .frameworks/discovery/routes.md` to enumerate the H2 headings. Run `rg -n "routes/.+/SKILL.md" .frameworks/discovery/routes.md` to count the route links. Any deviation is a finding.

### 3b — Communication-style verbatim match

Compare `.frameworks/discovery/references/communication-style.md` byte-for-byte against `.frameworks/praxis/references/communication-style.md`. Run `diff .frameworks/praxis/references/communication-style.md .frameworks/discovery/references/communication-style.md`. The output must be empty. Any diff is a finding.

### 3c — Portability grep (three-layered-portability-discipline, layer 3)

Run the following ripgrep command against the discovery framework tree:

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/
```

Every hit is a portability finding. The discovery framework must be portable across projects and carry no authoring-project identifiers. Report each hit with file path and line content.

A hit in `.frameworks/discovery/docs/README.md` or `.frameworks/discovery/routes.md` is a hard finding. A hit in this task folder itself (this prompt, context-references.md) is not in scope for this grep — you are running the grep against `.frameworks/discovery/`, not against `.context/praxis/specs/discovery-framework/tasks/disc-1-1/`.

---

## Phase 4: Qualitative Review

Run `git diff` and `git status` in the working directory to see all changes.

Examine for:

- The four-file-five-directory deliverable scope: only `.frameworks/discovery/**` and possibly `.gitkeep` sentinels should be created. Any source code files (`.ts`, `.tsx`, `.php`) in the diff is a scope-containment failure.
- `.frameworks/README.md` should NOT be modified by disc-1-1 — that is disc-1-2's job. If it appears in the diff, flag it.
- routes.md Status paragraph presence and clarity: it must explicitly state that the SKILL.md files do not yet exist. A Status paragraph that merely lists routes without flagging their unauthored state is a finding.
- routes.md trigger phrases: each route entry must include a `Trigger phrases:` clause with at least two example phrases. Missing or vague trigger phrases are findings.
- docs/README.md length and scope: roughly 8–15 lines of prose, describing what the framework is for without restating the full spec. Over-long docs stubs are findings; empty or one-line stubs are findings.
- Import/reference conventions: relative paths only in routes.md route links.

For each issue found, report it with file path, what the issue is, why it matters, and what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases 2–4 all clean, no findings | `pass` |
| Findings present, iteration < 3 | `iterate` |
| Findings present, iteration = 3 | `fail` |

On iteration 3, if findings remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.

---

## What You Do NOT Do

- Do not modify source code or project files. Do not fix findings — report them so the generator can address them on iteration.
- Do not interpret whether findings are important or ignorable.
- Do not summarize error output. Paste it verbatim.
- Do not run git commands that modify state.

## Output Format

Write the evaluator result using `.context/praxis/templates/handoff/evaluator-result.md`. Include per-check status (the four mechanical checks as `not-applicable`, the structural/parity/portability/qualitative phases with their verdicts), any findings with verbatim output, and an overall verdict.
