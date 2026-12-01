# Generator — scd-2-2: Rewrite CLAUDE.md frameworks pointer

You are a generator performing a targeted edit on `.claude/CLAUDE.md`.
The edit is a single-sentence rewrite within the existing `## Frameworks`
H2 section. The current sentence at line 7 reads:

> Read it first to understand the routing protocol before invoking any
> framework operation.

The replacement is a thin invocation pointer that names the
slash-command form (`/praxis <route>` and `/discovery <route> [args]`)
and references `.frameworks/README.md` as the registry. The rest of
CLAUDE.md — the H1, the `## Frameworks` heading, the introductory
sentence about Praxis being indexed in `.frameworks/README.md`, the
`## Project Pointers` H2 with its `### Praxis framework` H3, the
`### Tools` H3 — is preserved verbatim.

CLAUDE.md is near-empty by user convention: project name + pointers
only. The rewrite stays within 1-2 lines of the current 21-line total.
Do not introduce sub-sections, expanded prose, or protocol-style
instruction lists. A one-line replacement is the contract; a one-line
replacement plus a brief follow-on sentence is the maximum.

## Working Directory

All file operations must use this working directory as the base:

```
/data/projects/wp-component-editor/
```

When you read or write files, use this path as the prefix (or `cd`
into it once and use project-relative paths). Do not silently omit
it — literal compliance is what makes the prompt rule auditable.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke
`grep` or `grep -E` from Bash — it will fail or hang. Use the Grep
tool (ripgrep under the hood), or call `rg` directly. For
literal-brace or other regex-metacharacter searches, use `rg -F`.

## What This Task Accomplishes

`.claude/CLAUDE.md` is loaded at the start of every Claude Code
session in this project. The current line 7 sentence directs Claude
to read `.frameworks/README.md` "first to understand the routing
protocol". After scd-2-1's deletion, there is no routing protocol —
the dispatch surface is the two `.claude/skills/` slash commands
authored in Phase 1. The line-7 sentence is now misleading.

The rewrite replaces the misleading instruction with a true one: the
slash-command form is how the user invokes a framework, and
`.frameworks/README.md` remains the registry of available frameworks.

## Context to Read First

Read `generator/context-references.md` in this task folder. It
enumerates the runtime reads — the file you are editing, the spec,
the project plan, the scd-2-1 predecessor handoff, the live
`.frameworks/README.md` post-scd-2-1, and the `refactors-replace`
lesson detail file. Read those before editing.

The `refactors-replace` lesson is load-bearing. Internalise it before
deciding the replacement sentence's shape. Read it in full.

## Predecessor Output

scd-2-1 deleted the `## Routing Protocol` H2 from `.frameworks/README.md`
and trimmed the file's intro paragraph clause that referenced "the
routing protocol Claude uses to navigate them". After that task, the
file is a pure framework registry.

Read scd-2-1's generator-result handoff (latest iteration) at
`.context/praxis/specs/slash-command-dispatch/tasks/scd-2-1/handoffs/generator-result-*.md`.
Note any deviation it surfaced. Then read the live
`.frameworks/README.md` to confirm the deletion landed as described.

If scd-2-1's deviation is structural (e.g., the intro-paragraph
rephrasing went a different direction), let the live file's shape
inform your wording — your new pointer says "the framework registry";
if the post-scd-2-1 file no longer characterises itself that way, the
pointer's wording should match the surviving language.

## Sections-To-TOUCH

These are the parts of `.claude/CLAUDE.md` you will edit:

1. **Line 7 only** — the sentence "Read it first to understand the
   routing protocol before invoking any framework operation."

The replacement is a one-line invocation pointer. The required content:

- Names the two slash-command forms explicitly: `/praxis <route>` and
  `/discovery <route> [args]`.
- Names `.frameworks/README.md` as the registry of available
  frameworks.
- Does NOT use words like "protocol", "dispatch protocol",
  "four-case", or any other vocabulary tied to the deleted section.
- Does NOT name the dispatch skill files by path (the slash-command
  form is the user-facing surface; the file paths are implementation).

A suggested shape:

> Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`. The available frameworks are indexed in `.frameworks/README.md`.

You may rephrase. The shape above is the existence proof that a
one-line-pointer-plus-one-line-registry-reference fits the
near-empty CLAUDE.md convention. Two short lines is the upper bound;
one merged sentence is also fine.

## Sections-NOT-To-TOUCH

These are preserved verbatim:

- **H1** (`# WP Component Editor` at line 1) — do not touch.
- **The blank line at line 2 and the project description sentence at
  line 3** — do not touch.
