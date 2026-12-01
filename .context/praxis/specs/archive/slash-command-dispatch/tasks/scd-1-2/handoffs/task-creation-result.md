# Task Creation Result — scd-1-2

## Task overview

scd-1-2 authors the second of Phase 1's two dispatch skills:
`.claude/skills/discovery.md`. When a user types `/discovery <route>
[args]`, Claude Code's skill-invocation harness resolves `/discovery` to
this file; the file's job is to dispatch to
`.frameworks/discovery/routes/<arg1>/SKILL.md`, relay remaining args
verbatim, and fall back to `.frameworks/discovery/routes.md` on
empty-arg or unknown-route invocation. The task is the second in Phase
1, depends on scd-1-1's `.claude/skills/praxis.md` as the canonical
schema source, and completes the dispatch-surface authoring before the
phase review.

The deliverable matters because discovery's mis-routing into praxis was
one of the two failure modes the spec is solving. Without
`.claude/skills/discovery.md`, the user's `/discovery ...` invocations
would have no slash-command target and the harness would fall back to
the protocol-prose inference layer the spec is removing. scd-1-2 is the
half of Phase 1 that closes the mis-routing failure mode specifically.

## Template catalogue patterns referenced

The generator prompt draws from `templates/generator/skill-implementation.md`,
specifically the **predecessor-output runtime-read** sub-section (which
scd-1-1 omitted because it had no predecessors). The cross-source
schema parity directive sub-section of the template is the structural
core of this prompt: scd-1-1's `.claude/skills/praxis.md` is the
canonical source, the substitution table names the only permitted
differences, and the Acceptance Reasoning section enumerates parity
claims per Layer 3 of the discipline.

The evaluator prompt draws from
`templates/evaluator/prompt-markdown-only.md`. Phase P (Pattern-Parity)
is upgraded from "frontmatter shape parity" (scd-1-1's framing) to
"cross-source byte-symmetric parity except for named substitutions"
(scd-1-2's framing). The P1 side-by-side diff against
`.claude/skills/praxis.md` is the load-bearing structural check; P2
confirms substitution coverage (no leaked `praxis` references in
`.claude/skills/discovery.md` and vice versa). Phase Q's seven sub-checks
mirror scd-1-1's, with paths and framework names substituted for
discovery. Phase Po is skipped under the same default-skip rationale as
scd-1-1.

The documentation prompt draws from `templates/documentation/standard.md`,
with Step 3a tuned to call out A3 specifically as
design-confirmed-but-behaviourally-pending at scd-1-2's documentation
step.

## Validations rationale

The task's `validations` array is `[]`. Same rationale as scd-1-1: the
deliverable is a single markdown file under `.claude/skills/`, no
source code is touched, none of the project's automated checks apply.
Verification runs through the markdown-only evaluator's phase set, with
the cross-source parity diff against `.claude/skills/praxis.md` as the
structural backstop.

## Prompt design choices

The generator prompt is optimised for one thing: byte-symmetric mirroring
of scd-1-1's deliverable, with only the named substitutions varied. The
predecessor-output runtime-read directive is load-bearing — by the time
scd-1-2's generator runs, scd-1-1's deliverable is the live source of
truth and any drift between this prompt's description and the actual
file content must resolve in favour of the live file. The
`handoff-runtime-read` lesson (weight 5) codifies exactly this discipline.

The substitution table is embedded directly in the prompt so the
generator has an enumerable list of what is permitted to vary. Anything
outside the table is a parity violation — the evaluator's P1 diff is
the structural check that catches it.

The Acceptance Reasoning section is required (Layer 3 of the
cross-source-schema-parity discipline). A boilerplate "all parity
claims hold" is exactly the failure mode the lesson targets; the
enumeration is what lets the evaluator's diff and the human's review
verify independently.

Context files selected:

- `generator/context-references.md` — names the runtime reads, including
  the load-bearing predecessor reads (scd-1-1's `generator-result-N.md`
  and the live `.claude/skills/praxis.md`). Explicitly tells the
  generator NOT to read individual discovery route SKILL.md files (the
  dispatch skill is route-agnostic) and NOT to read
  `.frameworks/README.md` (importing the inference-layer framing the
  spec is removing).

Context files considered but excluded:

- `.claude/skills/agent-browser/SKILL.md` is excluded — for scd-1-1 it
  was the frontmatter reference, but for scd-1-2 the sibling
  `.claude/skills/praxis.md` supersedes it. Reading agent-browser would
  add zero signal beyond the praxis sibling and might bias toward
  agent-browser's body shape (which is a CLI reference, not a thin
  dispatch skill).

## Concerns and risks

The principal risk is that scd-1-1's deliverable drifts from this
prompt's description by the time scd-1-2 runs (e.g., scd-1-1's
generator made an unanticipated structural choice the spec did not
prescribe, or its evaluator's findings forced an iterate cycle that
shifted line counts or section ordering). The `handoff-runtime-read`
lesson's "live files win if the briefing has drifted" override is the
mitigation; the generator prompt names this explicitly so a drift
surfaces as a documented deviation rather than a silent parity
violation.

A secondary risk is the description-field divergence: both skills'
descriptions should be discriminating, so they must vary in framing
even though the cross-source parity contract is otherwise strict. The
prompt's substitution table names the framework-reference substitution
explicitly, and the evaluator's Phase P walks the diff hunk-by-hunk
classifying each as expected-substitution or parity-violation.

Discovery's multi-positional arg shapes (init no-args, subject-id,
subject-id + framework-id, subject-id + category, operation +
framework-id + question-id) are the spec's A3 validation surface. The
relay-verbatim design protects A3 structurally, but only the
end-of-Phase-1 behavioural test confirms A3 holds in practice. The
documentation step's Step 3a note about A3 being
"design-confirmed-but-behaviourally-pending" is the explicit
preservation of that signal.

Risk is low overall. The cross-source parity contract is strict and
structurally verifiable; the deliverable is small; the predecessor's
output is the canonical source and the discipline for grounding against
it is explicit.
