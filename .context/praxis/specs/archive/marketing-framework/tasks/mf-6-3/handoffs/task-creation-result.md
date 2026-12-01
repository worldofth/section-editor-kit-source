# Task Creation Result — mf-6-3

## Task overview

mf-6-3 (Phase 6, Cycle & synthesis routes, 1hr, sonnet) authors `.frameworks/marketing/routes/check/SKILL.md` — the ad-hoc idea-vs-plan evaluation route, the last of the eleven routes' productivity-tool tier. Its runtime is a short no-gates conversation: capture the idea, read the active cycle's plan.md (channel roles, capacity allocation, pillars, explicitly-not-doing list) and cycle.yaml capacity envelope, deliver one of three grounded plan-relative outcomes, and optionally write a subject-scoped note at `check/{date}-{slug}.md` with one narrow commit. The route completes Requirement 8 and realises the "check subject-scoped, cycle-agnostic" half of assumption A6's granularity cut.

## Template catalogue patterns referenced

The generator prompt adapts `generator/skill-implementation.md` on the lightweight no-phase-gates ad-hoc branch, for which the brand `check` (bcf-6-2) donor is the codified archetype — the closest to a verbatim shape transfer in the phase. The donor's heading spine, three-outcome assessment structure, optional-note element, and conditional commit discipline transfer intact; the substitutions are the read surfaces (plan.md + capacity envelope instead of foundation + brand artefacts) and the verdict vocabulary. The evaluator prompt adapts `evaluator/prompt-markdown-only.md` with Phases S / P / Po / A / Q; the documentation prompt uses `documentation/standard.md` — the only standard-variant choice in the phase, because a near-verbatim donor adaptation with pre-pinned decisions carries minimal latitude (the template's own autonomous variant-switching covers the surprise case).

No lessons are prescribed (`lessons: []`); the schema-parity convention still applies as standing practice at the anchor table's pins (note path, plan section names, capacity keys, refusal shape).

## Validations rationale

`validations: []` — one markdown SKILL file, no runtime surface. Confirmed against `.context/praxis/config/commands.json`: no command applies. Uniform markdown-only evaluator decision per plan.

## Prompt design choices

Two decisions were human-ratified at task creation and pre-pinned:

1. **Verdict vocabulary rename** — the three-outcome SHAPE is the donor's contract, but the outcomes are renamed to plan-relative marketing-native forms: "fits the plan" (names where it lands), "fits with adjustment" (names the trade per the capacity arithmetic), "outside the plan" (names the exact plan line it collides with). Rationale: every marketing evaluator since mf-5-1 anti-greps Aligned/Adjustable/Misaligned as donor leakage; keeping that convention consistent means this route — the donor's closest adaptation — must not carry the brand words. The evaluator enforces both directions: three marketing outcome names present, three brand words at zero hits (High on breach).
2. **Plan-absent degradation** — when the active cycle has no plan.md the route degrades rather than refuses: provisional evaluation against the capacity envelope plus existing sessions, with a pointer at `/marketing synthesise-plan`; the no-sources case closes honestly without a manufactured verdict. Rationale: the route exists for early- and mid-cycle impulses, and a plan-gate would make it useless exactly when impulses are most disruptive; the warn-and-degrade posture mirrors the framework's soft-gate consumption contract. The evaluator flags a plan-absent refusal as High.

Further pins: the capacity arithmetic is required, not decorative — an idea with recurring cost gets its numbers named against the envelope (the capacity-adversary posture extended to ad-hoc ideas); the note schema is the route's own light definition (no init template exists for check notes, matching the donor's arrangement — date, idea verbatim, outcome, grounds); "outside the plan" is framed as a verdict about this cycle's plan rather than the idea's worth, with the note as the survival mechanism for declined ideas; and the plan-never-edited boundary is explicit (plan.md is synthesise-plan's regenerated artefact — this route may point at the calendar workflow or log route but writes to neither).

Considered and excluded: a `situation`-style fifth refusal for plan absence (contradicts the degradation decision); an init-template addition for the note schema (out of this task's edit boundary and unnecessary — the donor precedent keeps note schemas route-local); reading the explicitly-not-doing list from session artefacts in the normal mode (the plan is the authoritative surface once it exists; sessions are read only in degraded mode).

## Concerns and risks

The plan.md "explicitly not doing" content depends on what synthesise-plan's derivation actually carries — the seven File 13 sections do not name an explicit exclusions section, so the not-doing list lives inside Strategy summary / Channel roles as derived content. At the phase-review fix loop (2026-07-22) the generator prompt was given this fact explicitly: it now states the plan has NO dedicated exclusions section, names where the not-doing content actually lives, and forbids assuming or inventing an `## Explicitly not doing` heading — closing the phantom-section risk upstream. The residual risk stands: if Phase 8's scenarios find the list is not reliably derivable from those sections, the finding routes to the plan template (a spec-level surface), not this route. mf-6-review's Appendix C item 3 remains the downstream check.

The note schema being route-local means two routes (brand check, marketing check) now define sibling note shapes independently — accepted for v1 (the donor set the precedent), but a future cross-framework consumer of check notes would face two shapes. Recorded here so the full-spec review sees it.
