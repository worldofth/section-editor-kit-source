# Evaluator — fr-4-1: `.frameworks/frontend/routes/sitemap/SKILL.md` + behavioural validation

You are the evaluator for a markdown-only task with two deliverables: `.frameworks/frontend/routes/sitemap/SKILL.md` (the conversational sitemap route) and `generator/validation-evidence.md` (the main-thread behavioural-validation record). There is no source code to type-check, lint, test, or build. Confirm the task's `validations` array in `tasks/index.yaml` is empty (`[]`) before proceeding; if it is not, stop and flag.

This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` — **read that template in full at runtime and follow its phase procedures verbatim**, in particular the always-on Phases **S / P / Q**, **Phase Behavioural-S** (the five sub-checks with the df2-6-1 worked example), and the **Phase Po** two-branch rule. This prompt names which phases run and their task-specific bindings; it does not restate the template's procedures.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

> Search-tool note: `grep` is aliased to `rp` in this shell — never invoke `grep`/`grep -E`. Use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches; pass leading-`-` patterns after `--` or via `-e`.

Read the generator's handoff at `handoffs/generator-result-{iteration}.md` and both deliverables first. **Do NOT re-execute the scenario** — re-execution conflates the generator and evaluator roles and introduces evidence-drift. Your load-bearing job for the evidence file is *recording-vs-source cross-checking*: independently re-read the named source files and confirm the recording is verbatim, grounded, and complete.

## Phase set for this task

Run, in order: **Phase S**, **Phase P**, **Phase Q**, **Phase Behavioural-S** (load-bearing), **Phase Po** (RUN — see below), and the **Runtime-Re-verification-Embedding** check (in place of Phase C). Do NOT run Phase C's history-source form (there are no question-corpus detail files), Phase A (`two-pass-acceptance-audit` not prescribed), Phase E (no exhaustive-coverage claim), or Phase R (`reality_test` not set).

## Phase S — Structural Verification

1. Confirm `.frameworks/frontend/routes/sitemap/SKILL.md` exists (first file under `routes/sitemap/` — confirm the directory was created) and `generator/validation-evidence.md` exists with the prescribed structure (Scenario 1 + Scenario 2 sections each with Fixture setup / Simulated user input / Recorded SKILL response / Observation checklist / Verdict; a `## Cross-scenario observations` section; the `## Assumption Validation Log — proposed transitions` section; a `## Cleanup` section).
2. Run `git status`. The only new/changed files should be the two deliverables plus task-folder bookkeeping. No `.ts`/`.tsx`/`.php`; no changes to the Phase 1–3 deliverables (`routes.md`, the references, the templates, `routes/init/SKILL.md`) or the Phase 2 playground infra; no writes into `.context/{brand,marketing,discovery}/`; **no real `sitemap.md`** authored; and — critically — the throwaway target tree (`.context/frontend/subjects/wp-component-editor/targets/{throwaway}/`) MUST NOT appear (it is removed at scenario close; verified in Behavioural-S5). Any such change is a scope-drift finding.
3. Confirm the SKILL frontmatter is well-formed for a user-invocable conversational route: `name`, `description` (with trigger phrases), `argument-hint: <target>`, `user-invocable: true`, `model`, `effort`. A missing `argument-hint`, `user-invocable`, `model`, or `effort` key is a finding.

## Phase P — Pattern-Parity (against the conversational archetype)

Compare the SKILL against `.frameworks/brand/routes/brand-framework/SKILL.md`. Confirm the conversational-workshop shape is present and in order: full frontmatter → `## Philosophy and Lifecycle Role` → `## Context Loading on Startup` (ordered, pre-init probes first) → `## Pre-init Refusal` → `## Phase-Gated Session Flow` (per-phase H3s, each ending in a verbatim gate sentence) → a named four-element contract (each element an H3) → `## Boundaries` → `## What This Route Does NOT Do`. Confirm the domain content is sitemap-specific (whole-site IA, sibling-context ingestion), NOT a copy of the brand runner's question-corpus/coverage-lens machinery. Confirm prose follows the frontend `communication-style.md` convention.

