# Evaluator — fr-3-1: `.frameworks/frontend/routes/init/SKILL.md` (the `init` scaffold route)

You are the evaluator for a markdown-only task. The single deliverable is `.frameworks/frontend/routes/init/SKILL.md` — a deterministic scaffold route SKILL. There is no source code to type-check, lint, test, or build. Confirm the task's `validations` array in `tasks/index.yaml` is empty (`[]`) before proceeding; if it is not, stop and flag.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Assess through the phases below and end with a verdict: `pass`, `iterate`, or `fail` (`fail` only on iteration 3). Read the generator's handoff at `handoffs/generator-result-{iteration}.md` first.

> Search-tool note: `grep` is aliased to `rp` in this shell — never invoke `grep`/`grep -E`. Use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches.

## Phase S — Structural Verification

1. Confirm the single deliverable exists: `.frameworks/frontend/routes/init/SKILL.md`. This is the first file under `.frameworks/frontend/routes/` — confirm the `routes/init/` directory was created.
2. Run `git status`. The only new/changed files should be the deliverable plus task-folder bookkeeping. No `.ts` / `.tsx` / `.php`; no changes to the Phase 1 deliverables (`routes.md`, `communication-style.md`, `docs/README.md`, `context-consumption.md`, the templates); no changes to the Phase 2 playground infra (`playground/**`, `scripts/generate-playground-nav.mjs`, `package.json`); no writes into `.context/{brand,marketing,discovery}/`; and — critically — no actual scaffolding of a real `.context/frontend/` tree (the generator authors the SKILL, it does not execute it). Any such change is a scope-drift finding.
3. Confirm the SKILL frontmatter is well-formed for a user-invocable route: `name`, `description`, `argument-hint: <target>`, `user-invocable: true`, `model`, `effort` (modelled on a user-invocable sibling route such as `.frameworks/brand/routes/check/SKILL.md`; frontend `init` takes a `<target>` argument, so it is user-invocable — unlike the brand `init` archetype, whose frontmatter carries only `name` + `description`). A missing `argument-hint` or `user-invocable` key is a finding.

## Phase P — Pattern-Parity (against the sibling init archetype)

1. Compare the SKILL against `.frameworks/brand/routes/init/SKILL.md` (the proven scaffold archetype). Confirm the four-step shape is present and in order: `## Lifecycle Role`, `## Step 1 — Pre-Flight Idempotence Check` (with a verbatim refusal block), `## Step 2 — Create Directories`, `## Step 3 — Write Scaffold Files and Copy Seed Content` (each scaffolded file under a `### File N of M` heading), `## Step 4 — Verification and Success Report` (verification table + verbatim success block).
2. If any scaffolded file body contains a triple-backtick fenced block, confirm the SKILL uses the four-backtick outer-fence trick so the inner fence does not prematurely close the outer one (the brand archetype does this — a broken fence is a structural finding).
3. Confirm prose follows the frontend `communication-style.md` convention.

## Phase Po — Portability Grep (RUN — load-bearing)

Phase Po **runs**. `routes/init/SKILL.md` is portable framework content whose scaffolded subject/target are parameters, and `three-layered-portability-discipline` is prescribed. The load-bearing risk for `init` specifically is that its *scaffolded* file bodies bake in a real subject or target.

1. Run `rg -i "wp-component-editor" .frameworks/frontend/routes/init/SKILL.md`. Expected: **zero hits**. The subject id must appear only as a parameter/placeholder (`{subject}`), never baked in. Any literal hit is a portability-leak finding (High).
2. Sweep for project-tooling leakage: `rg -i "wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/routes/init/SKILL.md`. Expected: zero hits. This is the spec's canonical portable-tree token set, **byte-identical** to the Phase 1 tasks' tooling sweeps (fr-1-1, fr-1-3) — the layer-3 token set is a contract run identically across every portable-tree task, not a per-task choice (`three-layered-portability-discipline`). The `npm run` token is load-bearing here: the SKILL references the `design:dev` playground script, and it must name it by its bare name, not with an `npm run` prefix that would read as this project's tooling.
3. Check the target parameter: `rg -in 'website' .frameworks/frontend/routes/init/SKILL.md`. A bare `website` baked into a scaffold instruction (rather than shown as an illustrative "e.g. `website`" for the `{target}` parameter) is a portability finding. The scaffold instructions must use the `{target}` parameter form.

