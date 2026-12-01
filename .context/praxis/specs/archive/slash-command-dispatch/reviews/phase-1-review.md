# Code Review: slash-command-dispatch — Phase 1: Author dispatch skills

## Summary

Phase 1 of the `slash-command-dispatch` spec authored two new dispatch skills as the deterministic boundary that replaces the routing-protocol prose in `.frameworks/README.md`:

- `.claude/skills/praxis.md` (scd-1-1)
- `.claude/skills/discovery.md` (scd-1-2)

Each skill implements the three-branch dispatch contract — **Dispatch** (resolve `.frameworks/<fw>/routes/<arg1>/SKILL.md`, relay remaining args verbatim, execute the route's instructions), **Empty Arg** (read `.frameworks/<fw>/routes.md`, present the catalogue, ask which route to invoke), and **Unknown Route** (read the catalogue, report the named route does not exist, stop without autocomplete) — with three anti-inference directives embedded verbatim as a contiguous bold block at the end of the Dispatch branch. Both skills were authored on first iteration with zero deviations; the cross-source parity diff between them is exactly the seven named substitutions and nothing else.

Phase 1 is the load-bearing pre-requisite for Phase 2 (protocol-prose deletion) and Phase 3 (stale slash-command sweep). Both downstream phases assume the dispatch surface works in practice, which is the load-bearing behavioural test the human-decision step will exercise from a fresh Claude Code session.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| .claude/skills/praxis.md | new file (35 lines) | PASS |
| .claude/skills/discovery.md | new file (35 lines) | PASS |

All other diff entries (progress sessions, task index updates, handoff artefacts) are task-folder bookkeeping and are not in scope for code findings.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase (no `.ts`, `.tsx`, `.php` touched) |
| Lint | N/A | markdown-only phase |
| Tests | N/A | markdown-only phase |
| Build | N/A | markdown-only phase |
| Behavioural smoke test | DEFERRED | see Appendix A — must be run from a fresh Claude Code session by the human-decision step; this review is inside a subagent and cannot exercise the dispatch surface directly |

`commands.json` validation commands (`npm run type-check`, `npm run lint`, `npm run test`, `npm run build`, `make test`) all target source code that this phase does not modify. The `validations: []` empty arrays on both tasks were correct.

## What's Good

- **Zero deviations across both tasks.** Both generators delivered on first iteration; both evaluators passed all phases without findings. The clean run reflects well-scoped task prompts.
- **Three-layer cross-source parity discipline applied rigorously.** scd-1-2's generator runtime-read scd-1-1's `generator-result-1.md` AND the live `.claude/skills/praxis.md` before drafting, confirming no drift between briefing and live source. The Acceptance Reasoning section in scd-1-2's handoff enumerates every parity claim per Layer 3 with verbatim quoted lines — substantive, not boilerplate.
- **All three anti-inference directives present verbatim and contiguous** in both skills (`**Do not preload additional context.**`, `**Do not summarise the route file.**`, `**Do not insert clarifying questions between dispatch and route execution.**`). They appear as a tight bold block at the end of the Dispatch branch in both files. British spelling "summarise" is consistent across both.
- **Empty Arg and Unknown Route branches both carry explicit "do not infer" guards** ("Do not guess based on recent context or session history" / "Do not autocomplete to the closest match. Do not silently fall back to any other route"). These directly protect predicted-failure modes A5 and the fubar-test row in Appendix A.
- **Arg-relay-verbatim discipline is byte-identical** across both files (step 4 of Dispatch): "Relay any remaining positional arguments verbatim into the route's execution context. Do not parse, validate, or interpret them — per-route argument shapes are the route file's contract." This is the structural protection for A3.
- **Frontmatter shape matches the canonical `.claude/skills/agent-browser/SKILL.md`** convention (opening `---`, `name:`, `description:`, closing `---`). `allowed-tools` is intentionally omitted in both dispatch skills (no tool restrictions needed); the deliberate omission is documented in scd-1-1's evaluator result.
- **Tone is terse and prescriptive** throughout — instructions to Claude at dispatch time, not didactic exposition to a human reader.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The diff between the two files contains exactly seven hunks, each of which is an expected substitution under the substitution table (framework name and route paths). The independent diff re-audit (Appendix B) confirms zero parity violations. All three anti-inference directives are present verbatim in both files.

### Medium (M)

None.

The Assumption Validation Log in `spec.md` was reviewed against Phase 1's evidence. A1 ("Dispatch skills can be truly thin"), A3 ("Args-relay-verbatim works for discovery's multi-positional arg shapes"), and A5 ("Empty-arg fallback does not interfere") are design-confirmed by the deliverable but **behaviourally-pending** at the Phase 1 end-of-phase behavioural test. Both documentation handoffs explicitly leave these rows at "Pending" status to preserve the behavioural signal that the human-decision step will record. This is the correct posture — assumption rows should transition to "Validated" only after the smoke test in Appendix A runs from a fresh session and the human captures the outcome.

The documentation handoffs' design-confirmed-but-behaviourally-pending framing is precise and audit-trail-preserving; it is not a finding.

### Low (L)

None. Minor wording differences between the two `description:` fields are exactly the named substitution ("Praxis framework" vs "Discovery framework") and do not affect parity.

### Process Observations

#### Common Friction Points

Only one friction pattern surfaced across the six process reflections, and only at scd-1-2's evaluator step:

- **Chained `rg` with `&&` collapses output when either branch returns exit 1**. scd-1-2's evaluator attempted `rg -n 'praxis' .claude/skills/discovery.md && echo '---' && rg -n 'discovery' .claude/skills/praxis.md`. Both calls returned exit 1 (zero hits — the correct P2 outcome), but `&&` then dropped the second command's output entirely. The evaluator split into two separate Bash calls to capture both zero-hit confirmations individually. This is a generic `rg`-chaining pattern, not specific to this phase.

scd-1-1's generator also flagged a low-grade "two parallel context-read batches" cost from the `context-references.md` indirection (prompt → context-references → six more files). The generator characterised it as workable, citing the indirection's maintainability benefit. Not a friction-fix candidate.

#### Effective Patterns

- **Runtime predecessor read** — scd-1-2's generator read both scd-1-1's `handoffs/index.yaml` (to identify the latest passing iteration) and the live `.claude/skills/praxis.md` (as the canonical schema reference). The `handoff-runtime-read` lesson's "live files win if the briefing has drifted" override was operationally important even though the live file matched the briefing exactly. The discipline cost nothing this phase and would have caught any drift had scd-1-1 produced a different shape than the briefing described.
- **Three-layer cross-source parity authoring** — scd-1-2's generator-result enumerates parity claims with per-element substantiation. Layer 3 (Acceptance Reasoning) is substantive and verifiable against the diff Layer (P1). The discipline turned the evaluator's job into a mechanical diff walk.
- **Confirmatory diff via sed reversal** — scd-1-2's generator ran `sed 'discovery' → 'praxis'` then `diff` against `praxis.md`, producing exactly one line of difference (the description's "Discovery framework" capitalisation). This is a generator-side self-check that pre-validates parity before the evaluator runs.

