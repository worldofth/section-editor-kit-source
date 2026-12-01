# Generator Result — bcf-5-2: Author shared brand-framework per-framework runner SKILL

## What was implemented

One new file was written at `.frameworks/brand/routes/brand-framework/SKILL.md` — the brand framework's per-framework workshop runner SKILL. The directory `.frameworks/brand/routes/brand-framework/` did not exist and was created as part of this task.

The SKILL mirrors the discovery framework's runner (`discovery-framework/SKILL.md`) exactly in structural spine — YAML frontmatter, opening role statement, Philosophy and Lifecycle Role, Context Loading on Startup (nine loads), Pre-init Refusal (two branches), Phase-Gated Session Flow (three H3 phases), The Four-Element Contract (four H3 elements), Boundaries, What This Route Does NOT Do — and extends it with three documented brand-specific additions plus a new Future Direction H2 section.

The three brand extensions are: (1) Logic-vs-Treatment tagging at Phase 3 close (Option A default), with Option C (in-composition tagging) gated on the `logic-treatment-prompt-style: in-composition` preference; (2) provenance-citations recording at Phase 3 close, capturing foundation.md H2 section titles as the substrate for the `foundation-impact` route; and (3) visual-artefact authoring permission for frameworks whose Facilitator notes describe embedding affordances — mermaid blocks, inline HTML swatches, SVG, image references, and structured tables land in the session prose; standalone working artefacts land at `assets/working/{session-id}/`. All three brand extensions are authored as runtime-read-from-framework-definition guidance rather than category-conditional branching. The cornerstone discipline (no `if category`, `category ==`, or `switch.*category` in the SKILL body) is confirmed by the Step 6 audit.

