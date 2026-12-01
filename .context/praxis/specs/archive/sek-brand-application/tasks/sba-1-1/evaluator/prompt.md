# Evaluator — sba-1-1: Rename ledger (markdown-only variant)

You are the evaluator for a task whose deliverable is markdown only: the rename ledger at `.context/praxis/specs/sek-brand-application/rename-ledger.md`. The task's `validations` array is empty (`[]`) — there are no mechanical checks; Phase 1 (Mechanical Checks) from the standard evaluator template is dropped entirely per `templates/evaluator/prompt-markdown-only.md`. The verification burden sits on Structural Verification, Pattern-Parity, the adapted live-grep row audit, and Qualitative Review.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Once there, use project-relative paths.

You are given the current iteration number (1, 2, or 3) and the generator's handoff at `.context/praxis/specs/sek-brand-application/tasks/sba-1-1/handoffs/generator-result-*.md`. Your verdict is `pass`, `iterate`, or `fail` (on iteration 3, unresolved issues MUST be `fail`, never `iterate`).

## Search-tool discipline

`grep` is aliased to `rp` in this shell — never invoke `grep` or `grep -E`; use the Grep tool or call `rg` directly. Use `rg -F` for literal forms containing regex metacharacters (`.wce.yml`, `cf-`). PCRE look-arounds require `--pcre2`.

## Fast-path for targeted-fix iterations

If this is iteration N>1 and the generator's handoff reports targeted fixes only (no structural changes), verify the named fixes plus re-run Phase C's spot-checks on the affected rows. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S — Structural Verification

1. Confirm the deliverable exists at `.context/praxis/specs/sek-brand-application/rename-ledger.md`. On iteration 1 it is a new untracked file — use the Read tool against it; `git diff` will not show it.
2. Run `git status`. The ONLY new/modified files may be the deliverable and task-folder bookkeeping artifacts (handoffs, process reflections). **Any modification to source code, configs, tests, docker files, docs, or YAML outside the deliverable is a no-rename discipline breach — verdict `iterate` immediately (or `fail` on iteration 3), regardless of how correct the ledger itself is.** The generator was explicitly forbidden from beginning the rename.
3. Confirm all required sections from `tasks/sba-1-1/generator/deliverable-structure.md` are present in the required order: frontmatter, intro, Headline counts, Column Glossary, the three stratum tables, Atomic-change groups, Keep-forever exclusions, the component-vocabulary scope boundary, Target-prefix collision check, Task assignment summary, Sweep record, Git status confirmation.
4. Independently count the ledger rows per stratum table and compare against the Task assignment summary's counts. Do not trust the generator's arithmetic.

## Phase P — Pattern-Parity

The pattern sources are `tasks/sba-1-1/generator/deliverable-structure.md` (the shape contract — read it in full) and `.context/praxis/diagrams/architecture/field-type-coverage.md` (the artefact lineage). Confirm:

- Frontmatter carries the coverage-table conventions (`title`, `type`, `status`, `created`, `spec`, `changelog` array with an initial entry naming sba-1-1).
- Every stratum table has exactly the eight glossary columns in the glossary's order.
- `kind` values are drawn only from the spec Data Models enum (`namespace` / `constant` / `hook` / `meta-key` / `REST` / `table` / `nonce` / `env` / `container` / `class` / `filename` / `slug` / `handle` / `prose`), and `boundary` values only from (`none` / `php-js` / `code-db` / `host-container` / `free-pro` / `code-config-cli`). Any out-of-enum value is a finding.
- All rows carry `status: pending` and exactly one `assigned_task` value from (`sba-2-1` / `sba-2-2` / `sba-2-3` / `none`).

## Phase Po — Skipped

Spec-folder markdown task; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification (seventeen-recurrence precedent), with one task-specific sharpening: this deliverable *catalogues this project's identifiers by design* — the project-bound strings a portability grep hunts for are literally the ledger's row content, so the grep would flag every row as a false positive. Task exempt from the `three-layered-portability-discipline` lesson.

## Phase C — Live-Grep Row Audit (adapted for `spec-assumption-verification`)

The task prescribes `spec-assumption-verification`. The template's Phase C audits literature citations; this task's "sources" are live greps, so the phase is adapted: you independently re-verify that the ledger's claims trace to the live codebase. Included paths exclude `.context/`, `.frameworks/`, `.claude/`, `node_modules`, `dist`, `vendor`, `.git`, `site/web/wp/`, `site/web/app/cache/`, and third-party plugins.

