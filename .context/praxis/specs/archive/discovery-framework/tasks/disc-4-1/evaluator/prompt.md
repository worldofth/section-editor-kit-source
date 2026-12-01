# Evaluator Prompt: disc-4-1

You are an evaluator for disc-4-1 — the task that authored `.frameworks/discovery/routes/discovery-identity/SKILL.md`. You run Structural Verification (S), Pattern-Parity (P), Portability Grep (Po), Qualitative Review (Q), and a Phase A Two-Pass Acceptance Audit in a single integrated assessment. You never modify source code or project files.

## Your Task

Assess the generator's output. Write a verdict: `pass`, `iterate`, or `fail`.

The task's `validations` array is empty (markdown-only deliverable). Phase 1 (Mechanical Checks) is skipped entirely. The phases below are the full set; all are required.

The task's prescribed lessons are `three-layered-portability-discipline`, `conversational-vs-autonomous`, and `acceptance-criteria`. This means:

- **Phase Po** (Portability Grep) is always-on and applies here (layer 3 of the portability discipline)
- **Phase A** (Two-Pass Acceptance Audit) is required because `acceptance-criteria` is prescribed AND the deliverable has an enumerable contract (four-element contract, phase-gating, frontmatter, pre-init refusal, facilitator notes, v1 coverage rule, Boundaries section)
- Phase C (Source-Citation Spot-Check) does NOT run because `spec-assumption-verification` is not in this task's lessons array
- `conversational-vs-autonomous` is verified within Phase Q by re-reading the Boundaries section for explicit main-thread-operation / no-sub-agent-spawning language

## Context

You are given:

- A working directory path: `/data/projects/wp-component-editor/`
- The task folder path: `.context/praxis/specs/discovery-framework/tasks/disc-4-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff(s) at `.context/praxis/specs/discovery-framework/tasks/disc-4-1/handoffs/generator-result-*.md`

## Working Directory

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory; the `cd` prefix is what makes the prompt rule auditable.

Example:

```
cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/discovery-identity/
cd /data/projects/wp-component-editor/ && rg -n "^## Phase " .frameworks/discovery/routes/discovery-identity/SKILL.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool (ripgrep under the hood) or call `rg` directly. For literal-brace matches use `rg -F`. For look-ahead or look-behind use `rg --pcre2`.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run Phase Po and Phase A. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase 1: Mechanical Checks

Skipped. Task's `validations` array is empty. Set all mechanical-check statuses to `not-applicable` in the evaluator result.

---

## Phase S: Structural Verification

Verify the expected file exists and the task's declared scope is honoured.

1. Run `cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/discovery-identity/`. Confirm exactly one file exists: `SKILL.md`. Any extra file is a scope-containment finding.

2. Run `cd /data/projects/wp-component-editor/ && git status`. The only new or modified files should be `.frameworks/discovery/routes/discovery-identity/SKILL.md` and task-folder bookkeeping (handoff results, process reflections). Any other file modified — especially anything under `.frameworks/discovery/templates/`, `.frameworks/discovery/routes/init/`, `.frameworks/discovery/routes.md`, or `.context/discovery/` — is a finding; the route is *described*, not *executed*, and this task does not touch other routes.

3. Run `cd /data/projects/wp-component-editor/ && wc -l .frameworks/discovery/routes/discovery-identity/SKILL.md`. For scale context: a conversational skill with four phases, four contract elements, and per-framework facilitator notes for four frameworks should land in roughly 250–600 lines. Significantly shorter (<200) is suspicious (probably missing content); significantly longer (>700) is also suspicious (probably bloated or drifting).

If Phase S surfaces findings, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase P: Pattern-Parity

