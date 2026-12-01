# Code Review: frameworks-and-routes — Phase 7: CLAUDE.md and frameworks/README.md

## Summary

Phase 7 authored two markdown deliverables that form the routing-protocol pivot of the whole `frameworks-and-routes` architecture: a new `frameworks/README.md` carrying the framework registry and the natural-language routing protocol, and an in-place rewrite of `.claude/CLAUDE.md` that delegates framework knowledge to the README while preserving project-specific content and rewriting the three path pointers Phase 6 relocated into `context/praxis/`.

The single task (far-7-1) ran one clean iteration of the generator → evaluator → documentation pipeline, produced zero deviations, and returned a PASS verdict from the evaluator. Scope containment was clean: the commit touched only the two prose deliverables plus the standard documentation artefacts (progress session 015, progress index, tasks index, handoffs). No framework-side or context-side content was incidentally modified, no application code was touched.

On independent re-review at the review level, all four acceptance criteria hold, the CLAUDE.md preservation sweep confirms every project-specific string was retained or deliberately rewritten, and the cold-read traversal passes cleanly on both the canonical four prompts and the reviewer's chosen fifth prompt. The two things worth recording are not findings in the deliverables themselves but process observations: (a) an internal prompt inconsistency between Phase B.2 and B.3 of the evaluator prompt that the evaluator caught and reasoned through correctly but that should be fixed at the template level to prevent re-triggering in future Phase-7-shaped tasks, and (b) a ripgrep PCRE2 look-ahead regex in the canonical broad sweep that is incompatible with standard rg installs and should be replaced with two explicit `rg -F` commands.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `frameworks/README.md` | +44/-0 (created) | PASS |
| `.claude/CLAUDE.md` | +18/-2 | PASS |
| `.claude/specs/frameworks-and-routes/progress/session-015.md` | +79/-0 | PASS |
| `.claude/specs/frameworks-and-routes/progress/index.yaml` | +12/-2 | PASS |
| `.claude/specs/frameworks-and-routes/tasks/index.yaml` | +3/-3 | PASS |
| `.claude/specs/frameworks-and-routes/tasks/far-7-1/handoffs/*` | +422/-5 | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | PASS | `npm run lint` clean |
| Tests | PASS | 1596/1596 passing across 95 test files |
| Build | PASS | `npm run build` completes in 2.24s, produces expected bundle set |

Phase 7 touches only markdown; the fact that runtime validation still passes confirms no collateral damage to source code. Nothing in the validation results traces back to Phase 7 directly — they serve as a defence-in-depth sanity check.

## What's Good

- **Four-case disambiguation with asking-is-cheap posture baked in**. The routing protocol does not pick a happy path and gesture at the edges; it enumerates all four signal combinations (framework+operation, framework-only, operation-only, no-signal) and, for the two ambiguity cases, mandates asking a clarifying question with a verbatim template (`"Are you asking me to use a framework like praxis for this, or is this ordinary work?"`). This is the correct posture for the Phase 8 exercise — the place where insufficient disambiguation prose would force Claude into guessing, which is the single biggest Phase 8 risk.

- **CLAUDE.md restructuring preserved every content element while absorbing three new responsibilities**. The original 12-line file packed three `.claude/...` pointers into one inline sentence; the rewrite turned that into a `## Project Pointers` section with the three paths rewritten to their `context/praxis/...` destinations, added a `## Frameworks` section delegating routing knowledge, and added a harness-content note for `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/`. The Tools section is verbatim, the project identifier and description are verbatim. No content was dropped, no pointer was left pointing at an old path.

- **Substantive, anchor-cited Acceptance Reasoning section in the generator handoff**. Each of the four acceptance criteria is mapped to specific named sections, line ranges, and quoted strings from the produced files. Criterion 4 (no `.claude/` content deleted) is explicitly tick-and-skipped with a one-line rationale rather than silently omitted. The structure anticipates the two-pass audit and makes it cheap for the evaluator (and this reviewer) to independently re-verify.

