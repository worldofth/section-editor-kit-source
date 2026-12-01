# Evaluator Prompt — df2-5-3

You are evaluating df2-5-3's deliverable: an in-place rewrite of `.frameworks/discovery/routes.md` consisting of two surgical Edits (Status paragraph v1→v2 framing rewrite + Workshop section five-entry-to-two-entry collapse). The task's `validations` array is empty (`[]`) — markdown-only deliverable; Phase 1 (Mechanical Checks) dropped per `templates/evaluator/prompt-markdown-only.md`.

Working directory: `/data/projects/wp-component-editor/`.

Run Phase S (Structural Verification, six sub-checks), Phase P (Pattern-Parity against the surviving sections' shape), Phase Q (Qualitative Review focused on trigger-phrase coverage and the discovery orchestrator's union surface), plus a documented Phase Po skip. The task's `lessons` array is empty — Phase C and Phase A do not run. The task carries no `reality_test: true` flag — Phase R does not run.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-3/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `<task-folder>/handoffs/generator-result-{N}.md`

Read the task's `validations` array from `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Confirm it is empty.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Use `rg`, never `grep`.
> **Literal-brace search**: `rg "{ }"` fails. Use `rg -F`.

## Working Directory

Prefix ALL Bash commands with `cd /data/projects/wp-component-editor/ && `.

---

## Fast-Path for Targeted-Fix Iterations

If iteration N>1 and the generator reports targeted fixes, verify only the named fixes plus re-run the Phase S sub-checks below.

---

## Phase S: Structural Verification

Run these six sub-checks in order. Any failure → verdict `iterate` (or `fail` on iteration 3).

### S1 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status --short
```

The only modified file (under `M ` or `??`) outside the task folder must be `.frameworks/discovery/routes.md`. The task folder may show new handoff/reflection files; those are expected. No other `.md` files, no SKILL.md files, no source code should appear.

If any other file is modified, scope drifted — set verdict to `iterate`.

### S2 — Six route-link bullets in total

```
cd /data/projects/wp-component-editor/ && rg -c '^- \[' .frameworks/discovery/routes.md
```

Expected: exactly `6`. (Six route-link bullets: one each for `init`, `discovery`, `discovery-framework`, `category-retrospective`, `review-questions`, `synthesise-foundation`.)

If the count is not 6, the Workshop section's collapse failed or another section was inadvertently edited — set verdict to `iterate`.

### S3 — Six surviving routes each named with the correct link target

```
cd /data/projects/wp-component-editor/ && rg -n '^- \[(init|discovery|discovery-framework|category-retrospective|review-questions|synthesise-foundation)\]' .frameworks/discovery/routes.md
```

Expected: six hits, each line matching one of the six route names. Each hit's link target must be `routes/<name>/SKILL.md` (relative path from routes.md's location).

Independently re-Read each route-link bullet to confirm the link target matches the H2 grouping (`init` under Bootstrap, `discovery` and `discovery-framework` under Workshop, `category-retrospective` and `review-questions` under Evolution, `synthesise-foundation` under Synthesis).

### S4 — Zero residual hits for the four deleted SKILL names

```
cd /data/projects/wp-component-editor/ && rg -F "discovery-identity" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -F "discovery-positioning" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -F "discovery-audience" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -F "discovery-messaging" .frameworks/discovery/routes.md
```

Expected: each command returns zero hits. This is the Phase 5 sweep-completion check — the routes.md rewrite is the final consumer-side cleanup of the four deleted SKILL names.

Any non-zero hit is a finding — set verdict to `iterate`. Capture the offending line.

### S5 — Status paragraph reflects v2 framing

```
cd /data/projects/wp-component-editor/ && rg -n "All six routes are now authored" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -F "All nine routes" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -F "four category-session skills" .frameworks/discovery/routes.md
```

Expected: first command returns exactly one hit; second and third return zero hits each. The Status paragraph must announce six routes (the v2 inventory) and not name the v1 four category-session skills.

### S6 — Bootstrap / Evolution / Synthesis sections preserved byte-for-byte

For each preserved section, Read the section in the post-edit file and visually compare against the v1 anchor text from `context-references.md`'s "Predecessor Anchor Facts" section. The three sections should be byte-for-byte unchanged.

A non-Workshop-section change (e.g., touching the `[init]` description text or the `[category-retrospective]` description text) is a scope-drift finding — set verdict to `iterate`.

Quick verification commands:

```
cd /data/projects/wp-component-editor/ && rg -n "Scaffolds a fresh .context/discovery" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -n "Reads all session artefacts in a given category" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -n "Supports deliberate corpus work outside the session rhythm" .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -n "Reads all four category syntheses" .frameworks/discovery/routes.md
```

Each should return exactly one hit (confirms the preserved descriptions for init, category-retrospective, review-questions, synthesise-foundation are intact).

---

## Phase P: Pattern-Parity

The new `[discovery]` and `[discovery-framework]` H3 entries must follow the existing file's H3-entry shape: `- [<name>](routes/<name>/SKILL.md) — <description-paragraph>. Trigger phrases: "<phrase1>", "<phrase2>", ...`.

### P1 — Each new entry follows the existing shape

Read the post-edit `## Workshop` section. Confirm:

- Each of the two H3 entries opens with `- [<name>](routes/<name>/SKILL.md) — `.
- Each has a description paragraph (one or two sentences before the `Trigger phrases:` clause).
- Each has a `Trigger phrases:` clause (the text `Trigger phrases:` appears literally followed by a quoted comma-separated list).
- Each ends with a period after the closing quote of the last trigger phrase.

If any element is missing or restructured, flag as Pattern-Parity finding and set verdict to `iterate`.

### P2 — Description-paragraph length

The existing surviving entries' description paragraphs range from one to three sentences. The new entries should fit within this range (one to three sentences for `[discovery]`; one to three sentences for `[discovery-framework]`, with the spec-required positional-args note counting as part of the description). A wildly longer paragraph (5+ sentences) is a Pattern-Parity finding and should be tightened.

### P3 — Trigger-phrase quoting convention

The existing entries all use double-quoted trigger phrases separated by `, ` (comma-space). The new entries must follow the same convention. Single quotes, no quotes, or semicolon-separated lists are Pattern-Parity findings.

---

## Phase Po — Skipped

**Skip rationale (per codified nine-recurrence default-skip for praxis-framework markdown tasks)**:

1. **What the deliverable is** — in-place rewrite of `.frameworks/discovery/routes.md`, the discovery framework's route catalogue.

2. **Why project-bound is the correct framing** — praxis-framework content authored AT this project FOR this project's discovery-framework workflow. The routes.md trigger phrases reference this project's own discovery-framework vocabulary; the route-link targets reference this framework's own SKILL files.

3. **What the standard grep would surface and why those are not findings** — the deliverable contains zero project-bound identifiers (no `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `docker`, `site/web/app`). Trigger phrases like "ikigai" or "dunford" are discovery-framework vocabulary, not project-bound identifiers.

4. **Why running the phase anyway would be worse than skipping** — would surface findings against discovery-framework vocabulary (framework names, trigger phrases), flooding the findings list with vocabulary false-positives.

5. **Exemption claim** — this task is exempt from the `three-layered-portability-discipline` lesson per the codified default-skip precedent.

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md` to see the two Edits' diffs.

2. Re-Read `.frameworks/discovery/routes.md` end-to-end. Confirm:

   - **Scope containment** — Phase S1 already confirmed; if anything drifted between phases, re-flag.
   - **Internal coherence** — Status paragraph's "six routes" count agrees with Phase S2's six bullets; Status paragraph's "two Workshop routes" agrees with the Workshop section's two H3 entries; the preamble's "lazy load" framing still reads naturally against the v2 catalogue.
   - **discovery orchestrator's trigger-phrase coverage** — the new `[discovery]` H3 entry's `Trigger phrases:` clause is the union of the v1 discovery orchestrator's triggers plus a representative subset from each of the four deleted category SKILLs. The union should at minimum include:
     - v1 discovery's: "run discovery", "start discovery", "continue discovery", "open discovery"
     - Category-themed: "identity", "positioning", "audience", "messaging"
     - Framework-id aliases: "ikigai", "dunford" (representative of positioning), "storybrand" (representative of messaging), and at least one more from audience (e.g., "empathy map" or "cx journey")
     A trigger surface that omits the category-themed words is a Medium-severity finding (the orchestrator's lazy-walk logic routes by registry, but the trigger surface is the dispatch-layer entrance — users searching for "messaging" need the orchestrator to fire). Set verdict to `iterate` if more than three category-themed words or framework-id aliases are missing.
   - **discovery-framework's positional-args note** — the new `[discovery-framework]` H3 entry's description must name `{subject-id}` and `{framework-id}` as positional arguments per the spec's Acceptance Criteria. An entry that omits the argument shape is a High-severity finding.
   - **discovery-framework's framework-SKILL summary** — the entry should briefly describe what the SKILL does (per-framework workshop, three-phase shape, artefact write to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`). An entry that is too vague to distinguish from the orchestrator is a Medium-severity finding.
   - **Status paragraph's v2 framing accuracy** — the paragraph should mention the unified discovery-framework SKILL "collapses the v1 four category SKILLs" or equivalent framing. The framing makes explicit that v2 replaces v1's four-SKILL pattern with one shared SKILL.
   - **Style adherence** — the prose follows the discovery framework's communication-style convention (prose-over-lists, sentence-level prose, no jargon). Read `.frameworks/discovery/references/communication-style.md` if needed.

3. **Acceptance Reasoning audit** — Read the generator handoff's Acceptance Reasoning section. Confirm each of the four acceptance criteria has a verifiable claim and a cited pre-handoff verification command. A boilerplate Acceptance Reasoning section ("all criteria met") is a finding.

4. **Trigger-phrase migration outcomes audit** — Read the generator handoff's "Trigger-phrase migration outcomes" section. The handoff should name the trigger-phrase count before and after the migration, and either confirm the draft list was complete OR enumerate the runtime-extracted additions. A handoff that says "migration applied" without specifics is a finding.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q all pass with no issues; Phase Po skip documented | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`.

---

## Output Format

Write your verdict and findings to `handoffs/evaluator-result-{iteration}.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Capture verbatim grep outputs for any failing sub-check.

After writing the result, write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## What You Do NOT Do

- Do not modify source code, the deliverable, or any project files.
- Do not interpret whether findings are important or ignorable.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable.
- Do not summarize error output — paste it verbatim.