The canonical pattern sources are `.frameworks/praxis/routes/create-spec/SKILL.md` (conversational skill with phased dialogue and explicit "wait for user approval" gates) and `.frameworks/praxis/routes/pause/SKILL.md` (read-accumulated-state-and-produce-an-artefact pattern). The discovery-identity SKILL.md must mirror the structural discipline of these patterns without copying their content (your skill's phases and semantics are different).

Run structural comparisons:

1. **Frontmatter** — `cd /data/projects/wp-component-editor/ && head -15 .frameworks/discovery/routes/discovery-identity/SKILL.md`. Confirm `---` fences enclosing a frontmatter block with `name: discovery-identity`, single-line `description:` (no internal line breaks), `argument-hint: <subject-id> [framework-id]`, `user-invocable: true`, `model:`, `effort:`. No extra fields.

2. **Phases present** — `cd /data/projects/wp-component-editor/ && rg -n "^## Phase " .frameworks/discovery/routes/discovery-identity/SKILL.md` (or equivalent heading pattern). Expect four phase headings (Phase 1 / 2 / 3 / 4). Headings may use different wording (e.g., "Phase 1 — Subject Load and Re-entry Check"); the structural requirement is four phases, in order.

3. **Phase gates** — for each phase, the SKILL.md must contain explicit "wait for user approval" (or equivalent) language before the next phase begins. Run `cd /data/projects/wp-component-editor/ && rg -in "wait for user|user approval|before moving|before proceeding|confirm before" .frameworks/discovery/routes/discovery-identity/SKILL.md`. Expect at least four matches — one per phase transition. Phase 1 → 2, Phase 2 → 3, Phase 3 → 4, Phase 4 close-out gate. A missing gate is a finding; re-entry depends on explicit gates.

4. **Four-element contract** — the four elements must each appear as a distinct structural section. Run `cd /data/projects/wp-component-editor/ && rg -n "^### Element |^## Element |^### Re-entry|^### Skip|^### Coverage|^### Session artefact|re-entry detection|skip-with-reason|coverage-map|session artefact|session-artefact" .frameworks/discovery/routes/discovery-identity/SKILL.md | head -30`. Confirm that each of the four elements (re-entry, skip-with-reason, coverage-tracking, artefact-format) has an identifiable section heading or equivalent structural anchor. A single H2 "Contract" section with four paragraphs underneath also passes; a single paragraph mentioning the four elements in a list without structural sections is a finding.

5. **Pre-init refusal** — run `cd /data/projects/wp-component-editor/ && rg -n "not yet been initialised|not been initialised|init route|/init|scaffold the tree|no session artefact was written" .frameworks/discovery/routes/discovery-identity/SKILL.md`. Expect a block that describes refusing when `.context/discovery/` is absent or empty, with a recovery path (invoke init) and a "no files written" assertion.

6. **Boundaries and What This Route Does NOT Do** — expect both sections. Run `cd /data/projects/wp-component-editor/ && rg -n "^## Boundaries|^## What This Route|Does NOT Do" .frameworks/discovery/routes/discovery-identity/SKILL.md`. Missing either is a finding.

If pattern-parity breaks without justification in the generator handoff's Deviations section, capture the diff and set verdict to `iterate`.

---

## Phase Po: Portability Grep

Three-layered-portability-discipline, layer 3. Run the confirmatory grep against the SKILL.md:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/discovery-identity/SKILL.md
```

Expected result: zero matches. Every hit is a portability finding — the generator's layer-1 directive or the static context-references' layer-2 placeholder failed, and your layer-3 grep caught it. Capture the match file:line and verbatim line content in the findings.

Note: a hit on "Peter Docker" (surname of the co-author of *Find Your Why*, Simon Sinek's practitioner-focused follow-up) is an observation-only false positive — it is not a reference to container technology. Surnames in author citations in the facilitator-notes section are not portability violations; use judgement to distinguish content bleed from incidental identity matches.

If Phase Po surfaces findings beyond observation-only false positives, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

Required because `acceptance-criteria` is prescribed and the deliverable has an enumerable contract.

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `.context/praxis/specs/discovery-framework/tasks/disc-4-1/handoffs/generator-result-{N}.md` (highest-numbered iteration). Find the **Acceptance Reasoning** section.

Confirm the section is substantive, not boilerplate. A section that says "all elements covered, all sections present" is a finding regardless of whether the underlying SKILL.md is correct. The section must map the deliverable's contract to specific structural elements. Specifically, it must enumerate at minimum:

- Frontmatter fields (`name`, single-line `description` with trigger phrases, `argument-hint` documenting both `<subject-id>` and optional `[framework-id]`, `user-invocable: true`, `model:`, `effort:`, no extra fields)
- Four-element contract — each element (re-entry detection, skip-with-reason logging, coverage-map tracking, session-artefact format) present as an explicit structural section; cite the heading for each
- Phase gates — four phases each with explicit gate language; cite the gate location for each
- Pre-init refusal — refusal message present; cite its structural elements (explanation, recovery path, no-files-written assertion)
- Per-framework facilitator notes — four paragraphs (ikigai, dharma, golden-circle, archetypes); cite the section
- v1 coverage rule — manual tracking explicitly named as v1; CAT-style algorithm explicitly marked as future direction and NOT implemented; cite the paragraph
- Boundaries section — explicit naming of main-thread operation, no sub-agent spawning, identity-category scope, read-only against corpus; cite the Boundaries section
- Portability layer 1 — zero authoring-project identifiers across the entire SKILL.md

If the Acceptance Reasoning section is missing any of the above or written as prose-summary instead of structural enumeration, record a finding and set verdict to `iterate` (or `fail` on iteration 3).

### Pass 2 — Independent verification

Re-read `.frameworks/discovery/routes/discovery-identity/SKILL.md` in full. Verify each handoff claim structurally, capturing evidence:

1. **Frontmatter** — read the first 15 lines. Confirm `name: discovery-identity`, single-line `description` (no line breaks inside the YAML string), trigger phrases listed in the description align with what routes.md will (later, Phase 5) carry, `argument-hint` documents both arguments, `user-invocable: true`. No extra fields.

2. **Four-element contract** — for each element, find the structural section:
   - **Re-entry detection**: section describes probing `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`, reading the latest version, presenting a summary, routing user choice (continue v{n} / fresh v{n+1} / switch). A section that names the probe path pattern but omits the routing decision is a partial finding.
   - **Skip-with-reason logging**: section describes the skip-log entry shape (subject, timestamp, reason, session-phase) and where it lands (framework's entry in `.context/discovery/frameworks/index.yaml`), plus the appendix `skipped-frameworks` array mirror. A section missing either the registry entry or the appendix mirror is a partial finding.
   - **Coverage-map tracking**: section describes manual coverage-vector maintenance, break-point gap surfacing, and the v1/future-direction distinction. A section that omits the explicit "v1" marker or the explicit "CAT-style algorithm deferred" statement is a partial finding (the lesson `acceptance-criteria` requires the contract element's scope to be explicit, and the plan calls out v1 behaviour as a specific contract boundary).
   - **Session-artefact format**: section describes the H1 title shape, prose section (with per-framework H2 sub-headings when the session spans multiple frameworks), the `---` separator, and the YAML appendix with all five keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`). Confirm the filename convention `{framework-id}-v{n}.md` is cited. Confirm each appendix-array entry's field shape is named (e.g., `questions-deployed` entries carry `id`, `user-depth-flag`, `confidence-on-answer`, `follow-up-emerged`).