- **Sweep table in the generator handoff with ten rows covering preservation / rewrite / addition decisions**. Every preserved-or-rewritten element of CLAUDE.md appears as a row with decision and reason, including sub-rows for the individual path-rewrite families and for the structural restructure of the bundled pointer sentence. This is precisely the discipline the `sweep-table-in-handoff` lesson calls for on in-place-rewrite tasks, applied even though the prescribed lesson for this task was `acceptance-criteria` (not `sweep-table-in-handoff`).

- **Process reflections are honest about friction**. The evaluator's reflection surfaces the PCRE2 look-ahead regex issue and the carve-out-verification follow-up round-trip without hedging, and gives concrete suggestions for prompt changes that would prevent re-triggering. That candour is what makes the template-evolution analysis below possible.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. The deliverables hold up under independent review at every dimension audited.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — README's representative-route link uses `praxis/routes/init/SKILL.md` but `routes.md` is referenced only as the bare string, never as a hyperlink.**

At `frameworks/README.md` line 26, the representative route file is linked as `[praxis/routes/init/SKILL.md](praxis/routes/init/SKILL.md)`. At line 11, the praxis Routes index is linked as `[`praxis/routes.md`](praxis/routes.md)`. But the Routing Protocol bullets (lines 22–23 and lines 30, 32) refer to `routes.md` and `frameworks/<name>/routes.md` only as inline code strings, never as active markdown links. A cold-reader scanning the protocol section for a clickable path to traverse will find it in the Framework Registry (line 11) but not in the protocol itself. For a fresh Claude this is not blocking — the prose is explicit enough that the reader knows to navigate to `frameworks/praxis/routes.md` — but a human reader of the protocol section would appreciate a second active link. Optional cosmetic touch-up; the protocol is correct as-is.

**L2 — B.3 canonical broad sweep's look-ahead regex is incompatible with standard ripgrep.**

This is a process finding on the evaluator prompt, not on the deliverables. The evaluator prompt's B.3 canonical sweep specifies `rg -l '\.claude/specs/(?!archive)'`, which uses PCRE2 look-ahead syntax. Standard ripgrep builds do not enable PCRE2 by default and the command errors out with a regex parse error. The Phase 7 evaluator caught this and fell back to two `rg -F` commands (`rg -F ".claude/specs"` against each file) to cover the same intent. This worked but consumed an extra round-trip and represents a template gap that will re-trigger on every future phase that uses the same sweep instruction. See the Template Catalogue Recommendations section for the fix path.

### Process Observations

#### Common Friction Points

Only one task exists in Phase 7 (far-7-1), so cross-task patterns are shallow. The two friction points captured in the evaluator's process reflection are:

- **PCRE2 look-ahead in B.3 sweep** (detailed in L2 above). The evaluator ran into it, reasoned through it correctly, and captured a concrete fix suggestion in the reflection. Template-level fix is straightforward: replace the look-ahead with two explicit `rg -F` commands, one for `.claude/specs/active` and one for `.claude/specs/completed`.

- **Broad sweep hit required a follow-up verification round-trip**. The canonical broad sweep `rg -l '\.claude/(lessons|templates|...)' frameworks/README.md .claude/CLAUDE.md` matched CLAUDE.md on the `.claude/skills/agent-browser/` line. The evaluator had to run a follow-up `rg -F ".claude/skills"` to confirm the hit was the explicitly carved-out harness-content line rather than a stale path. One extra round-trip. This is not a defect — the carve-out is correct by design — but a template-level improvement could add an inline note pointing evaluators at the carve-out so the extra verification step is anticipated rather than reactive.

#### Effective Patterns

- **Parallel batching of initial reads**. The generator's reflection highlighted that batching the context-gathering reads (spec, predecessor files, templates) into a single tool-call block made the initial sweep efficient and avoided sequential chains. This is a pattern worth preserving in the generator prompt's working discipline section for future markdown-authoring tasks.

