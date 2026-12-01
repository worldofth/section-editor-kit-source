# Generator Result — scd-1-2 (iter-1)

## What was implemented

A thin slash-command dispatch skill was authored at `.claude/skills/discovery.md`. The skill is the cross-source pair of `.claude/skills/praxis.md` (authored by scd-1-1) and is byte-symmetric with it under the substitution table: `praxis` → `discovery`, `.frameworks/praxis/` → `.frameworks/discovery/`. The skill contains a YAML frontmatter block with `name: discovery` and a discriminating description that names the dispatch behaviour and invocation form, followed by a markdown body structured into three behavioural branches. The **Dispatch** branch instructs Claude to resolve the first positional arg to `.frameworks/discovery/routes/<arg1>/SKILL.md`, check whether that path exists, read the file directly, relay remaining args verbatim, and execute the route's instructions in full — with three contiguous anti-inference directives preventing context preloading, route-file summarisation, and clarifying questions between dispatch and execution. The **Empty Arg** branch instructs Claude to read `.frameworks/discovery/routes.md`, present the route catalogue, and ask the user which route to invoke — explicitly forbidding inference from recent context or session history. The **Unknown Route** branch instructs Claude to read `.frameworks/discovery/routes.md`, present the catalogue, report that the named route does not exist, and stop — with an explicit directive against autocomplete or silent fallback to another route. The skill contains no subagent invocations and no route-specific logic; discovery's varied per-route arg shapes (init with no args, discovery with optional subject-id, category sessions with subject-id + framework-id, category-retrospective with subject-id + category, review-questions with operation + framework-id + question-id, synthesise-foundation with subject-id) are the route files' contracts, not this dispatch skill's.

## Files changed

- `/data/projects/wp-component-editor/.claude/skills/discovery.md` — New thin dispatch skill for the discovery framework. Routes `/discovery <route> [args]` invocations to `.frameworks/discovery/routes/<route>/SKILL.md` with verbatim arg relay; provides empty-arg and unknown-route fallbacks.

## Acceptance Reasoning

The following enumerates the cross-source parity claims per the three-layer discipline, verified against the live `.claude/skills/praxis.md` at runtime.

**Frontmatter `name` field**: `praxis.md` carries `name: praxis`; `discovery.md` carries `name: discovery`. Substitution applied correctly.

**Frontmatter `description` field**: `praxis.md` reads "Praxis framework dispatch skill. Resolves `/praxis <route> [args]` to the route file at `.frameworks/praxis/routes/<route>/SKILL.md` and executes it. On empty-arg invocation, presents the route catalogue and asks which route to invoke. On unknown-route invocation, fails fast with the route catalogue." `discovery.md` reads the same sentence with `Discovery` / `discovery` substituted throughout. Shape matches — one-line description naming dispatch behaviour and the `/discovery <route> [args]` invocation form.

**`allowed-tools` field**: `praxis.md` does not include `allowed-tools` in frontmatter. `discovery.md` likewise omits it. Parity: present.

**Three behavioural branches, same order**: Both files contain `## Dispatch`, `## Empty Arg`, `## Unknown Route` as the three top-level body sections, in that order.

**Dispatch branch — numbered step structure**: Both files list five numbered steps (1. resolve path, 2. check existence / proceed to Unknown Route if absent, 3. read the file directly, 4. relay remaining args verbatim with no-parse/validate/interpret qualifier, 5. execute in full). Steps are byte-for-byte identical after substitution.

**Three anti-inference directives — verbatim match**: Both files carry these three lines in the same order, immediately after the numbered list:
- `**Do not preload additional context.**`
- `**Do not summarise the route file.**`
- `**Do not insert clarifying questions between dispatch and route execution.**`

Spelling is identical (both use "summarise", not "summarize"). Parity: confirmed.

**Arg-relay-verbatim discipline**: Step 4 in both files reads "Relay any remaining positional arguments verbatim into the route's execution context. Do not parse, validate, or interpret them — per-route argument shapes are the route file's contract." Byte-identical after substitution. Parity: confirmed.

**Empty-arg asks-not-guesses discipline**: Both Empty Arg branches end with step 3: "Ask the user to name which route to invoke. Do not guess based on recent context or session history." Parity: confirmed.

**Unknown-route fails-fast discipline**: Both Unknown Route branches end with step 4: "Stop. Do not autocomplete to the closest match. Do not silently fall back to any other route." Parity: confirmed.

**Route file paths**: `praxis.md` references `.frameworks/praxis/routes/<arg1>/SKILL.md` and `.frameworks/praxis/routes.md` throughout; `discovery.md` references `.frameworks/discovery/routes/<arg1>/SKILL.md` and `.frameworks/discovery/routes.md` throughout. No `praxis` path references appear in `discovery.md`. Parity: confirmed.

**Confirmatory diff evidence**: Running `diff` after reversing the substitution (sed `discovery` → `praxis`) produces exactly one line of difference — the description field's capitalised "Discovery framework" vs "Praxis framework". Every other byte is identical.

## Deviations

None. The live `.claude/skills/praxis.md` matches the description in the generator prompt exactly; no drift was observed. The substitution table was applied verbatim.

## Coordination notes

None. This task touches only the new file `.claude/skills/discovery.md` and no sibling task deliverable.

## Lessons applied

**conversational-vs-autonomous** (weight 4): The dispatch skill is conversational in shape — its body is direct prompt content that Claude executes in the main thread, not a Task invocation that spawns a subagent. The skill does no autonomous work of its own: it reads a file and executes its instructions. Discovery's per-route arg shapes (init, discovery, category sessions, category-retrospective, review-questions, synthesise-foundation) are each the route file's contract entirely; the dispatch layer sees only the route name and relays remaining args without interpretation. The downstream route file owns its own conversational-vs-autonomous decision. There is no Task tool call anywhere in the skill body.

**handoff-runtime-read** (weight 5): Before drafting, I read `.context/praxis/specs/slash-command-dispatch/tasks/scd-1-1/handoffs/index.yaml` to identify the latest passing iteration (iter-1, status: complete), then read `generator-result-1.md` for that iteration to understand what scd-1-1 actually produced and confirm no deviations from plan. I then read the live `.claude/skills/praxis.md` as the canonical schema reference. The live file matched the handoff's description exactly, so no drift adjustment was required. The live file served as the single authoritative source for the three-layer cross-source parity discipline: every section heading, numbered step, and anti-inference directive in `discovery.md` was drafted against the live file, not against this prompt's paraphrase.