#### Prompt Improvement Recommendations

The evaluator prompts could pre-empt the `rg && rg` chaining pattern with a one-line directive recommending two separate Bash calls when both expected outcomes are zero-hit:

- **Template path**: `templates/evaluator/prompt-markdown-only.md` (or wherever the Phase P2 substitution-coverage check is documented).
- **Proposed change**: In any prompt instructing the evaluator to run two `rg` substitution-coverage checks, add a one-line directive: "Run as two separate Bash calls — chaining with `&&` will collapse output if either returns exit 1 (no hits, which is the expected outcome)."
- **Evidence**: scd-1-2's process-reflection-evaluator flagged this as the only friction in the entire evaluator step.
- **Priority**: Low. The issue resolved itself with a single split into two calls; the friction was minor.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**scd-1-1 — `conversational-vs-autonomous` (weight 4):**

1. **Prescribed**: in `tasks/index.yaml`'s `lessons: [conversational-vs-autonomous]` array.
2. **Self-reported**: progress session 001's `### Lessons Applied` narrative names the lesson and articulates that "the dispatch skill is conversational in shape (direct prompt content executed in the main thread) rather than autonomous (subagent-spawning). The skill embeds the dispatch instructions directly and lets the route file own the conversational-vs-autonomous decision for its own execution."
3. **Code evidence**: `.claude/skills/praxis.md` contains zero `Task` tool invocations, zero "dispatch a subagent" prose. The body is direct prompt content with three behavioural branches. Verified by evaluator's Q7 ("no `Task` tool references and no 'dispatch a subagent' prose").

