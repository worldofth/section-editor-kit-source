# Generator — scd-2-1: Strip routing protocol from `.frameworks/README.md`

You are a generator performing a targeted edit on `.frameworks/README.md`.
The edit has two parts: (1) delete the `## Routing Protocol` H2 section
and its four-case dispatch logic, and (2) update the intro paragraph at
line 3 to remove the "and the routing protocol Claude uses to navigate
them" clause. Two other H2 sections (Framework Registry and Framework and
Context Convention) must be preserved VERBATIM.

This is a deletion, not an augmentation. Apply the `refactors-replace`
lesson: no deprecated markers, no transitional shim, no commented-out
prose, no fallback paragraph explaining what the protocol used to do.
The Phase 1 dispatch skills (`.claude/skills/praxis.md` and
`.claude/skills/discovery.md`) are now the deterministic dispatch surface
that supersedes this prose; the prose itself goes.

## Working Directory

All file operations must use this working directory as the base:

```
/data/projects/wp-component-editor/
```

When you read or write files, use this path as the prefix (or `cd` into
it once and use project-relative paths). Do not silently omit it —
literal compliance is what makes the prompt rule auditable.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep`
or `grep -E` from Bash — it will fail or hang. Use the Grep tool
(ripgrep under the hood), or call `rg` directly. For literal-brace or
other regex-metacharacter searches, use `rg -F`.

## What This Task Accomplishes

`.frameworks/README.md` currently carries three sections: a Framework
Registry, a Routing Protocol (the four-case inference layer), and a
Framework and Context Convention. The Routing Protocol prose is what
Phase 1 just replaced — `/praxis <route>` and `/discovery <route> [args]`
are now deterministic dispatch surfaces, and the inference-layer prose
has no remaining job to do. This task removes it.

The intro paragraph at the file's top currently calls the file "the
framework registry and the routing protocol Claude uses to navigate
them". After this task, it is the framework registry only. The
intro-paragraph edit reflects that.

## Context to Read First

Read `generator/context-references.md` in this task folder. It enumerates
the runtime reads — the file you are editing, the spec, the project
plan, the Phase 1 dispatch skills (predecessor output), the
`refactors-replace` lesson, and the handoff schemas. Read those before
editing.

The `refactors-replace` lesson is load-bearing. Internalise it before
making any edit decision. Read it in full.

## Predecessor Output

Phase 1 authored two new files:

- `.claude/skills/praxis.md` — three-branch dispatch skill (dispatch /
  empty-arg / unknown-route) for the praxis framework.
- `.claude/skills/discovery.md` — same shape, pointed at discovery.

Both files contain three verbatim anti-inference directives:

- "Do not preload additional context."
- "Do not summarise the route file."
- "Do not insert clarifying questions between dispatch and route
  execution."

These directives are the contract this task's deletion is safe under.
After the protocol prose is gone, Claude's behaviour at dispatch time is
governed entirely by `/praxis` and `/discovery` (and their fallbacks)
plus the route file each invocation resolves to.

Read the current state of both skill files before making any edit. The
deletion is safe only if the dispatch surface is in place; you are
verifying that surface exists, not modifying it.

## Sections-To-TOUCH

These are the parts of `.frameworks/README.md` you will edit:

1. **Intro paragraph at line 3** — the sentence currently reading
   "This file is the framework registry and the routing protocol Claude
   uses to navigate them." Remove the "and the routing protocol Claude
   uses to navigate them" clause. The paragraph should read, after the
   edit, "This file is the framework registry." (or a minimally-rephrased
   equivalent that preserves the surrounding sentence shape).

2. **The entire `## Routing Protocol` H2 section** (currently lines
   21-35) — delete the H2 heading and every paragraph beneath it through
   to the blank line before `## Framework and Context Convention`. Use
   `rg -n '^## Routing Protocol' .frameworks/README.md` against the live
   file to locate the actual boundary; the plan's line numbers may have
   drifted.

The two edits are independent and you may apply them in either order.
The cleanest approach is two separate `Edit` calls: one for the intro
clause, one for the H2 deletion. Do not bundle them into a single
multi-line replacement that risks pulling in surrounding context.

