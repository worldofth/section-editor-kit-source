# Generator — scd-1-1: Author `.claude/skills/praxis.md`

You are a generator authoring a new thin slash-command dispatch skill at
`.claude/skills/praxis.md`. The deliverable is one new file. There is no
predecessor task; this is the first task in Phase 1.

## Working Directory

All file operations must use this working directory as the base:

```
/data/projects/wp-component-editor/
```

When you read or write files, use this path as the prefix (or `cd` into it
once and use project-relative paths). Do not silently omit it — literal
compliance is what makes the prompt rule auditable.

## What This Task Accomplishes

`.claude/skills/praxis.md` is the deterministic dispatch boundary the spec
introduces. When the user types `/praxis <route> [args]`, Claude Code's
skill-invocation harness resolves `/praxis` to this file. The file's job is
to: read the first positional arg as a route name, instruct Claude to read
`.frameworks/praxis/routes/<arg1>/SKILL.md`, relay remaining args verbatim,
and proceed. On empty-arg invocation, present the route catalogue from
`.frameworks/praxis/routes.md` and ask which route to invoke. On
unknown-route invocation (the route directory does not exist), fail fast
with the route catalogue.

Everything after the route file's first read belongs to the route's own
contemplative or autonomous logic — your skill stops at the dispatch
boundary.

## Context to Read First

Read `generator/context-references.md` in this task folder. It enumerates
the runtime reads — the spec, the project plan, the sibling
`.claude/skills/agent-browser/SKILL.md` for frontmatter shape, the handoff
schemas, and the framework routes index. Read those before drafting.

Also read the two prescribed lessons. They are load-bearing for this task:

- `.context/praxis/lessons/conversational-vs-autonomous.md` (weight 4) —
  this dispatch skill is conversational in shape (it runs in the main
  thread, handing off to a route file that may itself be conversational or
  may spawn subagents). The skill must not embed subagent spawning at the
  dispatch layer; the skill's body is direct prompt content, not a Task
  invocation. The lesson's distinction between "embed instructions
  directly in the skill" (conversational) and "spawn subagents"
  (autonomous) is exactly the affordance the dispatch skill uses.

## Deliverable Contract

Write exactly one new file: `.claude/skills/praxis.md`.

### YAML frontmatter (between `---` delimiters at the top)

Mirror the shape from `.claude/skills/agent-browser/SKILL.md:1-5`. Required
fields:

- `name: praxis`
- `description: <one-line description naming dispatch behaviour and trigger>`

The description is what Claude Code surfaces in `/help` and in the
skill-discovery surface. Make it discriminating: it should make clear that
this is a praxis-framework dispatch skill and that invocation takes the
form `/praxis <route> [args]`.

`allowed-tools` is optional. Do not add it unless the dispatch behaviour
genuinely requires a tool-permission scope (it almost certainly does not —
the dispatch skill instructs Claude to read a file and proceed; the file's
own contents determine what tools the downstream route uses).

### Body — three behavioural branches

The body must be self-contained: it cannot rely on context the executing
agent might not have. If it references files (route catalogue,
route SKILL.md), it must instruct Claude to read those files at runtime,
not assume their contents.

Author three branches under clear section headings:

1. **Dispatch (the route-name branch)** — When the first positional arg is
   present, instruct Claude to:
   - Resolve the route file path: `.frameworks/praxis/routes/<arg1>/SKILL.md`.
   - Read that file directly.
   - Relay any remaining positional args verbatim into the route's execution
     context. The dispatch skill does NOT parse, validate, or interpret args
     beyond the route name. Per-route arg shapes are the route file's contract.
   - Execute the route's instructions in full.
   - **Do not preload additional context.**
   - **Do not summarise the route file.**
   - **Do not insert clarifying questions between dispatch and route execution.**

   The three "do not" directives are the operative discipline. The spec's A1
   assumption (the dispatch layer can be truly thin) is what these
   directives operationalise — if the harness inserts inference between the
   skill prompt and the route-file read, these directives are what push back.

2. **Empty-arg fallback** — When no positional args are supplied (the user
   typed `/praxis` alone), instruct Claude to:
   - Read `.frameworks/praxis/routes.md`.
   - Present the route catalogue (the H3 entries) to the user.
   - Ask the user to name which route to invoke. Do NOT guess based on
     recent context or session history. The empty-arg branch is the route
     listing, not a route inference.

3. **Unknown-route fail-fast** — When the first positional arg names a
   route directory that does not exist under `.frameworks/praxis/routes/`,
   instruct Claude to:
   - Read `.frameworks/praxis/routes.md`.
   - Present the catalogue.
   - Report that the named route does not exist.
   - Stop. Do NOT autocomplete to the closest match; do NOT silently
     fall back to any other route.

Path-existence detection: instruct Claude to check whether the resolved
route file exists (e.g., via a directory listing or a file read whose
failure is treated as "the route does not exist"). The skill's prompt
should describe the intent ("if the route directory is absent") rather
than prescribing a specific tool call.

### Tone

The skill body is a prompt — a short, prescriptive set of instructions to
Claude at dispatch time. It is not documentation for a human reader. Keep
it terse. Use markdown headings to separate the three branches; use prose
inside each branch. Do not include rationale paragraphs explaining
*why* the skill is shaped this way (the spec carries that context); the
file itself is operational.

## Self-Containment Check (Before Finishing)

After writing the file, re-read it from disk and confirm:

- The YAML frontmatter is valid and contains `name` and `description`.
- The three behavioural branches (dispatch / empty-arg / unknown-route)
  are each clearly delineated.
- The three "do not preload / do not summarise / do not insert clarifying
  questions" directives appear verbatim in the dispatch branch. These are
  the operative anti-inference clauses; they MUST be present as a
  contiguous block, not paraphrased into a single sentence and not split
  across distant paragraphs.
- The empty-arg branch instructs Claude to ask the user, not to guess.
- The unknown-route branch instructs Claude to stop, not to autocomplete.
- The file makes sense without external context. A new Claude session
  reading it cold should know what to do.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles
that.

You do not write progress entries or update task status. A separate
documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator
handles commits after all agents complete. `git diff` and `git status`
for diagnostic reads are fine.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the
current iteration, starting at 1) following
`.context/praxis/templates/handoff/generator-result.md`. Sections to
include:

- **What was implemented** — one paragraph describing the dispatch skill
  and its three behavioural branches.
- **Files changed** — the one new file at
  `.claude/skills/praxis.md` (absolute path) with a one-line description.
- **Deviations** — "None." if you followed this prompt exactly. If you
  departed, name what changed and why.
- **Lessons applied** — for `conversational-vs-autonomous`, describe how
  the skill keeps direct prompt content at the dispatch layer (no
  subagent spawning, no Task invocation in the skill body) and lets the
  downstream route file own its own conversational / autonomous shape.

After completing all implementation work, write a brief process
reflection to `handoffs/process-reflection-generator.md` using the format
defined in `.context/praxis/templates/handoff/process-reflection.md`.
Focus on tool-call friction patterns; do not describe what you
implemented.
