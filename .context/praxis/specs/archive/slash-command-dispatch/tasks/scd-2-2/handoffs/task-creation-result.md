# Task Creation Result — scd-2-2

## Task overview

scd-2-2 is the second of Phase 2's three deletion-and-rewrite tasks
for the `slash-command-dispatch` spec. It rewrites the routing-protocol
pointer at `.claude/CLAUDE.md` line 7 — currently "Read it first to
understand the routing protocol before invoking any framework
operation." — to a thin invocation pointer naming the
`/praxis <route>` and `/discovery <route> [args]` slash-command form.
The rest of CLAUDE.md (H1, the `## Frameworks` H2 heading, the
introductory sentence, `## Project Pointers`, `### Praxis framework`,
`### Tools`) is preserved verbatim.

The deliverable matters because CLAUDE.md is loaded at the start of
every Claude Code session in this project. The line-7 sentence
currently directs Claude to read `.frameworks/README.md` "first to
understand the routing protocol", but scd-2-1 deleted the routing
protocol prose — the sentence is now misleading. The rewrite replaces
the misleading instruction with a true one: the slash-command form
is how the user invokes a framework.

## Template catalogue patterns referenced

The generator prompt draws from `templates/generator/skill-implementation.md`,
specifically the `praxis-route-update.md` flavour's Sections-To-TOUCH
and Sections-NOT-To-TOUCH discipline. The deliverable is a targeted
single-sentence edit; the discipline gives the evaluator a concrete
checklist for surgical-diff scope-containment.

The evaluator prompt draws from
`templates/evaluator/prompt-markdown-only.md`. Phase S verifies the
sentence rewrite landed (verbatim grep sentinels: zero hits for
"routing protocol", at least one hit each for `/praxis` and
`/discovery`, one hit each for the four surviving headings). It also
enforces a line-count guardrail (19-23 lines total) to prevent
CLAUDE.md bloat. Phase P walks the `git diff` hunks classifying each
as expected or parity violation. Phase Q audits the
`refactors-replace` lesson (no "previously" / "used to" framing, no
expansion into sub-sections) and confirms the surviving prose reads
coherently. Phase Po is skipped under the same default-skip rationale
used in Phase 1 — CLAUDE.md is project-bound configuration.

The documentation prompt draws from
`templates/documentation/standard.md`, with Step 3a tuned to leave
assumptions A2 and A4 at `Pending` (the end-of-Phase-2 behavioural
re-test is the validation surface).

## Validations rationale

The task's `validations` array is `[]`. No source code is touched;
the deliverable is a markdown sentence rewrite. Verification runs
through the markdown-only evaluator's phase set, with `git diff` and
verbatim grep sentinels as the structural checks and a line-count
guardrail as the bloat backstop.

## Prompt design choices

The generator prompt is optimised for the user's "near-empty
CLAUDE.md (project name + pointers only)" convention. The line-count
guardrail (19-23 lines total) and the explicit "do not introduce
sub-sections" instruction together protect against the most common
failure mode: expansion of a single-sentence pointer into a
multi-paragraph or sub-sectioned explanation. The
Sections-NOT-To-TOUCH discipline reinforces that bound by enumerating
which lines stay verbatim.

The `refactors-replace` lesson application is named explicitly in the
prompt's Sections-To-TOUCH section and re-audited at evaluator Q1: the
new sentence states what TO DO at invocation time, not what was
removed. Transitional vocabulary ("previously", "used to", "now",
"instead of", "superseded") is enumerated as findings.

The suggested replacement shape ("Invoke a framework via
`/praxis <route>` or `/discovery <route> [args]`. The available
frameworks are indexed in `.frameworks/README.md`.") is offered as an
existence proof that the constraint is satisfiable — the generator
may rephrase. Two short lines is the upper bound; one merged sentence
is also fine.

Context files selected:

- `generator/context-references.md` — names the runtime reads,
  including the file being edited, the spec, the project plan, the
  scd-2-1 predecessor handoff (to surface any deviation that would
  shift this task's framing), the post-scd-2-1 `.frameworks/README.md`
  (to ground the new pointer in the file it references), and the
  `refactors-replace` lesson detail file.

Context files considered but excluded:

- `.claude/skills/praxis.md` and `.claude/skills/discovery.md` are
  excluded. The new pointer references the slash-command form, not
  the skill files by path. Reading the skills risks importing their
  three-branch shape into a pointer that should be a single sentence.
- The two `routes.md` files are excluded. They are scd-2-3's
  deliverable; reading them here couples this task's edit decisions
  to the next task's edit.

## Concerns and risks

The principal risk is scope creep — expansion of the pointer into a
mini-documentation paragraph about what the slash commands do.
CLAUDE.md is loaded at every session start; bloat here is felt at
every interaction. The line-count guardrail (19-23 lines) and the
Sections-NOT-To-TOUCH discipline are the two structural defences;
the evaluator's Q2 dimension explicitly flags any new H2/H3 heading
or bullet-list expansion.

A secondary risk is the wording's interaction with the surviving
introductory sentence at line 6 ("Praxis and any other frameworks
configured for this project are indexed in `.frameworks/README.md`.").
The new pointer must not duplicate the line-6 sentence ("…indexed in
`.frameworks/README.md`" appears in both) in a way that reads as
verbose; the generator is free to elide the registry reference if
line 6 already names it. The prompt's suggested shape includes the
registry reference for completeness; the generator's judgement on
whether to repeat or elide is acceptable as a documented deviation.

A third concern is `refactors-replace` discipline failure: the
generator may instinctively want to write a transitional sentence
("CLAUDE.md previously pointed at a routing protocol that has since
been replaced by the slash-command dispatch surface; invoke a
framework via `/praxis` or `/discovery`."). The lesson's
"replacement, not augmentation" framing rules this out; the
evaluator's Q1 dimension catches the failure with a specific list of
forbidden transitional vocabulary.

Risk is low overall. The edit is a single sentence in a near-empty
file with well-bounded surrounding context. The
Sections-NOT-To-TOUCH discipline, the line-count guardrail, and the
verbatim grep sentinels give the evaluator three independent
structural checks before any qualitative judgement is needed.