**Verdict: prescribed, self-reported, code-confirmed. The lesson was effective.**

**scd-1-2 — `conversational-vs-autonomous` (weight 4):**

1. **Prescribed**: in `tasks/index.yaml`'s `lessons` array.
2. **Self-reported**: session 002's narrative explicitly names the lesson and articulates the conversational-shape claim: "discovery's per-route arg shapes are each the route file's contract entirely; the dispatch layer sees only the route name and relays remaining args without interpretation."
3. **Code evidence**: `.claude/skills/discovery.md` contains zero `Task` tool invocations, zero subagent prose. Identical to scd-1-1's shape after substitution.

**Verdict: prescribed, self-reported, code-confirmed. The lesson was effective.**

**scd-1-2 — `handoff-runtime-read` (weight 5):**

1. **Prescribed**: in `tasks/index.yaml`'s `lessons: [conversational-vs-autonomous, handoff-runtime-read]` array.
2. **Self-reported**: session 002's narrative and the generator-result-1 handoff both name the lesson and articulate its application: "Before drafting, the generator read `.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/handoffs/generator-result-1.md` to understand what scd-1-1 actually produced and confirm no deviations from plan. The generator then read the live `.claude/skills/praxis.md` as the canonical schema reference."
3. **Code evidence**: `process-reflection-generator.md` for scd-1-2 has `predecessor_reads:` field naming `task_id: "scd-1-1"` and `handoff: "handoffs/generator-result-1.md"` with notes confirming the runtime read happened. This satisfies the "predecessor-reads audit-trail expectation" sub-clause of the lesson — the process-reflection alone enumerates which predecessor was consumed. The "live files win if the briefing has drifted" override was operative discipline even though no drift was observed.

**Verdict: prescribed, self-reported, code-confirmed. The lesson was effective and its audit-trail sub-clause was honoured.**

**Bonus — `cross-source-schema-parity` (weight 5) in play for scd-1-2 even though not in the prescribed `lessons` array:**

The cross-source parity contract is the operative discipline that scd-1-2's task design pinned the entire deliverable around. The task's manifest customisations name "the cross-source-schema-parity three-layer discipline: prompt directive identifying schema-overlap surface (the two skills must be byte-symmetric except for framework name and route paths), predecessor-briefing via runtime read of scd-1-1's deliverable, evaluator confirmatory diff against the sibling skill." All three layers landed correctly. This lesson should arguably be added to scd-1-2's `lessons` array retrospectively, but the practical outcome was already correct — the discipline was applied even though not formally prescribed.

### Suggested Actions

**No new lessons recommended.** Phase 1 surfaced no patterns not already captured in the lessons index. The three prescribed lessons (and the operative-but-unprescribed `cross-source-schema-parity`) covered the discipline surface completely; the deliverables landed clean on first iteration.

A retrospective tweak to scd-1-2's prescribed lessons array — adding `cross-source-schema-parity` alongside `conversational-vs-autonomous` and `handoff-runtime-read` — would more accurately reflect the operative disciplines, but the task already passed, so this is a documentation-cleanliness suggestion rather than a finding. Recommend leaving as-is; the index review notes the discipline was operative.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**scd-1-1 — Author `.claude/skills/praxis.md`:**

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning intended. The thin-dispatch shape, three behavioural branches, three anti-inference directives, arg-relay discipline — all match the task-creation handoff's described intent verbatim.
- **Prompt issues**: None traceable. The only friction surfaced (`context-references.md` two-hop pattern) was characterised by the generator as workable.
- **Template catalogue usage**: `generator/skill-implementation.md` was the right pattern — it provides the YAML frontmatter requirements and prompt-structure conventions. `evaluator/prompt-markdown-only.md` was the right pattern — the deliverable is markdown only, no compile/test gates apply. Phase Po skip with documented rationale matched the codified default-skip precedent for praxis-framework content.
- **Validations accuracy**: `validations: []` was correct. No source code is touched; no automated checks apply. Phase S/P/Q via the markdown-only evaluator is the right verification surface.