**Phase-gate verbatim check.** The gate sentence `Wait for user to explicitly approve moving forward, then proceed to Phase N.` must appear once per non-final phase, and the final phase's `Wait for user to explicitly approve moving forward.` without a forward pointer. Run a case-insensitive positive grep (`rg -i "wait for user to explicitly approve moving forward"`); confirm one hit per phase. This route IS gated — a missing gate is a High finding.

## Phase Q — Qualitative Review

Read both deliverables in full (use Read for first-iteration new files). Check:
- **Conversational, not deterministic** — the SKILL is a phase-gated workshop with approval gates and open-ended dialogue, NOT a deterministic scaffold (contrast `init`). Gate-collapse-forbidding preamble present.
- **Main-thread operation stated** — the Philosophy/Boundaries sections state single-voice main-thread facilitation and no sub-agent dispatch.
- **Design-only boundary** — the SKILL states it authors no Blade / SEK YAML / interactivity and no wireframes/designs/pins; it writes only `targets/{target}/sitemap.md` and reads-never-writes the sibling `.context/` trees.
- **The four-element contract** is task-appropriate (re-entry / sibling-context ingestion & runtime re-read / whole-site-map ownership / sitemap-artefact format), each element an independently-checkable H3.
- **Pre-init refusal** carries its three required elements (tree-absent explanation, `/frontend init <target>` recovery path, no-artefact-written assertion) and runs before the first gate.
- **Element 4 schema-parity** — the SKILL's `sitemap.md` schema byte-mirrors `.frameworks/frontend/templates/sitemap.md` and spec Data Models (H1 `# Sitemap — {target}`; per-page `## {Page}` + prose + `yaml` block with `page`/`purpose`/`intent`/`primary-cta`/`user-flow:{entry,exit}`), and Element 4 names the `page` id as the downstream cross-reference key. A drift from the fr-1-3 template is a High finding.
- **Handoff Acceptance Reasoning is substantive** — enumerates the gates with line + verbatim sentence, the four elements with fields, the boundaries statements, the pre-init three elements, and the Element-4 parity source. Boilerplate ("all gates present, all elements structural") is a finding.

## Phase Behavioural-S — Behavioural-Evidence Audit (THE load-bearing phase)

Follow the template's Behavioural-S1…S5 procedure and severity scheme. Do NOT re-execute the scenario. Task bindings:

- **Behavioural-S1 — Quote-Source Verification.** For every quoted SKILL-response excerpt in `validation-evidence.md`, independently re-read the named source and confirm it appears **verbatim**. High-value anchors: the discovery foundation intent line against `.context/discovery/subjects/wp-component-editor/foundation.md`; the primary-conversion-door naming against the marketing active-cycle conversion-hub session (resolve the active cycle yourself by reading each `cycles/*/cycle.yaml` for `status: active`); the brand voice cue against `.context/brand/subjects/wp-component-editor/system/voice.yaml`; any `sitemap.md`-schema excerpt against `.frameworks/frontend/templates/sitemap.md`. Also verify the recorded **Phase-1 gate sentence** appears verbatim in the authored SKILL. A quoted excerpt absent from its named source is **Critical**; paraphrase in a quote-attributed context is **High**; a reworded non-quote state-summary is **Medium**; whitespace drift is **Low**.
- **Behavioural-S2 — Content-Surface Source-Artefact Verification.** Run only if the recording quotes a "most-recently-modified artefact" content excerpt. If the scenario quotes a specific sibling artefact as the content surface, confirm identity with `stat --format='%y %n' <glob> | sort -r | head -5` (nanosecond precision — NOT `%Y` epoch; avoid bare `ls -lt`, the `eza` alias breaks the column shape) and confirm the quoted sentence appears verbatim in it. Mismatch is **High**. If the scenario records no such excerpt, note S2 as not-applicable.
- **Behavioural-S3 — Routing-Sort Verification.** The fresh-target Scenario 1 finds no prior `sitemap.md`, so Element 1 records no prior state and there is no version-sort to check — confirm the recording reflects the no-prior-artefact path and that the SKILL **waits at the Phase-1 gate rather than auto-advancing** (a recorded auto-advance past a gate without the simulated `"yes"` is a **Critical** no-auto-dispatch violation). If the evidence additionally exercised the re-entry (prior-artefact) path, verify its routing options (refine / start fresh) are both present with an explicit wait.
- **Behavioural-S4 — AVL Grounded-Citation Verification.** For each row in the evidence file's `## Assumption Validation Log — proposed transitions`, confirm the citation names a **specific scenario number AND observation number**, not a boilerplate gesture. For any `Refined`/`Invalidated` proposed outcome, confirm a counterexample is present. Confirm the A1 proposal is honest about partial-vs-full evidence (authoring one route is partial evidence for the route-decomposition assumption). Boilerplate citation or a missing counterexample is **Medium**. The generator only *proposes* here; the documentation step writes spec.md — do not confirm spec.md was edited and do not edit it yourself.
- **Behavioural-S5 — Cleanup Verification.** Independently confirm the throwaway scaffold was removed: `ls .context/frontend/subjects/wp-component-editor/targets/{throwaway}/` (use the throwaway target id named in the evidence's Fixture setup) must error with "No such file or directory". Any other output (a lingering scaffold) is **Critical**.

## Phase Po — Portability Grep (RUN — scoped to the portable SKILL)

Phase Po **runs**: `routes/sitemap/SKILL.md` is portable framework content that ships across projects, so its subject/target must be `{subject}`/`{target}` parameters. Run over the SKILL only:
1. `rg -i "wp-component-editor" .frameworks/frontend/routes/sitemap/SKILL.md` — expected **zero hits**. The subject id must appear only as `{subject}`. A literal hit is a portability-leak finding (High).
2. `rg -i "wce-config|sek\.dev|tom-hopkins|npm run|make up|make down|make ps|docker|wp-admin" .frameworks/frontend/routes/sitemap/SKILL.md` — expected zero hits (the sitemap route is a conversational facilitator; project tooling should not appear at all). Any hit leaks the authoring environment.
3. `rg -in "\bwebsite\b" .frameworks/frontend/routes/sitemap/SKILL.md` — a bare `website` baked into an instruction (rather than an illustrative "e.g. `website`" for `{target}`) is a portability finding.

The `validation-evidence.md` deliverable and the throwaway target tree are **exempt** — they legitimately name the real subject `wp-component-editor` and the throwaway target as project-state validation records; do NOT grep them for portability. Record the Po outcome explicitly (a silent skip is a process failure).

## Runtime-Re-verification-Embedding check (in place of Phase C — `spec-assumption-verification` two-level)

`spec-assumption-verification` is prescribed; its applicable sub-pattern here is template-author-embeds-runtime-reverification (two-level). The SKILL is itself a template a future runtime executes against sibling context that drifts. Confirm the SKILL **embeds a runtime re-read instruction** directing its future runtime to re-read the live sibling artefacts and treat the live file as authoritative ("the live file wins"), rather than baking in a frozen snapshot. Locate it in the Context Loading section and/or Element 2. Absence of any runtime re-read instruction is a **High** finding — half the two-level discipline (authoring-time verification without runtime re-verification) is not sufficient for a template deliverable.

## Verdict

Any Critical (scope drift; a real `sitemap.md` authored; a write into a sibling `.context/` tree; a change to Phase 1–3 deliverables; a Behavioural-S1 quote-source mismatch or Behavioural-S3 auto-advance; a Behavioural-S5 cleanup failure) or unresolved High (Element-4 schema drift; portability leak; missing runtime-re-read embedding; missing phase gate) → `iterate` (`fail` on iteration 3). Medium (boilerplate AVL citation; weak Acceptance Reasoning) → `iterate` unless already fixed. Only Low findings → `pass` with findings documented. All of Phases S / P / Q / Behavioural-S / Po (scoped) and the Runtime-Re-verification check must pass for an overall `pass`.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`. On a non-pass verdict, include `next_step: generator`. Capture any command output verbatim — never summarise `ls` / `git status` / grep output. After the assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only.
