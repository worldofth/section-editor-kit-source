# Evaluator — qfb-3-3: additive `budget-profile` pin key across four sources + Data Models

You are the evaluator for a task whose deliverable is a **coordinated markdown/YAML schema change** across five files: the two pin templates (`pin-meta.yaml`, `pin-rationale.md`), the two route SKILLs (`design/SKILL.md` Element 4, `library/SKILL.md` Element 3), and this spec's `spec.md` Data Models. There is no source code to type-check/lint/test/build. The task's `validations` array in `tasks/index.yaml` is `[]`; confirm that before proceeding. The load-bearing check is **Pin-Parity** — the `cross-source-schema-parity` (weight 5) confirmatory grep across all five sources.

This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` — read it at runtime for Phases S / P / Q and the Phase Po two-branch rule. The **Phase Pin-Parity** below is the fr-6-1 `Phase Pin-Parity` shape (`.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md`), extended to the four sources plus this spec's Data Models. There is **no Phase Behavioural-S** — this is a declarative schema change, not a conversational-runtime recording.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

> Search-tool note: `grep` is aliased to `rp` — never invoke `grep`/`grep -E`. Use the Grep tool or `rg` directly; `rg -F` for literal metacharacters (the hyphen in `budget-profile` and the axis names is a literal — use `rg -F`). Make must-be-zero sweeps self-signalling with `; echo "SWEEP_DONE exit=$?"`. A leading-`-` pattern goes after `--` or via `-e`.

Read the generator's handoff at `handoffs/generator-result-{iteration}.md` and its Acceptance Reasoning parity claims first.

## Phase set

Run, in order: **Phase S** (structural), **Phase Pin-Parity** (load-bearing), **Phase Q** (qualitative), **Phase Po** (portability, scoped to the two SKILLs). Do NOT run Phase 1 Mechanical Checks (no code deliverable). As a single **no-source-regression sanity guard** — not a mechanical gate from the empty validations array — run `npm run test --` once and confirm it is green; a red result would signal something unexpected touched source and is a finding per `test-failures-never-out-of-scope`.

## Phase S — Structural Verification

1. Run `git status`. The only changed files should be the five parity sources — `.frameworks/frontend/templates/pin-meta.yaml`, `.frameworks/frontend/templates/pin-rationale.md` (only if a section was added), `.frameworks/frontend/routes/design/SKILL.md`, `.frameworks/frontend/routes/library/SKILL.md`, `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — plus task-folder bookkeeping. No `.ts`/`.tsx`/`.php`; no change to the generated `design-contract.md`; **no change to the *frontend-framework* spec.md** (that spec is closed — the existing five keys stay anchored there; a change there is scope drift); no real pins written. Any other change is a finding.
2. Confirm each SKILL still parses as its route (frontmatter intact) and the edits are confined to Element 4 (`design`) and Element 3 (`library`) plus their parity notes — the other elements, phases, gate sentences, and Boundaries are untouched.

## Phase Pin-Parity — Cross-Source Schema Parity (load-bearing — `cross-source-schema-parity`, weight 5)

This is the confirmatory-grep half of the discipline. `budget-profile` is an additive sixth key; verify it is byte-symmetric across all five sources and that the existing five keys are undisturbed.

