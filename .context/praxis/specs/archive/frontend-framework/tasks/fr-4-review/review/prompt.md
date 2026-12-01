# Review — fr-4-review: Phase 4 (sitemap route)

You are conducting the single-phase review for Phase 4 (sitemap route) of the frontend-framework spec. This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template in full and follow its methodology, its Context Loading Procedure, its severity scheme, and especially its three-section-spine Output Format. This prompt only adds Phase-4-specific focus and one phase-specific appendix; it does NOT restate the report shape the base template already prescribes.

Spec: `frontend-framework`. Spec path: `.context/praxis/specs/frontend-framework`. Phase: 4. Phase title: sitemap route. This is a markdown skill-authoring phase, but unlike Phases 1 and 3 the deliverable is a **conversational** route SKILL plus a **behavioural-validation record** — so the review weighs conversational-archetype conformance, the behavioural-evidence three-layer cross-check, portability, and sitemap.md schema-parity, not full-suite/browser evidence.

## Phase 4 scope

One implementation task is under review, markdown-only (validations `[]`):

- **fr-4-1** — authored `.frameworks/frontend/routes/sitemap/SKILL.md`, the first conversational route SKILL in the frontend tree (a phase-gated main-thread whole-site IA workshop that ingests brand/marketing/discovery sibling context and writes `targets/{target}/sitemap.md`), AND produced `generator/validation-evidence.md`, a main-thread behavioural-validation record (a fresh-target scenario reaching the first sitemap gate + a paired pre-init refusal). It mirrors the sibling conversational archetype `.frameworks/brand/routes/brand-framework/SKILL.md`.

Read the task's `task-creation-result.md`, generator/evaluator handoffs, `generator/validation-evidence.md`, and progress session per the base template's Context Loading Procedure. The generator ran **main-thread** (not as a subagent) per `conversational-skill-validation-discipline` — confirm the validation was a genuine main-thread behavioural recording, not a static-prose audit. The generator resolved three planner-delegated design decisions (phase decomposition, the four-element contract shape, self-commit-vs-defer) recorded as `pre_approved: true` deviations — read them and assess whether each resolution is sound and actually reflected in the SKILL body.

## Phase-4-specific focus areas (layer into the standard dimensions and the appendix)

These are what to prioritise; route findings into Section 1 (code/content findings), Section 2 (lessons), or Section 3 (templates) as the base template's spine dictates — do NOT create competing top-level sections.

- **Conversational-archetype conformance.** The SKILL must be a phase-gated workshop mirroring `.frameworks/brand/routes/brand-framework/SKILL.md`: full user-invocable frontmatter; Philosophy & Lifecycle stating single-voice main-thread facilitation with no sub-agent dispatch; Context Loading with pre-init probes first; a Pre-init Refusal with its three elements; a Phase-Gated Session Flow whose every phase ends in the **verbatim** gate sentence (`Wait for user to explicitly approve moving forward, then proceed to Phase N.`, closing phase without the forward pointer) plus the gate-collapse-forbidding preamble; a named four-element contract; Boundaries and What-This-Route-Does-NOT-Do. A missing/renamed gate, a collapsed gate, or a missing main-thread statement is a code finding.
- **Behavioural-validation integrity (the load-bearing Phase-4 addition — `conversational-skill-validation-discipline`, w4).** The validation must have run **main-thread**, recording verbatim SKILL responses against live sibling sources, not a static-prose audit. The three-layer cross-check binds: generator records (`validation-evidence.md`) → evaluator independently re-read the same sources (Phase Behavioural-S) → **you reconcile the three layers** in Appendix A. Verify verbatim quote-source fidelity against the live sources yourself, the no-auto-dispatch wait at the gate, and the throwaway-target-tree cleanup.
- **Design-only boundary.** The SKILL authors no Blade / SEK YAML / interactivity and no wireframes/designs/pins; it writes only `targets/{target}/sitemap.md` and reads-never-writes the sibling `.context/` trees. A boundary breach is a code finding.
- **Portability — the SKILL ships across projects.** `routes/sitemap/SKILL.md`'s subject and target must be `{subject}`/`{target}` parameters, never a baked `wp-component-editor` or literal `website`, and (being a conversational facilitator) it must carry no project tooling. Dedicated appendix sweep — note that `three-layered-portability-discipline` is NOT formally prescribed on fr-4-1, but portability is still the contract for a portable-tree deliverable; the sweep runs regardless. The `validation-evidence.md` record is exempt (it legitimately names the real subject + throwaway target).
- **sitemap.md schema-parity (`spec-assumption-verification` + downstream cross-reference).** The SKILL's Element 4 `sitemap.md` schema must byte-match the fr-1-3 template (`.frameworks/frontend/templates/sitemap.md`) and spec Data Models; the `page` id must be named as the load-bearing downstream cross-reference key (priority-guide `sitemap-ref`, pin-meta `page`). A drift is a code finding. Also confirm the SKILL embeds the **runtime re-read** instruction (spec-assumption-verification two-level — the SKILL is a template a future runtime executes against drifting sibling context; it must instruct "the live file wins" rather than baking a snapshot).

