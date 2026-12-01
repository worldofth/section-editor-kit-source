# Feature: Slash-Command Dispatch for Frameworks

## Problem Statement

Framework routing currently flows through a prose protocol in `.frameworks/README.md` that Claude is instructed to read at session start via a CLAUDE.md pointer and apply as a four-case inference layer over user intent ("framework signal present / absent" crossed with "operation signal present / absent"). The protocol was the correct design when praxis was the only framework and natural-language invocation dominated, but it has broken down in two observed ways since the discovery framework joined.

The first failure is felt friction at the dispatch moment. When the user types `praxis work next`, the protocol prose can interrupt with clarifying questions or attempt to invoke a non-existent colon-form route (`/praxis:work-next`), interpolating an inference step between user keystroke and route execution that the user has already implicitly resolved by naming the framework. The second failure is mis-routing of discovery requests into praxis: the inference layer's framework signal is too weak to override the naturally-louder praxis surface, so requests to run discovery routinely route through praxis instead, making discovery clunky to invoke in practice. Underneath both failures is a tool-fit mismatch: the protocol is making AI do dispatch through inference, when dispatch is the kind of work that wants deterministic name-resolution rather than inference.

The slash-command surface in Claude Code is the deterministic dispatch layer the protocol was reaching for. Replacing the protocol prose with two thin slash-command skills — `/praxis <route>` and `/discovery <route> [args]` — collapses framework-and-operation ambiguity into the slash syntax itself and removes the inference step from session startup. The route file's own contemplative or autonomous logic is preserved unchanged; the change is purely at the dispatch boundary.

## Epistemic Humility

### What We Know (HIGH confidence)

- The slash-command system at `.claude/skills/` is the correct dispatch surface for this use: deterministic, project-level scoped, supports positional argument passing, and integrates with the user-visible `/help` listing.
- The two-skill split (one per framework) cleanly mirrors the framework split under `.frameworks/`; there is no shared dispatch surface that needs unifying.
- The routing protocol prose in `.frameworks/README.md` can be deleted without functional loss because the slash-command form supplies the framework signal the prose was inferring.
- 41 stale top-level slash-command references exist inside praxis docs and route files (12 in `docs/getting-started.md`, 13 in `docs/skills-reference.md`, 9 in `docs/troubleshooting.md`, 2 in `docs/philosophy-guide.md`, 2 in `diagrams/orchestrator-control-flow.md`, plus 5 inside route SKILL.md files). Discovery's refusal-message examples (`/synthesise-foundation`, `/category-retrospective`, `/review-questions`, `/discovery-identity`, etc.) are in the same old form. All are mechanically rewriteable to the namespaced form.
- Three load-bearing routing-protocol cross-references exist: `.claude/CLAUDE.md:7` ("Read it first to understand the routing protocol"), `.frameworks/praxis/routes.md:3` ("typically after `.frameworks/README.md` has pointed here"), and `.frameworks/discovery/routes.md:3` (same pattern). All three need rewrite.
- The two passing-mention "Route files are lazily loaded" sentences at line 5 of each framework `routes.md` survive as standalone conventions even after protocol deletion.

### What We're Assuming (MEDIUM confidence)

- That the dispatch skill prompts can be truly thin: read SKILL.md at `.frameworks/<fw>/routes/<arg1>/SKILL.md` and proceed, relaying remaining args verbatim. If Claude Code's skill-invocation harness inserts behaviour between skill prompt and route-file read (context loading, summarisation, intermediate inference) that we haven't accounted for, the skill prompt may need an explicit "do not summarise, do not preload, just read the file and execute its instructions verbatim". Phase 1's behavioural test surfaces this.
- That `routes.md` files survive intact as route catalogues with only the line-3 cross-reference rewrite. If `routes.md` embeds protocol-shaped logic beyond the identified line-3 reference, it may need a broader rewrite.
- That args-relay-verbatim works for discovery's varied arg shapes — `init` (no args), `discovery` (optional subject-id), category sessions (`<subject-id> [framework-id]`), `category-retrospective` (`<subject-id> <category>`), `review-questions` (`<operation> <framework-id> [question-id]`), `synthesise-foundation` (`<subject-id>`). The dispatch skill stays arg-agnostic; the route file handles its own arg parsing. If verbatim relay produces brittle behaviour for multi-positional routes, the skill may need light arg-parsing.
- That the `.claude/skills/` location keeps the architectural boundary clean — host-layer dispatch artefacts live in `.claude/`, framework infrastructure stays in `.frameworks/`. The two skills are project-level scaffolding that travels alongside the frameworks rather than being part of them.

### What We Don't Know (Questions to resolve)

