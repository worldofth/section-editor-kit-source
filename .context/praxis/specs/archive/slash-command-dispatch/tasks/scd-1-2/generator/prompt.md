# Generator — scd-1-2: Author `.claude/skills/discovery.md`

You are a generator authoring a new thin slash-command dispatch skill at
`.claude/skills/discovery.md`. The deliverable is one new file. scd-1-2
is the second task in Phase 1; the first task (scd-1-1) authored
`.claude/skills/praxis.md`. The two skills are a cross-source pair and
must be byte-symmetric except for the framework name and route paths.

## Working Directory

All file operations must use this working directory as the base:

```
/data/projects/wp-component-editor/
```

When you read or write files, use this path as the prefix (or `cd` into
it once and use project-relative paths).

## What This Task Accomplishes

`.claude/skills/discovery.md` is the deterministic dispatch boundary for
the discovery framework, sibling to `.claude/skills/praxis.md`. When the
user types `/discovery <route> [args]`, Claude Code's skill-invocation
harness resolves `/discovery` to this file. The file's job is to: read
the first positional arg as a route name, instruct Claude to read
`.frameworks/discovery/routes/<arg1>/SKILL.md`, relay remaining args
verbatim, and proceed. On empty-arg invocation, present the route
catalogue from `.frameworks/discovery/routes.md`. On unknown-route
invocation, fail fast with the catalogue.

Discovery's routes carry varied arg shapes (`init` with no args,
`discovery` with optional subject-id, category sessions with
`<subject-id> [framework-id]`, `category-retrospective` with
`<subject-id> <category>`, `review-questions` with `<operation>
<framework-id> [question-id]`, `synthesise-foundation` with
`<subject-id>`). The dispatch skill stays ARG-AGNOSTIC — it relays
remaining positional args verbatim and leaves arg parsing to the route
file. The relay-verbatim discipline is what protects the spec's A3
assumption.

## Context to Read First

Read `generator/context-references.md` in this task folder. It enumerates
the runtime reads, including the LOAD-BEARING predecessor reads — scd-1-1's
generator-result handoff and the live `.claude/skills/praxis.md` file.
Read those before drafting; the live file is authoritative if it has
drifted from this prompt's description.

Also read the two prescribed lessons. Both are load-bearing for this
task:

- `.context/praxis/lessons/conversational-vs-autonomous.md` (weight 4) —
  same discipline as scd-1-1: the dispatch skill is direct prompt content,
  no subagent spawning at the dispatch layer.
- `.context/praxis/lessons/handoff-runtime-read.md` (weight 5) — exactly
  the discipline this task applies. scd-1-1's content may have drifted
  between when this prompt was authored and when you run; the only
  reliable source is the live file at runtime. The lesson's
  "predecessor's output established an authoring convention the briefing
  failed to encode" clause is in play here — read scd-1-1's deliverable
  for the convention, not this prompt's paraphrase.

## Predecessor Output (scd-1-1)

scd-1-1 authored `.claude/skills/praxis.md`. Before drafting, runtime-read:

1. **`.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/handoffs/index.yaml`**
   to identify the latest passing iteration of scd-1-1's generator-result
   handoff.
2. **`.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/handoffs/generator-result-N.md`**
   (the latest passing iteration) — tells you what scd-1-1 actually
   produced, including any deviations from the original plan.
3. **`.claude/skills/praxis.md`** — the live file. This is your canonical
   schema reference.

**The live file wins.** If `generator-result-N.md` claims one shape but
`.claude/skills/praxis.md` carries another, the live file is
authoritative. Note the divergence in your handoff.

**The two skills are a cross-source pair (cross-source-schema-parity,
weight 5).** They must be byte-symmetric except for the named
substitutions:

| Substitution | praxis.md value | discovery.md value |
|---|---|---|
| Framework name | `praxis` | `discovery` |
| Frontmatter `name` field | `praxis` | `discovery` |
| Route file path | `.frameworks/praxis/routes/<arg1>/SKILL.md` | `.frameworks/discovery/routes/<arg1>/SKILL.md` |
| Route catalogue path | `.frameworks/praxis/routes.md` | `.frameworks/discovery/routes.md` |
| `description` framework reference | "praxis framework" | "discovery framework" |

The description's wording may differ in framing (the discovery skill's
description should make clear it dispatches the discovery framework's
routes) but the SHAPE — "one-line description naming dispatch behaviour
and the `/discovery <route> [args]` invocation form" — must match.

Anything outside this substitution table that differs between the two
files is a parity violation and a finding at evaluator time. The three
behavioural branches, the three anti-inference directives, the
arg-relay-verbatim discipline, the empty-arg-asks-not-guesses
discipline, the unknown-route-fails-fast discipline — all must be present
verbatim in the same structure as `.claude/skills/praxis.md`.

## Deliverable Contract

Write exactly one new file: `.claude/skills/discovery.md`.

The contract mirrors scd-1-1's deliverable. Read
`.claude/skills/praxis.md` at runtime as the canonical structure
reference and apply the substitution table above. Specifically:

### YAML frontmatter

Mirror the frontmatter shape from `.claude/skills/praxis.md`.

- `name: discovery`
- `description: <one-line description naming dispatch behaviour and the
  /discovery <route> [args] invocation form, mirroring praxis.md's
  description shape>`

