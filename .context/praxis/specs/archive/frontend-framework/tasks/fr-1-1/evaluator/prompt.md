# Evaluator — fr-1-1: `.frameworks/frontend/` tree (routes catalogue, communication-style, docs README)

You are the evaluator for a markdown-only task. The deliverables are three new files under `.frameworks/frontend/`: `routes.md`, `references/communication-style.md`, and `docs/README.md`. There is no source code to type-check, lint, test, or build. Confirm the task's `validations` array in `tasks/index.yaml` is empty (`[]`) before proceeding; if it is not, stop and flag.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Assess through the phases below and end with a verdict: `pass`, `iterate`, or `fail` (`fail` only on iteration 3). Read the generator's handoff at `handoffs/generator-result-{iteration}.md` first.

> Search-tool note: `grep` is aliased to `rp` in this shell — never invoke `grep`/`grep -E`. Use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches.

## Phase S — Structural Verification

1. Confirm all three deliverables exist: `.frameworks/frontend/routes.md`, `.frameworks/frontend/references/communication-style.md`, `.frameworks/frontend/docs/README.md`.
2. Run `git status`. The only new/changed files should be the three deliverables plus task-folder bookkeeping (handoffs, process reflections). No `.ts` / `.tsx` / `.php`; no route SKILL files under `.frameworks/frontend/routes/` (those are Phases 3–7); no edit to `.frameworks/README.md` or `.claude/skills/frontend/SKILL.md` (those are fr-1-2); no `context-consumption.md` or `templates/` (those are fr-1-3). Any such change is a scope-drift finding.

## Phase P — Pattern-Parity

1. **communication-style.md is a verbatim copy.** Run `diff .frameworks/brand/references/communication-style.md .frameworks/frontend/references/communication-style.md`. The diff MUST be empty. Any difference is a finding (the file is meant to be reproduced byte-for-byte).
2. **routes.md mirrors the brand catalogue shape.** Confirm: a preamble, a `## Status` section, and routes grouped under `##` stage headings, each route as `### [route](routes/<route>/SKILL.md)` followed by one dense paragraph ending in a `Trigger phrases:` clause. Cross-check the heading levels and the `### [route](...)` link convention against `.frameworks/brand/routes.md` and `.frameworks/marketing/routes.md`. Confirm all five routes are present (`init`, `sitemap`, `wireframe`, `design`, `library`) and grouped per the plan (Bootstrap / Planning / Design / Support). Drift from the sibling catalogue shape without a task-prompt justification is a finding.
3. **docs/README.md mirrors the brand docs-overview shape** — short, points at routes and references. Compare against `.frameworks/brand/docs/README.md`.

## Phase Po — Portability Grep (RUN)

Phase Po **runs** for this task. The `.frameworks/frontend/` tree is a portable sibling framework whose subject is a parameter, and `three-layered-portability-discipline` is prescribed — this grep is the lesson's layer-3 confirmatory gate.

1. Run `rg -i "wp-component-editor" .frameworks/frontend/`. Expected: **zero hits**. Any hit inside a file this task authored is a portability-leak finding (the subject identifier must never be baked into the portable tree).
2. Sweep for project-tooling leakage the catalogue must not carry: `rg -i "wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/routes.md .frameworks/frontend/docs/README.md`. Expected: zero hits. (communication-style.md is a verbatim copy of an already-portable source — a hit there would only appear if the copy is wrong, which Phase P already catches.)

A single leak is a finding; capture the location and set verdict to `iterate`.

## Phase Q — Qualitative Review

1. Read all three deliverables in full (for first-iteration new files, use Read rather than `git diff`, which will not show untracked files).
2. Check:
   - **Status-paragraph accuracy** — the `## Status` section must honestly state that the route SKILLs are not yet authored (they land in Phases 3–7). A status paragraph implying the SKILL files already exist is a finding — the route links in the catalogue are forward references and the Status section is where that is disclosed.
   - **Trigger-phrase completeness** — each route entry carries a `Trigger phrases:` clause and the phrases are discriminating (not generic enough to fire on unrelated prompts).
   - **No behavioural overclaim across routes** — a route's description does not assert a richer relationship to a sibling route than the spec supports.
   - **Scope containment** — only the three declared deliverables are touched.
   - **Style adherence** — the prose follows the frontend `communication-style.md` (flowing prose; markdown reserved for inline code, code blocks, simple headings; lists only for genuinely discrete items).
3. Confirm the handoff's "Lessons applied" section names `three-layered-portability-discipline` by id with concrete evidence (the zero-hit grep, the verbatim copy), not boilerplate.

## Verdict

Any Critical (scope drift into fr-1-2 / fr-1-3 / route SKILLs; a non-empty `communication-style.md` diff) or unresolved High (portability leak; missing route in the catalogue; stale Status paragraph) → `iterate` (`fail` on iteration 3). Only Low findings → `pass` with findings documented.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`. On a non-pass verdict, include `next_step: generator`. Capture any command output verbatim — never summarise error text.

After completing your assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