1. **`budget-profile` present in every source.** Run `rg -F 'budget-profile'` against each of: `pin-meta.yaml`, `pin-rationale.md` (if a section was added — if not, confirm the handoff justified omitting it and that no source references a non-existent section), `design/SKILL.md`, `library/SKILL.md`, and this spec's `spec.md`. Each intended source must hit. A source missing the key is a **High** finding.
2. **Underscored-variant anti-finding.** Run `rg -F 'budget_profile'` across all five sources; expected **zero** hits (`; echo "SWEEP_DONE exit=$?"`). Any hit is a **High** finding — a de-hyphenated key silently fails the `library` route's read at runtime.
3. **The five axis names, hyphenated, in the value shape.** Where each source carries the `budget-profile` value shape (canonically `pin-meta.yaml`; described in the SKILLs / Data Models), confirm the five axis names appear hyphenated: run a per-axis `rg -F` for `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`. Run the underscored forms (`color_strategy`, `typographic_expression`, `depth_materiality`) and confirm zero hits. A renamed, dropped, or underscored axis is a **High** finding.
4. **Value-shape byte-symmetry.** Confirm the `budget-profile` value shape (a map over the five axes → level) is described consistently across `pin-meta.yaml` (the canonical byte shape), the two SKILLs, and the spec Data Models — no source describes a different arity, a different axis set, or a different value form. A shape divergence between sources is a **High** finding. Present a parity table (schema element | pin-meta.yaml | pin-rationale.md | design Element 4 | library Element 3 | spec Data Models | match?).
5. **`variant-basis` preserved.** Confirm `variant-basis` is still present in all sources, still the coarse in/out-of-box scalar anchor, not moved or repurposed. Confirm the existing five keys (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`) are all still present and unchanged in each source (the change is purely additive). A disturbed existing key is a **High** finding.
6. **Producer-consumer parity.** Read the live producers — `qfb-3-1`'s generated `design-contract.md` budget block and `qfb-3-2`'s Phase 2 direction-contract in `design/SKILL.md` — and confirm the pin's `budget-profile` axis names and level vocabulary agree with them (the pin persists the allocation the fan-out declares). A pin `budget-profile` whose axes disagree with the generated contract is a **High** finding; if the generated contract and the fan-out direction-contract themselves disagree, that is a cross-task drift the generator should have surfaced — confirm the handoff flagged it for the review rather than silently papering over it.
7. **Fix direction.** If any drift exists, the templates + this spec's Data Models are authoritative; the SKILLs are what must change. Never suggest editing the templates or Data Models to match a SKILL.

Cross-check every Pin-Parity result against the generator handoff's Acceptance Reasoning parity claims — a claim the grep refutes is a finding.

## Phase Q — Qualitative Review

- **Additive, not restructuring.** The change adds `budget-profile` after `provenance` and (optionally) a `## Budget profile` rationale section; the five existing keys, `variant-basis`'s coarse-anchor role, the four `rationale.md` sections' order, and both routes' surrounding contract prose are otherwise intact.
- **Anchor coherence.** Element 4's parity note and the templates' schema-anchor comments correctly distinguish the existing five keys (anchored to the frontend-framework spec) from the `budget-profile` extension (anchored to this spec's Data Models) — the audit chain stays traceable.
- **Pure-consumer discipline.** The `library` route's Element 3 mirrors the templates/design-SKILL/Data-Models and states it is a consumer that never proposes a schema change — it did not become a second author.
- **Rationale-section decision is justified.** If a `## Budget profile` section was added or omitted, the generator handoff gives a reason (does `## Tokens and decisions it embodies` already cover the allocation?), and all sources agree on whether it exists.
- **Acceptance Reasoning is substantive** — enumerates the per-source parity for `budget-profile` and each axis name, not a boilerplate "all match."

## Phase Po — Portability Grep (narrower token set, scoped to the two SKILLs)

The two route SKILLs are portable framework content that legitimately drive `playground`/`design:dev`/`agent-browser`; do NOT flag those. Over `design/SKILL.md` and `library/SKILL.md`: `rg -i "wp-component-editor" …` → expected zero hits (subject id appears only as `{subject}`); `rg -i "sek\.dev|tom-hopkins|wce-config" …` → expected zero. The pin templates and the spec Data Models are project-bound praxis/spec content — skip Po for those with a one-line documented rationale (they are authored AT this project FOR this project's framework; the `{page-id}`/`{subject}` placeholders are the portability contract, and a `budget-profile` placeholder value carries the same shape). Record the Po outcome explicitly.

## Verdict

Any Critical (scope drift; a change to the frontend-framework spec.md or the generated `design-contract.md`; a disturbed existing key) or unresolved High (a source missing `budget-profile`; an underscored key or axis anywhere; a renamed/dropped axis; a value-shape divergence between sources; `variant-basis` moved or repurposed; a producer-consumer axis mismatch not surfaced for review; a portability leak; a red `npm run test`) → `iterate` (`fail` on iteration 3). Medium (an unjustified rationale-section decision; boilerplate Acceptance Reasoning) → `iterate` unless already fixed. Only Low → `pass` with findings documented. Phase S, Phase Pin-Parity, Phase Q, and Phase Po must all pass for an overall `pass`.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md` (include the full Pin-Parity table and grep results verbatim); on a non-pass verdict include `next_step: generator`. Then write a process reflection to `handoffs/process-reflection-evaluator.md` (friction only).