- Whether existing route files contain implicit dependencies on protocol semantics beyond the three load-bearing cross-references identified by the Phase 2 grep. Absence-claims are harder to verify than presence-claims; an unforeseen reference may surface during Phase 2's deletion pass.
- Whether the empty-arg fallback (`/praxis` alone reads `routes.md` and asks which route) interferes with any frequent invocation pattern the user has. If `/praxis` alone is something the user types accidentally and doesn't want to dispatch into route-listing, the fallback may need a tighter prompt.

### How We'll Learn

- Phase 1 ends with an end-to-end behavioural test: invoke `/praxis create-spec` from a fresh Claude Code session and confirm the create-spec route's Phase 1 dialogue starts without protocol-layer interference. Invoke `/discovery discovery wp-component-editor` from a fresh session and confirm the discovery orchestrator runs against that subject without routing through praxis. Empty-arg and unknown-route fallbacks are exercised in the same test.
- Phase 2 ends with a re-run of the Phase 1 invocation: after protocol deletion and cross-reference rewrites, the same dispatch should still succeed. Regression in this test means a load-bearing dependency was missed.
- Phase 3 ends with a final `rg` sweep across the praxis docs and route files. Zero remaining bare `/route-name` references (matched against the praxis route names) confirms the sweep is complete; zero remaining bare `/discovery-route-name` references inside discovery files confirms the same for discovery.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Dispatch skills can be truly thin (no preload, no inference at dispatch layer) | Assumed (medium confidence) | Confirmed | scd-review-full / Closure-Phase Sidebar | Fresh-session smoke-test of `/praxis create-spec` and `/discovery discovery wp-component-editor`; both dispatched cleanly to their respective Phase 1 dialogues without inference-layer interference | Confirmed via smoke-test (path a) invocations and ongoing real-world usage — dispatch skills require no preload, no inference, no clarifying questions. Contract-complete. |
| A2 | `routes.md` files survive with only the line-3 cross-reference rewrite | Assumed (medium confidence) | Confirmed | Phase 2 / scd-2-3 authoring | scd-2-3 generator + evaluator cross-source byte-symmetric parity audit + verbatim grep for `Route files are lazily loaded` returning exactly two hits | Confirmed — The lockstep edit landed cleanly; both files' opening paragraphs were rewritten identically (except for substitution-table tokens) and the line-5 sentence survives unchanged in both files. |
| A3 | Args-relay-verbatim works for discovery's multi-positional route arg shapes | Assumed (medium confidence) | Confirmed | Phase 3 / scd-3-3 | Sweep of discovery route SKILL.md files showing all arg shapes (zero args for init, single positional for discovery, two positionals for category-retrospective, three with optional trailing for review-questions) survived rewrite intact with no modification to templates or structure | Confirmed — All refusal-message arg shapes preserved exactly as written in source files during rewrite to namespaced form, demonstrating that args relay verbatim without parsing or transformation at dispatch layer. |
| A4 | No protocol dependencies beyond the three load-bearing cross-references | Assumed (medium confidence) | Confirmed | scd-review-full / Closure-Phase Sidebar | Fresh-session dispatch of `/praxis create-spec` and `/discovery discovery wp-component-editor` post-Phase-2-deletion; both invocations work correctly with no regression observed | Confirmed via smoke-test (path a) — both dispatch paths remain functional post-routing-protocol-deletion; no hidden protocol dependencies discovered. |
| A5 | Empty-arg fallback (read routes.md and ask which route) does not interfere with frequent invocation patterns | Assumed (medium confidence) | Confirmed | scd-review-full / Closure-Phase Sidebar | Fresh-session invocation of `/praxis` (no args) and `/discovery` (no args) in clean session context; both presented route catalogues and asked which route to invoke | Confirmed via smoke-test (path a) — empty-arg fallback presents helpful route listing without friction or interference with normal usage patterns. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Author dispatch skills | Create `.claude/skills/praxis.md` and `.claude/skills/discovery.md` as thin route-dispatch skills. Each skill reads its first positional arg as the route name, relays remaining args verbatim to the route file at `.frameworks/<fw>/routes/<arg1>/SKILL.md`, falls back to reading the framework's `routes.md` and asking the user which route on empty-arg invocation, and fails fast with the route listing on unknown-route invocation. Includes an end-to-end behavioural verification step. (praxis skill authoring template; lightweight evaluation — markdown deliverable plus behavioural test) | planned | - | project-plan.md |
| 2 | Delete routing protocol | Remove the "## Routing Protocol" H2 and its four-case dispatch logic from `.frameworks/README.md`. Preserve the Framework Registry and the "Framework and Context Convention" sections. Rewrite `.claude/CLAUDE.md:7` to a thin invocation pointer (e.g., "Frameworks live under `.frameworks/`. Invoke via `/praxis <route>` or `/discovery <route> [args]`.") rather than a protocol-loading instruction. Rewrite the opening paragraphs of `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` to remove the "typically after `.frameworks/README.md` has pointed here" cross-references; preserve the line-5 "lazily loaded" convention. End with a behavioural re-test of Phase 1's invocations to confirm no regression. (markdown editing; lightweight evaluation) | planned | 1 | project-plan.md |
| 3 | Sweep stale slash-command references | Rewrite the 41 stale `/route-name` references inside praxis docs (`docs/getting-started.md`, `docs/skills-reference.md`, `docs/troubleshooting.md`, `docs/philosophy-guide.md`, `diagrams/orchestrator-control-flow.md`) and praxis route files (`routes/review-spec/SKILL.md`, `routes/generate-diagram/SKILL.md`, `routes/create-tasks/SKILL.md`, `routes/work-next/SKILL.md`) to the namespaced `/praxis <route>` form. Rewrite discovery refusal-message examples inside discovery route SKILL.md files to the `/discovery <route> <args>` form. Author the new `deterministic-dispatch-vs-dynamic-execution` praxis lesson (weight 3, category platform). End with a final `rg` sweep confirming zero residual bare slash-command references for either framework's route names. (mechanical markdown sweep; lightweight evaluation with grep verification) | planned | 2 | project-plan.md |