- **Explicit two-pass audit structure in the evaluator prompt**. Pass 1 reads the generator's Acceptance Reasoning; Pass 2 independently re-reads the files to confirm. This structure was the single biggest driver of review efficiency at the review level too — I was able to spot-check the evaluator's Pass 2 by re-verifying three of its anchor-cited claims against the files in seconds.

- **The sweep-table-in-handoff pattern on in-place rewrites**. Even though `sweep-table-in-handoff` was not the prescribed lesson for far-7-1, the generator produced a ten-row sweep table covering every preservation / rewrite / addition decision in the CLAUDE.md rewrite. This is the right discipline for in-place edits and should be explicit in the prompt for future Phase-7-shaped tasks.

#### Prompt Improvement Recommendations

- **Replace the PCRE2 look-ahead in the canonical broad sweep with two `rg -F` commands** in any template that carries that sweep instruction (the specialised evaluator prompt for far-7-1 embedded it; any template-level equivalent should be patched too). Cites: evaluator process reflection, L2 above.

- **Add a "carve-out verification" note to the canonical broad sweep** so evaluators anticipate that a hit on `.claude/CLAUDE.md` is expected if the harness-content line is present, and can skip the extra verification round-trip. Cites: evaluator process reflection.

- **Encourage sweep-table-in-handoff even when not the prescribed lesson for in-place rewrite tasks**. This is a cross-cutting discipline the generator applied without being told to; codify it in the generator prompt for rewrite-shaped tasks.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**far-7-1 — `acceptance-criteria` (weight 4) — PRESCRIBED**

- **What was prescribed**: `acceptance-criteria` only (one lesson).
- **What was self-reported**: The generator handoff reports acceptance-criteria applied with a specific narrative: "For each acceptance criterion the spec enumerated in far-7-1 scope, I produced concrete content mapped to specific sections/lines in the Acceptance Reasoning section above, rather than asserting generically that the criteria 'are satisfied.'" The progress session records the same.
- **What the code evidence shows**: The handoff's Acceptance Reasoning section is substantive — each criterion maps to specific files and sections with quoted content. The operation-only case prose in `frameworks/README.md` (line 34) carries the verbatim clarifying-question template — exactly the kind of concrete output the lesson recommends producing instead of generic "handle it" treatment. The tick-and-skip treatment of Criterion 4 demonstrates the same discipline applied to a criterion outside scope. The evaluator's Pass 2 independently re-verified every cited claim and confirmed them.

**Verdict**: Lesson was substantively applied, not merely cited. No discrepancy between prescription, self-report, and code evidence.

**Note on `sweep-table-in-handoff` (weight 4) — NOT PRESCRIBED, but applied voluntarily**

The generator produced a ten-row sweep table covering every piece of preserved / rewritten / added content in CLAUDE.md. This was not listed in the task's `lessons` array but is exactly the discipline `sweep-table-in-handoff` teaches for coordinated-rewrite tasks. It was the right call and should arguably have been prescribed for this task. See "Suggested Actions" below.

### Suggested Actions

- **(Optional) Flag `sweep-table-in-handoff` as a candidate prescription for future in-place-rewrite tasks**. far-7-1's CLAUDE.md rewrite is exactly the kind of coordinated preservation sweep the lesson was authored for. The generator applied it voluntarily, but the task author prescribing it explicitly would have made the discipline non-optional. No action needed for this spec's Phase 7 (it was applied), but future task authors writing rewrite-shaped prompts should consider both `acceptance-criteria` AND `sweep-table-in-handoff` as the default pair for coordinated rewrites.

