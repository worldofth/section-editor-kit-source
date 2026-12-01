# Evaluator — fr-1-2: Registration + host dispatch skill

You are the evaluator for a markdown-only task. The deliverables are a targeted append to `.frameworks/README.md` (a new `### frontend` registry entry) and a new `.claude/skills/frontend/SKILL.md` dispatch skill. There is no source code to type-check, lint, test, or build. Confirm the task's `validations` array in `tasks/index.yaml` is empty (`[]`) before proceeding; if it is not, stop and flag.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Assess through the phases below and end with a verdict: `pass`, `iterate`, or `fail` (`fail` only on iteration 3). Read the generator's handoff at `handoffs/generator-result-{iteration}.md` first.

> Search-tool note: `grep` is aliased to `rp` in this shell — never invoke `grep`/`grep -E`. Use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches.

## Phase S — Structural Verification

1. Confirm both deliverables exist and are correct in shape: `.claude/skills/frontend/SKILL.md` (new) and `.frameworks/README.md` (modified with a `### frontend` entry).
2. Run `git status`. The only new/changed files should be `.claude/skills/frontend/SKILL.md`, `.frameworks/README.md`, plus task-folder bookkeeping. No `.ts` / `.tsx` / `.php`; no changes to `.frameworks/frontend/routes.md` or other fr-1-1 deliverables; no route SKILL files under `.frameworks/frontend/routes/`. Any such change is a scope-drift finding.
3. **Scope-containment on the registry edit**: `git diff .frameworks/README.md` must show only an added `### frontend` entry after `### marketing`. The existing `### praxis` / `### discovery` / `### brand` / `### marketing` entries and the `## Framework and Context Convention` block must be byte-identical (no hunks touching them). Any modification to those regions is a finding.

## Predecessor-Artefact Existence Check

The `### frontend` registry entry's `Routes index:` line links to `.frameworks/frontend/routes.md` (authored by fr-1-1). Run `ls .frameworks/frontend/routes.md`. If the link target is missing, the registry entry points at a dangling file — a finding even if the entry's prose is correct. (This is the backstop for the generator's symmetric pre-write check.)

## Phase P — Pattern-Parity

1. **Dispatch skill mirrors the brand three-section dispatcher.** Compare `.claude/skills/frontend/SKILL.md` against `.claude/skills/brand/SKILL.md`: confirm the frontmatter fields (`name`, `description`), and the three sections `## Dispatch`, `## Empty Arg`, `## Unknown Route` in the same shape, with paths swapped to `frontend` (`.frameworks/frontend/routes/<arg1>/SKILL.md`). Confirm the three "Do not preload / summarise / insert clarifying questions" directives are present in the Dispatch section and the Unknown-Route section fails fast with no autocomplete/fuzzy-match.
2. **Registry entry mirrors the sibling entries.** Compare the new `### frontend` block against `### brand` / `### marketing`: same heading shape, a `Routes index:` line linking to `.frameworks/frontend/routes.md`, and one description paragraph of comparable length.

## Phase Po — Skipped

Host-infrastructure task; skip under the "other infrastructure" basis of the `templates/evaluator/prompt-markdown-only.md` Phase Po Skip Rationale (project-bound-by-design content that is NOT `.frameworks/praxis/` or discovery-framework markdown, so the praxis/discovery skip-by-default codification does not directly apply — this is the sibling host-infrastructure case the rationale's broader clause covers). The deliverables are the host dispatch skill at `.claude/skills/frontend/SKILL.md` and the `.frameworks/README.md` registry entry — project-local host infrastructure that names this project's framework surface by design, mirroring the sibling dispatch skills (`.claude/skills/brand/SKILL.md` et al.). A portability grep would surface the project's own framework/registry identifiers, not leakage. `three-layered-portability-discipline` is not prescribed on this task, and it is exempt from that lesson. (The portable `.frameworks/frontend/` tree's portability is gated on fr-1-1 and fr-1-3, where Phase Po runs.)

## Phase Q — Qualitative Review

1. Read both deliverables in full (use Read for the new SKILL; `git diff` for the tracked README edit).
2. Check:
   - **Deterministic-vs-dynamic separation** (lesson: deterministic-dispatch-vs-dynamic-execution) — the dispatch skill resolves the route path and hands off without preloading context, summarising the route file, or inserting clarifying questions between dispatch and route execution. The dispatcher must not absorb any of the route's substantive/dynamic work. A dispatcher that describes doing route-level work is a finding.
   - **Dispatch behaviour completeness** — empty-arg presents the catalogue and asks which route; unknown-route fails fast with the catalogue and no fuzzy-match fallback (per the spec Requirements). Confirm both are present.
   - **Internal coherence** — the resolved route path in the SKILL (`.frameworks/frontend/routes/<arg1>/SKILL.md`) matches the tree the catalogue names; the registry `Routes index:` link matches the actual routes.md path.
   - **Style adherence** — prose follows the frontend `communication-style.md` convention.
3. Confirm the handoff's "Lessons applied" section names `deterministic-dispatch-vs-dynamic-execution` by id with concrete evidence, and records the predecessor-artefact existence-check result.

## Verdict

Any Critical (scope drift; the registry edit mutating existing entries or the convention block; a dangling Routes-index link) or unresolved High (dispatcher absorbing dynamic work; missing empty-arg/unknown-route behaviour; dispatcher shape diverging from the sibling) → `iterate` (`fail` on iteration 3). Only Low findings → `pass` with findings documented.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`. On a non-pass verdict, include `next_step: generator`. Capture any command output verbatim — never summarise error text.

After completing your assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
