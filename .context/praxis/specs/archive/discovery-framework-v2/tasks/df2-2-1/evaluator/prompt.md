# Evaluator Prompt — df2-2-1: Rewrite discovery orchestrator SKILL

You are an evaluator for a markdown-only task. The deliverable is the in-place rewrite of `.frameworks/discovery/routes/discovery/SKILL.md`. The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale (praxis-framework content authored AT this project FOR this project's discovery framework workflow); Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Substitute the literal absolute path everywhere this prompt names `<working-directory>`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails regex parsing — use `rg -F "{ }"`. For PCRE look-around, use `--pcre2`.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/discovery-framework-v2/tasks/df2-2-1/index.yaml` — confirm `validations: []` (markdown-only).
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The deliverable at `.frameworks/discovery/routes/discovery/SKILL.md`.
5. The canonical analogue source `.frameworks/praxis/routes/work-next/SKILL.md` for Phase P (Pattern-Parity).
6. The Phase 1 SKILL `.frameworks/discovery/routes/discovery-framework/SKILL.md` — the orchestrator's dispatch target. Phase Q sub-checks reference this file.
7. The spec at `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements (orchestrator clause), Acceptance Criteria, Data Models sections.
8. The static context file at `generator/context-references.md` to understand the anchor facts the generator was given.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence and in-place-rewrite check

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && git diff --stat HEAD~10..HEAD -- .frameworks/discovery/routes/discovery/SKILL.md
```

The file must exist (the task is an in-place rewrite, not a creation). Confirm the file appears in `git diff --stat` against the recent commit history (the rewrite should have modified it). If absent or untouched, set verdict `iterate` (or `fail` on iteration 3) and stop.

### S2 — Frontmatter shape (unchanged from v1)

Read the deliverable's first ~10 lines. Confirm the YAML frontmatter contains:

- `name: discovery` (unchanged from v1)
- `description:` — may be adapted to reflect the v2 surface shape (state summary + suggestion + dispatch on acceptance) but must preserve the trigger-phrase list ("run discovery", "start discovery", "what should I do next in discovery", "continue discovery", "open discovery")
- `argument-hint: [subject-id]` (unchanged)
- `user-invocable: true` (unchanged)
- `model: sonnet` (unchanged — must NOT be `opus`; this rewrite is a structural reshape not an effort tier change)
- `effort: max` (unchanged)

A `model: opus` change is a finding. Missing trigger phrases are a finding. The description being adapted to reflect the v2 surface is acceptable.

### S3 — H2 section spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/routes/discovery/SKILL.md
```

Verify the following seven H2 sections appear, in this order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## Lazy-Walk Suggestion Flow` (replaces v1's `## Phase-Gated Orchestration Flow`)
5. `## The Three-Element Contract`
6. `## Boundaries`
7. `## What This Route Does NOT Do`

A surviving `## Phase-Gated Orchestration Flow` heading is a Critical finding. A surviving `## Per-Option Surfacing Notes` heading is a High finding. Other reorderings, renames, or extra top-level H2 sections are findings. Adapted phrasing for non-critical sections is acceptable when section identity is unambiguous.

### S4 — No `Phase N` H3s (suggestion-driven flow, not phase-gated)

```
cd /data/projects/wp-component-editor/ && rg -nE '^### Phase [0-9]+' .frameworks/discovery/routes/discovery/SKILL.md
```

This command must return **zero hits**. The new flow is suggestion-driven; there are no phase H3s. Any `### Phase N` H3 is a Critical structural finding — it would indicate the v1 phase-gated shape has not been collapsed to the lazy-walk shape.

### S5 — Element count (three Elements, with new names)

```
cd /data/projects/wp-component-editor/ && rg -nE '^### Element [0-9]+' .frameworks/discovery/routes/discovery/SKILL.md
```

Exactly three Element H3s must appear under `## The Three-Element Contract`:

- `### Element 1 — Lazy-Walk Suggestion Priority` (or close equivalent; the load-bearing words are "Lazy-Walk" and "Suggestion Priority")
- `### Element 2 — Acceptance and Deviation Handling` (or close equivalent; load-bearing words "Acceptance" and "Deviation")
- `### Element 3 — Between-Framework Handoff` (or close equivalent; load-bearing words "Between-Framework" and "Handoff")

A surviving `Element 1 — State Aggregation` heading is a High finding (the v1 Element name persists, indicating the rewrite was superficial). A surviving `Element 2 — Five Decision Options` heading is a Critical finding. A surviving `Element 3 — Surface Options, Dispatch on Explicit Choice` heading is a High finding. A fourth Element is a finding.

### S6 — Deliberate-deletion sweeps (anti-pattern grep — presence is a finding)

Each of the following greps must return **zero hits**:

```
cd /data/projects/wp-component-editor/ && rg -F 'Per-Option Surfacing Notes' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skip-log' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Skip-with-Reason' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'skipped-with-reason' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'multi-framework' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Five Decision Options' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Wait for the user to acknowledge' .frameworks/discovery/routes/discovery/SKILL.md
```

Hits on any of these are deliberate-deletion violations and are findings.

The semantic of these greps is **anti-pattern grep (presence is a finding)**.

Additionally, sweep for the four deleted category-SKILL names appearing as **dispatch instructions** (not historical context):

```
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-identity' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-positioning' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-audience' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-messaging' .frameworks/discovery/routes/discovery/SKILL.md
```

Each must return zero hits. A bare mention of `discovery-identity` (etc.) in a historical-context paragraph (e.g., "the v1 four category SKILLs are replaced by the unified discovery-framework SKILL") is acceptable; an `Invoke \`discovery-{category}\`` instruction telling the user to run a deleted SKILL is a Critical finding because Phase 5 will remove those SKILLs from disk.

### S7 — Required positive-pattern presence

Each of the following greps must return **at least one hit**:

```
cd /data/projects/wp-component-editor/ && rg -F 'discovery-framework' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'work-next' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF '.claude/skills/discovery.md' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -nF 'registry' .frameworks/discovery/routes/discovery/SKILL.md
```

- `discovery-framework` must appear (the new dispatch target). Zero hits is a Critical finding.
- `work-next` must appear at least once (the praxis analogue reference, typically in Philosophy and Lifecycle Role). Zero hits is a Medium finding — the analogue grounding is missing.
- `.claude/skills/discovery.md` must appear at least once (the `deterministic-dispatch-vs-dynamic-execution` lesson's structural realisation — the slash-command surface is named as the untouched deterministic layer). Zero hits is a Medium finding.
- `registry` must appear (the orchestrator's load-bearing data structure is the framework registry). Zero hits is a High finding.

### S8 — Predecessor-artefact existence check

The SKILL prose references files the runtime reads at dispatch. Confirm each named path exists:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery-framework/SKILL.md .context/discovery/frameworks/index.yaml .frameworks/praxis/routes/work-next/SKILL.md .frameworks/discovery/references/communication-style.md .context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md
```

Missing path is a finding; the SKILL would dangle at runtime.

### S9 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files must be:

- `.frameworks/discovery/routes/discovery/SKILL.md` (modified — in-place rewrite)
- Task-folder bookkeeping files (handoffs, process reflections, manifest, etc.)
- The spec's `tasks/index.yaml` (the `folder` field for `df2-2-1` may be set by `create-next-tasks` separately)

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree), `.claude/skills/discovery.md`, and any of the four to-be-deleted category SKILLs must NOT appear in the diff. Out-of-scope modifications are findings. A change to `.claude/skills/discovery.md` is a Critical finding (the slash-command dispatch surface is explicitly untouched per the `deterministic-dispatch-vs-dynamic-execution` lesson).

---

## Phase P — Pattern-Parity

The new orchestrator mirrors the praxis `work-next` analogue at the load-once-then-suggest-then-dispatch pattern level. The rewrite is also a structural derivation from the v1 orchestrator with the deliberate deletions named in the generator prompt.

### P1 — H2 spine comparison against v1

```
cd /data/projects/wp-component-editor/ && git show HEAD~10:.frameworks/discovery/routes/discovery/SKILL.md | rg '^## '
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/routes/discovery/SKILL.md
```

The v1 H2 set was: Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Phase-Gated Orchestration Flow / The Three-Element Contract / Per-Option Surfacing Notes / Boundaries / What This Route Does NOT Do (eight H2s).

The new H2 set should be seven H2s, with these specific differences:

- `## Phase-Gated Orchestration Flow` → `## Lazy-Walk Suggestion Flow`
- `## Per-Option Surfacing Notes` → **deleted** (no replacement section; the content moves into the new Elements)
- `## The Three-Element Contract` → unchanged heading; the Element H3s inside are renamed (see S5)

A deviation from this pattern is a finding unless the generator handoff justifies it.

### P2 — work-next analogue parity at the pattern level

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/praxis/routes/work-next/SKILL.md
```

The praxis `work-next` SKILL is the load-once-then-suggest-then-dispatch reference. Read the new discovery orchestrator's Lazy-Walk Suggestion Flow section and confirm:

- State summary plus suggestion arrive in a **single response** (no acknowledge-gate between them).
- The user's acceptance triggers dispatch in the same orchestrator turn; deviation refreshes the suggestion and waits again.
- Questions and refinement requests do not constitute acceptance — they keep the orchestrator in the suggestion state.

If the new SKILL's flow still requires multiple user-input gates to reach the dispatch surface (e.g., a gate before the state summary AND a gate before the suggestion), the `work-next` analogue has not been honoured at the pattern level. This is a High finding.

### P3 — Frontmatter shape parity

The frontmatter field set must match the v1 convention (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`) and the values must be preserved as named in S2. A missing or extra field is a finding.

### P4 — Prose-over-lists style

Spot-check the deliverable's prose. The communication-style convention at `.frameworks/discovery/references/communication-style.md` is prose-over-lists. The SKILL body should consist of complete sentences and paragraphs, with bullet lists reserved for genuinely enumerable surfaces (the Context Loading ordered loads; the lazy-walk priority steps in Element 1; the three-options shape at full corpus close; the dispatch invocation forms).

A SKILL body that is predominantly bulleted is a Pattern-Parity finding.

---

## Phase Po — Skipped

This task's deliverable is praxis-framework content (`.frameworks/discovery/routes/discovery/SKILL.md`) authored AT this project FOR this project's discovery framework workflow. The default-skip codification at nine-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies.

**What the deliverable is.** A single SKILL.md file at `.frameworks/discovery/routes/discovery/SKILL.md`, rewritten in place. It is the orchestrator route for this project's discovery framework.

**Why project-bound is the correct framing.** The SKILL is framework infrastructure for this project's `.frameworks/discovery/` tree. Its prose names this project's directory layout (`.context/discovery/subjects/...`, `.context/discovery/frameworks/...`), this project's dispatch surface (`.claude/skills/discovery.md`), and this project's data shapes. The deliverable is not authored to ship across projects.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface this project's directory anchors. None of these are portability leakage; they are the project's own identifiers naming the project's own filesystem layout.

**Why running the phase anyway would be worse than skipping.** Running the grep would either flood the findings list with expected hits or require an inverted-grep allowlist that re-implements Phase Po in negative form. Both outcomes are worse than skipping with documented rationale.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson; the project-bound framing is the deliberate scope decision, not a portability oversight.

---

## Phase Q — Qualitative Review

1. Read the deliverable end-to-end. Confirm it makes sense as a self-contained SKILL — runtime references to other files (the framework registry, the discovery-framework SKILL, the work-next analogue) instruct the SKILL's runtime to read them at the appropriate step rather than assuming their contents.

2. Confirm the **state summary plus suggestion arrives in a single orchestrator response** with no acknowledge-gate between them. Read the Lazy-Walk Suggestion Flow section carefully — the v1 Phase 2 acknowledge gate (`State summary presented. Wait for the user to acknowledge or ask questions, then proceed to Phase 3.`) must be absent. The replacement prose should describe single-response surfacing.

3. Confirm the **Boundaries section explicitly states the SKILL runs in the main conversation thread and does not spawn sub-agents** — this is the realisation of the `conversational-vs-autonomous` lesson the task prescribed. Absence is a finding.

4. Confirm the **Philosophy and Lifecycle Role section frames the orchestrator as a single-voice main-thread orchestrator** dialoguing directly with the user, with the load-once-then-suggest-then-dispatch shape aligned to the praxis `work-next` analogue. Absence is a finding.

5. Confirm the **dispatch target is `discovery-framework`** with the positional arg shape `{subject-id} {framework-id}`. The SKILL prose should name the standard slash-command invocation (`/discovery discovery-framework {subject-id} {framework-id}`) when describing dispatch on acceptance. Any reference to invoking one of the four deleted category SKILLs as a dispatch instruction is a Critical finding.

6. Confirm **Element 1's lazy-walk priority lists six steps in order**: re-entry candidates → next-pending in current category → first of next category → category-retrospective at category close → synthesise-foundation when all four syntheses present → three-options shape at full corpus close. The order is the spec's Requirements section's load-bearing logic; reordering is a finding.

7. Confirm **Element 2's acceptance/deviation/refinement discipline is explicit**. Short affirmatives plus explicit framework naming = acceptance (dispatch). Naming a different framework/category/sibling route = deviation (refresh suggestion). Questions or refinement requests = stay in suggestion state. Both anti-patterns must be named: the dispatcher anti-pattern (auto-dispatch on inferred intent before acceptance) and the friction anti-pattern (refusing to dispatch after explicit acceptance). Absence of either anti-pattern naming is a Medium finding.

8. Confirm **Element 3's between-framework handoff reads the just-written artefact's top paragraph** from `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` and surfaces a sentence-bound close summary plus the next suggestion in the same response. The category-close case (next suggestion is `category-retrospective`) and the full-corpus-close case (three-options shape) must be named explicitly. Absence of either case is a Medium finding.

9. Confirm the **registry-shape validator** is named in Context Loading or in an Element's body, with `refuse on malformed registry` semantics and a useful error message. Absence is a High finding (the spec's Acceptance Criteria for the orchestrator names "refuse with a useful error message when the registry is structurally malformed").

10. Confirm the **content-surface extraction** is named in Context Loading as reading the first sentence of the top prose paragraph from the most-recently-modified artefact. Reading the full artefact, or reading a per-category most-recent set instead of a single most-recent artefact, is a Medium finding.

11. Confirm the **slash-command dispatch surface at `.claude/skills/discovery.md` is named as untouched** — the `deterministic-dispatch-vs-dynamic-execution` lesson's structural assertion. Typically lives in Boundaries or What This Route Does NOT Do. Absence is a Medium finding.

12. Confirm the SKILL's **zero-write boundary** is preserved from v1 — the orchestrator writes no file under any path. Any prose suggesting the orchestrator writes a state file, a suggestion log, or any artefact is a finding.

### Lesson Alignment Verification

The task's `lessons` array prescribes two lessons. Verify each is structurally embedded in the SKILL — the realisation is structural, not verbatim quotation of lesson text.

**`conversational-vs-autonomous`** (weight 4, platform). Realised through three structural assertions:

- **Philosophy and Lifecycle Role** frames the orchestrator as single-voice main-thread orchestration dialoguing directly with the user. Absence is a Medium finding.
- **Boundaries** explicitly states "does not spawn sub-agents" (or a structurally equivalent assertion). Absence is a Medium finding.
- **What This Route Does NOT Do** explicitly states the orchestrator dispatches to sibling routes (`discovery-framework`, `category-retrospective`, `synthesise-foundation`) but does not run their work itself and does not auto-dispatch on inferred intent. Absence is a Medium finding.

Cross-reference Phase Q items 3, 4, and the dispatch-target check in item 5. Those items each spot-check one realisation surface; this sub-section names the lesson by id so the report's reader sees the lesson-to-surface mapping explicitly.

**`deterministic-dispatch-vs-dynamic-execution`** (weight 3, platform). Realised through two structural assertions:

- The SKILL prose names `.claude/skills/discovery.md` as the deterministic dispatch layer that is untouched in this spec. Typically lives in Boundaries or What This Route Does NOT Do. Absence is a Medium finding (this is also Phase Q item 11; the cross-reference is intentional).
- The dispatch boundary in Element 2 is the slash-command surface — the orchestrator dispatches via `/discovery discovery-framework {subject-id} {framework-id}` (or `/discovery category-retrospective {subject-id} {category}` / `/discovery synthesise-foundation {subject-id}`), not via inline invocation of the framework SKILL's logic. The Element 2 prose must name the slash-command invocation form explicitly. Absence is a Medium finding.

Additionally, run `git diff [phase-start]..HEAD -- .claude/skills/discovery.md` and confirm the diff is empty. A non-empty diff is a Critical finding (this is also Phase S sub-check 9; the cross-reference is intentional — the lesson's structural assertion is enforced at both the structural-verification and qualitative-review layers as defence-in-depth).

A lesson claimed as applied by the generator but contradicted by the SKILL evidence is reported as a qualitative finding tied to the specific lesson id.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict `pass`.
- If issues are found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Q; Po skipped with rationale) pass with no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, search patterns that needed refinement, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log`, `git show` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