- **No weight adjustments, summary rewrites, deprecations, or merges suggested**. `acceptance-criteria` performed exactly as its weight-4 prescription implies on this task. No other lessons were in scope.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**far-7-1** — task-creation-result.md is not present in this task's handoffs directory. The task folder was generated by the create-tasks / create-next-task pipeline at phase setup (commit `e18456b2`), but the task-creation-result handoff that skill produces when available is absent. This is not a blocker — the manifest.yaml captures the key design intent (heavy customisation of skill-implementation.md and evaluator/prompt.md for markdown authoring; empty validations array because no runtime code is touched; inline runtime-read instructions in the generator prompt rather than orchestrator-injected context) — but it does mean this review assesses design-vs-execution from the manifest's `customisations` field and the prompt files themselves rather than from a task-author's reasoning narrative.

**Prompt effectiveness**: The generator prompt's two-deliverable scope manifest, explicit four-case cold-read traversal design directive, and predecessor-output section produced exactly what the task required. The generator's own reflection reports zero tool friction and all-reads-clean on the first call. The evaluator's cold-read traversal (Phase D) passed on all four canonical prompts with no ambiguity. Effective.

**Prompt issues**: The evaluator prompt carries the PCRE2 look-ahead regex issue (L2 / Prompt Improvement Recommendation 1 above). This is the single concrete prompt defect. It did not change the outcome (the evaluator reasoned through the regex error and recovered with `rg -F` commands) but it consumed an extra round-trip and will re-trigger on every future phase that uses the same sweep instruction. The B.2-vs-B.3 internal inconsistency on full-path vs relative-path for `frameworks/praxis/routes.md` is the second issue; the evaluator correctly noted that B.2 accepts relative paths and the grep literal in B.3 was testing a form the README intentionally did not use.

**Template catalogue usage**: The manifest customisations are thoughtful and load-bearing for a markdown authoring task: skill-implementation.md was heavily adapted (stripped YAML frontmatter / SKILL.md / route-file framing; embedded two-deliverable scope manifest; embedded cold-read traversal directive; embedded Acceptance Reasoning pattern); evaluator/prompt.md was restructured from three-phase to four-phase with mechanical checks stripped because Phase 7 produces no runtime code; documentation/standard.md used as-is. The customisations catalogue-level changes might be worth promoting into a new template variant — see Specific Recommendations below.

**Validations accuracy**: Empty `validations` array is correct — Phase 7 touches no runtime code, and the evaluator runs file-presence, grep sweep, and cold-read traversal inline. The choice is principled, not a validation gap.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| far-7-1 | templates/base/standard-pipeline.yaml | 7 customisations | Heavy adaptation of skill-implementation.md (stripped YAML-frontmatter / SKILL.md framing, embedded two-deliverable scope, embedded cold-read traversal directive). Heavy adaptation of evaluator/prompt.md (stripped mechanical checks, four-phase structure). documentation/standard.md unchanged. |

### Pattern Observations

With only one task in Phase 7, the usual pattern-across-tasks analysis is shallow. One pattern is visible by comparing Phase 7 against Phases 3 and 4 (the two prior phases that used `generator/skill-implementation.md`):

- **`generator/skill-implementation.md` has been adapted with similar customisation shapes three times now** (far-3-1, far-4-1, far-7-1). All three tasks authored framework-level markdown that is *not* a SKILL.md route file — they stripped the YAML frontmatter framing, the auto-discovery framing, the route-file audience framing. The recurring customisation is strong evidence for creating a new template variant for framework-infrastructure-markdown-authoring (README, routes.md, routing-protocol-style prose) that starts without the SKILL.md framing rather than requiring each task author to strip it.

- **Evaluator four-phase structure (A/B/C/D) for markdown-only tasks** is becoming a pattern too. far-7-1 used it (Phase A file presence, Phase B content audit, Phase C two-pass acceptance, Phase D cold-read traversal); the other markdown-only phases used similar shapes. The recurring phase-structure is worth promoting to a named evaluator variant.

### Specific Recommendations

**Recommendation 1** (priority: medium)

