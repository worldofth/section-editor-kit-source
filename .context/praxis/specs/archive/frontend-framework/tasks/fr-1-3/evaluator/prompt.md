# Evaluator — fr-1-3: `context-consumption.md` reference + design-artefact templates

You are the evaluator for a markdown/YAML-only task. The deliverables are `.frameworks/frontend/references/context-consumption.md` and five design-artefact templates under `.frameworks/frontend/templates/` (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`, `pin-rationale.md`, `pin-meta.yaml`). There is no source code to type-check, lint, test, or build. Confirm the task's `validations` array in `tasks/index.yaml` is empty (`[]`) before proceeding; if it is not, stop and flag.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Assess through the phases below and end with a verdict: `pass`, `iterate`, or `fail` (`fail` only on iteration 3). Read the generator's handoff at `handoffs/generator-result-{iteration}.md` first.

> Search-tool note: `grep` is aliased to `rp` in this shell — never invoke `grep`/`grep -E`. Use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches.

## Phase S — Structural Verification

1. Confirm all six deliverables exist: `.frameworks/frontend/references/context-consumption.md` and the five templates `.frameworks/frontend/templates/{sitemap.md, priority-guide.md, page-scaffold.md, pin-rationale.md, pin-meta.yaml}`. Count independently — six files.
2. Run `git status`. The only new/changed files should be the six deliverables plus task-folder bookkeeping. No `.ts` / `.tsx` / `.php`; no route SKILL files; no changes to fr-1-1 or fr-1-2 deliverables; no writes into `.context/{brand,marketing,discovery}/`. Any such change is a scope-drift finding.
3. Confirm `pin-meta.yaml` parses as valid YAML (a careful read confirming indentation and key structure is acceptable for a template file).

## Phase P — Pattern-Parity

1. **Template-file convention.** Compare the five templates against the sibling template-file convention in `.frameworks/brand/templates/categories/verbal.md` (H1 + structured sections). Confirm each template reads as a template (a shape to fill), not a filled instance.
2. **context-consumption.md structure.** Confirm it documents, per sibling framework (`brand`, `discovery`, `marketing`), which artefacts a route reads and how the subject id parameterises the path. Cross-check the named sibling-artefact paths against the research doc §1 (`.context/praxis/research/frontend-framework-research.md`) — the reference must name real, current locations.

## Phase Po — Portability Grep (RUN)

Phase Po **runs**. `context-consumption.md` and the templates are portable framework content whose subject is a parameter, and `three-layered-portability-discipline` is prescribed.

1. Run `rg -i "wp-component-editor" .frameworks/frontend/references/context-consumption.md .frameworks/frontend/templates/`. Expected: **zero hits**. The subject id must appear only as a parameter/placeholder (`{subject}`), never baked in. Any literal hit inside a deliverable is a portability-leak finding. (The research doc naming the real subject is context, not deliverable — it is not in scope for this grep.)
2. Sweep for project-tooling leakage: `rg -i "wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/references/context-consumption.md .frameworks/frontend/templates/`. Expected: zero hits. (Pattern aligned with fr-1-1's tooling sweep so the portability gate is uniform across the portable-tree tasks.)

A single leak is a finding; capture the location and set verdict to `iterate`.

## Phase X — Cross-Source Pin-Schema Parity (lesson: cross-source-schema-parity — LOAD-BEARING)

This is the load-bearing check. The pin templates authored here are **source 1 of 4** in the pin-schema parity set; they must be byte-symmetric with the spec's Data Models now, so the design SKILL (fr-6-1) and library SKILL (fr-7-1) have a correct anchor to mirror later.

1. Read the pin schema in `.context/praxis/specs/frontend-framework/spec.md` Data Models — the `meta.yaml` keys (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`) and the pin file set (`index.html`, `rationale.md`, `content.md`, `meta.yaml`).
2. For each `meta.yaml` key, grep both sources: `rg -F '<key>' .frameworks/frontend/templates/pin-meta.yaml .context/praxis/specs/frontend-framework/spec.md`. Each key must appear in both, spelled identically (no hyphen-vs-underscore drift, no rename, no added/dropped key). A key present in one source but not the other, or spelled differently, is a **High** finding.
3. Confirm `pin-rationale.md` mirrors the `rationale.md` intent in Data Models (durable, carried for the component's lifetime; why-this-one-won + which tokens/decisions it embodies).
4. Confirm the template carries a **canonical-source pin sentence** stating the pin schema is defined in the spec's Data Models and mirrored here (with the design/library SKILLs mirroring the same schema; any drift is a finding). Absence of the pin is a **Medium** finding — the Phase 7 parity audit and fr-6-1/fr-7-1 rely on it.

## Phase Q — Qualitative Review

1. Read all six deliverables in full (use Read for first-iteration new files).
2. Check:
   - **Two-level runtime-read instruction** — `context-consumption.md` must embed an explicit instruction to its future executing agent (each route) to re-read the live sibling artefacts at run time and treat the live file as authoritative over the reference's paraphrase. A reference that bakes in a frozen snapshot of a sibling artefact's content (rather than describing how to read it live) is a finding.
   - **Planning-template weight** — the sitemap / priority-guide / page-scaffold templates are authored at the light-Markdown default the spec assumes; the generator handoff records the shape choices as deviations. Confirm the handoff names them; a template that silently balloons into a heavy structured schema without a recorded decision is a finding.
   - **Priority-guide taste-free discipline** — `priority-guide.md` must express the content-first, no-colour/no-layout stage ("if it starts looking designed, stop"), not a visual-design template.
   - **Internal coherence** — the pin templates, `context-consumption.md`, and the planning templates reference the same target/subject/pin vocabulary consistently; no dangling cross-references.
   - **Style adherence** — prose follows the frontend `communication-style.md` convention.
3. Confirm the handoff's Acceptance Reasoning is substantive: it enumerates the pin-schema parity points with per-source locations and confirms the zero-hit portability grep. A boilerplate "all keys match" is a finding.

## Verdict

Any Critical (scope drift; a write into a sibling `.context/` tree) or unresolved High (pin-schema parity drift vs Data Models; portability leak) → `iterate` (`fail` on iteration 3). Medium (missing canonical-source pin; missing runtime-read instruction) → `iterate` unless already fixed. Only Low findings → `pass` with findings documented.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`. On a non-pass verdict, include `next_step: generator`. Capture any command output verbatim — never summarise error text.

After completing your assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