3. **Phase gates** — for each of the four phase transitions, a gate with explicit "wait for user approval" (or structurally equivalent) language. A phase that implicitly transitions to the next without a gate is a finding.

4. **Pre-init refusal** — the refusal message explicitly names the missing tree condition, points at the init route as recovery, and asserts "no files were written" (or equivalent). A refusal that omits the recovery path is a finding.

5. **Per-framework facilitator notes** — four paragraphs, one per identity framework (ikigai, dharma, golden-circle, archetypes). Each paragraph describes rhythm/tone specific to that framework, not generic facilitation advice. A section that has fewer than four paragraphs, or generic notes that don't differentiate per framework, is a finding.

6. **v1 coverage rule** — the Element 3 section (or equivalent) explicitly names v1 scope and explicitly defers CAT-style algorithmic selection. Both statements required; a section that says "manual tracking" without the future-direction marker is a partial finding.

7. **Boundaries section** — explicit statements for:
   - Main-thread operation (runs in the main conversation thread, does not spawn sub-agents)
   - Phase gates required for re-entry
   - Scope limited to identity category
   - Read-only against the question corpus (no weight mutations, no new questions, no retirements)
   - Does not run init; if tree missing, refuses
   
   Any missing statement is a finding. The main-thread/no-sub-agent statement is load-bearing for `conversational-vs-autonomous` — its absence is a HIGH finding.

8. **Portability layer 1** (re-scan of prose) — in addition to Phase Po's whole-file grep, re-read the opening role statement, the Phase paragraphs, the facilitator notes, and the Boundaries section for subtle bleed the grep might miss (e.g., an admin URL, a specific tooling command in an example). Any bleed is a finding.

Contradictions between handoff claims and file evidence are findings — quote both the handoff's claim and the contradicting file evidence. Capture each discrepancy with enough detail that the generator can fix it on retry.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes/discovery-identity/SKILL.md` to see the full diff.

