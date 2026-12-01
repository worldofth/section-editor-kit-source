# Review — fr-1-review: Phase 1 (Skeleton & registration)

You are conducting the single-phase review for Phase 1 (Skeleton & registration) of the frontend-framework spec. This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template in full and follow its methodology, its Context Loading Procedure, its severity scheme, and especially its three-section-spine Output Format. This prompt only adds Phase-1-specific focus and one phase-specific appendix; it does NOT restate the report shape the base template already prescribes.

Spec: `frontend-framework`. Spec path: `.context/praxis/specs/frontend-framework`. Phase: 1. Phase title: Skeleton & registration.

## Phase 1 scope

Three implementation tasks are under review, all markdown/YAML (no runtime code):

- **fr-1-1** — authored the portable `.frameworks/frontend/` tree's opening files: `routes.md` (route catalogue), a verbatim `references/communication-style.md` copy, and `docs/README.md`.
- **fr-1-2** — registered the framework (`### frontend` entry in `.frameworks/README.md`) and created the host dispatch skill `.claude/skills/frontend/SKILL.md`, mirroring the brand three-section dispatcher.
- **fr-1-3** — authored `references/context-consumption.md` and the five design-artefact templates (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`, `pin-rationale.md`, `pin-meta.yaml`), seeding the pin schema (source 1 of 4).

Read each task's `task-creation-result.md`, generator/evaluator handoffs, and progress sessions per the base template's Context Loading Procedure.

## Phase-1-specific focus areas (layer these into the standard dimensions and the appendix)

These are what to prioritise reviewing; route findings into Section 1 (code/content findings), Section 2 (lessons), or Section 3 (templates) as the base template's spine dictates — do NOT create competing top-level sections.

- **Portability — the load-bearing Phase 1 invariant.** The `.frameworks/frontend/` tree ships across projects; the subject (`wp-component-editor`) is always a parameter. The portable deliverables (fr-1-1's `routes.md` / `docs/README.md`, fr-1-3's `context-consumption.md` and templates) must carry zero subject/project identifiers. This gets a dedicated appendix sweep. Note the deliberate asymmetry: fr-1-2's host dispatch skill and registry entry are project-local host infrastructure and legitimately name the project's framework surface — do not flag those as portability leaks.
- **House-style conformance.** `routes.md` mirrors the sibling catalogue shape (preamble / `## Status` / grouped `### [route](...)` entries with `Trigger phrases:`); `communication-style.md` is a byte-verbatim copy of the brand source; the dispatch skill mirrors the brand three-section dispatcher; the registry entry mirrors the sibling entries.
- **Status-paragraph honesty.** `routes.md`'s `## Status` section must accurately disclose that the route SKILLs are not yet authored (they land in Phases 3–7); the catalogue's route links are forward references.
- **Deterministic dispatch vs dynamic execution** (prescribed lesson on fr-1-2) — confirm the dispatch skill resolves-and-hands-off without absorbing route-level (dynamic) work; empty-arg and unknown-route behaviours are deterministic and present.
- **Cross-source-schema-parity** (prescribed lesson on fr-1-3) — assess in Section 2 whether the pin-schema seed was correctly anchored to spec Data Models and whether the canonical-source pin is present; this is the discipline's first application in this spec (the four sources are pin template / design SKILL / library SKILL / spec Data Models).
- **A5 disposition** — Phase 1 is the first to exercise A5 (`templates/` holds design-artefact templates, not the question-corpus `{categories,frameworks,questions}` shape). fr-1-3's five templates are the evidence. If the templates are genuinely design-artefact-shaped (not question-corpus), flag advancing AVL row A5 from Pending to Confirmed as a Section 1 finding for the documentation step to action.

## Phase 1-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add a single `## Phase 1-Specific Analyses` header after Section 3 and before the final `## Recommendation`, containing two appendices. This follows the base template's appendix pattern (phase-specific verifications the spine alone does not surface); do not let them balloon into pseudo-spine sections.

### Appendix A — Portability Residue Sweep

Independently (do not trust the task evaluators' greps — re-run them) sweep the portable `.frameworks/frontend/` tree for subject/project identifiers:

- `rg -i "wp-component-editor" .frameworks/frontend/` — expected zero hits.
- `rg -i "wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/routes.md .frameworks/frontend/docs/README.md .frameworks/frontend/references/context-consumption.md .frameworks/frontend/templates/` — expected zero hits.

Present a per-file verdict (File | Subject identifier present? | Project-tooling leakage? | Verdict). Scope the sweep to the portable tree only — do NOT include `.claude/skills/frontend/SKILL.md` or the `.frameworks/README.md` registry entry (fr-1-2's project-local host infrastructure). Any residue in a portable deliverable is a High finding routed to Section 1.

### Appendix B — Pin-Schema Parity Seed Audit

fr-1-3's pin templates are source 1 of the four-source pin schema. Confirm they are byte-symmetric with the spec's Data Models now, so fr-6-1 and fr-7-1 have a correct anchor to mirror:

1. Read the pin schema in `.context/praxis/specs/frontend-framework/spec.md` Data Models — the `meta.yaml` keys (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`) and the pin file set (`index.html`, `rationale.md`, `content.md`, `meta.yaml`).
2. Grep each key across both sources (`rg -F '<key>' .frameworks/frontend/templates/pin-meta.yaml .context/praxis/specs/frontend-framework/spec.md`) and present a per-key parity table (Key | In pin-meta.yaml? | In spec Data Models? | Spelling match? | Verdict). Any drift (missing/renamed/added key, hyphen-vs-underscore) is a High finding routed to Section 1.
3. Confirm the canonical-source pin sentence exists in the pin template. Absence is a Medium finding — the Phase 7 parity audit and fr-6-1/fr-7-1 depend on it.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Save the report to `.context/praxis/specs/frontend-framework/reviews/phase-1-review.md` (per the base template's Output Format).
