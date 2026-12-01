# Context References for scd-2-3

This file lists what to read at runtime before editing the deliverables.
The deliverables are two targeted edits — one to each of
`.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` —
that rewrite each file's opening paragraph (line 3) to remove the
"typically after `.frameworks/README.md` has pointed here"
cross-reference. The reads below ground the edits in the files'
actual current state and the cross-source-schema-parity discipline
that governs the lockstep edit — do not skip them.

## Runtime reads — the files being edited

Read both files in full FIRST. The plan's line numbers may have
drifted; the live files are authoritative.

- `.frameworks/praxis/routes.md` — the praxis route catalogue. Its
  line 3 is the praxis side of the cross-reference being rewritten.
  Below the opening paragraph, the file has a section-grouped
  catalogue (Authoring, Execution, Audit, Maintenance, Reflection,
  Diagrams, Bootstrap). All catalogue content is out of scope.
- `.frameworks/discovery/routes.md` — the discovery route catalogue.
  Its line 3 is the discovery side of the cross-reference being
  rewritten. Below the opening paragraph, the file has a `## Status`
  H2 that praxis does NOT have, then a section-grouped catalogue.
  The `## Status` H2 and all catalogue content are out of scope.

## Runtime reads — spec context

- `.context/praxis/specs/slash-command-dispatch/spec.md` — the spec,
  especially the Requirements section. It names the rewrite shape
  (each file's opening paragraph describes the file's role in the
  new invocation model) and explicitly preserves the line-5 "Route
  files are lazily loaded" sentence as a standalone convention.
- `.context/praxis/specs/slash-command-dispatch/project-plan.md` —
  the implementation plan, especially the scd-2-3 task description
  under Phase 2 and its validation criteria (zero hits for "pointed
  here" across `.frameworks/`; exactly two hits for "Route files are
  lazily loaded" — one per framework).

## Runtime reads — predecessor output

scd-2-1 deleted the routing protocol prose from `.frameworks/README.md`.
scd-2-2 rewrote the CLAUDE.md pointer to name the slash-command form.
The two routes.md cross-references being rewritten in this task are
the last two of the three load-bearing cross-references the spec
identified.

Read each predecessor's generator-result handoff (latest iteration)
to surface any deviation that would shift this task's framing:

- `.context/praxis/specs/slash-command-dispatch/tasks/scd-2-1/handoffs/generator-result-*.md`
- `.context/praxis/specs/slash-command-dispatch/tasks/scd-2-2/handoffs/generator-result-*.md`

Then read the live `.claude/CLAUDE.md` and `.frameworks/README.md` to
confirm the new dispatch-surface vocabulary is in place. Your
rewrites should be consistent with how those upstream files now
characterise the dispatch model — the slash-command form is the
invocation surface; the `routes.md` files are read at empty-arg or
unknown-route invocation to present the catalogue.

## Runtime reads — lessons

- `.context/praxis/lessons/cross-source-schema-parity.md` (weight 5) —
  LOAD-BEARING for this task. Both files share a near-identical
  opening shape; the edit is a parallel lockstep edit that must keep
  the post-edit shapes byte-symmetric except for the named framework
  substitution. Read the lesson in full; internalise its three-layer
  defence (prompt directive + canonical-source pin sentence +
  evaluator confirmatory diff). The substitution table you enumerate
  in your generator handoff is the contract.

## Runtime reads — handoff schemas

- `.context/praxis/templates/handoff/generator-result.md` — schema
  for your `handoffs/generator-result-N.md` output.
- `.context/praxis/templates/handoff/process-reflection.md` — schema
  for your `handoffs/process-reflection-generator.md` output.

## What NOT to read

- Do not read any individual `routes/<route>/SKILL.md` file. The
  catalogue content below the opening paragraph is out of scope for
  this task; the SKILL.md files are even further out of scope.
- Do not read `.claude/skills/praxis.md` or
  `.claude/skills/discovery.md` to copy phrasing — the dispatch
  skills name the invocation form (`/praxis <route>`,
  `/discovery <route> [args]`), and your rewrites should reference
  the dispatch form by its slash-command name, not by importing the
  skills' three-branch shape.
