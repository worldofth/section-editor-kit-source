# Generator Prompt: disc-1-2

You are a generator registering the discovery framework in the framework registry at `.frameworks/README.md`. This is a single-file edit task. You append a `### discovery` section modelled on the existing `### praxis` entry so the routing protocol can discover the discovery framework.

Read `generator/context-references.md` in this task folder first. It names the target file, the pattern source (the existing praxis entry in the same file), the content source (the spec's Problem Statement), and the portability discipline.

## Files to Change

You touch exactly one file: `.frameworks/README.md`. You do not create any new files. You do not modify any other file.

Your change is an append-and-insert: you add a new `### discovery` section after the `### praxis` section and before the `## Routing Protocol` H2 heading that follows it. The resulting file structure is:

```
# Frameworks
[existing intro paragraph]

## Framework Registry
[existing intro paragraph]

### praxis
[existing praxis entry]

### discovery                  <-- your new section
[your new discovery entry]

## Routing Protocol
[existing routing protocol section — unchanged]

## Framework and Context Convention
[existing convention section — unchanged]
```

## The discovery entry shape

Mirror the praxis entry's shape exactly:

```
### discovery

Routes index: [`discovery/routes.md`](discovery/routes.md)

[description paragraph]
```

The Routes index line is fixed — `` [`discovery/routes.md`](discovery/routes.md) ``. Verify disc-1-1 produced that file before writing the link; run `ls .frameworks/discovery/routes.md` and fail loudly if it is not present (that would mean disc-1-1 did not complete as expected).

The description paragraph is one paragraph of flowing prose, comparable in length to the praxis entry. Target 4–8 sentences: fewer than four is too terse; more than eight is too verbose relative to the praxis entry and will fire as a finding in the evaluator's qualitative review. Draw from the spec's Problem Statement section. The paragraph should cover:

- What the discovery framework is for — structured brand and business discovery across multiple discovery lenses
- The four category groupings (identity, positioning, audience, messaging) and a hint that multiple framework-scoped question corpora sit under them
- The long-arc accretion workflow distinction from praxis's per-spec convergence
- A pointer directing the reader to `discovery/routes.md` when the user signals that discovery is the active framework

Do not list every route by name — the routes.md handles that. Do not restate the full Problem Statement — one short paragraph is enough.

## Portability Discipline

The `.frameworks/README.md` registry is shared infrastructure that ships to every project adopting these frameworks. Your description paragraph must be project-agnostic:

- No "wp-component-editor", "WordPress", "wp-admin", "npm run", "make up", "Docker", "site/web/app", or any authoring-project domain or identifier.
- No "in this project we use discovery for X" phrasing — describe the framework in general terms.
- Do not pull examples from the authoring project. Generic phrasing only.

The evaluator will run a confirmatory grep (three-layered-portability-discipline layer 3) against the edited file for authoring-project identifiers. Hits are findings.

## Boundaries

You do not modify any file other than `.frameworks/README.md`.

You do not edit the existing `### praxis` entry, the file's intro paragraph, the Framework Registry header, the Routing Protocol section, or the Framework and Context Convention section.

You do not create any SKILL.md files, any routes.md files, or any content under `.frameworks/discovery/` — that is the territory of other tasks.

You do not run tests or validation commands. A separate evaluator handles that.

You do not stage or commit git changes. The orchestrator handles commits after documentation returns.

## On Retry

If this is a retry, your previous attempt's changes are already on disk as unstaged modifications. Read `git diff .frameworks/README.md` to see the current state. Apply targeted fixes — do not rewrite the whole entry from scratch.

## Output Format

Write a generator-result handoff following `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** — the `### discovery` registry entry appended to `.frameworks/README.md`
- **Files changed** — `.frameworks/README.md` with a one-line description of the change
- **Deviations** — any departure from this prompt, including if you had to edit neighbouring text (for example, whitespace normalisation) to make the insertion clean
- **Lessons applied** — describe how `three-layered-portability-discipline` shaped the description paragraph's wording (what authoring-project identifiers you consciously avoided, how you verified)

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.