## Requirements

The two dispatch skills must each read their first positional argument as a route name and resolve it to a route file path of the shape `.frameworks/<framework>/routes/<route>/SKILL.md`. They must relay all remaining positional arguments verbatim into the dispatched route execution context — the dispatch skill itself does not parse, validate, or interpret arguments beyond the route name. The skill prompts must instruct Claude to read the resolved route file and execute its instructions in full, without preloading additional context, summarising the file, or inserting clarifying questions between dispatch and route execution.

On empty-argument invocation (`/praxis` or `/discovery` alone), each skill must read its framework's `routes.md` and present the route catalogue to the user, then ask which route to invoke. On unknown-route invocation (the first positional argument does not match a route directory under `.frameworks/<framework>/routes/`), each skill must fail fast: present the route catalogue from `routes.md` and report that the named route does not exist. No silent fallback, no autocomplete-style closest-match dispatch.

`.frameworks/README.md` must lose its "## Routing Protocol" H2 section and the four-case dispatch logic that follows it. The Framework Registry section (praxis and discovery entries) and the "Framework and Context Convention" section must be preserved verbatim. `.claude/CLAUDE.md` line 7 must be rewritten to remove the "Read it first to understand the routing protocol" sentence; the replacement is a one-line invocation pointer naming the slash-command form. `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` must each have their opening paragraph rewritten to remove the "typically after `.frameworks/README.md` has pointed here" cross-reference; the "Route files are lazily loaded" sentence at line 5 of each survives as a standalone convention.

All bare `/route-name` references inside `.frameworks/praxis/docs/`, `.frameworks/praxis/diagrams/`, and `.frameworks/praxis/routes/<route>/SKILL.md` files must be rewritten to the namespaced `/praxis <route>` form. Discovery refusal-message examples inside `.frameworks/discovery/routes/<route>/SKILL.md` files must be rewritten to the `/discovery <route> <args>` form. A final `rg` sweep must confirm zero residual bare references for either framework's route names.

## Architecture Overview

The dispatch model splits into three deterministic-to-dynamic layers. The first layer is the slash-command surface owned by the Claude Code harness — `/praxis` and `/discovery` are project-level skill names that the harness resolves to `.claude/skills/praxis.md` and `.claude/skills/discovery.md`. This layer is purely name-resolution and arg-passing; the harness owns it and the change does not touch it.

The second layer is the dispatch skill itself, the new artefact this spec creates. Each skill's prompt is short and prescriptive: read the first positional arg, construct the route file path `.frameworks/<framework>/routes/<arg1>/SKILL.md`, read that file, relay remaining args, execute. On empty-arg, read `.frameworks/<framework>/routes.md` and ask which route. On unknown-route (path does not exist), fail fast with the route catalogue. The skill does no context-loading and no inference. This layer is the *boundary* between deterministic dispatch and dynamic execution.

The third layer is the route file's own contemplative or autonomous logic, unchanged by this spec. The route file owns its arg parsing, its phase gating, its subagent dispatch, its evaluator loops. The dispatch skill hands off to the route file at the point of `Read SKILL.md`; everything after that is the route's responsibility.

The protocol prose being deleted was attempting to do layer 2's work through layer 3's affordances (markdown prose Claude reads and applies as inference). Moving the work to a deterministic dispatch skill aligns each layer with the tool that fits its work shape.

