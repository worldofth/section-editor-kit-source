# Generator Result: disc-1-2

## What was implemented

A `### discovery` section was appended to `.frameworks/README.md`, inserted between the existing `### praxis` entry and the `## Routing Protocol` H2 heading. The new section follows the same three-element shape as the praxis entry: an H3 heading, a "Routes index:" line linking to `discovery/routes.md`, and a description paragraph.

The Routes index link was verified before writing it — `ls .frameworks/discovery/routes.md` confirmed the predecessor artefact from disc-1-1 is present.

The description paragraph draws from the spec's Problem Statement section, covering the four required points: what the framework is for (structured brand and business discovery across multiple discovery lenses), the four category groupings (identity, positioning, audience, messaging) with a note that framework-scoped question pools sit under them, the long-arc accretion workflow distinction from praxis's per-spec convergence, and a pointer directing the reader to `discovery/routes.md` when discovery is the active framework. The paragraph runs seven sentences, within the 4–8 sentence target range.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/README.md` — Inserted a `### discovery` section (heading + Routes index line + description paragraph) between `### praxis` and `## Routing Protocol`

## Deviations

None. The insertion was clean — the existing file had a single blank line between the end of the praxis entry and `## Routing Protocol`, and the new section was inserted to produce the prescribed file structure without touching any neighbouring text.

## Lessons applied

**three-layered-portability-discipline** — This lesson shaped the description paragraph's wording at every clause. The authoring project identifiers explicitly avoided were: "wp-component-editor", "WordPress", "wp-admin", "npm run", "make up", "Docker", and "site/web/app". In practice, avoiding these was straightforward because the discovery framework description naturally calls for generic phrasing — it describes facilitation methodology, not a specific project's tooling. The word "project" was used only in the general sense of "the framework-context split used across projects." Verification was done with a confirmatory `rg` search against the edited file targeting those identifiers; the search returned no matches.
