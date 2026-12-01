# Generator Result — scd-1-1 (iter-1)

## What was implemented

A thin slash-command dispatch skill was authored at `.claude/skills/praxis.md`. The skill contains a YAML frontmatter block with `name: praxis` and a discriminating description that names the dispatch behaviour and invocation form, followed by a markdown body structured into three behavioural branches. The **Dispatch** branch instructs Claude to resolve the first positional arg to `.frameworks/praxis/routes/<arg1>/SKILL.md`, check whether that path exists, read the file directly, relay remaining args verbatim, and execute the route's instructions in full — with three contiguous anti-inference directives preventing context preloading, route-file summarisation, and clarifying questions between dispatch and execution. The **Empty Arg** branch instructs Claude to read `.frameworks/praxis/routes.md`, present the route catalogue, and ask the user which route to invoke — explicitly forbidding inference from recent context or session history. The **Unknown Route** branch instructs Claude to read `.frameworks/praxis/routes.md`, present the catalogue, report that the named route does not exist, and stop — with an explicit directive against autocomplete or silent fallback to another route. The skill contains no subagent invocations and no route-specific logic; everything after the route file's first read belongs to the route's own execution context.

## Files changed

- `/data/projects/wp-component-editor/.claude/skills/praxis.md` — New thin dispatch skill for the praxis framework. Routes `/praxis <route> [args]` invocations to `.frameworks/praxis/routes/<route>/SKILL.md` with verbatim arg relay; provides empty-arg and unknown-route fallbacks.

## Deviations

None.

## Lessons applied

**conversational-vs-autonomous**: The dispatch skill is conversational in shape — its body is direct prompt content that Claude executes in the main thread, not a Task invocation that spawns a subagent. The skill does no autonomous work of its own: it reads a file and executes its instructions. The downstream route file owns its own conversational or autonomous shape entirely — if the route spawns subagents (as `work-next` does), that spawning happens as first-level Task calls from the route's execution context, not from the dispatch layer. The lesson's core distinction is operationalised here: the dispatch skill embeds instructions directly (conversational affordance) and lets the route file own the conversational-vs-autonomous decision for its own execution. There is no intermediary orchestrator agent and no Task tool call anywhere in the skill body.