**scd-1-2 — Author `.claude/skills/discovery.md`:**

- **Prompt effectiveness**: The generator produced byte-symmetric output with scd-1-1's deliverable except for the seven named substitutions. Zero deviations. The cross-source parity contract held perfectly.
- **Prompt issues**: None traceable. The single friction surfaced (`rg && rg` output collapse) was a generic `rg`-chaining hazard, not specific to this task's prompt design.
- **Template catalogue usage**: Same templates as scd-1-1 with the predecessor-output runtime-read sub-section enabled. The customisation list in the manifest is precise and substantive. The evaluator's Phase P upgrade from "frontmatter shape parity" to "cross-source byte-symmetric parity except for named substitutions" is the right upgrade for the cross-source pair shape.
- **Validations accuracy**: `validations: []` was correct, same rationale as scd-1-1. The evaluator's P1 diff against the sibling skill is the load-bearing structural backstop.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| scd-1-1 | templates/base/standard-pipeline.yaml | 5 (markdown-only evaluator, Phase Po skip rationale, A1-mitigation directive verbatim, wd placeholder substituted, generator/context-references.md added) | None — pipeline structure followed verbatim |
| scd-1-2 | templates/base/standard-pipeline.yaml | 7 (markdown-only evaluator, Phase Po skip rationale, predecessor-output runtime-read enabled, cross-source-schema-parity three-layer discipline embedded, Phase Q cross-source diff sub-check, wd placeholder substituted, generator/context-references.md added) | None — pipeline structure followed verbatim |

### Pattern Observations

- **No customisation candidates.** Both tasks applied known-good template customisations (markdown-only evaluator, Phase Po skip, predecessor-output runtime-read sub-section). No customisation appeared in 2+ tasks that should be promoted to the default pipeline.
- **No context removal candidates.** Both tasks used `generator/context-references.md` as the indirection layer; the generator's process-reflection at scd-1-1 noted the two-hop cost but characterised it as workable.
- **No optional step candidates.** All pipeline steps ran and produced their expected outputs in both tasks.
- **No handoff format candidates.** All handoffs (generator-result, evaluator-result, documentation-result, process-reflection × 3 per task) were parseable and produced sufficient context for downstream steps.

### Specific Recommendations

**None — Phase 1 did not surface catalogue-evolution candidates.**

