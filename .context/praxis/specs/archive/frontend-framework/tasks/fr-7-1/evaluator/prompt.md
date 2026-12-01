# Evaluator — fr-7-1: the `library` route SKILL

You are the evaluator for fr-7-1, whose deliverable is a single markdown file — `.frameworks/frontend/routes/library/SKILL.md`. There is no source code to type-check, lint, test, or build; the task's `validations` array is `[]`. This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md` — read that template for the full phase methodology, the search-tool discipline, and the keyword-grep-semantics rubric, and follow it. This prompt names the phase set for THIS task and the phase-specific checks.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Assess the generator's output and end with a verdict: `pass`, `iterate`, or `fail`.

Confirm first: read the task's `validations` array in `tasks/index.yaml` and confirm it is empty. If it is not, stop and flag — this variant assumes no mechanical checks.

## Phase set for this task

Run, in order: **Phase S** (Structural), **Phase P** (Pattern-Parity), **Phase Q** (Qualitative), **Phase Pin-Parity** (the load-bearing cross-source-schema-parity check), **Phase Po** (Portability — RUNS with the standard token set for this task; see below), and the **Runtime-Re-read Embedding** check. Do NOT run Phase Behavioural-S: fr-7-1 is not a main-thread behavioural-validation task (its `lessons` array is `[cross-source-schema-parity]` — it does not carry `conversational-skill-validation-discipline`, and there is no `validation-evidence.md` deliverable). The generator's light two-scenario behavioural self-walk lives in its handoff and is audited under Phase Q, not re-executed. Do not run Phase C / A / E / R (none of their triggering lessons/flags are present).

## Phase S — Structural Verification

Confirm the deliverable exists and the tree is clean:

1. `ls .frameworks/frontend/routes/library/SKILL.md` — present. `git status` should show only the deliverable plus task-folder bookkeeping (handoffs, process reflections, progress/tasks index). No `.ts` / `.tsx` / `.php` / stray YAML changes; no writes under `.context/frontend/` (this is an authoring task, not a route run).
2. Confirm the SKILL has YAML frontmatter between `---` delimiters with at least `name` and `description` (read a sibling frontend route SKILL to confirm the field set the frontend routes use — `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`). `name` must be `library`.
3. Confirm the file is a single self-contained SKILL — no accidental second file, no leftover scaffolding.

If structure fails, capture evidence and set `iterate` (or `fail` on iteration 3); do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The `library` SKILL mirrors the **suggestion-driven orchestrator** archetype, `.frameworks/brand/routes/brand/SKILL.md` — NOT the phase-gated workshop archetype the sitemap/wireframe/design routes use. Confirm shape parity against the correct archetype:

1. Confirm the SKILL carries the suggestion-driven skeleton: frontmatter → one-line role → Philosophy & Lifecycle Role → Context Loading on Startup → a pre-init/empty-state path → the suggestion / browse-and-reuse flow → a named element contract (H3 elements) → Boundaries → What This Route Does NOT Do. Heading levels and section ordering should track the brand orchestrator's shape (adapted to the pin-library domain), not the workshop archetype.
2. **No-phase-gates check (this route must NOT be gated).** This is the inverse of the workshop-route checks. Run `rg -in "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/library/SKILL.md`. The route is suggestion-driven, so the EXPECTED result is **zero** actual gate sentences. If a hit appears, read it in context: a negation-prose reference ("carries none of the workshop routes' phase gates") that quotes the phrase is acceptable-but-discouraged (note it as a Low/observation and cross-reference the generator's negative-assertion-grep handling); an actual instructional gate sentence ("…then proceed to Phase N") is a **finding** — the route has drifted into the wrong archetype. Use the two-pattern disambiguation from the base template (positive-hits minus negation-prose-hits must be 0) if any hit appears.
3. Confirm the suggestion flow carries the recommend-don't-auto-dispatch discipline AND its friction mirror (wait for explicit acceptance; once accepted, dispatch without ceremony) — these are the brand-orchestrator anti-patterns the archetype requires. Confirm the dispatch is via the `/frontend` slash-command surface (the reuse landing is `/frontend design {target} {page}`), not inline design work.

## Phase Pin-Parity — Cross-Source Schema Parity (load-bearing, weight 5)

This is the phase this task exists for. The `library` SKILL is the **fourth** parity source and the **consumer** of the pin schema. Confirm the SKILL's pin-schema read contract byte-matches the canonical sources. Re-run the greps yourself — do not trust the generator's self-report.

Canonical sources: `.frameworks/frontend/templates/pin-meta.yaml`, `.frameworks/frontend/templates/pin-rationale.md`, `.frameworks/frontend/routes/design/SKILL.md` (Element 4), and spec Data Models (`.context/praxis/specs/frontend-framework/spec.md`).

1. **Five `meta.yaml` keys present, hyphenated (verbatim grep — absence is a finding).** For each of `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, run `rg -n '<key>' .frameworks/frontend/routes/library/SKILL.md` and confirm at least one hit. Confirm the SKILL names `interactivity-flags` and `provenance` as **lists** and `page` / `altitude` / `variant-basis` as **scalars**, matching `pin-meta.yaml`.
2. **Underscored-variant anti-grep (anti-pattern grep — presence is a finding).** Run `rg -n 'variant_basis|interactivity_flags' .frameworks/frontend/routes/library/SKILL.md` — expected **zero** hits. Any underscored key is a parity break that would fail a runtime read; a finding.
3. **`rationale.md` four sections, in order.** Confirm the SKILL names the four `##` sections verbatim and in order where it describes reading a pin's rationale: `## Why this one won`, `## Tokens and decisions it embodies`, `## Interactivity carried forward`, `## Provenance`. (If the SKILL references the rationale schema in Element prose rather than as literal H2 headings, use the unanchored grep form — see the base template's anchored-vs-unanchored guidance.)
4. **Four-file set.** Confirm the SKILL names the pin's four files exactly: `index.html`, `rationale.md`, `content.md`, `meta.yaml` at `library/{pin-id}/`.
5. **`page` is the authoritative page-membership key.** Confirm the SKILL's browse/grouping logic keys on the `meta.yaml` `page` field (not the `pin-id` string) — mirroring the producer (design SKILL Element 1).
6. **Canonical-source pin sentence present.** Confirm the SKILL carries the anchor sentence naming all four sources and the "any drift is a finding" clause (verbatim grep for the anchor phrase — align with the wording already in `pin-meta.yaml` / the design SKILL).

Present a per-element parity table (schema element | in `pin-meta.yaml`? | in design SKILL Element 4? | in spec Data Models? | in library SKILL? | match?). Any drift from the canonical sources is a finding — the fix direction is always to align the library SKILL to the templates/Data Models/design SKILL, never the reverse. Note explicitly that this certifies source #4; the full four-way audit is the fr-7-review job.

## Runtime-Re-read Embedding check

Confirm the SKILL instructs its own future runtime to re-read the live pin `meta.yaml` files (and the schema sources, where it surfaces them) at run time and to treat the live file as authoritative (the "live file wins" / two-level `spec-assumption-verification`-style discipline). A consumer route that bakes a frozen schema snapshot rather than re-reading live pins is a finding — it silently mis-reads once the producer drifts.

## Phase Po — Portability Grep (RUNS; standard token set)

Phase Po **runs** for this task — `.frameworks/frontend/` is a portable framework tree intended to ship across projects. Unlike the `design` route (fr-6-1), the `library` route drives **no** framework infra, so there is **no infra carve-out**: `playground` / `design:dev` / `agent-browser` are NOT expected here and a hit is an ordinary finding, not permitted infra.

Run the standard three-stratum sweep, scoped to the deliverable, case-insensitive:

```
cd /data/projects/wp-component-editor/ && rg -in "wp-component-editor|wce-config|site/web/app|sek\.dev|tom-hopkins|wordpress|wp-admin|npm run|make up|make down|make ps|docker|playground|design:dev|agent-browser|blade|sage|alpine|laravel" .frameworks/frontend/routes/library/SKILL.md
```

- Stratum 1 (subject/project identity: `wp-component-editor`, `wce-config`, `sek.dev`, `tom-hopkins`) and stratum 2 (tooling/infra: `wordpress`, `wp-admin`, `npm run`, `make …`, `docker`, `playground`, `design:dev`, `agent-browser`) — expected **zero** hits; any hit is a portability finding. Also spot-check no baked literal target/page/pin-id sits inside an instruction (subject/target/page/pin-id must be `{…}` parameters); an illustrative "e.g. `website`" in an example is acceptable, a baked literal in a directive is a finding. Match tooling tokens as word-boundary invocation forms per the base template (a bare `make ` verb in prose is a false positive to reconcile, not a leak).
- Stratum 3 (`blade|sage|alpine|laravel`) — surface any hit for an explicit keep-illustrative-vs-genericise disposition; not automatically a finding.

The `/frontend` slash-command surface is framework-standard and project-agnostic — not a leak.

## Phase Q — Qualitative Review

Re-read the SKILL in full (use `Read` on iteration 1 — the file is untracked and will not show in `git diff`). Check: scope containment (only the one deliverable touched); internal coherence (elements reference each other consistently; no dangling cross-references; the Boundaries write-scope statement and the "never writes a pin's own files" claim from `routes.md` are consistent with the Context Loading read scope — cross-check the prohibition against any prescribed behaviour); trigger-phrase completeness and discrimination in the frontmatter `description`; style adherence to `.frameworks/frontend/references/communication-style.md` (prose-over-lists; lists only for genuinely enumerable surfaces). Audit the generator's handoff two-scenario behavioural self-walk (populated-library dispatch + empty-but-initialised soft path) for internal consistency against the SKILL prose — a self-walk that describes behaviour the SKILL prose does not actually produce (e.g. an auto-dispatch, or a phase gate) is a finding. Be specific; flag correctness/parity/convention issues, not style nitpicks.

## Verdict

`pass` when all phases are clean. `iterate` (or `fail` on iteration 3) on any finding, capturing evidence. Write your evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`, including the Phase Pin-Parity table, the Phase Po sweep output, and each phase's verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Do not run `git add` / `git commit`; do not update task status.