## AVL rows this phase exercises

Phase 4 is the first **conversational** route and touches **A1** (route decomposition sitemap/wireframe/design/library + init is the right split). Authoring one route is **partial** evidence for A1, not a full close. State this explicitly in Section 1: Phase 4 adds partial supporting evidence to A1 and the row remains open (or `Refined` only if the generator's grounded citation genuinely supports a qualification, with a counterexample); it does NOT flip to `Confirmed` on one route's evidence. A2–A7 remain as-is (later-phase instruments). Do not manufacture an AVL disposition the phase did not earn; the documentation step owns the spec.md AVL write.

## Phase 4-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add a single `## Phase 4-Specific Analyses` header after Section 3 and before the final `## Recommendation`, containing two appendices. This follows the base template's appendix pattern; do not let them balloon into pseudo-spine sections. Where an appendix requires running a command, run it yourself — do not trust the task evaluator's reported results.

### Appendix A — Conversational-Archetype Conformance & Behavioural-Evidence Reconciliation

1. **Archetype conformance.** Confirm the SKILL carries the conversational-workshop shape (frontmatter → Philosophy & Lifecycle → Context Loading → Pre-init Refusal → Phase-Gated Session Flow → four-element contract → Boundaries → What-NOT-Do). Run `rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/sitemap/SKILL.md` and confirm one hit per phase (this route IS gated). Confirm the main-thread / no-sub-agent-dispatch statement is present in Philosophy and/or Boundaries.
2. **Three-layer reconciliation** (`conversational-skill-validation-discipline`). Reconcile the three layers: (a) the generator's recorded excerpts in `generator/validation-evidence.md`; (b) the evaluator's Phase Behavioural-S re-read verdicts; (c) your own independent re-read. Spot-check verbatim fidelity yourself against the live sources — the recorded discovery-foundation intent line against `.context/discovery/subjects/wp-component-editor/foundation.md`; the primary-conversion-door naming against the marketing active-cycle conversion-hub session (resolve the active cycle by reading each `cycles/*/cycle.yaml` for `status: active`); the recorded Phase-1 gate sentence against the authored SKILL. Confirm the scenario recorded a genuine wait at the first gate (no auto-dispatch) and that the throwaway target tree was cleaned up (`ls .context/frontend/subjects/wp-component-editor/targets/{throwaway}/` → No such file). A quoted excerpt absent from its live source is a **High/Critical** finding routed to Section 1; a recorded auto-dispatch or a lingering scaffold is Critical.

### Appendix B — Portability Residue Sweep & sitemap.md Schema-Parity

Independently (do not trust the task evaluator's greps — re-run them), scoped to the portable SKILL only:

- `rg -i "wp-component-editor" .frameworks/frontend/routes/sitemap/SKILL.md` — expected zero hits (subject appears only as `{subject}`).
- `rg -i "wce-config|sek\.dev|tom-hopkins|npm run|make up|make down|make ps|docker|wp-admin" .frameworks/frontend/routes/sitemap/SKILL.md` — expected zero hits (a conversational facilitator carries no project tooling).
- `rg -in "\bwebsite\b" .frameworks/frontend/routes/sitemap/SKILL.md` — a bare `website` baked into an instruction (rather than an illustrative "e.g. `website`" for `{target}`) is a portability finding.

Present a verdict (identifier class | present? | Verdict). Any residue baked into the SKILL is a High finding routed to Section 1. Do NOT grep `validation-evidence.md` (exempt project-state record).

Then confirm sitemap.md schema-parity: read `.frameworks/frontend/templates/sitemap.md` and spec Data Models, and confirm the SKILL's Element 4 mirrors both byte-for-byte (H1 `# Sitemap — {target}`; per-page `## {Page}` + prose + `yaml` block with `page`/`purpose`/`intent`/`primary-cta`/`user-flow:{entry,exit}`), with the `page` id named as the downstream cross-reference key. Present a per-key parity table (schema key | in template? | in SKILL Element 4? | match?). Any drift is a High finding. Confirm the runtime-re-read embedding is present.

## Validation Results table — N/A for this phase

The base template's Validation Results table (type-check / lint / test / build / browser) does not apply: Phase 4 authors markdown only (`validations: []`), so there is no runtime gate to tabulate. Record the table explicitly as `N/A — markdown-only phase (validations: []); the verification surface is the fr-4-1 evaluator's Phase Behavioural-S / Phase Po / Runtime-Re-verification check, re-run independently in Appendix A/B below` rather than leaving it blank or omitting it.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Save the report to `.context/praxis/specs/frontend-framework/reviews/phase-4-review.md` (per the base template's Output Format).