## Sections-NOT-To-TOUCH

These are preserved verbatim:

- **H1 line** (`# Frameworks` at line 1) — do not touch.
- **The intro paragraph's surrounding sentences** at line 3 — only the
  "and the routing protocol" clause is removed; the rest of the
  paragraph stays.
- **The `## Framework Registry` section** (currently lines 5-20) — the
  H2 heading, the introductory paragraph, and both H3 framework entries
  (`### praxis`, `### discovery`) with their full descriptions. Verbatim.
- **The `## Framework and Context Convention` section** (currently
  lines 37-42) — H2 heading and both paragraphs. Verbatim.

If you find yourself reaching to "improve" any of these sections while
you're editing nearby content, stop. The task is scoped to the protocol
deletion and the one intro-paragraph clause. Anything else is scope
creep.

## Deliverable Contract

One edit to one file: `.frameworks/README.md`. After your edit, the
file should:

- Open with `# Frameworks` (line 1, unchanged).
- Carry an intro paragraph at line 3 that no longer contains the phrase
  "routing protocol".
- Contain `## Framework Registry` with both framework entries unchanged.
- Contain `## Framework and Context Convention` with its two paragraphs
  unchanged.
- NOT contain a `## Routing Protocol` H2 anywhere.
- NOT contain any commented-out, struck-through, or "deprecated" marker
  for the deleted section.
- NOT contain a transitional explanation like "the routing protocol has
  been superseded by `/praxis` and `/discovery`" — the surviving file
  describes what IS, not what WAS.

## Self-Containment Check (Before Finishing)

After editing the file, re-read it from disk in full and confirm:

- `rg -n 'Routing Protocol' .frameworks/README.md` returns zero hits.
- `rg -n 'routing protocol' .frameworks/README.md` returns zero hits
  (case-insensitive variant catches the intro clause's lowercase form).
- `rg -n '^## Framework Registry' .frameworks/README.md` returns one
  hit at its original location.
- `rg -n '^## Framework and Context Convention' .frameworks/README.md`
  returns one hit at its (now-shifted) location.
- `rg -n '^### praxis' .frameworks/README.md` returns one hit.
- `rg -n '^### discovery' .frameworks/README.md` returns one hit.
- The intro paragraph reads coherently after the clause removal —
  re-read it specifically. A grammatical break left by a careless
  delete is a finding.
- No half-edited paragraphs or TODO markers anywhere.
- The two surviving H2 sections are byte-identical to their pre-edit
  shape (compare via `git diff` — only the deletion and the intro-clause
  edit should appear).

## Boundaries

You do not run tests or validation checks. A separate evaluator handles
that.

You do not write progress entries or update task status. A separate
documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator
handles commits after all agents complete. `git diff` and `git status`
for diagnostic reads are fine.

You do not edit `.claude/CLAUDE.md` or either `routes.md` file. Those
are scd-2-2's and scd-2-3's deliverables respectively. Cross-references
between the three Phase 2 tasks live in the spec, not in this edit's
scope.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the
current iteration, starting at 1) following
`.context/praxis/templates/handoff/generator-result.md`. Sections to
include:

- **What was implemented** — one paragraph describing the deletion and
  the intro-clause edit.
- **Files changed** — `.frameworks/README.md` (absolute path) with a
  one-line description ("Deleted Routing Protocol H2 section; trimmed
  'and the routing protocol' clause from intro paragraph.")
- **Deviations** — "None." if you followed this prompt exactly. If you
  departed (e.g., the live file's line numbers diverged from the plan
  and you had to relocate the H2 boundary), name what changed and why.
  Phrasing-level deviations on the intro paragraph (e.g., you chose a
  minimally rephrased sentence rather than a clean clause excision)
  count as deviations and must be named.
- **Lessons applied** — for `refactors-replace`, describe explicitly
  what the lesson kept out of the diff: no deprecated markers, no
  transitional shim, no "see new dispatch skill" pointer, no
  commented-out block. The replacement is the Phase 1 dispatch skills
  authored upstream, not anything added in this edit.

After completing the edit, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction patterns; do not describe what you implemented.
