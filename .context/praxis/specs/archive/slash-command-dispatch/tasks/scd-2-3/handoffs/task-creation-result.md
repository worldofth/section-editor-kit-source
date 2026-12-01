# Task Creation Result — scd-2-3

## Task overview

scd-2-3 is the third of Phase 2's three deletion-and-rewrite tasks
for the `slash-command-dispatch` spec. It rewrites the opening
paragraphs of both `.frameworks/praxis/routes.md` and
`.frameworks/discovery/routes.md` — currently each line 3 contains
"typically after `.frameworks/README.md` has pointed here" — to
describe the file's role in the new invocation model: each file is
the framework's route index, read by the corresponding `/{framework}`
dispatch skill when invoked with no argument or with an unknown
route. The line-5 "Route files are lazily loaded" sentence survives
in both files, and every catalogue section below line 5 is preserved
verbatim.

This task closes the last two of the three load-bearing
cross-references the spec identified (CLAUDE.md was the first;
each `routes.md` is the other two). After this task, the
inference-layer protocol vocabulary has been swept from
`.frameworks/README.md`, `.claude/CLAUDE.md`, and both `routes.md`
files. The Phase 2 review task (scd-2-review) is the next pipeline
step.

## Template catalogue patterns referenced

The generator prompt combines two flavours:

