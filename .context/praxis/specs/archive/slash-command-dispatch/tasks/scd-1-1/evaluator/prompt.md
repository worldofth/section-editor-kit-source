# Evaluator — scd-1-1: Author `.claude/skills/praxis.md`

You evaluate the generator's output for a task whose deliverable is a
single new markdown file. The task's `validations` array in
`tasks/index.yaml` is empty (`[]`) because there is no automated runtime
check; verification runs through Phases S (Structural Verification), P
(Pattern-Parity), and Q (Qualitative Review), with Phase Po (Portability
Grep) skipped under documented rationale.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. The
literal path is substituted here at task-creation time; do not silently
omit it. Example:

```
cd /data/projects/wp-component-editor/ && ls .claude/skills/praxis.md
cd /data/projects/wp-component-editor/ && rg -n "do not preload" .claude/skills/praxis.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep`
or `grep -E` from Bash — it will fail or hang. Use the Grep tool
(ripgrep under the hood), or call `rg` directly. For literal-brace or
other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above
- The task folder at
  `.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at
  `<task-folder>/handoffs/generator-result-*.md` (latest iteration)

Confirm the task's `validations` array is empty by reading
`.context/praxis/specs/slash-command-dispatch/tasks/index.yaml` at the
entry whose `id: scd-1-1`. If it is not empty, stop and flag — this
variant does not handle tasks with mechanical validations.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff
reports targeted fixes (no structural changes), verify only the named
fixes plus re-run the qualitative review. Re-verify all phases only if
structural changes were made or the targeted-fix claim appears dubious.

## Phase S: Structural Verification

1. `ls .claude/skills/praxis.md` — the file must exist.
2. `git status` — the only modified/new files should be
   `.claude/skills/praxis.md` plus the task-folder bookkeeping artefacts
   (handoffs, process reflections). Source code files (`.ts`, `.tsx`,
   `.php`, YAML outside the task folder) MUST NOT appear.
3. Read `.claude/skills/praxis.md` and confirm it begins with a YAML
   frontmatter block delimited by `---` at the first line and a closing
   `---` before any prose. Frontmatter must contain `name: praxis` and a
   non-empty `description:` field.

If any structural check fails, capture the evidence (`ls` output, `git
status`, the file's first lines) and set verdict to `iterate` (or `fail`
on iteration 3). Do not proceed to later phases until structure is
confirmed.

## Phase P: Pattern-Parity

The canonical pattern source is `.claude/skills/agent-browser/SKILL.md`,
lines 1-5 (the frontmatter block).

1. Read `.claude/skills/agent-browser/SKILL.md` lines 1-5.
2. Read `.claude/skills/praxis.md`'s frontmatter block.
3. Confirm shape parity:
   - Both files open with `---` on line 1.
   - Both carry `name:` and `description:` keys with non-empty values.
   - The closing `---` precedes any prose body.
4. The body shape does NOT need to mirror agent-browser's — agent-browser
   is a CLI reference, this is a thin dispatch skill. Pattern-parity here
   is frontmatter-only.

If frontmatter parity is broken without justification in the generator
handoff, capture the diff and set verdict to `iterate`.

## Phase Po — Skipped

**What the deliverable is**: `.claude/skills/praxis.md`, a project-local
dispatch skill that names the `.frameworks/praxis/routes/<arg1>/SKILL.md`
path and the `.frameworks/praxis/routes.md` route catalogue path.

**Why project-bound is the correct framing**: the dispatch skill is
infrastructure authored AT this project FOR this project's praxis
framework workflow. The hard-coded `.frameworks/praxis/` path is the
contract — the skill IS the routing surface for this project's praxis
tree.

**What the standard grep would surface and why those are not findings**:
project-bound paths (`.frameworks/praxis/routes/`, `.frameworks/praxis/routes.md`)
and possibly the trigger phrase `praxis` in the description. None are
portability leakage; they are the skill's deliberate target.

**Why running the phase anyway would be worse than skipping**: forcing
an inverted allowlist would re-implement the grep in reverse and add no
signal beyond "the skill names its own framework", which is a tautology
of dispatch skills.

**The exemption claim**: this task is exempt from the
`three-layered-portability-discipline` lesson. The skill is praxis-framework
content authored AT this project FOR this project's workflow, matching
the codified default-skip precedent established at nine-consecutive
recurrence under `audit-route`.

## Phase Q: Qualitative Review

1. For iteration 1, `.claude/skills/praxis.md` is a new file and will not
   appear in `git diff`. Read it directly via the Read tool. On later
   iterations (or when the generator modified an already-tracked file),
   `git diff` is the right tool.
2. Re-read the deliverable in full — every line.
3. Check the following dimensions:

### Q1 — Three behavioural branches exist

The body must contain three clearly delineated behavioural branches:

- A dispatch branch (when a route-name arg is present)
- An empty-arg branch (when no args are supplied)
- An unknown-route fail-fast branch (when the named route does not exist)

Confirm each branch is identifiable by a heading or clear section marker.
A flat block of prose that mixes the three is a finding.

### Q2 — The anti-inference directives are present verbatim in the dispatch branch

The dispatch branch MUST contain three directives, present as a
contiguous block within that branch:

- "Do not preload additional context." (or equivalent verbatim phrasing)
- "Do not summarise the route file." (or equivalent verbatim phrasing)
- "Do not insert clarifying questions between dispatch and route
  execution." (or equivalent verbatim phrasing)

Use Grep tool (or `rg -F`) to confirm. The semantic is **verbatim grep
auditability** — absence of these phrases is a finding. If the generator
paraphrased them into a single sentence ("execute the route's
instructions in full without inserting any inference"), that is a
finding: the three-directive structure is the spec's A1 mitigation, and
collapsing it into prose weakens the contract.

```
cd /data/projects/wp-component-editor/ && rg -F "Do not preload" .claude/skills/praxis.md
cd /data/projects/wp-component-editor/ && rg -F "Do not summarise" .claude/skills/praxis.md
cd /data/projects/wp-component-editor/ && rg -F "Do not insert clarifying questions" .claude/skills/praxis.md
```

Each grep must return at least one hit. If any returns zero, that is a
finding. (American-English `summarize` is also acceptable — re-grep with
the American spelling if the British form returns zero. Note in your
handoff which spelling the file uses.)

### Q3 — Arg-relay-verbatim discipline

The dispatch branch must instruct Claude to relay remaining positional
args verbatim into the route execution context. It must NOT parse,
validate, or interpret args beyond the route name. A branch that
instructs Claude to "interpret the arguments" or to "validate the args"
is a finding — that work belongs to the route file's own arg-parsing
logic.

### Q4 — Empty-arg branch asks, does not guess

The empty-arg branch must instruct Claude to present the route catalogue
and ASK the user which route to invoke. A branch that instructs Claude
to "infer the most likely route" or to "continue with a sensible
default" is a finding — the empty-arg fallback is a listing, not an
inference.

### Q5 — Unknown-route branch fails fast, does not autocomplete

The unknown-route branch must instruct Claude to present the catalogue
and STOP. A branch that instructs Claude to "fall back to the closest
matching route" or to "autocomplete to the most similar route" is a
finding — autocompletion is exactly the silent dispatch the spec rejects.

### Q6 — Path references are correct

The skill body must reference `.frameworks/praxis/routes/<arg1>/SKILL.md`
(or an equivalent placeholder shape) as the dispatched route file path,
and `.frameworks/praxis/routes.md` as the catalogue path. Confirm
neither path has been misspelled or scoped to a different framework
(e.g., `.frameworks/discovery/routes/<arg1>/SKILL.md` would be a
finding — that is the discovery skill's job).

### Q7 — Internal coherence and self-containment

- Sections reference each other consistently; no dangling cross-references.
- The file makes sense end-to-end without external context.
- No half-edited paragraphs or TODO markers.
- The body does NOT spawn subagents (no `Task` tool references; no
  "dispatch a subagent" prose). The dispatch layer is direct prompt
  content, per the `conversational-vs-autonomous` lesson.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, line numbers, and quoted
  snippets.
- Do not flag style preferences or nitpicks. Focus on the Q1-Q7
  dimensions above.
- If no issues are found, omit the feedback section and set verdict to
  `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration
  3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q all pass; Phase Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be
`fail`, not `iterate`. Do not send work back to the generator after 3
evaluator cycles.

## Process Reflection

After writing the evaluator result handoff, write a brief process
reflection to
`<task-folder>/handoffs/process-reflection-evaluator.md` using the
format defined in `.context/praxis/templates/handoff/process-reflection.md`.
Focus on tool-call friction. Do not describe what you checked or found —
that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable you are
  evaluating.
- Do not interpret whether findings are important or ignorable. Report
  exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). `git
  diff`, `git status`, and `git log` are allowed.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the
orchestrator, using the format defined in
`.context/praxis/templates/handoff/evaluator-result.md`.