An alternative considered: keep the protocol prose but slim it dramatically (e.g., a five-line "for framework operations, use `/praxis` or `/discovery`" instruction). Rejected because the failure modes we're solving for — context bloat at session startup and discovery mis-routing — both persist if any inference-layer protocol prose remains. The full deletion is the cleaner answer.

Another alternative considered: a single `/framework <name> <route>` skill rather than two skills. Rejected because the two-skill split is the load-bearing affordance for keeping framework skills isolated. The user's stated motivation included wanting praxis's skill surface separate from discovery's so that loading one framework doesn't load the other.

## Data Models

No data models. The deliverables are two new markdown files under `.claude/skills/`, edits to four existing markdown files (`.frameworks/README.md`, `.claude/CLAUDE.md`, `.frameworks/praxis/routes.md`, `.frameworks/discovery/routes.md`), and a mechanical sweep across roughly 13 additional markdown files. No code, no schemas, no runtime artefacts.

## Testing Strategy

The validation surface for this spec is behavioural rather than test-suite-based. Phase 1 ends with a manual smoke test from a fresh Claude Code session: invoke `/praxis create-spec` and confirm the create-spec route's Phase 1 dialogue starts without any "should I check if this is praxis or ordinary work" inference step or other protocol-layer interference. Invoke `/discovery discovery wp-component-editor` from a fresh session and confirm the discovery orchestrator runs against that subject without routing through praxis. Invoke `/praxis` and `/discovery` with no args and confirm each lists its framework's routes and asks which to invoke. Invoke `/praxis fubar` and confirm fail-fast with the route catalogue.

Phase 2 ends with a re-run of the same Phase 1 invocations after protocol deletion and cross-reference rewrites. Regression in any invocation means a load-bearing dependency was missed and Phase 2's deletion pass must be revisited.

Phase 3 ends with a final `rg` sweep. The grep target is each praxis route name and each discovery route name as a bare slash-command (e.g., `rg '/create-spec\b' .frameworks/`). Zero hits across the named praxis route names (with the namespaced `/praxis create-spec` form excluded from the count) and zero hits across the named discovery route names (with the namespaced `/discovery <route>` form excluded) confirm the sweep is complete.

No type-checking, linting, or test-suite gates apply — the change is markdown-only.

## Acceptance Criteria

A fresh Claude Code session in this project can invoke `/praxis create-spec` and the create-spec route's Phase 1 dialogue starts without inference-layer interference. A fresh session can invoke `/discovery discovery wp-component-editor` and the discovery orchestrator runs against that subject without routing through praxis. `/praxis` and `/discovery` invoked with no args each list their framework's routes and ask which one to run. `/praxis fubar` and `/discovery fubar` each fail fast with the route catalogue.

`.frameworks/README.md` contains no "## Routing Protocol" section. The Framework Registry and "Framework and Context Convention" sections are preserved verbatim. `.claude/CLAUDE.md` line 7 has been rewritten to a thin invocation pointer with no reference to routing-protocol prose or instruction to "read it first to understand the routing protocol". `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` have their opening paragraphs rewritten to remove the "pointed here" cross-references.

A final `rg` sweep across the praxis route names and discovery route names returns zero bare-slash-command references inside `.frameworks/`. The namespaced `/praxis <route>` and `/discovery <route>` forms are the only surviving slash-command references.

CLAUDE.md content stays consistent with the user's "near-empty (project name + pointers only)" convention; the change to line 7 is a rewrite of an existing pointer rather than an expansion of CLAUDE.md's content.

## Lesson Recommendations

This spec is the canonical instance of a recurring meta-realisation worth capturing as a praxis lesson:

`deterministic-dispatch-vs-dynamic-execution` (weight 3, category platform): Slash-command dispatch is deterministic; route execution is dynamic. AI-inference dispatch layers (like the deleted routing protocol prose) muddle the boundary and produce felt friction at the dispatch moment. When designing framework infrastructure, separate deterministic dispatch (slash commands, name resolution, arg parsing) from dynamic execution (the route's contemplative or autonomous logic). The protocol prose was making AI do dispatch through inference — wrong tool-fit. Generalises beyond this spec: the discipline applies to any framework surface where the user names the operation explicitly and the system needs to invoke it without re-inferring intent.

The lesson should be authored in Phase 3 alongside the slash-command sweep, since that phase closes out the dispatch-vs-execution split.

## Review Triggers

- After Phase 1 (reality-test the thin-skill assumption — does the dispatch skill prompt need to be expanded to handle harness-inserted behaviour?)
- After Phase 2 (reality-test the protocol-deletion assumption — did any unforeseen reference surface?)
- After Phase 3 (reality-test the args-relay-verbatim assumption against discovery's multi-positional routes)
- When 3+ tasks deviate from plan
- User request