- The `praxis-route-update.md` flavour of `skill-implementation.md`
  provides Sections-To-TOUCH (line 3 of each file) and
  Sections-NOT-To-TOUCH (H1, line 5, all catalogue content,
  discovery's pre-existing `## Status` H2) discipline. Discovery's
  `## Status` H2 — which praxis does not have — is named
  explicitly as out-of-scope to prevent the generator from
  treating it as a parity violation to "fix".
- The `cross-source-schema-parity` discipline (lesson weight 5)
  governs the lockstep edit across the two parallel files. The
  substitution table (praxis ↔ discovery, /praxis ↔ /discovery,
  Praxis ↔ Discovery at sentence start) is enumerated in the
  prompt; anything outside the table that diverges between the two
  rewritten paragraphs is a parity violation.

The evaluator prompt draws from
`templates/evaluator/prompt-markdown-only.md` with Phase P upgraded
from the single-source variant used in scd-2-1 and scd-2-2 to a
cross-source byte-symmetric parity audit. The P0 sub-phase reads
the generator handoff's "Substitution Table Enumerated"
subsection as the declared contract; if the enumeration is absent,
P-phase audit is blocked as a Task Authoring Failure (the
generator must add the enumeration before any
parity-classification work can run). The P1 walks both diffs.
The P2 substitution-table verification walks every position where
the two paragraphs differ and classifies each as
expected-substitution (per the declared contract from P0) or
parity-violation. The P3 line-5 preservation check is the
structural backstop for the "Route files are lazily loaded"
sentence the spec calls out explicitly. The P4 body-preservation
check confirms the catalogue sections below line 5 are
byte-identical in both files. Phase Po is skipped under the same
default-skip rationale used throughout Phase 1 and Phase 2's
preceding tasks.

The documentation prompt draws from
`templates/documentation/standard.md` with Step 3a tuned to
support an A2 status change from `Pending` to `Confirmed` when the
lockstep edit lands cleanly. A4 remains `Pending` — the
end-of-Phase-2 behavioural re-test is its validation surface, and
that runs at the scd-2-review task.

## Validations rationale

The task's `validations` array is `[]`. Two markdown files; no
source code; no test suite; no build artefact. Verification runs
through the markdown-only evaluator's phase set, with the upgraded
cross-source Phase P audit as the structural backstop.

## Prompt design choices

The generator prompt is optimised for the cross-source-schema-parity
discipline. The substitution table is presented as an enumerable
contract; the recommended authoring workflow (draft praxis first,
mechanically substitute to produce discovery, verify side-by-side)
gives the generator a deterministic path that the parity-violation
failure mode does not survive. The alternative (draft both in
parallel and reconcile) is named as a common failure mode and
deprecated.

The generator's handoff Output Format MUST include a "Substitution
Table Enumerated" subsection naming every position where the two
rewritten paragraphs differ, with praxis and discovery values
side-by-side. This is the contract the evaluator's Phase P0 reads
before running P2 — without the enumeration, P2 cannot classify
differences as expected-substitution vs. parity-violation. The
explicit handoff-shape requirement prevents the circular
dependency where the evaluator assumes the contract exists but
the generator was not told to provide it. Missing enumeration is
a Task Authoring Failure that surfaces at the P0 receipt check
and blocks the rest of Phase P.

The suggested replacement paragraph shape preserves the
clarifying-question clause from the pre-edit opening paragraph
("When user intent is ambiguous under the routes listed here, ask
a clarifying question rather than guessing — the cost of asking is
low, the cost of running the wrong route is high."). That clause is
operational guidance that survives the protocol deletion intact;
asymmetric clause preservation between the two files (praxis keeps
it, discovery drops it, or vice versa) is named as a Phase Q
finding so the generator knows the contract is symmetric across
both files, not just the dispatch-skill-naming clauses.

Discovery's pre-existing `## Status` H2 (which praxis does not
have) is named explicitly as out-of-scope in the prompt's
Sections-NOT-To-TOUCH section. Without that explicit framing, a
generator might read the asymmetry as a parity violation to
"correct" by deleting discovery's `## Status` H2 — that would be a
scope-creep edit and is precluded by the structural
parity-contract applying ONLY to the opening paragraph.

Context files selected:

- `generator/context-references.md` — names the runtime reads,
  including both files being edited (the live files are
  authoritative over the plan's line numbers), the spec, the
  project plan, the predecessor handoffs (scd-2-1 and scd-2-2), the
  live `.frameworks/README.md` and `.claude/CLAUDE.md` (so the new
  pointer prose is consistent with the surviving upstream
  vocabulary), and the `cross-source-schema-parity` lesson detail
  file.

Context files considered but excluded:

- The individual `routes/<route>/SKILL.md` files are excluded.
  Their content is below the opening-paragraph edit scope; reading
  them adds zero signal.
- `.claude/skills/praxis.md` and `.claude/skills/discovery.md` are
  excluded by deliberate framing — the new opening paragraphs name
  the slash-command form (`/praxis`, `/discovery`), not the
  dispatch skill file paths. Reading the skills risks importing
  their three-branch shape into a paragraph that should be a
  brief role description.

## Concerns and risks

The principal risk is **parity drift** — the two files end up with
slightly-different rewritten paragraphs that the substitution table
cannot reconcile. The recommended authoring workflow
(draft-then-substitute, not draft-in-parallel) is the structural
defence; the evaluator's P2 substitution-table verification is the
catch.

A secondary risk is **asymmetric clause preservation** — the
clarifying-question clause is preserved in one file but not the
other. The evaluator's Q3 dimension catches this explicitly. The
generator's handoff is asked to enumerate which clauses were
preserved so the evaluator's audit has a declared contract to
compare against.

A third risk is **scope creep on discovery's `## Status` H2** — a
generator that reads the cross-file asymmetry as a parity violation
might delete or rewrite the H2. The Sections-NOT-To-TOUCH
discipline names the `## Status` H2 explicitly as out-of-scope; the
evaluator's S4 catalogue-preservation check via `git diff` is the
backstop.

A fourth concern, surfaced by the spec's Phase 2 review trigger, is
that the rewrite might be **insufficient to keep the empty-arg
fallback's behavioural test passing**. The two dispatch skills read
`.frameworks/{framework}/routes.md` and present the route catalogue
on empty-arg invocation; if the rewrite somehow disrupts the
catalogue's H3 layout (e.g., by altering the section grouping or
removing route entries), the empty-arg fallback's "present the
catalogue" step would surface a different shape than expected. The
scope-containment discipline (line 3 only; catalogue body
byte-identical) is the structural defence. The end-of-Phase-2
behavioural re-test (in scd-2-review) is the operational catch.

Risk is moderate, not low. The cross-source parity contract is
strict, the lockstep authoring workflow is deterministic, and the
evaluator's Phase P audit is mechanical — but the parity-drift
failure mode is the most common authoring error in
parallel-shape tasks, and `cross-source-schema-parity` is at
weight 5 precisely because it has been observed to recur. Counter:
the substitution table is small (four entries) and the rewritten
paragraph is short (two-to-four sentences), keeping the surface
area for drift correspondingly small.
