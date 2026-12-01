# Task Creation Result — scd-2-1

## Task overview

scd-2-1 is the first of Phase 2's three deletion-and-rewrite tasks for
the `slash-command-dispatch` spec. It strips the routing protocol
prose from `.frameworks/README.md` — the `## Routing Protocol` H2
section and its four-case dispatch logic — and trims the intro
paragraph's "and the routing protocol Claude uses to navigate them"
clause. The Framework Registry section (with its `### praxis` and
`### discovery` entries) and the Framework and Context Convention
section are preserved verbatim.

The deliverable matters because the routing protocol prose is the
inference-layer dispatch surface the spec is replacing. Phase 1
authored the deterministic dispatch surface (`/praxis <route>` and
`/discovery <route> [args]`); this task removes the prose layer those
skills supersede. After this task, the file is a pure framework
registry with no dispatch logic embedded.

## Template catalogue patterns referenced

The generator prompt draws from `templates/generator/skill-implementation.md`,
specifically the `praxis-route-update.md` flavour's Sections-To-TOUCH
and Sections-NOT-To-TOUCH discipline. The deliverable is a targeted
edit to an existing markdown file, not a skill or route; the discipline
translates directly: enumerate the parts to change and the parts to
preserve verbatim, then write the edit. The two-Edit approach
(intro-clause edit + H2 deletion as separate operations) is the
paired-edit pattern from skill-implementation's audit-route Phase 5
update.

The evaluator prompt draws from
`templates/evaluator/prompt-markdown-only.md`. Phase S verifies the
deletion and the intro-clause edit landed (verbatim grep sentinels for
absence of "routing protocol" and presence of the surviving H2s).
Phase P walks the `git diff` hunks classifying each as expected or
parity violation — the surviving sections must be byte-identical to
their pre-edit form. Phase Q audits the `refactors-replace` lesson
(no deprecated markers, no transitional shim, no commented-out block)
and confirms the surviving prose reads coherently. Phase Po is
skipped under the same default-skip rationale used in Phase 1 — the
file is praxis-and-discovery registry content authored AT this
project FOR this project.

The documentation prompt draws from
`templates/documentation/standard.md`, with Step 3a tuned to leave
assumptions A2 and A4 at `Pending` — they are validated at the
end-of-Phase-2 behavioural re-test, not at this one task's
documentation step.

## Validations rationale

The task's `validations` array is `[]`. No source code is touched; no
TypeScript, no PHP, no test suite, no build artefact. The deliverable
is a markdown edit. Verification runs through the markdown-only
evaluator's phase set, with `git diff` walking as the structural
backstop and the verbatim greps as the deletion-completeness check.

## Prompt design choices

The generator prompt is optimised for refactors-replace discipline.
The lesson's "no deprecated marker, no commented-out block, no
transitional shim, no pointer to the replacement" is enumerated
explicitly in both the prompt's Deliverable Contract section and the
self-containment check, and the evaluator's Phase Q checks for each
pattern as a finding. The replacement IS the Phase 1 dispatch skills
authored upstream; this task's edit only removes the obsolete prose.

The Sections-To-TOUCH and Sections-NOT-To-TOUCH discipline gives the
evaluator a concrete checklist for surgical-diff scope-containment:
the `git diff` should fall in exactly two contiguous regions (the
intro-clause edit and the H2 deletion); anything else is a parity
violation.

The intro-paragraph clause edit is named explicitly because the plan's
Gotchas section flagged it as easy to miss (the clause sits one
sentence above the H2 boundary, so a careless H2-only delete leaves
the clause dangling). The evaluator's verbatim grep for "routing
protocol" (case-insensitive) catches this specific failure mode.

Context files selected:

- `generator/context-references.md` — names the runtime reads,
  including the file being edited (the live source is authoritative
  over the plan's line numbers), the spec and project plan, the Phase
  1 dispatch skills (which the deletion is safe under), and the
  `refactors-replace` lesson detail file.

Context files considered but excluded:

- No static context file beyond context-references. The file being
  edited IS the canonical source; embedding a copy of its pre-edit
  state in a static context file would either duplicate it (and risk
  drift) or have to be regenerated at task-creation time. The
  generator reads the live file at runtime, which is the right
  ground-truth source.
- `.claude/CLAUDE.md` and the two `routes.md` files are excluded. They
  are scd-2-2's and scd-2-3's deliverables respectively. Reading them
  in this task risks coupling edit decisions across tasks; the three
  Phase 2 tasks are independent at the file level even though they
  share a phase narrative.

## Concerns and risks

The principal risk is scope creep — the temptation to "improve" the
surviving prose while the file is open for editing. The
Sections-NOT-To-TOUCH discipline and the evaluator's `git diff` hunk
classification are the defence: only two contiguous edit regions are
expected; anything else surfaces as a parity violation.

A secondary risk is the intro-paragraph clause edit. A clean clause
excision (the prompt's preferred approach) is structurally simple but
demands that the surrounding sentence still flow grammatically. A
minimally-rephrased equivalent is acceptable but must be named as a
deviation in the generator's handoff so the evaluator can audit the
rephrasing for fidelity to the original framing.

A third concern, named in the spec's Epistemic Humility section as
A4, is that an unforeseen cross-reference inside `.frameworks/README.md`
itself depends on the deleted prose. The evaluator's Q4 check (`rg
-ni 'dispatch protocol|four-case' .frameworks/README.md`) is the
structural catch. The end-of-Phase-2 behavioural re-test is the
operational catch.

Risk is low overall. The deletion is mechanical, the surviving
sections are well-bounded, and the dispatch surface that replaces the
deleted prose (the Phase 1 skills) is already in place and verified.
