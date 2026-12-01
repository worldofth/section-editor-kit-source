# Task Creation Result — mf-1-2

## Task overview

mf-1-2 (Phase 1, Foundations & init) authors the six category guidance files at `.frameworks/marketing/templates/categories/` — situation-objectives, strategy, channel-plans, content-system, campaigns, measurement. These files encode the SOSTAC×RACE spine at the category level: each category's SOSTAC stage mapping, the Tactics three-way boundary rules (channels / content system / campaigns), the Action-stage-homeless note, and the hub/cluster terminology discipline. They are the category-level substrate the Phase 2–3 framework definitions sit inside, and the init route (mf-1-3) recursive-copies them into `.context/marketing/categories/` at bootstrap time — so the six file ids must match the registry's canonical category order exactly.

## Template catalogue patterns referenced

The generator prompt reshapes `generator/general.md` into a static-markdown content brief — the bcf-1-2 archetype (brand's six→three category files task used the same move). Kept from the template: default-to-action, read-before-writing, minimalism, batch-reads, the handoff enumeration discipline. Stripped: all coding disciplines (composer stacks, npm peer-deps, Playwright pre-flights, schema pipelines, TanStack defaults) — none has a surface here. Substituted: a per-file deliverable list with the six canonical ids as a cross-source parity pin against the spec's Data Models registry paragraph, the spine content requirements drawn from the Architecture Overview, the Tactics boundary-rule mutual-reference requirement (each Tactics file names its own and its siblings' boundaries), and the terminology discipline with its category assignments.

The evaluator prompt adapts `evaluator/prompt-markdown-only.md` with Phases S / P / Po / Q. Phase S pins the six-file `ls` output byte-for-byte. Phase P checks donor parity (brand verbal.md/system.md) plus cross-sibling consistency among the six new files. Phase Po is ACTIVE with the same grep set and scope rules as mf-1-1. Phase Q carries the content-correctness checks as named grep semantics: verbatim greps for `conversion hub` (strategy.md) and `content cluster` (content-system.md), an anti-pattern grep for `content hub`, an indicative grep to locate the Action-stage note, plus qualitative checks for SOSTAC mapping, 4-stage RACE, boundary-rule presence, and the 5/4/1/4/1/2 count guard.

The documentation prompt adapts `documentation/standard.md` (well-specified static content, no design latitude warranting the deviation variant): diagrams skipped, AVL checklist walked with a considered-none-updated expectation, `docs` commit type, and next_task computation noting mf-1-3's two-dependency gate.

## Validations rationale

`validations: []` — six markdown files, no runtime surface. Confirmed against `.context/praxis/config/commands.json`: no command there applies. Matches the plan's uniform markdown-only evaluator decision.

## Prompt design choices

The prompt is optimised for content fidelity to the spec's Architecture Overview and structural fidelity to the brand donors, with the load-bearing risk being category-id drift: the six file ids are the same ids mf-1-3 embeds in its frameworks-index inline template and Phases 2–3 reference in definitions. The parity pin (spec Data Models as canonical source, per-id self-check greps) is the counter. A second design choice: the boundary rules are required in all three Tactics files with mutual references, not stated once — downstream definition authors read only their own category's file, so each file must carry the full boundary picture.

Context is a runtime-read list (spec sections + two brand donors + two handoff templates), all paths verified on disk at task-creation time. No static context files: the donors are the canonical shape source and the spec is the canonical content source; staging excerpts of either would create a third describing surface that could drift.

Considered and excluded: pinning the Action-note placement to a specific file (the spec does not fix it; forcing a placement would be prompt-invented precision — instead the generator chooses and records the placement in the handoff, and the evaluator verifies the recorded claim).

## Concerns and risks

The main risk is over-invention: category guidance prose that sounds authoritative but adds mechanisms the spec never named (e.g., inventing per-category KPI taxonomies). The prompt's "do not invent mechanisms" rule plus the evaluator's spec-anchored Phase Q are the counters, but qualitative drift below the grep surface remains possible — the Phase 1 review's requirement-coverage pass is the backstop.

The donor-parity check has a mild impedance mismatch: brand's category files describe facilitation categories for a session-based framework, while marketing's categories also carry planning-spine semantics (SOSTAC mapping, boundary rules) that brand never needed. The prompt licenses domain substitution within the donor shape; the evaluator's ±50% length guide keeps the files from ballooning under the extra content.

mf-1-2 runs without depending on mf-1-1, so on a clean sequential run the communication-style reference it should stylistically follow may or may not exist yet; the evaluator's style check falls back to the brand reference in that case.