`allowed-tools` follows scd-1-1's lead — present only if scd-1-1
included it; otherwise omit.

### Body — three behavioural branches

The body must contain the three branches in the same order and structure
as `.claude/skills/praxis.md`:

1. **Dispatch (the route-name branch)** — When the first positional arg
   is present, instruct Claude to:
   - Resolve the route file path:
     `.frameworks/discovery/routes/<arg1>/SKILL.md`.
   - Read that file directly.
   - Relay any remaining positional args verbatim into the route's
     execution context. The dispatch skill does NOT parse, validate, or
     interpret args beyond the route name. Discovery's per-route arg
     shapes (init no-args, subject-id, subject-id + framework-id,
     subject-id + category, operation + framework-id + question-id) are
     the route files' contracts.
   - Execute the route's instructions in full.
   - **Do not preload additional context.**
   - **Do not summarise the route file.**
   - **Do not insert clarifying questions between dispatch and route
     execution.**

   The three "do not" directives are the operative discipline and MUST
   appear verbatim. Cross-source-parity contract: the directives in
   `.claude/skills/discovery.md` must match the directives in
   `.claude/skills/praxis.md` byte-for-byte. If `praxis.md` uses
   "summarize" and you use "summarise" (or vice versa), that is a parity
   violation.

2. **Empty-arg fallback** — When no positional args are supplied,
   instruct Claude to:
   - Read `.frameworks/discovery/routes.md`.
   - Present the route catalogue (the H3 entries) to the user.
   - Ask the user to name which route to invoke. Do NOT guess.

3. **Unknown-route fail-fast** — When the first positional arg names a
   route directory that does not exist under
   `.frameworks/discovery/routes/`, instruct Claude to:
   - Read `.frameworks/discovery/routes.md`.
   - Present the catalogue.
   - Report that the named route does not exist.
   - Stop. Do NOT autocomplete.

### Tone

Match the tone scd-1-1 established. The body is a prompt to Claude at
dispatch time — terse, prescriptive, no rationale paragraphs about why
the skill is shaped this way.

## Cross-Source Schema Parity — Three-Layer Discipline

The `cross-source-schema-parity` lesson (weight 5) prescribes three
independent layers. This task realises them as:

- **Layer 1 (prompt directive)**: the substitution table above, plus
  the verbatim Q2 directive check at evaluator time.
- **Layer 2 (predecessor-briefing via runtime read)**: the live
  `.claude/skills/praxis.md` file is the canonical source. You draft
  against the live file, not against this prompt's paraphrase. The
  "live files win" override is in effect.
- **Layer 3 (Acceptance Reasoning enumeration)**: your
  `generator-result-N.md` must include an Acceptance Reasoning section
  that enumerates the cross-source parity claims by item: same
  frontmatter shape (with substitutions applied), same three
  behavioural branches in the same order, same three anti-inference
  directives present verbatim, same arg-relay discipline, same
  empty-arg asks-not-guesses discipline, same unknown-route
  fails-fast discipline.

The evaluator's confirmatory diff is the structural backstop.

## Self-Containment Check (Before Finishing)

After writing the file, re-read it from disk and confirm:

- The YAML frontmatter contains `name: discovery` and a non-empty
  `description:`.
- The three behavioural branches (dispatch / empty-arg / unknown-route)
  are each clearly delineated and structurally mirror
  `.claude/skills/praxis.md`'s branches.
- The three "do not preload / do not summarise / do not insert clarifying
  questions" directives appear verbatim in the dispatch branch.
- The empty-arg branch instructs Claude to ask the user, not guess.
- The unknown-route branch instructs Claude to stop, not autocomplete.
- All path references point at `.frameworks/discovery/`, not
  `.frameworks/praxis/`. A single mis-substituted path is a parity
  violation.
- The file makes sense without external context.

## Boundaries

Same as scd-1-1: no tests, no validation, no progress writes, no git
state changes, no subagent spawning. You are a leaf-level specialist.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the
current iteration, starting at 1) following
`.context/praxis/templates/handoff/generator-result.md`. Sections to
include:

- **What was implemented** — one paragraph naming the new dispatch
  skill, its three behavioural branches, and the cross-source parity
  contract with `.claude/skills/praxis.md`.
- **Files changed** — the one new file at
  `.claude/skills/discovery.md` (absolute path).
- **Acceptance Reasoning** — enumerate the cross-source parity claims
  per the three-layer discipline above. For each claim, name the
  specific element (frontmatter `name`, dispatch branch heading, the
  three anti-inference directives, etc.) and confirm it matches
  `.claude/skills/praxis.md` with the substitution table applied.
- **Deviations** — "None." if you followed this prompt exactly. If you
  departed (e.g., because `.claude/skills/praxis.md` drifted from this
  prompt's description), name what changed and why.
- **Lessons applied** — for `conversational-vs-autonomous`, describe
  how the skill keeps direct prompt content at the dispatch layer. For
  `handoff-runtime-read`, name which predecessor handoff and live file
  you read at runtime to ground the cross-source parity.

After completing all implementation work, write a brief process
reflection to `handoffs/process-reflection-generator.md` using the
format defined in
`.context/praxis/templates/handoff/process-reflection.md`. The reflection
MUST include a `predecessor_reads` field naming `scd-1-1` and the
specific `generator-result-N.md` iteration you read (per the lesson's
predecessor-reads audit-trail expectation).
