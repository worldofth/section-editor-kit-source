# Context References for scd-2-1

This file lists what to read at runtime before editing the deliverable. The
deliverable is one targeted edit to `.frameworks/README.md`: deletion of the
`## Routing Protocol` H2 section and its four-case dispatch logic, plus a
one-clause edit to the intro paragraph at line 3. The reads below ground
the edit in the file's actual current state and the spec's contract — do
not skip them.

## Runtime reads — the file being edited

- `.frameworks/README.md` — read it in full FIRST. The line numbers below
  are from the plan and may have drifted; the live file is authoritative.
  Locate the `## Routing Protocol` H2 boundary against the live content
  before editing.

## Runtime reads — spec context

- `.context/praxis/specs/slash-command-dispatch/spec.md` — the spec,
  especially the Requirements section. It names which sections must be
  preserved verbatim and which must be deleted.
- `.context/praxis/specs/slash-command-dispatch/project-plan.md` — the
  implementation plan, especially the scd-2-1 task description under
  Phase 2 and its Gotchas list (the intro-paragraph clause is easy to
  miss because it sits one sentence above the H2 boundary).

## Runtime reads — predecessor output

The Phase 1 dispatch skills are now the replacement for the deleted
protocol prose. Read them to confirm the deletion is safe:

- `.claude/skills/praxis.md` — the praxis dispatch surface; resolves
  `/praxis <route>` to `.frameworks/praxis/routes/<route>/SKILL.md`.
- `.claude/skills/discovery.md` — the discovery dispatch surface; same
  shape, pointed at `.frameworks/discovery/routes/<route>/SKILL.md`.

You do not edit these files. You read them to confirm the protocol
prose is now superseded by deterministic dispatch, so deleting it
removes redundancy rather than dropping a load-bearing layer.

## Runtime reads — lessons

- `.context/praxis/lessons/refactors-replace.md` (weight 4) — load-bearing
  for this task. The deletion is a refactor, not an augmentation: the new
  dispatch surface (Phase 1's two skills) replaces the protocol prose
  entirely. No "deprecated" marker, no transitional shim, no
  commented-out block, no fallback prose explaining what the protocol
  used to do.

## Runtime reads — handoff schemas

- `.context/praxis/templates/handoff/generator-result.md` — schema for
  your `handoffs/generator-result-N.md` output.
- `.context/praxis/templates/handoff/process-reflection.md` — schema for
  your `handoffs/process-reflection-generator.md` output.

## What NOT to read

- Do not read the individual `routes/<route>/SKILL.md` files. Their
  contents are not relevant to the deletion; only the surviving
  framework-registry entries reference them by path.
- Do not read `.claude/CLAUDE.md`. That file is scd-2-2's deliverable;
  reading it now risks coupling this task's edit decisions to the next
  task's edit. The two are independent.