- **The `## Frameworks` H2 heading at line 5** — do not touch.
- **The blank line and the introductory sentence at line 6** ("Praxis
  and any other frameworks configured for this project are indexed in
  `.frameworks/README.md`.") — do not touch. The rewrite replaces
  line 7, which currently follows this sentence within the same
  paragraph. After your edit, line 7 either becomes the new pointer
  sentence (if you preserve the paragraph break shape) or merges with
  line 6 into a single paragraph (if you treat the replacement as a
  continuation). Either is acceptable; the constraint is that line 6
  itself is not rephrased.
- **The `## Project Pointers` H2 section** with its `### Praxis
  framework` and `### Tools` H3 sub-sections — preserve verbatim.

If you find yourself reaching to "improve" any of these sections
while editing nearby content, stop. The task is scoped to the line-7
sentence; anything else is scope creep.

## Line-Count Discipline

CLAUDE.md is currently 21 lines. After your edit, the total line
count should be within 1-2 lines of 21 — i.e., between 19 and 23
lines. A line-count outside this range is a finding regardless of
whether the prose reads well.

The most common failure mode here is introducing a new sub-section
like "### Slash Commands" or expanding the pointer into a multi-line
explanation. The Sections-NOT-To-TOUCH discipline and this line-count
guardrail are the two structural defences.

## Deliverable Contract

One edit to one file: `.claude/CLAUDE.md`. After your edit, the file
should:

- Be 19-23 lines total.
- Contain `# WP Component Editor` on line 1.
- Contain `## Frameworks` as an H2 heading.
- Contain the slash-command form (`/praxis` and `/discovery`) somewhere
  in the `## Frameworks` body.
- NOT contain the phrase "routing protocol" anywhere (case-insensitive).
- NOT contain a new sub-section like "### Slash Commands" or "### Dispatch".
- Preserve `## Project Pointers`, `### Praxis framework`, and `### Tools`
  byte-identically.

## Self-Containment Check (Before Finishing)

After editing the file, re-read it from disk in full and confirm:

- Total line count is between 19 and 23.
- `rg -ni 'routing protocol' .claude/CLAUDE.md` returns zero hits.
- `rg -n '/praxis' .claude/CLAUDE.md` returns at least one hit.
- `rg -n '/discovery' .claude/CLAUDE.md` returns at least one hit.
- `rg -n '^## Frameworks' .claude/CLAUDE.md` returns one hit.
- `rg -n '^## Project Pointers' .claude/CLAUDE.md` returns one hit.
- `rg -n '^### Praxis framework' .claude/CLAUDE.md` returns one hit.
- `rg -n '^### Tools' .claude/CLAUDE.md` returns one hit.
- The Project Pointers section and the Tools section are byte-identical
  to their pre-edit form (compare via `git diff`).
- No half-edited paragraphs, TODO markers, or expansion into
  sub-sections.

## Boundaries

You do not run tests or validation checks. A separate evaluator
handles that.

You do not write progress entries or update task status. A separate
documentation agent handles that.

You do not run git commands for staging or committing. The
orchestrator handles commits after all agents complete. `git diff` and
`git status` for diagnostic reads are fine.

You do not edit `.frameworks/README.md` or either `routes.md` file.
The first is scd-2-1's deliverable (already landed); the routes files
are scd-2-3's.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is
the current iteration, starting at 1) following
`.context/praxis/templates/handoff/generator-result.md`. Sections to
include:

- **What was implemented** — one paragraph describing the line-7
  rewrite.
- **Files changed** — `.claude/CLAUDE.md` (absolute path) with a
  one-line description ("Replaced 'read it first to understand the
  routing protocol' pointer with a slash-command invocation pointer.")
- **Deviations** — "None." if you followed this prompt exactly. If
  you departed (e.g., the live line numbers diverged from the plan;
  you chose a two-line replacement instead of one; you adjusted the
  wording for grammatical flow with line 6), name what changed and
  why.
- **Lessons applied** — for `refactors-replace`, describe explicitly
  what the lesson kept out of the diff: no "previously" or "used to"
  framing, no transitional pointer, no expansion into a sub-section.
  The new sentence names what TO DO at invocation time, not what was
  removed.

After completing the edit, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined
in `.context/praxis/templates/handoff/process-reflection.md`. Focus
on tool-call friction patterns; do not describe what you implemented.