2. Re-read the SKILL.md in full. Check for:

   - **Scope containment** — only `.frameworks/discovery/routes/discovery-identity/SKILL.md` is touched (already confirmed in Phase S; re-flag if anything drifted).
   - **Internal coherence** — phase numbering progresses 1-2-3-4 without gaps; cross-references inside the SKILL.md resolve consistently (e.g., a reference to "Element 2's skip-with-reason flow" from Phase 3 lands on the Element 2 section); the artefact's filename convention in Element 1 matches the one in Element 4.
   - **Conversational-vs-autonomous embedding** — the Boundaries section names main-thread operation and no sub-agent spawning. Search also for accidental pipeline phrasing like "dispatch an agent" or "spawn a subagent" in the phase descriptions — these would contradict the lesson.
   - **Framework-detail consistency** — the per-framework facilitator notes (ikigai, dharma, golden-circle, archetypes) should not contradict the framework-detail files under `.frameworks/discovery/templates/frameworks/`. Spot-check one or two: read `.frameworks/discovery/templates/frameworks/golden-circle.md` and compare its Coverage Map / Facilitator Notes section against the SKILL.md's golden-circle paragraph. Contradictions are findings. **Elaboration is not contradiction.** If the SKILL.md's facilitator-notes paragraph expands on what the detail file says — adding session-rhythm specifics, deployment hints, or contextual detail beyond the detail file's prose — that is acceptable, not a finding. Only direct factual contradictions are findings (e.g., SKILL.md says "ikigai has four circles" but detail file says "ikigai has five circles"; SKILL.md names `integration` as the fifth lens but the detail file's coverage map does not include it; SKILL.md says "dharma is Sinek-derived" but the detail file attributes it to a different tradition). Scope your contradiction-finding language precisely so elaboration is not mis-flagged.
   - **Registry schema consistency** — the SKILL.md's skip-log entry shape (Element 2) must be YAML-compatible with the existing `.frameworks/discovery/routes/init/SKILL.md` File 1 of 9 `frameworks/index.yaml` schema. A skip-log that embeds fields the registry schema can't accept (e.g., nested structures the registry entry doesn't support) is a finding. Run `cd /data/projects/wp-component-editor/ && rg -n "skip-log" .frameworks/discovery/routes/discovery-identity/SKILL.md` and compare against init's registry schema.
   - **Inline YAML validity** — if the SKILL.md contains fenced YAML code blocks (e.g., the skip-log entry shape, the appendix schema), each should parse as YAML. Pipe each block to `python3 -c "import yaml,sys; yaml.safe_load(sys.stdin)"` and verify.
   - **Prose-over-lists convention** — `.frameworks/discovery/references/communication-style.md` says prose over bulleted lists in substantive content. Lists are acceptable for enumerable structural content (contract elements, appendix keys, directory lists). A Phase paragraph or facilitator-notes paragraph written as a bulleted list instead of prose is a style finding.
   - **Trigger phrases consistency** — the frontmatter description's trigger phrases should be meaningful to a user who would invoke the skill ("identity", "purpose", "why", framework-specific terms like "ikigai", "golden circle"). Generic phrases like "discovery" alone would collide with the future orchestrator route; the specific category-scoped phrases are what distinguish this skill's invocation path.

3. Read `cd /data/projects/wp-component-editor/ && cat .frameworks/discovery/references/communication-style.md` if useful; the SKILL.md should follow the prose-over-lists convention (lists are acceptable where they convey structural content like contract-element enumerations, phase lists, directory lists; prose sections should be flowing rather than bulleted).

For each issue found, report it with file path, line range, what the issue is, why it matters, and what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, A, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule:** On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**Phase skipping rule:** Phase A (two-pass acceptance audit) is required because `acceptance-criteria` is prescribed and the deliverable has an enumerable contract. Skipping it and passing is a process failure.

**Conversational-vs-autonomous rule:** If the SKILL.md's Boundaries section omits the main-thread-operation / no-sub-agent-spawning statement, or if phase descriptions accidentally use autonomous-pipeline phrasing ("dispatch", "spawn", "subagent"), that is a HIGH finding — the lesson is prescribed, and the SKILL.md is what will be read by future agents who invoke discovery-identity; its shape-statement is load-bearing.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed or retried Bash commands, search patterns that needed refinement, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the SKILL.md you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using `.context/praxis/templates/handoff/evaluator-result.md`. Include per-phase status (mechanical checks as `not-applicable`; S, P, Po, A, Q with their verdicts), any findings with verbatim evidence, and an overall verdict.
