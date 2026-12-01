# Context References for scd-2-2

This file lists what to read at runtime before editing the deliverable.
The deliverable is one targeted edit to `.claude/CLAUDE.md`: replace
the sentence at line 7 (currently "Read it first to understand the
routing protocol before invoking any framework operation.") with a
thin invocation pointer naming the `/praxis` and `/discovery`
slash-command form. The reads below ground the edit in the file's
actual current state and the spec's contract — do not skip them.

## Runtime reads — the file being edited

- `.claude/CLAUDE.md` — read it in full FIRST. The plan's line numbers
  (5-7) may have drifted; the live file is authoritative. Locate the
  "## Frameworks" H2 and the target sentence within it against the
  live content before editing.

## Runtime reads — spec context

- `.context/praxis/specs/slash-command-dispatch/spec.md` — the spec,
  especially the Requirements section. It names what shape the
  replacement pointer should take (a one-line invocation statement,
  not a protocol-loading instruction) and explicitly preserves the
  rest of CLAUDE.md's content.
- `.context/praxis/specs/slash-command-dispatch/project-plan.md` — the
  implementation plan, especially the scd-2-2 task description under
  Phase 2 and its validation criteria (`rg -n '/praxis' .claude/CLAUDE.md`
  must return at least one hit; total line count within 1-2 of the
  current 21).

## Runtime reads — predecessor output

scd-2-1 deleted the routing protocol prose from `.frameworks/README.md`.
The CLAUDE.md sentence you are about to rewrite previously pointed
readers AT that prose. Read scd-2-1's generator-result handoff to
confirm the deletion landed cleanly and to surface any deviations
that would shift this task's framing:

- `.context/praxis/specs/slash-command-dispatch/tasks/scd-2-1/handoffs/generator-result-*.md`
  (latest iteration)

Then read the live `.frameworks/README.md` to see what the file looks
like after scd-2-1's deletion. CLAUDE.md's new pointer points at the
post-deletion file ("the framework registry"), not at the file's
previous protocol-plus-registry form.

- `.frameworks/README.md` — read it in full. The new pointer in
  CLAUDE.md names the slash-command form as the invocation surface
  and references `.frameworks/README.md` as the registry; the
  registry's H3 entries (`### praxis`, `### discovery`) are the
  list-of-frameworks the pointer implicitly refers to.

You do not edit `.frameworks/README.md` in this task. You read it to
ground the new pointer in the actual post-scd-2-1 file shape.

## Runtime reads — lessons

- `.context/praxis/lessons/refactors-replace.md` (weight 4) —
  load-bearing for this task. The rewrite is a replacement, not an
  augmentation: the new pointer states what TO DO at invocation time
  (`/praxis <route>` or `/discovery <route> [args]`), not what was
  deleted. No "previously you would have read the routing protocol"
  framing, no transitional pointer, no "see the dispatch skills" prose
  beyond what the bare slash-command form needs.

## Runtime reads — handoff schemas

- `.context/praxis/templates/handoff/generator-result.md` — schema for
  your `handoffs/generator-result-N.md` output.
- `.context/praxis/templates/handoff/process-reflection.md` — schema
  for your `handoffs/process-reflection-generator.md` output.

## What NOT to read

- Do not read `.claude/skills/praxis.md` or `.claude/skills/discovery.md`.
  Their dispatch contracts are operational at runtime; for the purposes
  of authoring this pointer, knowing that `/praxis <route>` and
  `/discovery <route> [args]` are the user-facing forms is sufficient.
  Reading the skills risks importing their three-branch shape into a
  pointer that should be a single sentence.
- Do not read the two framework `routes.md` files. They are scd-2-3's
  deliverable.