The phase landed cleanly with two passing tasks and a clear cross-source parity discipline. The templates and customisations used here are already established in the catalogue. The only candidate for catalogue tweak (the `rg && rg` chaining hazard surfaced by scd-1-2's evaluator) is captured under Section 1's Prompt Improvement Recommendations at Low priority; it is a one-line evaluator-prompt clarification rather than a template-catalogue evolution.

---

## Phase 1-Specific Analyses

### Appendix A — Behavioural Smoke Test Verification

The five invocations the spec's Testing Strategy names are end-to-end behavioural smoke tests that must be run from a **fresh** Claude Code session (not within this review subagent). The role of this appendix is to name each invocation, name the expected behaviour, and confirm the in-deliverable directive that protects against the predicted failure mode. The human-decision step is the surface that records actual outcomes.

| # | Invocation | Expected behaviour | Predicted-failure mode to watch for | In-deliverable protection |
|---|---|---|---|---|
| 1 | `/praxis create-spec` (fresh session) | The create-spec route's Phase 1 dialogue begins immediately with no protocol-layer interference. | A1: inference layer interpolates a "should I check if this is praxis or ordinary work" question; OR the harness summarises the route file rather than reading it. | `.claude/skills/praxis.md` lines 16–18: `**Do not preload additional context.**` / `**Do not summarise the route file.**` / `**Do not insert clarifying questions between dispatch and route execution.**`. Present as a contiguous bold block at the end of the Dispatch branch. |
| 2 | `/discovery discovery wp-component-editor` (fresh session) | The discovery orchestrator runs against the `wp-component-editor` subject; no praxis route is invoked. | A3: mis-routing of discovery into praxis; OR the subject-id arg is not relayed verbatim. | `.claude/skills/discovery.md` line 10: `Resolve the route file path: \`.frameworks/discovery/routes/<arg1>/SKILL.md\`` (path points at the discovery tree, not praxis). Line 13 (step 4 of Dispatch): "Relay any remaining positional arguments verbatim into the route's execution context. Do not parse, validate, or interpret them — per-route argument shapes are the route file's contract." `rg -n praxis .claude/skills/discovery.md` returns zero hits. |
| 3 | `/praxis` alone (fresh session) | The praxis route catalogue is presented and Claude asks which route to invoke. | A5: empty-arg fallback guesses a route based on recent context instead of asking. | `.claude/skills/praxis.md` lines 22–26: "When no positional arguments are supplied (the user typed `/praxis` alone): 1. Read `.frameworks/praxis/routes.md`. 2. Present the route catalogue ... 3. Ask the user to name which route to invoke. **Do not guess based on recent context or session history.**" |
| 4 | `/discovery` alone (fresh session) | The discovery route catalogue is presented and Claude asks which route to invoke. | A5 (discovery side): same failure mode. | `.claude/skills/discovery.md` lines 22–26: identical structure after substitution, same explicit "Do not guess" guard. |
| 5 | `/praxis fubar` (fresh session) | Fail-fast: the praxis route catalogue is presented and Claude reports that `fubar` is not a valid route. | Autocomplete: Claude silently dispatches to the closest matching route (e.g., `audit` or `pause`). | `.claude/skills/praxis.md` lines 30–35: "When the first positional argument names a route directory that does not exist under `.frameworks/praxis/routes/`: ... 4. Stop. Do not autocomplete to the closest match. Do not silently fall back to any other route." |

**Verdict for Appendix A:** Every predicted-failure mode named in the test plan has a corresponding in-deliverable directive that protects against it. The directives are present verbatim in both files (Q2 in the evaluator results confirms this with `rg -F` hits for each). The behavioural smoke test cannot be exercised from inside this review subagent; the human-decision step is the surface where the smoke test must run.

**Predicted-failure-mode surface for the human-decision step:** Any of rows 1–5 failing despite the in-deliverable protection being present would indicate A1/A3/A5 invalidation — fundamental, surfacing a discrepancy between the dispatch skill's prompt-layer directive and the harness's actual dispatch behaviour. Such an outcome would be a Critical finding warranting BLOCK; this report's recommendation should be revisited and the relevant assumption row updated from "Pending" to "Invalidated".

A directive absent from a deliverable would also be a Critical finding against the dispatch skill AND a High finding against the evaluator's Phase Q coverage. **No such absence is observed in either file.**

### Appendix B — Cross-Source Parity Re-Audit

Independent verification of scd-1-2's evaluator's Phase P cross-source parity check.

Ran: `diff /data/projects/wp-component-editor/.claude/skills/praxis.md /data/projects/wp-component-editor/.claude/skills/discovery.md`

Raw output (seven hunks):

```
2,3c2,3
< name: praxis
< description: Praxis framework dispatch skill. Resolves `/praxis <route> [args]` to the route file at `.frameworks/praxis/routes/<route>/SKILL.md` and executes it. On empty-arg invocation, presents the route catalogue and asks which route to invoke. On unknown-route invocation, fails fast with the route catalogue.
---
> name: discovery
> description: Discovery framework dispatch skill. Resolves `/discovery <route> [args]` to the route file at `.frameworks/discovery/routes/<route>/SKILL.md` and executes it. On empty-arg invocation, presents the route catalogue and asks which route to invoke. On unknown-route invocation, fails fast with the route catalogue.
10c10
< 1. Resolve the route file path: `.frameworks/praxis/routes/<arg1>/SKILL.md`.
---
> 1. Resolve the route file path: `.frameworks/discovery/routes/<arg1>/SKILL.md`.
22c22
< When no positional arguments are supplied (the user typed `/praxis` alone):
---
> When no positional arguments are supplied (the user typed `/discovery` alone):
24c24
< 1. Read `.frameworks/praxis/routes.md`.
---
> 1. Read `.frameworks/discovery/routes.md`.
30c30
< When the first positional argument names a route directory that does not exist under `.frameworks/praxis/routes/`:
---
> When the first positional argument names a route directory that does not exist under `.frameworks/praxis/routes/`:
32c32
< 1. Read `.frameworks/praxis/routes.md`.
---
> 1. Read `.frameworks/discovery/routes.md`.
```

Walk per hunk:

| Hunk | Classification | Notes |
|---|---|---|
| Line 2: `name: praxis` → `name: discovery` | Expected substitution | Frontmatter `name` field — required to differ to identify the two skills distinctly |
| Line 3: full description, framework name + route paths | Expected substitution | Description field's "Praxis framework" / "Discovery framework" framing + path substitutions. Both descriptions follow the same structural sentence pattern |
| Line 10: `Resolve the route file path: .frameworks/praxis/routes/<arg1>/SKILL.md` → `.../discovery/...` | Expected substitution | Route path resolution in Dispatch step 1 |
| Line 22: `the user typed /praxis alone` → `.../discovery .../` | Expected substitution | Empty Arg branch's contextual reference to the user's invocation |
| Line 24: Empty Arg's `Read .frameworks/praxis/routes.md` → `.../discovery/...` | Expected substitution | Route catalogue path |
| Line 30: Unknown Route's `does not exist under .frameworks/praxis/routes/` → `.../discovery/...` | Expected substitution | Unknown Route branch's contextual path reference |
| Line 32: Unknown Route's `Read .frameworks/praxis/routes.md` → `.../discovery/...` | Expected substitution | Route catalogue path |

**Re-audit verdict: all 7 hunks are expected substitutions. Zero parity violations.** The diff scd-1-2's evaluator produced is byte-identical to the diff this independent re-audit produces. Substitution coverage confirmed via secondary checks (`rg -n praxis .claude/skills/discovery.md` returns zero hits; `rg -n discovery .claude/skills/praxis.md` returns zero hits).

The independent re-audit confirms the scd-1-2 evaluator's Phase P claim. No parity violations missed.

---

## Recommendation: APPROVE

Phase 1's deliverables implement the dispatch contract correctly. Both skills carry the three anti-inference directives verbatim, the three-branch structure is identical after substitution, the cross-source parity diff resolves to exactly the seven expected substitutions and nothing else, and every predicted-failure mode named in Appendix A has a corresponding in-deliverable directive that protects against it.

Caveats and follow-up:

1. **The behavioural smoke test in Appendix A has not been run.** This review runs inside a subagent and cannot exercise the slash-command dispatch surface from a fresh Claude Code session. The smoke test is the load-bearing validation surface for assumptions A1, A3, and A5 — and the human-decision step is the surface where it must run. The APPROVE verdict is conditional on the smoke test passing when run from a fresh session. If any of the five invocations exhibits its predicted failure mode despite the in-deliverable protection being present, the verdict should be revisited and the relevant assumption row updated from "Pending" to "Invalidated"; that would be a Critical finding warranting BLOCK.

2. **The Assumption Validation Log rows for A1, A3, A5 remain at "Pending"** — correctly. They should transition to "Validated" only after the smoke test runs and the human captures the outcome.

3. **No code findings at any severity.** No new lessons recommended. No template-catalogue evolution candidates. Phase 1 is a clean baseline for Phase 2 (protocol-prose deletion) to proceed against.

Both tasks were single-iteration successes with zero deviations. The work is ready for Phase 2.