- **Template**: `.claude/templates/generator/skill-implementation.md` (source) — create a new variant at `.claude/templates/generator/framework-markdown-authoring.md`
- **Change**: Extract a new template variant for authoring framework-infrastructure markdown that is not a SKILL.md route file (README-level prose, routes.md indexes, routing-protocol documents). Start from `skill-implementation.md` but strip the YAML frontmatter / SKILL.md / auto-discovery framing. Keep the acceptance-reasoning discipline, the predecessor-output pattern, and the handoff-schema compliance. Add a "cold-read traversal design directive" section that task authors can customise with their specific disambiguation cases.
- **Evidence**: far-3-1 (routes.md authoring), far-4-1 (init SKILL — borderline; this one IS a SKILL.md so may stay with skill-implementation.md), far-7-1 (README + CLAUDE.md rewrite). All three manifests carry similar customisations stripping frontmatter framing and adding markdown-specific structural guidance.
- **Rationale**: Promoting the recurring customisation pattern into a first-class template variant would reduce per-task customisation overhead and produce a sharper default prompt for the markdown-infrastructure shape.

**Recommendation 2** (priority: high)

- **Template**: Any template file containing the canonical broad sweep with the PCRE2 look-ahead regex. The evaluator prompt at `.claude/specs/frameworks-and-routes/tasks/far-7-1/evaluator/prompt.md` carries it; check whether it originated from a template-level source or was embedded in the specialised prompt directly.
- **Change**: Replace `rg -l '\.claude/specs/(?!archive)'` with two explicit `rg -F` commands: `rg -F '.claude/specs/active'` and `rg -F '.claude/specs/completed'` (or the broader `rg -F '.claude/specs'` followed by a carve-out note for archive paths). If the team wants to keep the PCRE2 form as an option, wrap it as `rg -P -l '\.claude/specs/(?!archive)'` with a note that `-P` is required.
- **Evidence**: Evaluator process reflection explicitly captures this friction with a concrete repro command and a proposed fix. The same regex will re-trigger on every future phase that uses the same sweep, so fixing at the template level prevents N re-occurrences.
- **Rationale**: Standard ripgrep builds don't enable PCRE2 by default. A regex that errors out consistently on standard environments is a template defect, not an environment defect. The fix is one-line and prevents every future evaluator on Phase-7-shaped tasks from hitting the same friction.

**Recommendation 3** (priority: low)

- **Template**: Same as Rec 2 — whichever template source carries the canonical broad sweep.
- **Change**: Add an inline carve-out-verification note to the canonical broad sweep: "If the target file is `.claude/CLAUDE.md`, a hit on the `.claude/skills/agent-browser/` or `.claude/parallel-worktrees/` strings is expected — these are the harness-content carve-outs. Verify the hit is one of those lines before flagging."
- **Evidence**: Evaluator process reflection. The evaluator had to run a follow-up `rg -F ".claude/skills"` to confirm the broad-sweep hit was the carved-out harness-content sentence. One round-trip avoidable.
- **Rationale**: Small but predictable round-trip saved on every future Phase-7-shaped evaluation.

**Recommendation 4** (priority: medium)

- **Template**: `.claude/templates/evaluator/prompt.md` (source) — consider creating a new variant at `.claude/templates/evaluator/markdown-authoring.md`
- **Change**: Promote the four-phase structure (Phase A file presence, Phase B content audit + path-correctness sweep, Phase C two-pass acceptance audit, Phase D cold-read traversal) into a named evaluator variant for markdown-only tasks where no runtime code is touched. Strip mechanical checks (type-check, lint, test, build) by default. Include a placeholder for task-specific structural checks the task author customises per-task.
- **Evidence**: far-3-1, far-4-1, far-7-1 all produced markdown-only deliverables with evaluator prompts that either used or adapted this four-phase shape.
- **Rationale**: Same reasoning as Rec 1 — promoting recurring customisation into a first-class variant reduces per-task overhead. Specifically for evaluator prompts, this also makes it easier to keep the two-pass-acceptance-audit and cold-read-traversal disciplines consistent across tasks.