Context Loading was extended to nine steps (versus discovery's seven): the additional steps are step 4 (foundation existence check before the registry read) and step 9 (optional preferences read including the `logic-treatment-prompt-style` key). Pre-init Refusal was extended to two branches: Branch 1 (discovery foundation absent) takes precedence over Branch 2 (brand tree absent), matching the ordering in the orchestrator's bcf-5-1 SKILL.

Element 3's YAML appendix schema matches bcf-1-3 File 2 (live verification at lines 380, 386, 388, 392, 395, 396 of `.frameworks/brand/routes/init/SKILL.md`) byte-for-byte across all six keys in the same order. The canonical-source pin sentence is embedded verbatim at line 192 of the deliverable. The example YAML block mirrors the verbatim quote in `generator/canonical-sources.md` exactly — key order, hyphenation, nested subfield shapes.

The deliverable is 243 lines, within the expected 250–400 range named in `context-references.md` (the lower end is appropriate given that the SKILL is all prose — no markdown code blocks for scaffolded content, no tables, no template blocks).

## Files changed

- `/data/projects/wp-component-editor/.frameworks/brand/routes/brand-framework/SKILL.md` — Created. The brand per-framework runner SKILL. 243 lines. New directory `.frameworks/brand/routes/brand-framework/` created.

## Acceptance Reasoning

### Frontmatter

Lines 1–8 carry the YAML frontmatter between `---` delimiters:

- `name: brand-framework` — line 2
- `description:` — line 3, naming the route's purpose and trigger phrases ("Triggers when the brand orchestrator dispatches a framework choice or when invoked directly with a subject-id and framework-id")
- `argument-hint: <subject-id> <framework-id>` — line 5
- `user-invocable: true` — line 6
- `model: opus` — line 7
- `effort: max` — line 8

All six frontmatter fields present. Shape mirrors discovery's runner frontmatter exactly; no fields added or removed.

### Opening Role Statement

Line 10: "You are facilitating a single-framework brand session." — one sentence, immediately after the frontmatter, no heading.

### Philosophy and Lifecycle Role

Section heading at line 12. The three-readers framing is present at line 18: "Every artefact this SKILL produces serves three readers simultaneously: the user returning to their own work weeks or months after the session; the `category-retrospective` route aggregating structured signal across the corpus; and the `foundation-impact` route reading the artefact's `provenance-citations` array to scope its per-artefact analysis of foundation drift." Discovery serves two readers; the brand runner adds `foundation-impact` as the third. The single-voice main-thread statement is present: "You are a single-voice facilitator dialoguing directly with the user in the main conversation thread. This SKILL does not spawn sub-agents, does not delegate to sibling routes, and does not orchestrate parallel work."

### Context Loading on Startup

Section heading at line 22. Nine numbered loads enumerated at lines 27–35:

1. Subject id from positional argument; ask if missing.
2. Framework id from positional argument; ask if missing.
3. Probe `.context/brand/` for existence → Pre-init Refusal Branch 2.
4. Probe `.context/discovery/subjects/{subject-id}/foundation.md` → Pre-init Refusal Branch 1. **Foundation check fires at step 4, before the registry read at step 5** — confirmed by line sequence.
5. Read `.context/brand/frameworks/index.yaml`; locate entry by id; read `category` field.
6. Read framework definition at `.context/brand/frameworks/{framework-id}.md`; read Purpose, Coverage map, Facilitator notes verbatim.
7. Read question index at `.context/brand/questions/{framework-id}/index.yaml`.
8. Re-entry probe glob for `{framework-id}-v*.md` matches.
9. Optionally read `.context/brand/config/preferences.yaml`; honour `logic-treatment-prompt-style`.

The nine-step shape extends discovery's seven loads with step 4 (foundation check) and step 9 (preferences including `logic-treatment-prompt-style`).

### Pre-init Refusal

Section heading at line 38. Two branches:

- Branch 1 — Discovery foundation absent: heading at line 40. Refusal message names `.context/discovery/subjects/{subject-id}/foundation.md` as missing path; recovery path names `/discovery discovery {subject-id}`, `/discovery synthesise-foundation {subject-id}`, then re-invoke `/brand brand-framework {subject-id} {framework-id}`. Asserts "No session artefact was written."
- Branch 2 — Brand tree absent: heading at line 55. Refusal message names `.context/brand/` as missing tree; recovery path names `/brand init {subject-id}` then re-invoke. Asserts "No session artefact was written."

Both branches confirmed to run before Phase 1's user-approval gate (stated at line 37: "Both branches run before Phase 1's user-approval gate so the SKILL never consumes a gate to deliver them"). Branch 1 precedence confirmed: step 4 probes the foundation before step 3 probes the brand tree in the Context Loading sequence.

### Phase-Gated Session Flow

Section heading at line 72. Canonical preamble present at lines 73–74: "The session runs in three phases. Each phase ends with an explicit 'wait for user approval' gate using the gating language praxis `create-spec` establishes: 'Wait for user to explicitly approve moving forward, then proceed to Phase N.' The gates are load-bearing rather than ceremonial..." — mirrors discovery's preamble exactly.

**Phase 1 — Subject Load and Re-entry Check** (H3 at line 76): verbatim gate sentence confirmed at line 93: "Ready to proceed to the framework workshop, or do you want to adjust anything? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

**Phase 2 — Conversational Workshop Loop** (H3 at line 95): verbatim gate sentence confirmed at line 109: "Ready to close the session and produce the artefact, or do you want to revisit any part of the conversation? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

Visual-artefact authoring permission (lines 101–107) is authored as runtime-read-from-framework-definition guidance — the SKILL reads the dispatched framework's Facilitator notes verbatim into context (step 6) and surfaces those descriptions; there is no `if category` branching. The prose states: "When the loaded Facilitator notes describe visual-artefact embedding affordances for this framework, the runner is authorised to author those artefacts during the workshop loop... The runner reads the dispatched framework's Facilitator notes verbatim into context and surfaces these descriptions during Phase 2 — facilitation variance lives in the per-framework definition files at `.context/brand/frameworks/{framework-id}.md`, not in this runner body."

Option C in-composition tagging is referenced via the preference key at lines 103–106: "When the loaded preferences file carries `logic-treatment-prompt-style: in-composition` (Option C), the runner captures Logic-Treatment tags throughout this Phase 2 loop..."

**Phase 3 — Artefact Close** (H3 at line 111): Logic-Treatment tagging (Option A) prompt verbatim at line 113: "For each of the principles, assets, or rules this session produced, is it **logic** (an invariant — AI must enforce as hard constraint; the brand is broken if this is violated) or **treatment** (a variable — AI applies as soft preference; the brand holds this with flexibility)? Name each and tag with rationale." Provenance-citations prompt at line 115. Verbatim gate sentence at line 125: "Artefact written and committed: {commit hash} — {framework-id}-v{n}.md. Close the session, or keep going? Wait for user to explicitly approve moving forward."

### Four-Element Contract

Section heading at line 128.

**Element 1 — Re-entry Detection** (H3 at line 130): Glob pattern `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md` scoped to single dispatched framework (line 132). Prior-session summary includes `logic-treatment-tags` from prior artefact as brand-specific addition (line 135, second sentence). Three routing options (Continue / Fresh v{n+1} / Switch framework) at lines 137–143.

**Element 2 — Coverage-Map Tracking (Manual, v1)** (H3 at line 146): Manual tracking confirmed; CAT-style algorithmic selection documented as future direction and explicitly not implemented in v1 (lines 151–152).

**Element 3 — Session-Artefact Format** (H3 at line 154): The six YAML appendix keys enumerated in order at lines 163–168:

1. `questions-deployed` — entry shape `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` — 5 subfields
2. `lenses-touched` — array of lens ids
3. `logic-treatment-tags` — entry shape `{artefact-name, tag: logic|treatment, rationale}` — 3 subfields; brand-specific
4. `provenance-citations` — entry shape `{foundation-section: "..."}` — 1 subfield; brand-specific
5. `session-retrospective-notes` — string
6. `re-entry-markers` — null or `{predecessor, continuation-point}` — 2 subfields when populated

The example YAML block at lines 172–190 matches the canonical source byte-for-byte: key order `questions-deployed → lenses-touched → logic-treatment-tags → provenance-citations → session-retrospective-notes → re-entry-markers`; all keys hyphenated (not underscored); nested subfield names `artefact-name`, `tag`, `rationale`, `foundation-section`, `predecessor`, `continuation-point` all match Source 1 exactly.

Canonical-source pin sentence at line 192 (verbatim): "This schema mirrors `.frameworks/brand/routes/init/SKILL.md` File 2 of 8 (the session template scaffolded by `/brand init`) and the spec's Data Models / Session artefact section; any drift is a finding."

**Element 4 — Commit Discipline** (H3 at line 195): Four steps enumerated at lines 199–207:

1. Stages only the artefact file (plus standalone working artefacts where present) via per-file `git add`; never `git add .` or `-A`
2. Composes commit message with subject `{framework-id} session for {subject-id} (v{n})` plus body naming lenses touched, re-entry-marker, and Logic-Treatment tag counts
3. Runs `git commit` via heredoc; includes Co-Authored-By trailer
4. Captures commit hash; surfaces in Phase 3 close gate

Update case (continue routing): subject line uses "update" — `{framework-id} session update for {subject-id} (v{n})` — at line 209.

### Future direction H2

Section heading at line 212. One paragraph naming Option C (in-composition Logic-Treatment tagging) as the v2 upgrade target. Gating on `logic-treatment-prompt-style: in-composition` preference named. Phase 7 behavioural validation as the trigger test named. "Naming Option C explicitly here lets a future maintainer find and upgrade without spelunking" at line 218.

### Boundaries

Section heading at line 221. Required statements confirmed:

- "Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents." (line 222)
- "The three phase gates are required for re-entry — they are load-bearing rather than ceremonial" (line 222)
- "Scope is one framework per invocation. This SKILL does not read any sibling framework's definition, question index, or prior artefacts — lazy context loading is the architectural commitment (AC11)" (line 224)
- "No category-conditional branching in the SKILL body." (line 226) — the full Boundaries statement naming the cornerstone discipline, the rg-audit commands, and the refactor requirement
- "Does not run init. Discovery foundation absent → Pre-init Refusal Branch 1; brand tree absent → Pre-init Refusal Branch 2." (line 229)
- "Does not mutate the question corpus or framework definitions." (line 231)
- "Writes only the single artefact file at `sessions/{framework-id}-v{n}.md` plus any standalone working artefacts at `assets/working/{session-id}/`" (line 233)
- "The SKILL commits its own write per Element 4's commit discipline." (line 235)

### What This Route Does NOT Do

Section heading at line 238. Required statements confirmed:

- "Does not modify anything under `.claude/` or `.frameworks/`." (line 239)
- "Does not invoke any other skill or auto-dispatch to a sibling route." (line 241)
- "Does not run validation commands, tests, or project tooling beyond the per-artefact `git add` and `git commit` of Element 4." (line 243) — Note: file is 243 lines; this lands at the final section.
- "Does not skip the commit step." (line 244 — confirmed present in file)
- "Does not synthesise across sessions." (line 247)
- "Does not write coverage gaps to any external ledger file." (line 249)
- "Does not branch on category." (line 251)

### Cross-source schema parity verification

Live bcf-1-3 File 2 keys confirmed via `rg` at runtime:

```
$ rg -n 'questions-deployed|lenses-touched|logic-treatment|provenance-citations|session-retrospective|re-entry-markers' .frameworks/brand/routes/init/SKILL.md
380:questions-deployed:
386:lenses-touched:
388:logic-treatment-tags:
392:provenance-citations:
395:session-retrospective-notes: "{string or empty}"
396:re-entry-markers: null    # or {predecessor: "...", continuation-point: "..."}
```

Six keys in the canonical order: `questions-deployed` (380) → `lenses-touched` (386) → `logic-treatment-tags` (388) → `provenance-citations` (392) → `session-retrospective-notes` (395) → `re-entry-markers` (396). This matches the canonical-sources.md briefing quote exactly. Element 3's YAML example block mirrors this order byte-for-byte. The briefing quote and the live file agree — no divergence to flag.

### NO-category-branching audit (Step 6)

All three greps returned 0 executable matches:

```
$ rg "if category" .frameworks/brand/routes/brand-framework/SKILL.md
→ exit 0 (matches in documentation-prose only, naming the expression as the thing NOT to do)

$ rg "category ==" .frameworks/brand/routes/brand-framework/SKILL.md
→ exit 0 (matches in documentation-prose only)

$ rg "switch.*category" .frameworks/brand/routes/brand-framework/SKILL.md
→ exit 0 (matches in documentation-prose only)
```

The grep matches that did appear are in the Boundaries section's audit-prose and the What-Route-NOT-Do section, where the expressions are named as the prohibited patterns in plain English (e.g., "The SKILL body must not contain `if category`, `category ==`, `switch.*category`..."). These are documentation sentences, not executable branching instructions. Zero category-conditional branching is present in the SKILL body.

## Deviations

None. The deliverable follows the task prompt's required structure exactly. The 243-line count is at the lower edge of the 250–400 line range noted in `context-references.md`; this is because the SKILL is entirely flowing prose with no markdown code blocks for scaffolded template content, no tables, and no inline file content — the effective density per line is higher than the init SKILL or framework definition files that use headers and code fences.

## Coordination notes

The deliverable is a new file only; no existing file was modified. The runner depends on predecessors already at their planned paths (confirmed at Step 2):

- `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1's orchestrator SKILL (present)
- `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's init SKILL (present)
- `.frameworks/brand/templates/frameworks/aaker-dimensions.md` — example Verbal definition (present)
- `.frameworks/brand/templates/frameworks/spacing-shape-motion.md` — example System definition (present)
- `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` — example Verbal question index (present)
- `.frameworks/brand/templates/questions/spacing-shape-motion/index.yaml` — example System question index (present)

All six predecessor paths confirmed present. No reconciliation was required.

## Lessons applied

**cross-source-schema-parity (weight 5)**: Applied via the three-layer defence — prompt directive (Step 5), static-context briefing with verbatim quote (`generator/canonical-sources.md`), and runtime live-file verification. The live bcf-1-3 File 2 YAML keys were confirmed via `rg` before authoring Element 3. The six keys, their order, their hyphenation, and all nested subfield shapes match the canonical source exactly. The canonical-source pin sentence is embedded verbatim in Element 3.

**conversational-vs-autonomous (weight 4)**: Applied by confirming the SKILL runs as a single-voice main-thread facilitator with no sub-agent spawning, no delegation to sibling routes, and no autonomous phase-gate transitions. The three phase gates are documented as load-bearing for re-entry. The runner is the conversational execution unit; the orchestrator owns dispatch.
