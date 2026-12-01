# Context References for scd-1-2

This file lists what to read at runtime before drafting the deliverable. The
deliverable is a single new file: `.claude/skills/discovery.md`. scd-1-2 is
the second task in Phase 1; the first task (scd-1-1) authored
`.claude/skills/praxis.md`. The two skills are a cross-source pair and
must be byte-symmetric except for the framework name and route paths —
read scd-1-1's output at runtime to pin the schema.

## Runtime reads — predecessor output (load-bearing)

These reads are load-bearing under the `handoff-runtime-read` (weight 5)
and `cross-source-schema-parity` (weight 5) lessons:

- `.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/handoffs/generator-result-N.md`
  (highest-numbered iteration — the one that passed). Tells you what
  scd-1-1 actually produced, including any deviations from the plan.
  Do not paraphrase deviations; they are load-bearing.
- `.claude/skills/praxis.md` — the live file scd-1-1 produced. This is
  your canonical schema reference. Your output's frontmatter shape,
  section headings, dispatch-branch / empty-arg-branch /
  unknown-route-branch structure, and the three anti-inference
  directives must mirror this file exactly, substituting only the
  framework name (`praxis` → `discovery`) and the route paths
  (`.frameworks/praxis/` → `.frameworks/discovery/`).
- `.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/handoffs/index.yaml`
  — read this to confirm the latest passing generator iteration before
  picking which `generator-result-N.md` to read.

**The live file wins if the briefing has drifted.** If this context-references
file or the generator prompt's description disagrees with what
`.claude/skills/praxis.md` actually contains at runtime, the live file
is authoritative. Note the drift in your handoff so the spec can be
updated.

## Runtime reads — spec context

- `.context/praxis/specs/slash-command-dispatch/spec.md` — especially the
  Requirements and Architecture Overview sections. The Requirements section
  names the dispatch contract that applies symmetrically to both skills.
  The A3 assumption (args-relay-verbatim works for discovery's
  multi-positional route arg shapes) is a Phase-1-validated assumption
  whose verification surface is the end-of-phase behavioural test, not
  this task — but the relay-verbatim discipline is the design that
  protects A3.
- `.context/praxis/specs/slash-command-dispatch/project-plan.md` — Phase 1's
  Tasks subsection for scd-1-2 and the Gotchas list.

## Runtime reads — handoff schemas

- `.context/praxis/templates/handoff/generator-result.md` — schema for your
  `handoffs/generator-result-N.md` output.
- `.context/praxis/templates/handoff/process-reflection.md` — schema for
  your `handoffs/process-reflection-generator.md` output.

## Runtime reads — what the dispatch skill will reference at execution time

- `.frameworks/discovery/routes.md` — the route catalogue read on
  empty-arg invocation. Skim to confirm the path is correct; do NOT
  embed any of its content in the dispatch skill (the empty-arg fallback
  re-reads it at invocation time).

## What NOT to read

- Do not read any individual `.frameworks/discovery/routes/<route>/SKILL.md`
  file. The dispatch skill is route-agnostic and hands off to whichever
  route the user names. Discovery's varied arg shapes (init with no
  args, discovery with optional subject-id, category sessions with
  subject-id + framework-id, category-retrospective with subject-id +
  category, review-questions with operation + framework-id +
  question-id, synthesise-foundation with subject-id) are the route
  files' contracts, not the dispatch skill's.
- Do not read `.frameworks/README.md`. Its routing-protocol prose is
  the thing being replaced.
- Do not read `.claude/skills/agent-browser/SKILL.md`. The sibling
  `.claude/skills/praxis.md` (authored by scd-1-1) is now the
  canonical pattern source for cross-source parity; agent-browser was
  the original frontmatter reference and is no longer load-bearing
  for scd-1-2.