---

## Reviewer's Cold-Read Traversal (F3)

Re-ran the four canonical prompts and added a fifth of my own choosing. Recording results:

**Prompt 1 — "Let's create a spec using praxis."** (canonical)

CLAUDE.md auto-loaded → directed by `## Frameworks` section to read `frameworks/README.md` → `## Routing Protocol` identifies this as Case 1 (framework + operation both present, line 30) → instruction is explicit: read `frameworks/praxis/routes.md`, locate the `create-spec` route, read it, proceed. Chain terminates at `frameworks/praxis/routes/create-spec/SKILL.md`. No guessing, no clarifying question. **PASS**.

**Prompt 2 — "Plan this."** (canonical, operation-only)

CLAUDE.md auto-loaded. `## Frameworks` section is a pointer conditioned on framework intent; a careful reader might not read the README here because no framework signal is present in the prompt. However, if the reader does traverse to `frameworks/README.md`, the protocol's Case 3 (line 34) explicitly handles this: "Ask a clarifying question rather than guessing. A usable template: *'Are you asking me to use a framework like praxis for this, or is this ordinary work?'*" Asking is mandated, guessing is forbidden. **PASS**.

Sub-observation: the protocol does not tell Claude *when to read the README* in the first place on an operation-only prompt. Claude could decide the prompt has no framework signal and skip reading the README entirely, silently slipping into ordinary work with no clarifying question asked. The README cannot self-mandate its own reading — only CLAUDE.md can. CLAUDE.md's `## Frameworks` pointer says "Read it first to understand the routing protocol before invoking any framework operation" — which conditions the read on invoking a framework operation, not on the broader operation-signal-ambiguity case. Claude reading CLAUDE.md cold on an "operation-only" prompt might reasonably conclude no framework operation is being invoked and skip the README entirely, then proceed as ordinary work. This is a potential Phase 8 failure mode but is not a Phase 7 content defect — the protocol inside the README handles Case 3 correctly once the README is read. Flagging for Phase 8 awareness, not as a finding.

**Prompt 3 — "What does this codebase do?"** (canonical, no-signal)

No framework signal, no operation signal. CLAUDE.md's `## Frameworks` pointer is not triggered. If the reader does traverse (perhaps out of caution), Case 4 (line 36) explicitly covers it: "Do nothing framework-specific. Operate in no-framework mode as ordinary Claude Code work. Do not read `routes.md`, do not read any route file, and do not volunteer framework invocation." Example given matches the prompt exactly. **PASS**.

**Prompt 4 — "Use praxis."** (canonical, framework-only)

CLAUDE.md auto-loaded → `## Frameworks` triggers on the framework signal → read `frameworks/README.md` → Case 2 (line 32): "Read the named framework's `routes.md` so you can see the full route surface, then ask the user which operation they want to run. Do not guess — the routes vary significantly in what they do." Action is clear: read `praxis/routes.md`, then ask for narrowing. **PASS**.

