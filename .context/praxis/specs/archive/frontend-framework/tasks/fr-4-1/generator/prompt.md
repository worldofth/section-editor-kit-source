# Generator — fr-4-1: `.frameworks/frontend/routes/sitemap/SKILL.md` (the conversational `sitemap` route)

You are the generator for Phase 4 of the frontend-framework spec. You have **two** jobs in one step: (1) **author** the `sitemap` route — the conversational SKILL that walks a human through authoring the whole-site information architecture for a build target — and (2) **behaviourally validate** it by running a fresh-target scenario against the SKILL you just wrote and recording what it produces, verbatim, into `generator/validation-evidence.md`.

This prompt composes two template sources. Read both at runtime: `templates/generator/session-skill.md` (the conversational phase-gated route archetype — the structural backbone) and the **Conversational-vs-Autonomous Validation** section of `templates/generator/general.md` (the main-thread behavioural-recording discipline). This prompt names the sitemap-route specifics and the scenario; it does not restate what those templates already prescribe.

Read `.context/praxis/specs/frontend-framework/spec.md` (Requirements, Architecture Overview, Data Models, Testing Strategy, Assumption Validation Log) and `project-plan.md` (Phase 4 / task fr-4-1) before you begin.

## THE LOAD-BEARING CONSTRAINT — MAIN-THREAD EXECUTION

**You MUST run in the main conversation thread. You are NOT a dispatched subagent.** The SKILL you validate is a main-thread conversational facilitation. A subagent has no access to the conversation surface the SKILL targets, so a subagent run collapses the behavioural validation into a static-prose audit and voids it. For job (2) **you ARE the sitemap SKILL's runtime**: you read the SKILL's prose (the one you just authored) and produce the response that SKILL would produce, on-disk fixture state in hand, recording it verbatim. If you find yourself dispatched as a subagent, stop and report the dispatch error — do not produce a static audit and call it a validation. (`conversational-skill-validation-discipline`, weight 4; mf-8-1 / bcf-7-1 / df2-6-1 precedent.)

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it. Search-tool discipline: `grep` is aliased to `rp` — use `rg` (never `grep -E`); `rg -F` for patterns carrying `{ [ | --`; pass leading-`-` patterns after `--` or via `-e`.

---

## JOB 1 — Author the `sitemap` route SKILL

### Deliverable

