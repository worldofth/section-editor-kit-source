# Task Creation Result — scd-1-1

## Task overview

scd-1-1 authors the new `.claude/skills/praxis.md` dispatch skill — the
deterministic boundary that replaces the routing-protocol prose currently
in `.frameworks/README.md`. When a user types `/praxis <route> [args]`,
Claude Code's skill-invocation harness resolves `/praxis` to this file;
the file's job is to read the first positional arg as a route name,
instruct Claude to read `.frameworks/praxis/routes/<arg1>/SKILL.md`, and
relay remaining args verbatim into the route's execution. Empty-arg
invocation falls back to the route catalogue (`.frameworks/praxis/routes.md`);
unknown-route invocation fails fast with the catalogue. The task is the
first in Phase 1 of the slash-command-dispatch spec and establishes the
shape that scd-1-2 will mirror for the discovery framework.

This task exists because the spec's load-bearing claim is that dispatch
should be deterministic and route execution dynamic — collapsing
framework-and-operation ambiguity into the slash-command syntax itself.
The protocol prose was making AI do dispatch through inference; the
dispatch skill removes that inference layer entirely. The success of the
deletion in Phase 2 depends on the dispatch surface being authored first
and proven to work in practice.

## Template catalogue patterns referenced

The generator prompt draws from `templates/generator/skill-implementation.md`.
The template's "YAML frontmatter requirements" and "Prompt structure
conventions" sections shape the deliverable contract; the "Verify
self-containment" guidance shapes the closing checklist. The
predecessor-output runtime-read sub-sections of the template do not
apply (no predecessors in Phase 1) and are stripped from the prompt's
adaptation. The pattern is an adapt, not a verbatim copy — the
deliverable is a thin dispatch prompt rather than the typical
multi-section skill prompt the template targets.

The evaluator prompt draws from
`templates/evaluator/prompt-markdown-only.md` because the validations
array is empty and the deliverable is markdown only. Phases S, P, Q are
always-on. Phase Po is skipped with a documented rationale section
matching the codified default-skip precedent for praxis-framework
content (nine-consecutive recurrence under audit-route). Phases C and A
are skipped (no `spec-assumption-verification`, no `acceptance-criteria`
prescribed). Q's seven sub-checks (Q1-Q7) are tuned to the dispatch
skill's contract — three behavioural branches, three anti-inference
directives present verbatim, arg-relay-verbatim discipline, empty-arg
asks rather than guesses, unknown-route fails fast rather than
autocompletes, paths point at the praxis tree not discovery, and the
skill body does not spawn subagents.

The documentation prompt draws from `templates/documentation/standard.md`.
Step 3a (Assumption Validation Log audit) is tailored to call out A1 and
A5 explicitly — both should remain `Pending` at scd-1-1's documentation
step because the behavioural test that validates them runs at end-of-Phase-1,
not at task completion. The remaining steps are the template's standard
flow.

## Validations rationale

The task's `validations` array is `[]`. The deliverable is a single
markdown file under `.claude/skills/`; there are no `.ts`, `.tsx`,
`.php`, or build artefacts touched. The relevant commands from
`.context/praxis/config/commands.json` (`npm run type-check`, `npm run
lint`, `npm run test`, `npm run build`, `make test`) all target source
code that this task does not modify, so none are included. Markdown
files have no automated check in this project, and the evaluator's
markdown-only variant is the correct verification surface.

Verification runs through the markdown-only evaluator's phase set:
structural (file exists, frontmatter present, no source-code drift),
pattern-parity (frontmatter shape matches the sibling
`.claude/skills/agent-browser/SKILL.md`), and qualitative review (seven
sub-checks tuned to the dispatch contract).

## Prompt design choices

The generator prompt is optimised for ONE thing: producing a thin
dispatch skill body that does not embed inference at the dispatch layer.
The spec's A1 assumption (the dispatch skill can be truly thin) is the
hazard, and the prompt's operative mitigation is the three verbatim
"do not preload / do not summarise / do not insert clarifying questions"
directives that the skill body must carry. The evaluator's Q2 check is
the auditable backstop — it runs `rg -F` against each directive and
treats absence as a finding.

The prompt is explicit about what the dispatch skill does NOT do: parse
args, spawn subagents, embed conversational dialogue, or interpret
intent. The route file owns its own arg parsing, its own conversational
shape (where applicable), and its own subagent dispatch. The dispatch
skill stops at the route-file read.

Context files selected:

- `generator/context-references.md` (in this task folder) — names the
  runtime reads (spec, plan, agent-browser sibling for frontmatter,
  handoff schemas, framework routes index) and explicitly excludes
  `.frameworks/README.md` so the generator does not import the
  inference-layer framing the spec is removing.

Context files considered but excluded:

- Individual praxis route SKILL.md files were considered as pattern
  references but excluded — the dispatch skill is route-agnostic and
  reading any specific route would risk biasing the generator toward
  embedding route-specific behaviour. The dispatch contract is universal
  across all praxis routes.
- `.frameworks/README.md` was considered as a context file (it is the
  file being made obsolete) but excluded because reading it risks
  pulling the four-case inference framing into the new dispatch skill.
  The Phase 2 deletion task (scd-2-1) will read it; this task does not
  need to.

## Concerns and risks

The principal risk is A1 itself: if Claude Code's skill-invocation
harness inserts inference between the slash-command keystroke and the
skill prompt being read, no amount of in-prompt directive will fully
suppress that inference. The skill body's anti-inference directives are
operative at the prompt boundary, not at the harness boundary. The
end-of-Phase-1 behavioural test is the load-bearing validation surface
for A1; the documentation step explicitly leaves A1 at `Pending` to
preserve that signal.

A secondary risk is that the generator paraphrases the three anti-inference
directives into a single sentence rather than carrying them as a
contiguous three-directive block. The evaluator's Q2 check runs `rg -F`
against each directive separately and treats absence as a finding —
this is the structural backstop, but the generator prompt also includes
an explicit re-read check ("the three 'do not' directives appear verbatim
in the dispatch branch") as a generator-side self-check.

The deliverable is small (one new file, ~30-50 lines including
frontmatter) and the surface area for misinterpretation is narrow. Risk
is low overall; the main signal will come from the behavioural test
rather than the generator/evaluator loop.