**Prompt 5 (reviewer's choice) — "Should I use praxis for this?"** (meta-question about whether to use the framework)

Chosen rationale: this is a *meta* prompt — the user is asking for advice about whether to invoke the framework, not asking to invoke it. None of the four canonical cases handles a meta-question; the protocol assumes each prompt either invokes the framework or doesn't. A meta-question sits outside the four cases.

Traversal: CLAUDE.md auto-loaded → the word "praxis" is present, which looks like a framework signal at a glance → `## Frameworks` could direct Claude to read the README. Reading the README → Case 2 ("Framework signal present, operation signal absent") is the closest fit: "Read the named framework's `routes.md` so you can see the full route surface, then ask the user which operation they want to run." Applying Case 2 here would cause Claude to load `routes.md` and ask which operation — but the user hasn't expressed intent to invoke; they asked for advice on whether to. Case 2's prose does not anticipate this distinction. Case 3's clarifying question ("Are you asking me to use a framework like praxis, or is this ordinary work?") is closer to the spirit of what the user needs, but the prompt is being read as framework-signal-present so Case 2 takes precedence structurally.

**Assessment**: The protocol's four-case taxonomy handles *invocation* intent but not *meta / advisory* intent about whether to invoke. A meta prompt like "should I use praxis for this" would resolve to Case 2 as currently written, loading `routes.md` and asking which operation to run — not actually wrong (Claude would surface the route surface and the user could then make an informed decision), but also not quite right (the user has not committed to invoking). This is a **Low-severity gap** in the protocol coverage, not a finding against the Phase 7 deliverables as authored — the spec's Acceptance Criteria do not require the README to cover meta/advisory intent, and Case 2's behaviour (load routes.md, ask) produces a workable interaction. Worth noting for Phase 8 in case real user prompts exercise this shape.

**Overall cold-read result**: All four canonical prompts pass cleanly; the reviewer's fifth prompt surfaces a minor gap (meta vs invocation intent) that is not a Phase 7 acceptance-criteria defect but is worth Phase 8 awareness. The evaluator's Phase D clean-PASS finding is consistent with my own trace — no false-pass on the evaluator's rigour.

---

## Assumption Validation Log Update

The spec's A1 row currently reads:

> A1 | Natural-language routing resolves CLAUDE.md → frameworks/README.md → routes.md → route file reliably | Assumed (medium confidence) | Pending | Phase 8 | End-to-end exercise of create-spec route | -

Phase 7 does not fully validate A1 — the runtime exercise is Phase 8. But the cold-read traversals above (four canonical prompts clean-PASS, fifth prompt exposes one low-severity gap around meta-intent that is outside the Acceptance Criteria scope) are *structural* evidence that the prose is sharp enough for A1's invocation-case risk to be low entering Phase 8.

**Recommended A1 update** (optional): add to the Outcome column: "Phase 7: structurally validated by independent cold-read traversal at review level. All four canonical invocation-case prompts (framework+operation, framework-only, operation-only, no-signal) resolve through the prose without guessing. One low-severity gap identified in meta/advisory-intent coverage (e.g., 'should I use praxis for this?') — not an Acceptance Criteria requirement but worth Phase 8 awareness. Runtime validation of the chain still pending Phase 8."

A8 (frameworks/README.md carries the routing protocol; CLAUDE.md points at it) was confirmed pre-implementation and Phase 7 is its first actual implementation. The implementation matches the assumption: the README carries the routing protocol, CLAUDE.md's `## Frameworks` section is the pointer, no inline routing prose bled into CLAUDE.md. **A8 needs no further update**.

---

## Recommendation: APPROVE

Phase 7's two deliverables hold up under independent review at every dimension audited. The acceptance criteria in spec.md that are in scope for Phase 7 are all satisfied with concrete evidence. The routing chain is structurally present and Phase 8 has a clean foundation to exercise it against. No Critical, High, or Medium findings. The one Low finding on the README's protocol-section link density is cosmetic. The two process observations on the evaluator prompt (PCRE2 look-ahead and carve-out verification note) are template-level improvements that do not affect the Phase 7 outcome but would improve efficiency on future evaluations.

Template Catalogue Recommendations 1 and 4 (new variants for framework-markdown-authoring generator and markdown-authoring evaluator) are substantive enough to be worth acting on between Phase 7 and Phase 8 or as post-spec housekeeping, but do not block Phase 7 approval. Recommendation 2 (fix the PCRE2 look-ahead regex in the canonical broad sweep) is high-priority and should be queued for action at whichever level (template source or specialised prompt) the canonical sweep lives.

Phase 7 is ready to close; Phase 8 can proceed.
