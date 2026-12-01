# Context References for scd-1-1

This file lists what to read at runtime before drafting the deliverable. The
deliverable is a single new file: `.claude/skills/praxis.md`. The reads below
ground the authoring in the project's actual conventions and the spec's
contract — do not skip them.

## Runtime reads — spec context

- `.context/praxis/specs/slash-command-dispatch/spec.md` — the spec, especially
  the Requirements and Architecture Overview sections. The Requirements section
  names the dispatch contract verbatim; treat it as the contract this deliverable
  must satisfy. The Epistemic Humility section's A1 assumption is the
  hazard this prompt's "do not preload / do not summarise / do not insert
  clarifying questions" directive is designed to pre-empt.
- `.context/praxis/specs/slash-command-dispatch/project-plan.md` — the
  implementation plan, especially Phase 1's "Tasks" subsection for scd-1-1
  and its Gotchas list.

## Runtime reads — pattern source

- `.claude/skills/agent-browser/SKILL.md` — the sibling skill whose
  frontmatter shape (`---` delimiters, `name`, `description`, optional
  `allowed-tools`) the new file must mirror. Read lines 1-5 first to confirm
  the frontmatter format; the body shape below those lines is illustrative,
  not prescriptive, because agent-browser is a very different kind of skill
  (CLI reference) from the thin dispatch skill this task authors.

## Runtime reads — handoff schemas

- `.context/praxis/templates/handoff/generator-result.md` — schema for your
  `handoffs/generator-result-N.md` output.
- `.context/praxis/templates/handoff/process-reflection.md` — schema for
  your `handoffs/process-reflection-generator.md` output.

## Runtime reads — what the dispatch skill will reference at execution time

The skill body you author will, at execution time, instruct Claude to read
the route file at `.frameworks/praxis/routes/<arg1>/SKILL.md`. You do NOT
need to read those route files now to author the dispatch skill — the
dispatch skill is arg-agnostic and route-agnostic. Read the framework
routes index `.frameworks/praxis/routes.md` only to confirm the path shape
the empty-arg fallback should reference.

- `.frameworks/praxis/routes.md` — the route catalogue read on empty-arg
  invocation. Skim to confirm the path is correct; do NOT embed any of its
  content in the dispatch skill (the empty-arg fallback re-reads it at
  invocation time).

## What NOT to read

- Do not read any individual `routes/<route>/SKILL.md` file. The dispatch
  skill is route-agnostic and hands off to whichever route the user names.
- Do not read `.frameworks/README.md`. Its routing-protocol prose is the
  thing being replaced; reading it risks importing its inference-layer
  framing into the new dispatch skill (the failure mode the spec is
  solving for).