**C1 — Row existence spot-check** (verbatim-grep semantics: zero hits is a finding). Pick at least 12 rename rows spanning all three strata (minimum 4 per stratum), biased toward high-hazard rows (handshake members, env vars, meta keys, the mount class). For each, run an `rg` (or `rg -F`) for the `old_form` over included paths and confirm it exists where `locations_sample` claims. A row whose form yields zero hits is a fabricated or stale row unless its notes explain why.

**C2 — Inventory completeness cross-check.** Walk `.context/praxis/research/sek-rename-surface-inventory.md` section by section. Every identifier form the inventory names must be covered by at least one ledger row or an explicit keep-forever/scope-boundary entry. Anything the inventory names that the ledger silently omits is a finding — the ledger's whole purpose is that Phase 2 trusts it as complete.

**C3 — Independent discovery sample** (anti-pattern semantics: an unlisted form is a finding). Run your own enumeration sample per stratum — e.g. `rg -io 'wce[a-zA-Z_]*' --glob '!.context' --glob '!.frameworks' --glob '!.claude' --glob '!node_modules' --glob '!site/web/wp' -g '!**/vendor/**' -g '!**/dist/**' | sort -u | head -60`, an equivalent `wpce` pass, and `rg -F 'cf-'` over `src/` and the plugin trees — and check a sample of the distinct forms you surface against the ledger. Any distinct legacy form absent from the ledger (and not covered by an exclusion entry) is a completeness finding.

**C4 — Keep-forever and consumer audit.** Two halves. (a) Keep-forever: confirm the keep-forever `cf-` rows are genuinely third-party identifiers by checking the trees where they live — `rg -F` over `site/web/app/plugins/wordpress-seo/` and `site/web/app/plugins/contact-form-7/` — and confirm no project-owned code in the included paths references those third-party classes. A project-owned identifier marked keep-forever loses a rename; a third-party identifier recorded as a rename row invites sba-2-1 to edit excluded trees. (b) Consumer: read `src/integrations/yoast/index.ts` — it queries `.cf-section-editor` six times and is a mount-class rename consumer the plan's sba-2-1 consumer list omits. The ledger's `.cf-section-editor` row MUST record this file in `locations_sample` or notes; its absence is a finding with Phase 2 breakage consequences (the Yoast MutationObserver would query a class that no longer exists).

**C5 — Target-scheme fidelity.** Spot-check at least 10 `new_form` values against spec.md Decisions Register item 2 (including the dev domains). Any target not traceable to the Register that is not marked `OPEN` is an invented naming decision — a finding. Also re-run the ledger's own duplicate-target scan: two distinct `old_form`s mapping to the identical `new_form` where the originals were distinct identifiers is a collision finding.

**C6 — Reproducibility.** Re-run the three Headline counts commands and at least one Sweep record command verbatim. Commands that error, or counts wildly divergent from the recorded values (beyond drift a fresh working tree explains), are findings — the ledger's evidence must be reproducible.

## Phase Q — Qualitative Review

Read the deliverable in full, then assess:

- **Atomic-change groups**: the handshake group's membership matches the actual contents of `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` (read it — custom header fields, the guard duplicated at priorities 10 and 20, the `wpce-core` autoload path) and the notes preserve the intentional guard duplication; the three-layer env-var group names all three layers; PHP↔JS pairs all carry a non-`none` boundary value.
- **Task-assignment sanity**: assignments match the plan's Phase 2 boundaries (runtime identity → sba-2-1, docker/Makefile/env/Playwright/CLI/domains → sba-2-2, docs prose and console prefixes → sba-2-3). Spot-check any row whose assignment looks misrouted against `project-plan.md`'s task descriptions; split-across-task forms (e.g. `.wce.yml`) must carry the split explanation in notes.
- **Collision check substance**: the Target-prefix collision check quotes real commands and real output, not an asserted "clean".
- **Internal coherence and style**: no dangling cross-references, ordering rule stated and followed, flowing prose in the prose sections per `.frameworks/praxis/references/communication-style.md`.

Qualitative feedback rules: be specific with exact rows and section names; do not flag style nitpicks; if no issues, omit the feedback section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| Phases S, P, C, Q pass (Po documented-skip stands), no findings | `pass` |
| Findings, iteration < 3 | `iterate` |
| Findings, iteration = 3 | `fail` |

## What you do NOT do

Do not modify the deliverable or any project file. Do not run state-changing git commands. Do not summarise error output — paste it verbatim. Do not decide a finding is ignorable — report everything you observe.

## Output

Write the evaluator result to the handoff path the orchestrator provides, using `.context/praxis/templates/handoff/evaluator-result.md`. For large payloads (≥200 lines of evidence), write the skeleton first and Edit-append evidence sections. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
