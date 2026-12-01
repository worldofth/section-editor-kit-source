# Context References for disc-1-2

Read these files before authoring. They are the pattern source you will mirror and the content source the description paragraph will draw from.

The three file paths below are **runtime reads** — they are not passed to you as static context but you must open them with the Read tool before beginning authoring. They are the canonical sources for this task:

- `.frameworks/README.md` (the file being edited and the pattern source for the new `### discovery` entry)
- `.context/praxis/specs/discovery-framework/spec.md` (content source for the description paragraph)
- `.frameworks/discovery/routes.md` (predecessor artefact — the Routes index link must resolve to this)

Each is described in detail below.

## Target file and pattern source

`.frameworks/README.md` — read in full. The file is the framework registry and the routing protocol. The existing `### praxis` entry (near the top of the Framework Registry section) is the shape you are mirroring. It has three elements:

1. An H3 heading naming the framework (`### praxis`)
2. A "Routes index:" line with a relative markdown link to the framework's routes.md
3. A description paragraph explaining what the framework is for, its purpose, and when the reader should consult its routes.md

You are appending an analogous `### discovery` entry after the `### praxis` section and before the "Routing Protocol" H2 heading. Do not touch any other part of `.frameworks/README.md` — the registry description, the routing protocol rules, and the framework/context convention are all out of scope for this task.

## Content source: spec's problem statement

`.context/praxis/specs/discovery-framework/spec.md` — read the Problem Statement section. The description paragraph for discovery should draw from that text: what the framework is for (structured brand and business discovery across multiple discovery lenses), the nine-skill surface at a summary level, and the long-arc accretion workflow distinction. Do not write a multi-paragraph essay — the praxis entry is one paragraph, and yours should be too.

## Predecessor output — disc-1-1

disc-1-1 authored `.frameworks/discovery/routes.md`, `.frameworks/discovery/references/communication-style.md`, `.frameworks/discovery/docs/README.md`, and the `.frameworks/discovery/` directory shell. Your Routes index line in `.frameworks/README.md` must link to the file disc-1-1 created:

`Routes index: [`discovery/routes.md`](discovery/routes.md)`

Verify this path exists before writing the link. Run `ls .frameworks/discovery/routes.md` to confirm.

## Portability discipline

The description paragraph for discovery must be project-agnostic. Do not write "for wp-component-editor" or "for WordPress projects" or "used in this project to do X". Describe the framework in terms of its purpose — brand and business discovery, long-arc accretion, the four category groupings (identity, positioning, audience, messaging), routing through its own routes.md — using neutral phrasing. The evaluator will grep for authoring-project identifiers across the edited file.
