# Generator — scd-2-3: Rewrite framework `routes.md` opening paragraphs

You are a generator performing two parallel targeted edits — one to
`.frameworks/praxis/routes.md` and one to `.frameworks/discovery/routes.md`.
Each file's line 3 is the opening paragraph that currently contains
the cross-reference "typically after `.frameworks/README.md` has
pointed here". After scd-2-1 deleted the routing-protocol prose, that
cross-reference is dangling. This task rewrites each opening paragraph
to remove the cross-reference and describe the file's role in the
new invocation model.

Both files share a near-identical opening shape; the rewrite is a
**lockstep edit** that must keep the post-edit shapes byte-symmetric
except for the named framework substitution (`praxis` ↔ `discovery`,
`/praxis` ↔ `/discovery`). The `cross-source-schema-parity` lesson
(weight 5) is load-bearing — internalise it before editing.

The line-5 sentence ("Route files are lazily loaded. Do not pre-load
them. Read a route file only when you have identified which route
the user is invoking.") survives unchanged in BOTH files. It is
named here because the spec calls it out as a passing-mention
convention that survives protocol deletion.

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

The two framework `routes.md` files each open with a paragraph that
describes when to read them. Before this spec, that paragraph
referenced the routing protocol in `.frameworks/README.md` — "Read
it when the user has signalled that {framework} is the active
framework — typically after `.frameworks/README.md` has pointed
here." After scd-2-1 deleted the routing protocol, there is no such
"pointing here" mechanism. The new mechanism is the slash-command
dispatch skills.

The rewrite replaces the cross-reference with a description of the
file's role in the new dispatch model: each `routes.md` is read by
its corresponding dispatch skill (`/praxis` or `/discovery`) when
the user invokes the skill with no argument or with an unknown
route. The route catalogue below the opening paragraph is what the
skill presents in those cases.

## Context to Read First

Read `generator/context-references.md` in this task folder. It
enumerates the runtime reads — the two files being edited, the spec,
the project plan, the predecessor handoffs (scd-2-1 and scd-2-2),
and the `cross-source-schema-parity` lesson detail file. Read those
before editing.

## Predecessor Output

scd-2-1 deleted the routing-protocol prose from `.frameworks/README.md`.
scd-2-2 rewrote the `.claude/CLAUDE.md` pointer to name the
slash-command form. The two `routes.md` opening-paragraph rewrites
in this task are the last two of the three load-bearing
cross-references the spec identified — after this task, the
inference-layer protocol vocabulary has been swept from all four
files (`.frameworks/README.md`, `.claude/CLAUDE.md`,
`.frameworks/praxis/routes.md`, `.frameworks/discovery/routes.md`).

Read each predecessor's generator-result handoff (latest iteration).
Note any deviation that would shift this task's framing. Then read
the live `.frameworks/README.md` and `.claude/CLAUDE.md` to confirm
the new dispatch-surface vocabulary your rewrites should be
consistent with.

## Sections-To-TOUCH

For EACH of `.frameworks/praxis/routes.md` and
`.frameworks/discovery/routes.md`:

1. **The opening paragraph at line 3** — the entire paragraph that
   currently starts "This file is the {framework} route index. Read
   it when the user has signalled that {framework} is the active
   framework — typically after `.frameworks/README.md` has pointed
   here." and continues for the rest of the paragraph.

The replacement describes the file's role in the new invocation
model. Required content for the replacement paragraph:

- Identifies the file as the `{framework}` route index.
- Names the dispatch skill (`/praxis` or `/discovery`) as what reads
  the file at runtime.
- Names the two reading triggers: empty-arg invocation and
  unknown-route invocation. (The file is read so the dispatch skill
  can present the catalogue.)
- Does NOT contain "pointed here", "after `.frameworks/README.md`",
  "routing protocol", or "dispatch protocol".
- Does NOT name the file paths of the dispatch skills (`/praxis
  <route>` is the user-facing surface; `.claude/skills/praxis.md` is
  implementation).

A suggested shape (per the project plan):

> This file is the {framework} route index. The `/{framework} <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent. When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.

The suggested shape preserves the existing paragraph's final
clarifying-question sentence verbatim (the "When user intent is
ambiguous..." clause). That clause is operational guidance that
survives the protocol deletion intact. Keep it.

You may rephrase the dispatch-naming clauses. The constraint is:
post-edit, the two files' opening paragraphs are byte-symmetric
except for the framework-name substitution.

## Sections-NOT-To-TOUCH

These are preserved verbatim in BOTH files:

- **H1 line** (`# Praxis Routes` / `# Discovery Routes` at line 1).
- **The blank line at line 2**.
- **Line 5** — the sentence "Route files are lazily loaded. Do not
  pre-load them. Read a route file only when you have identified
  which route the user is invoking." This sentence sits one line
  below the opening paragraph. The spec calls it out explicitly: it
  survives the protocol deletion as a standalone convention.
- **Everything below line 5** — every H2/H3 heading, every catalogue
  entry, every description paragraph. The routes catalogue is the
  file's main body; this task does not touch it.

In `.frameworks/discovery/routes.md` specifically, there is a
pre-existing `## Status` H2 below line 5 that
`.frameworks/praxis/routes.md` does NOT have. That structural
difference is OUT-OF-SCOPE — it is not a parity violation to
"correct" in this task. Both files' bodies were already non-identical
before this spec; the lockstep parity contract applies ONLY to the
opening paragraph being rewritten.

## Cross-Source Schema Parity Discipline

The two files' opening paragraphs must remain byte-symmetric after
this edit, except for the substitutions in the table below.

### Substitution Table

| Source location | Praxis value | Discovery value |
|---|---|---|
| Framework name in prose (lower-case) | `praxis` | `discovery` |
| Framework name in prose (Title-case at sentence start, if any) | `Praxis` | `Discovery` |
| Slash command form | `/praxis` | `/discovery` |
| Slash-command-with-route form | `` `/praxis <route>` `` | `` `/discovery <route>` `` |

Anything outside this table that diverges between the two opening
paragraphs post-edit is a **parity violation** and a finding. The
evaluator runs a confirmatory diff (`diff` between the two opening
paragraphs after the framework-name substitution is normalised) to
catch drift.

### Authoring Approach

Recommended workflow:

1. Draft the praxis opening paragraph first.
2. Apply the substitution table mechanically to produce the discovery
   opening paragraph.
3. Verify by reading both rewritten paragraphs side-by-side — they
   should differ ONLY at the substitution-table locations.
4. Edit each file with the corresponding paragraph.

A common failure mode is drafting both paragraphs in parallel,
producing two slightly-different wordings that the substitution
table cannot reconcile. The mechanical-substitution workflow avoids
this.

## Deliverable Contract

Two edits, one each to:

- `.frameworks/praxis/routes.md`
- `.frameworks/discovery/routes.md`

After your edits:

- Each file's line 3 opening paragraph is rewritten per the
  Sections-To-TOUCH section above.
- Each file's line 5 ("Route files are lazily loaded...") survives
  verbatim.
- Each file's body below line 5 is byte-identical to its pre-edit
  state.
- The two rewritten opening paragraphs differ ONLY at the
  substitution-table locations.

## Self-Containment Check (Before Finishing)

After editing both files, re-read them from disk and confirm:

- `rg -n 'pointed here' .frameworks/` returns zero hits.
- `rg -n 'Route files are lazily loaded' .frameworks/` returns
  exactly two hits (one in praxis/routes.md, one in
  discovery/routes.md).
- `rg -n '/praxis' .frameworks/praxis/routes.md` returns at least
  one hit (the new pointer).
- `rg -n '/discovery' .frameworks/discovery/routes.md` returns at
  least one hit (the new pointer).
- `rg -n 'routing protocol' .frameworks/praxis/routes.md
  .frameworks/discovery/routes.md` returns zero hits.
- The two files' body sections (everything below line 5) are
  byte-identical to their pre-edit form. Compare via `git diff`.
- A side-by-side reading of the two opening paragraphs confirms
  byte-symmetric shape except at substitution-table locations.

## Boundaries

You do not run tests or validation checks. A separate evaluator
handles that.

You do not write progress entries or update task status. A separate
documentation agent handles that.

You do not run git commands for staging or committing. The
orchestrator handles commits after all agents complete. `git diff`
and `git status` for diagnostic reads are fine.

You do not edit `.frameworks/README.md` or `.claude/CLAUDE.md`. Those
are scd-2-1's and scd-2-2's deliverables (already landed).

You do not edit any catalogue entry below line 5 in either
`routes.md` file. The routes-listing content is out of scope; it is
swept by Phase 3 tasks.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is
the current iteration, starting at 1) following
`.context/praxis/templates/handoff/generator-result.md`. Sections to
include:

- **What was implemented** — one paragraph describing the two
  parallel opening-paragraph rewrites.
- **Files changed** — both files (absolute paths) with a one-line
  description each ("Rewrote opening paragraph to remove
  `.frameworks/README.md` cross-reference and name the
  `/{framework}` dispatch surface.")
- **Deviations** — "None." if you followed this prompt exactly. If
  you departed (line numbers diverged, you preserved less or more
  of the original paragraph than suggested, you altered the
  clarifying-question clause), name what changed and why.
- **Lessons applied — cross-source-schema-parity (weight 5)**:
  describe explicitly which workflow you used (draft praxis first,
  then mechanically substitute; OR drafted in parallel and
  reconciled) and how you verified post-edit symmetry. **You MUST
  include a "Substitution Table Enumerated" subsection that lists
  every position where the two rewritten paragraphs differ, naming
  the praxis value and the discovery value side-by-side. The
  evaluator's Phase P2 audit reads this enumeration as the
  declared contract; without it, P2 cannot classify differences
  as expected vs. parity-violation and the evaluator will surface
  the missing enumeration as a Task Authoring Failure.** Use a
  table or bullet list with one entry per substitution-table
  position. After the enumeration, explicitly state that no other
  prose differs between the two paragraphs.
- **Acceptance Reasoning** — for each contract element (each file
  has its opening paragraph rewritten; the line-5 sentence survives
  in both; the substitution table fully accounts for all
  differences between the two opening paragraphs), name the
  verification step you ran.

After completing the edits, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined
in `.context/praxis/templates/handoff/process-reflection.md`. Focus
on tool-call friction patterns; do not describe what you implemented.