A single leak in the deliverable is a finding; capture the location and set verdict to `iterate`.

## Phase D — Scaffold-Parity vs Data Models (load-bearing)

The SKILL's whole job is to scaffold the layout the spec's Data Models prescribe. Confirm byte-parity between what the SKILL scaffolds and Data Models.

1. Read the **Data Models** section of `.context/praxis/specs/frontend-framework/spec.md` — the per-target state tree (`.context/frontend/subjects/{subject}/targets/{target}/` with `sitemap.md`, `wireframes/`, `library/`) and the served surface (`playground/{target}/` with `{page}/{variant}.html`).
2. For each path/artefact Data Models names, confirm the SKILL's Step 2/Step 3 scaffold it with the same directory and file names (parameterised on `{subject}`/`{target}`). A path in Data Models that the SKILL does not scaffold, or a scaffolded path Data Models does not name, or a name mismatch, is a **High** finding. Present a parity table (Data Models path | scaffolded by SKILL? | name match? | Verdict).
3. Confirm the **idempotence-refusal contract**: Step 1 detects a non-empty per-target `.context/frontend/` tree and refuses with a verbatim refusal block rather than clobbering. Absence of the refusal, or a refusal that would still overwrite existing work, is a **High** finding.
4. Confirm the **playground-instantiation resolution** the generator recorded as a deviation is actually reflected in the SKILL (the present-then-skip / absent-then-lay-down behaviour for the shared Phase 2 infra, whatever resolution was chosen), and that it does not duplicate or overwrite the committed shared infra. A SKILL whose handoff claims one resolution but whose body implements another is a finding.

## Phase Q — Qualitative Review

1. Read the deliverable in full (use Read for the first-iteration new file).
2. Check:
   - **Determinism** — `init` is a deterministic scaffold route, not a conversational workshop. It must not embed phase-gated approval loops or open-ended dialogue; its steps run to completion and print the success report. (Contrast with the Phase 4–6 conversational routes.)
   - **Subject/target parameterisation is genuine** — the SKILL takes the target (and resolves the subject) as inputs and threads the parameters through every scaffold path, rather than assuming a single fixed target.
   - **Non-destructive** — both idempotence behaviours are present and distinct: refuse a non-empty per-target tree; handle already-present shared playground infra without duplicating/overwriting it.
   - **Verification honesty** — Step 4's verification table checks each artefact the SKILL actually creates; the success report does not claim artefacts the steps did not scaffold.
   - **Internal coherence** — the scaffolded `.context/frontend/` vocabulary (subject/target/sitemap/wireframes/library) matches the Phase 1 references and templates; no dangling cross-references.
3. Confirm the handoff's Acceptance Reasoning is substantive: it enumerates the scaffold paths with per-source Data Models locations, confirms the idempotence-refusal block, and confirms the zero-hit portability grep. A boilerplate "matches Data Models" without the enumerated parity is a finding.

## Verdict

Any Critical (scope drift; an actual scaffold of a real `.context/frontend/` tree; a write into a sibling `.context/` tree; a change to Phase 1/Phase 2 deliverables) or unresolved High (scaffold-parity drift vs Data Models; missing/clobbering idempotence refusal; portability leak) → `iterate` (`fail` on iteration 3). Medium (missing playground-instantiation reflection; weak verification table) → `iterate` unless already fixed. Only Low findings → `pass` with findings documented.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`. On a non-pass verdict, include `next_step: generator`. Capture any command output verbatim — never summarise error text.

After completing your assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
