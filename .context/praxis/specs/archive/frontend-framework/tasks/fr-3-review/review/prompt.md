# Review — fr-3-review: Phase 3 (init route)

You are conducting the single-phase review for Phase 3 (init route) of the frontend-framework spec. This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template in full and follow its methodology, its Context Loading Procedure, its severity scheme, and especially its three-section-spine Output Format. This prompt only adds Phase-3-specific focus and one phase-specific appendix; it does NOT restate the report shape the base template already prescribes.

Spec: `frontend-framework`. Spec path: `.context/praxis/specs/frontend-framework`. Phase: 3. Phase title: init route. This is a markdown skill-authoring phase (like Phase 1) — the deliverable is a portable route SKILL, not runtime code — so the review weighs house-style/archetype conformance, scaffold-parity, and portability, not full-suite/browser evidence.

## Phase 3 scope

One implementation task is under review, markdown/YAML only (validations `[]`):

- **fr-3-1** — authored `.frameworks/frontend/routes/init/SKILL.md`, the deterministic scaffold route (the first route SKILL in the frontend tree). It scaffolds `.context/frontend/subjects/{subject}/targets/{target}/` (`sitemap.md`, `wireframes/`, `library/`) and instantiates a `playground/{target}/` subtree, refusing on a non-empty tree. It mirrors the sibling `init` archetype (`.frameworks/brand/routes/init/SKILL.md`).

Read the task's `task-creation-result.md`, generator/evaluator handoffs, and progress session per the base template's Context Loading Procedure. The generator resolved one planner-delegated design decision (whether `init` lays down the shared Phase-2 playground infra when absent vs assumes it was committed) recorded as a `pre_approved: true` deviation — read it and assess whether the resolution is sound and actually reflected in the SKILL body.

## Phase-3-specific focus areas (layer into the standard dimensions and the appendix)

These are what to prioritise; route findings into Section 1 (code/content findings), Section 2 (lessons), or Section 3 (templates) as the base template's spine dictates — do NOT create competing top-level sections.

- **Portability — the load-bearing Phase 3 invariant.** `routes/init/SKILL.md` ships across projects; the subject and target are always parameters. The load-bearing risk specific to `init` is that its *scaffolded file bodies* bake in a real subject (`wp-component-editor`) or a literal target (`website`) rather than `{subject}`/`{target}`. This gets a dedicated appendix sweep (`three-layered-portability-discipline`, prescribed on fr-3-1).
- **Scaffold-parity with Data Models.** The layout the SKILL scaffolds must byte-match the spec's Data Models (per-target state tree + `playground/{target}/` served surface). A scaffolded path Data Models does not name, a Data Models path the SKILL omits, or a name mismatch, is a code finding. Appendix verification.
- **Idempotence-refusal contract.** Step 1 must detect a non-empty per-target `.context/frontend/` tree and refuse with a verbatim refusal block rather than clobber. Confirm both idempotence behaviours coexist: refuse a non-empty per-target tree, and handle already-present shared playground infra without duplicating/overwriting.
- **Archetype conformance.** The 4-step scaffold shape (Lifecycle Role / Pre-Flight Idempotence Check / Create Directories / Write Scaffold Files with the four-backtick outer-fence trick where needed / Verification table + verbatim success report) mirrors `.frameworks/brand/routes/init/SKILL.md`.
- **Deterministic-not-conversational.** `init` is a deterministic scaffold route, not a phase-gated workshop — it must not embed approval loops or open-ended dialogue (`deterministic-dispatch-vs-dynamic-execution`, the Phase 1 lesson, is the adjacent discipline: the dispatch/scaffold surface stays deterministic).
- **Playground-instantiation resolution.** Assess the generator's recorded design decision: is the present-then-skip / absent-then-lay-down (or whatever was chosen) resolution defensible for both the dogfooding project and a fresh adopter, and is it actually implemented in the SKILL body (not just claimed in the handoff)?

## AVL rows this phase exercises

Phase 3 exercises **no new** AVL row. The rows the spec's Review Triggers name for the implementation reviews — A3 (nav dual-consumer) and A6 (raw-Tailwind port hypothesis) — were exercised at Phase 2 (fr-2-review); A5 (design-artefact templates) was confirmed at Phase 1 (fr-1-review). State this explicitly in Section 1 (Phase 3 dispositions no new row; the documentation step leaves the rows as-is) rather than manufacturing an AVL disposition the phase did not earn.

## Phase 3-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add a single `## Phase 3-Specific Analyses` header after Section 3 and before the final `## Recommendation`, containing two appendices. This follows the base template's appendix pattern; do not let them balloon into pseudo-spine sections. Where an appendix requires running a command, run it yourself — do not trust the task evaluator's reported results.

### Appendix A — Portability Residue Sweep

Independently (do not trust the task evaluator's greps — re-run them) sweep the portable deliverable for subject/project/target identifiers:

- `rg -i "wp-component-editor" .frameworks/frontend/routes/init/SKILL.md` — expected zero hits.
- `rg -i "wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/routes/init/SKILL.md` — expected zero hits. (The spec's canonical portable-tree token set, byte-identical to the Phase 1 tasks' sweeps — a contract, not a per-task choice; `npm run` is load-bearing because the SKILL names the `design:dev` script.)
- `rg -in "website" .frameworks/frontend/routes/init/SKILL.md` — a bare `website` baked into a scaffold instruction (rather than an illustrative "e.g. `website`" for the `{target}` parameter) is a portability finding; the scaffold instructions must use `{target}`.

Present a verdict (identifier class | present? | Verdict). Any residue baked into a scaffold instruction is a High finding routed to Section 1. Scope the sweep to the portable SKILL only.

### Appendix B — Scaffold-Parity & Idempotence Audit

Confirm the SKILL scaffolds exactly what Data Models prescribes and refuses non-destructively:

1. Read the pin/state layout in `.context/praxis/specs/frontend-framework/spec.md` Data Models — the per-target state tree (`.context/frontend/subjects/{subject}/targets/{target}/` with `sitemap.md`, `wireframes/`, `library/`) and the served surface (`playground/{target}/` with `{page}/{variant}.html`).
2. For each path Data Models names, confirm the SKILL scaffolds it with the same directory/file names (parameterised on `{subject}`/`{target}`). Present a per-path parity table (Data Models path | scaffolded by SKILL? | name match? | Verdict). Any drift is a High finding routed to Section 1.
3. Confirm the idempotence-refusal block is present and verbatim, and would not clobber existing work; confirm the shared-infra handling does not duplicate/overwrite the committed Phase 2 infra. A missing or clobbering refusal is a High finding.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Save the report to `.context/praxis/specs/frontend-framework/reviews/phase-3-review.md` (per the base template's Output Format).