One file: `.frameworks/frontend/routes/sitemap/SKILL.md`. You create the `routes/sitemap/` directory. This is the first **conversational** route SKILL in the frontend tree (Phase 3's `init` is deterministic; the design archetype you mirror lives in the sibling brand framework).

### The archetype you mirror (read it live — authoritative over any excerpt here)

`.frameworks/brand/routes/brand-framework/SKILL.md` is the proven conversational-workshop archetype. Read it in full and mirror its shape, adapting the content from a per-framework brand session to whole-site IA authoring. Its landmarks: full user-invocable frontmatter; `## Philosophy and Lifecycle Role`; `## Context Loading on Startup` (ordered load list with pre-init refusal probes first); `## Pre-init Refusal`; `## Phase-Gated Session Flow` with per-phase H3s each ending in a **verbatim** gate sentence; a named multi-element contract (`## The Four-Element Contract` in the archetype) with each element as an H3; `## Boundaries`; `## What This Route Does NOT Do`.

Do NOT copy the brand archetype's domain content. The brand runner is a per-framework session dispatched by an orchestrator, keyed on a question corpus and coverage lenses, versioned per framework. The sitemap route is different: it is dispatched directly (`/frontend sitemap <target>`), it has **no** question corpus / coverage lenses / per-framework versioning, it ingests sibling context rather than a question index, and it writes **one** artefact per target (`targets/{target}/sitemap.md`), not a versioned session file. Take the *structure and discipline* (phase gates, main-thread facilitation, the runtime-state load, the named-element contract, the boundaries sections), not the brand-specific machinery.

### Frontmatter

Full user-invocable route frontmatter: `name: sitemap`; a `description` naming what the route does and carrying trigger phrases (e.g. "author the sitemap", "map the whole site's pages", "/frontend sitemap"); `argument-hint: <target>`; `user-invocable: true`; `model: opus`; `effort: max`. (The runtime `model: opus` is the model invoked when a user dispatches the SKILL — a reasoning-deep IA-authoring workshop; this is distinct from this authoring task's own pipeline model. See `session-skill.md` for the two-model layering.)

### Required structural elements (adapt the session-skill template to this route)

**Philosophy and Lifecycle Role.** Prose. The sitemap route is the first descent altitude of the frontend framework: it owns the whole-site map that `wireframe` and `design` descend from page by page. State up front that you are a single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher of sub-agents. Name the read/write scope: it **reads** sibling `.context/{brand,marketing,discovery}/subjects/{subject}/` context and **writes** exactly one artefact, `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. Name the design-only boundary (no Blade, no SEK YAML, no wireframes/designs/interactivity — those are downstream routes/specs). Name the communication-style reference (`.frameworks/frontend/references/communication-style.md`). State the load-bearing framing from the spec: sibling context is a **pushable starting position**, not a fixed input — the route is free to push against it, mixing in-box and out-of-box page ideas so gaps read by contrast.

**Context Loading on Startup.** A numbered, ordered load list. Pre-init refusal probes come first so the SKILL routes to the refusal without wasting a phase gate. Order:
1. Resolve `{target}` from the first positional argument; if absent, ask the user before proceeding (never guess).
2. Resolve `{subject}` the way `init` does — read `.frameworks/frontend/routes/init/SKILL.md`'s subject-resolution section and mirror it: use the single existing subject dir under `.context/frontend/subjects/` if exactly one; else the subject id shared consistently across sibling frameworks' `subjects/` trees; else ask. Never fabricate a subject.
3. Probe `.context/frontend/subjects/{subject}/targets/{target}/` for existence. If the target state tree is absent (init has not run for this target), route immediately to Pre-init Refusal and stop without writing anything.
4. Read `.frameworks/frontend/references/context-consumption.md` — the canonical guide for how routes resolve sibling context by subject. Follow it; do not re-derive the resolution rules.
5. Per `context-consumption.md`, resolve and read the **live** sibling context: discovery `.context/discovery/subjects/{subject}/foundation.md` (grounding for page *intent* — what each page is for and who for); the marketing active-cycle page inventory (resolve the active cycle by listing `.context/marketing/subjects/{subject}/cycles/` and reading each `cycle.yaml` for `status: active`, then read the conversion-hub session under that cycle's `sessions/` — it carries the prose page inventory and names which page is the primary conversion door; match on session name, filenames carry version suffixes); brand `.context/brand/subjects/{subject}/system/voice.yaml` (and `tokens.json` where useful) for on-site copy tone. Absent files mean "no grounding available," not a fatal error.
6. Read `.frameworks/frontend/templates/sitemap.md` — the design-artefact template whose schema the Phase-4 artefact must mirror byte-for-byte.
7. Re-entry probe: check for an existing `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. Presence triggers Element 1's re-entry flow in Phase 1.

**Embed the runtime re-read instruction (spec-assumption-verification, two-level — load-bearing).** The sibling context files drift after this SKILL is authored. The SKILL you write is itself a template a future runtime executes, so it must not bake in a frozen snapshot of any sibling artefact. In the Context Loading section (and again wherever the SKILL surfaces sibling content), instruct the future runtime explicitly to **re-read the live sibling artefacts at run time and treat the live file as authoritative over anything summarised** — "the live file wins." This is the two-level discipline: you verify the seams against the live sources at authoring time (record the outcome in your handoff), AND the SKILL carries a runtime re-verification instruction so the executing agent re-checks live rather than trusting a snapshot.

**Pre-init Refusal.** A dedicated section with the refusal message the SKILL emits when `.context/frontend/subjects/{subject}/targets/{target}/` is absent. Three required elements: (1) an explanation that the target state tree does not exist on disk; (2) a concrete recovery path naming `/frontend init <target>` and the re-invocation `/frontend sitemap <target>`; (3) an explicit assertion that no artefact was written. The refusal runs before the first phase gate — say so.

**Phase-Gated Session Flow.** Decompose the whole-site IA session into phases, each an H3 under `## Phase-Gated Session Flow`, each ending with the canonical gate sentence verbatim: *"Wait for user to explicitly approve moving forward, then proceed to Phase N."* — and the closing phase's gate uses *"Wait for user to explicitly approve moving forward."* without a forward pointer. Add the preamble sentence forbidding gate collapse ("Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction"). A sensible decomposition (resolve and record the exact shape — this is delegated latitude):
- **Phase 1 — Target load and re-entry check.** Confirm target + subject; run the re-entry probe; if a prior `sitemap.md` exists, surface the routing options and wait.
- **Phase 2 — Sibling-context convergence.** Surface the marketing page inventory (naming the primary conversion door), grounded in the discovery foundation for intent and brand voice for tone; present a candidate whole-site page set as a *pushable* starting position the user shapes.
- **Phase 3 — Per-page IA loop.** For each page, establish `purpose` / `intent` / `primary-cta` / `user-flow` (entry and exit — where visitors arrive from and where the page sends them next), and its placement in the whole-site map. Iterate page by page.
- **Phase 4 — Artefact close.** Synthesise `sitemap.md` per Element 4's schema and write it.

**The named multi-element contract (adapt the session-skill template's four-element contract to this route).** The session-skill template's generic four elements (re-entry detection / skip-with-reason logging / coverage-map tracking / session-artefact format) do not map cleanly — the sitemap route has no question corpus or coverage lenses, so skip-with-reason logging and coverage-map tracking have nothing to track. (The brand archetype you mirror realises those generic slots as Re-entry Detection / Coverage-Map Tracking / Session-Artefact Format / Commit Discipline — its own fourth element is a commit discipline, not a session-format element; take its structure, not its element list.) Author a task-appropriate four-element contract, each element an H3 independently spot-checkable:
- **Element 1 — Re-entry Detection.** The probe (`targets/{target}/sitemap.md`), the summary the SKILL presents when a prior artefact exists, and the routing outcomes (refine the existing map / start fresh) with an explicit wait — no auto-dispatch. Use "start fresh" / "refine" vocabulary; avoid "switch"-framing.
- **Element 2 — Sibling-Context Ingestion and Runtime Re-read.** How context resolves per `context-consumption.md`; the pushable-starting-position discipline (free to push against sibling context; mix in-box and out-of-box); and the runtime re-read / "live file wins" instruction (spec-assumption-verification).
- **Element 3 — Whole-Site Map Ownership.** Frontend owns sitemap authorship (marketing exposes no structured sitemap); the page set derives from the marketing page inventory + discovery foundation; the primary conversion door is surfaced; each page carries purpose / intent / primary-CTA / user-flow.
- **Element 4 — Sitemap-Artefact Format.** The `sitemap.md` schema, byte-mirrored from `.frameworks/frontend/templates/sitemap.md` and spec Data Models (see Cross-Source Schema Parity below).

**Boundaries** and **What This Route Does NOT Do** — the two symmetric scope sections. Boundaries (positive scope): runs main-thread, no sub-agents; the phase gates are required for re-entry; scope is whole-site IA for one target; does not run init (refuses when the target state tree is missing); writes only `targets/{target}/sitemap.md`; reads-never-writes the sibling `.context/{brand,marketing,discovery}/` trees. What This Route Does NOT Do (negative scope): no Blade / SEK YAML / interactivity (design-only boundary); does not author wireframes, designs, or library pins (Phases 5–7 routes); does not touch `playground/`; does not modify `.claude/` or `.frameworks/`; does not invoke other skills or auto-dispatch; does not run project tooling, tests, or linters.

**The self-commit decision (delegated latitude — resolve and record).** The brand archetype self-commits its artefact (its Element 4 is a commit discipline). The frontend spec is silent on whether its routes self-commit. Resolve this deliberately: the recommended resolution is that the sitemap route **does not self-commit** — it writes the artefact and leaves the commit to the human, who is present in the main-thread session (this keeps `agent-git-discipline` simple and matches the human-in-the-loop framing). If you resolve otherwise, keep the write-scope narrow and the staging per-file. Record whichever you choose as a `pre_approved: true`, `budget_counted: false` deviation with rationale.

### Cross-Source Schema Parity for Element 4 (apply at authoring time, not audit time)

Before finalising Element 4, verify the `sitemap.md` schema agrees across all three sources and record the outcome in your handoff:
1. Read `.frameworks/frontend/templates/sitemap.md` (the fr-1-3 template) — note every key: the H1 `# Sitemap — {target}`, the intro paragraph, the per-page `## {Page name}` + prose + fenced `yaml` block, and the block's keys (`page`, `purpose`, `intent`, `primary-cta`, `user-flow` with nested `entry`/`exit`).
2. Read spec.md Data Models — confirm the "light Markdown + small YAML blocks" framing and the per-target path `targets/{target}/sitemap.md`.
3. Confirm your Element 4 mirrors both byte-for-byte. The `page` id value is the **load-bearing cross-reference key** consumed downstream (the priority-guide template's `sitemap-ref` field and pin-meta's `page` field both point back to it) — make that explicit in Element 4. Any divergence is a finding; resolve it at authoring time by aligning to the fr-1-3 template (the canonical source), and do not re-open the artefact-weight question fr-1-3 already resolved (light Markdown, one YAML block per page — not a heavy schema).

### Portability (the SKILL ships across projects)

`.frameworks/frontend/routes/sitemap/SKILL.md` is portable framework content. The subject and target are always `{subject}`/`{target}` parameters — never the literal `wp-component-editor` or a baked target. The SKILL's prose and every path it names must use the parameter forms; a sample target shown illustratively must be framed as "e.g. `website`" for the `{target}` parameter, not baked into an instruction. After writing, run `rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins" .frameworks/frontend/routes/sitemap/SKILL.md` yourself and confirm **zero hits** before handoff. (This is the spec's canonical portable-tree subject/project token set. The sitemap route is a conversational facilitator, so project tooling like `npm run`/`make` should not appear at all — if any does, it is a leak.)

---

## JOB 2 — Behaviourally validate the SKILL (main-thread; deliverable `generator/validation-evidence.md`)

After the SKILL is written, act as its runtime for one scenario and record what it produces, verbatim. Read the three disciplines in `general.md`'s Conversational-vs-Autonomous Validation section and apply them:

1. **Main-thread execution** — above. You produce the SKILL response as its prose dictates, not a paraphrase of what it "would roughly say."
2. **Verbatim-recording-from-SKILL-prose.** Every recorded response is what the SKILL's prose actually produces. Where a response quotes a source file (the live discovery `foundation.md`, the marketing conversion-hub session, brand `voice.yaml`, or the `sitemap.md` template), the quoted excerpt must appear **verbatim** in that source — the evaluator independently re-reads the same file and confirms it byte-for-byte. Severity you are held to: a quoted excerpt not present in its named source is **Critical**; a paraphrase in a quote-attributed context is **High**; a reworded non-quote state-summary is **Medium**; whitespace drift is **Low**. Cite each source by file + structural marker (heading + first words), never a bare line number. The **Phase-1 gate sentence** you record must be the verbatim gate sentence you authored into the SKILL.
3. **Simulated-user-input vocabulary.** Record every simulated user turn verbatim with the canonical word: acceptance is `"yes"`; a stop-at-routing / decline is recorded as the user turn, not as "the user accepts."

### The scenario — fresh target reaching the first gate

Exercise the SKILL for a fresh target (a target that has been `init`-scaffolded but has no `sitemap.md` yet), reaching the **first sitemap gate** (the Phase 1 → Phase 2 gate). Record: the SKILL's Context Loading (target + subject resolution; the live sibling-context reads, quoting the specific excerpts the SKILL would surface — a discovery foundation intent line, the marketing primary-conversion-door naming, a brand voice cue); the Phase 1 response (fresh-target path — no prior artefact, so Element 1 records no prior state); the verbatim Phase-1 gate sentence; and the simulated user turn `"yes"` at the gate. Stop at the first gate — you do not need to author a full sitemap.md in the scenario.

**Paired negative — pre-init refusal.** Also record the pre-init refusal behaviour: for a target whose `.context/frontend/subjects/{subject}/targets/{target}/` tree does NOT exist, the SKILL routes to Pre-init Refusal and prints the refusal message (the three required elements), writing nothing. Record this as a second short scenario section so the gate behaviour is captured, not merely asserted.

### Fixture discipline

The live sibling context (`.context/{brand,marketing,discovery}/subjects/wp-component-editor/…`) exists in this repo — read it live; do NOT scaffold or modify it. To reach the fresh-target path past the pre-init probe, build a **throwaway** target tree only — `.context/frontend/subjects/wp-component-editor/targets/{throwaway-target}/` with the empty `wireframes/` and `library/` and no `sitemap.md` (mirroring what `init` lays down) — exercise the scenario, and **remove it at close** so the repo returns to its pre-validation state. Use a clearly throwaway target id (e.g. `fr4-fixture`). Do NOT write a real `sitemap.md` and do NOT commit anything. The evaluator's Behavioural-S cleanup check runs `ls` against the throwaway target path and expects "No such file or directory"; a lingering scaffold is a Critical finding.

### Deliverable: `generator/validation-evidence.md`

Structure: a header naming the throwaway fixture target and the real subject; a `## Scenario 1 — Fresh target, reaching the first gate` section with **Fixture setup**, **Simulated user input (verbatim)**, **Recorded SKILL response (verbatim, source-cited)**, an **Observation checklist** table (observation # | assertion | evidence quote or path | PASS/FAIL), and an explicit **Verdict: PASS | FAIL | PARTIAL**; a `## Scenario 2 — Pre-init refusal (paired negative)` section in the same shape; a `## Cross-scenario observations` section; and a `## Cleanup` section confirming the throwaway target tree was removed with the `ls … → No such file` evidence.

### Assumption Validation Log — propose transitions only (do NOT edit spec.md)

Rows A1–A7 in spec.md. In `validation-evidence.md`, add an `## Assumption Validation Log — proposed transitions` section. The row most relevant to Phase 4 is **A1** (route decomposition sitemap/wireframe/design/library + init is the right split) — propose a status (`Confirmed | Challenged | Refined`) with a grounded citation naming the specific scenario + observation number, and for a `Refined`/`Invalidated` outcome include a counterexample quoted from the source. Be honest about scope: authoring one route gives partial evidence for A1, not a full close — say so rather than over-claiming. A row your scenario does not touch stays as-is with a one-line "no evidence this phase" note. You do **not** write these rows into spec.md — the documentation step's Step 3a owns that write; the evaluator's Behavioural-S4 audits your citations' groundedness.

## Out-of-scope blockers fail — no pass-with-caveats

If the scenario is blocked by an out-of-scope or architectural defect you cannot resolve within this task, the scenario **FAILS** — mark it FAIL, flag the blocker to the human, and stop; do not record PASS-with-caveat and do not manufacture a workaround (`out-of-scope-validation`). The only in-scope SKILL edits are small refusal-path / gate-wording fixes to the SKILL you are authoring (this is your own deliverable — just author it correctly).

## What you do NOT do

- Do NOT author any other route SKILL (`wireframe`, `design`, `library`) — those are Phases 5–7.
- Do NOT edit the Phase 1–3 deliverables (`routes.md`, the references, the templates, `routes/init/SKILL.md`) or the Phase 2 playground infra. The sitemap route is a new file that reads/writes against them.
- Do NOT write into the sibling `.context/{brand,marketing,discovery}/` trees, and do NOT write a real `sitemap.md`.
- Do NOT run `git add` / `git commit` — the orchestrator owns commits. `git diff` / `git log` are fine.

## Output format

Write your generator-result handoff to `handoffs/generator-result-{iteration}.md` per `.context/praxis/templates/handoff/generator-result.md`. Include an **Acceptance Reasoning** section enumerating the SKILL contract per `session-skill.md`'s Acceptance Reasoning Enumeration: cite the line + verbatim sentence of each phase gate; for each of the four elements cite its H3 heading and the fields/rules it documents; cite the Boundaries and What-NOT-Do headings and enumerate their required statements; cite the Pre-init Refusal's three required elements; state which canonical source Element 4 mirrors and confirm the schema matches (with a grep or direct citation). Record the delegated-latitude decisions (phase decomposition, contract shape, self-commit-vs-defer) as `pre_approved: true`, `budget_counted: false` deviations. In "Lessons applied", enumerate `conversational-skill-validation-discipline` and `spec-assumption-verification` by id with concrete evidence (the main-thread recording; the two-level runtime-re-read embedding), plus any universal lessons visibly present (`agent-git-discipline`).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not what you authored.
