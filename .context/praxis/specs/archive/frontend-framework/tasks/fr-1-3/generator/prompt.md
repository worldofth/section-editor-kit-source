# Generator — fr-1-3: `context-consumption.md` reference + design-artefact templates

You are a generator authoring the `frontend` framework's context-consumption reference and its design-artefact template set. These are the last Phase 1 deliverables: the reference that tells every route how to resolve sibling context by subject, and the templates the routes write their artefacts from. This task also **seeds the pin schema** — the pin templates you author are the first of four sources that must stay byte-symmetric through the spec.

Read `.context/praxis/specs/frontend-framework/spec.md` (Requirements, Architecture Overview, and especially the **Data Models** section — the pin schema and the per-target state layout) and `.context/praxis/specs/frontend-framework/project-plan.md` (Phase 1, task fr-1-3) before you begin.

## Deliverables

1. `.frameworks/frontend/references/context-consumption.md` — documents how a route resolves sibling context by **subject id** and which artefacts to read from each sibling framework (`brand`, `discovery`, `marketing`).
2. Five design-artefact templates under `.frameworks/frontend/templates/`:
   - `sitemap.md` — the whole-site IA artefact shape (light Markdown + small YAML blocks; pages with purpose / intent / primary-CTA / user-flow).
   - `priority-guide.md` — the taste-free Priority-Guide content-stage shape (content sorted by hierarchy, no colour, no layout).
   - `page-scaffold.md` — the page/section scaffold shape the wireframe/design stages build on.
   - `pin-rationale.md` — the durable `rationale.md` template for a pinned design.
   - `pin-meta.yaml` — the `meta.yaml` template for a pinned design.

## Runtime-Read List (read these live before writing — the live file is authoritative over any excerpt in this prompt)

Your `context` array is intentionally empty. Read each of these at session start, locating content by heading/identifier rather than by line number:

- `.context/praxis/research/frontend-framework-research.md` — §1 names the exact sibling-artefact paths and shapes to consume (brand `system/tokens.json` / `voice.yaml` / `rules.json`; discovery `foundation.md`; marketing `cycles/{cycle-id}/sessions/conversion-hub-v1.md`). Use these real paths to ground `context-consumption.md`. NOTE: the research doc names the real subject `wp-component-editor` as an example — that naming is expected in the research context, but it must NOT be baked into the portable reference you author (see Portability below).
- `.context/praxis/specs/frontend-framework/spec.md` — the **Data Models** section is the canonical pin schema. Your `pin-meta.yaml` and `pin-rationale.md` templates must mirror it exactly (field names, field set, the `meta.yaml` keys `page` / `altitude` / `variant-basis` / `interactivity-flags` / `provenance`, and the `rationale.md` intent). This is the schema-parity anchor.
- `.frameworks/brand/templates/categories/verbal.md` — the sibling template-file convention (H1 + structured sections) to mirror for the template shapes.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — a real consumed artefact, read as a shape reference so `context-consumption.md` describes what a route actually finds (not to copy its content into the reference).
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — the schemas for your two output files.

## Cross-Source Pin-Schema Parity (lesson: cross-source-schema-parity — this task is source 1 of 4)

The pin schema is the cross-route contract: `library/{pin-id}/` holds `index.html`, `rationale.md`, `content.md`, and `meta.yaml`. This schema must stay byte-symmetric across four sources — the pin **template** (this task), the `design` SKILL (fr-6-1), the `library` SKILL (fr-7-1), and the spec's Data Models — and is audited at the Phase 7 boundary. You author the first source. Apply the discipline:

- Draft `pin-meta.yaml` and `pin-rationale.md` against the spec Data Models text VERBATIM — do not re-derive the field set from memory. The `meta.yaml` keys are exactly `page`, `altitude`, `variant-basis` (in-box / out-of-box), `interactivity-flags` (naming any JS behaviour to re-author downstream), and `provenance` (citing the sibling-context artefacts that grounded the pin). Confirm no key is added, dropped, or renamed relative to Data Models.
- Use identical field spelling to Data Models — no hyphen-vs-underscore drift. After authoring, run `rg -F` for each `meta.yaml` key against both your template and `spec.md` and confirm each appears in both.
- Pin the canonical source in the template prose: add a one-line anchor stating that the pin schema is defined in the spec's Data Models and mirrored here; the `design` and `library` SKILLs (fr-6-1, fr-7-1) mirror the same schema, and any drift across the four sources is a finding. This gives the downstream tasks and the Phase 7 parity audit a single authoritative source.
- In your Acceptance Reasoning, enumerate the parity points (each `meta.yaml` key + the `rationale.md`/`content.md`/`index.html` file set) with the location in each of the two sources you can check now (your template and spec Data Models).

## Two-level spec-assumption-verification (lesson-adjacent discipline for the reference)

`context-consumption.md` describes how routes read the live sibling `.context/{brand,marketing,discovery}/` trees. Do NOT bake a resolved snapshot of any sibling artefact's content into the reference. Apply the two-level discipline:

1. **Author-time**: verify the sibling-artefact paths against the research doc §1 and the real trees (confirm the paths resolve) so the reference names real, current locations.
2. **Runtime re-read instruction embedded in the deliverable**: write into `context-consumption.md` an explicit instruction to its future executing agent (each route) to re-read the named live sibling artefacts at run time and treat the live file as authoritative over any paraphrase in the reference — the sibling trees drift past this authoring session, and a frozen snapshot goes stale.

## Portability (lesson: three-layered-portability-discipline)

The `.frameworks/frontend/` tree ships across projects; the **subject** (`wp-component-editor`) is always a parameter. `context-consumption.md` must describe *how* to resolve sibling context by subject id — the subject is a placeholder/parameter (e.g., `subjects/{subject}/...`), never the literal `wp-component-editor` baked into the reference's instructions or the template shapes. The research doc names the real subject as an example in *its* context; that is expected, but your portable reference must not carry it. After writing, run `rg -i "wp-component-editor" .frameworks/frontend/references/context-consumption.md .frameworks/frontend/templates/` yourself and confirm zero hits before handoff. (If a template legitimately shows a `provenance` example that must cite a path, use the `{subject}` parameter form, not the literal.)

## Template-weight latitude (why this task documents as a deviation)

The spec leaves the *weight* of the sitemap / priority-guide / page-scaffold artefacts open ("light Markdown + small YAML blocks vs heavier structured schemas" — spec open question). Author them at the light-Markdown default the spec assumes, and record your shape choices in the handoff (this is why the documentation step uses the deviation format). The pin templates, by contrast, have **no** latitude — they are byte-locked to Data Models. Keep the two clearly separated in your handoff: shape decisions for the three planning templates (latitude, recorded as design choices); byte-exact parity for the two pin templates.

## What you do NOT do

- Do NOT author any route SKILL — those are Phases 3–7. This task authors the reference and templates the routes will consume.
- Do NOT edit `.frameworks/frontend/routes.md`, `references/communication-style.md`, `docs/README.md` (fr-1-1), `.frameworks/README.md`, or `.claude/skills/frontend/SKILL.md` (fr-1-2).
- Do NOT write into the sibling `.context/{brand,marketing,discovery}/` trees — the framework reads, never writes, sibling context.
- Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator owns commits. `git diff` / `git log` are fine.

## Output format

Write your generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Include an **Acceptance Reasoning** section enumerating the pin-schema parity points (each `meta.yaml` key + the pin file set, located in both your template and spec Data Models) and confirming the zero-hit portability grep. Record the three planning templates' shape decisions as deviations (light-Markdown weight choices). In "Lessons applied", enumerate `three-layered-portability-discipline` and `cross-source-schema-parity` by id with concrete evidence, plus any universal lessons visibly present (`agent-git-discipline`).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
