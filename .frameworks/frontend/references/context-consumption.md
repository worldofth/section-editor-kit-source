# Context Consumption

This reference documents how a `frontend` route resolves and reads sibling framework context. Every
conversational route (`sitemap`, `wireframe`, `design`, `library`) reads it during Context Loading on
startup, before opening any facilitation dialogue, so that the grounded starting position it pushes
against is the real brand voice, the real discovery foundation, and the real marketing page-intent —
not an assumption.

`frontend` consumes sibling context; it never writes into a sibling tree. Nothing in this file grants
write access to `.context/{brand,discovery,marketing}/` — every path named below is read-only.

## Resolution by subject

The framework's own state is scoped by two parameters: a **subject** (the brand/business identity
the whole project of sibling frameworks is keyed on) and a **target** (a build target within that
subject, such as a marketing site or a starter-kit — `frontend`'s own addition, since one subject can
have many things worth designing). Sibling context is keyed only on subject; `frontend` resolves it
the same way every other consumer of that subject's context does — by substituting the subject id
into the fixed sub-path each sibling framework exposes. The subject id is always a parameter supplied
at route invocation or resolved from the active `.context/frontend/subjects/{subject}/` tree; it is
never hardcoded into a route's instructions.

The general shape: `.context/{framework}/subjects/{subject}/{framework-specific sub-path}`.

## Brand

Path root: `.context/brand/subjects/{subject}/system/`.

- `tokens.json` — the DTCG-shaped design-token source (primitive tone ramps plus semantic role
  tokens). This is the token vocabulary a design variant may reference; it is compiled into CSS the
  playground imports, so a route does not need to parse the JSON itself to use the tokens visually,
  but citing a token name in a pin's `provenance` means citing this file.
- `voice.yaml` — persona, voice-chart, tone-by-context, a terminology bank with preferred/banned
  words, and annotated do/don't pairs. This is the primary grounding artefact for any copy a route
  drafts (sitemap page intent, priority-guide content, pin content) — read the preferred/banned
  vocabulary and the do/don't pairs before drafting a single sentence of on-site copy.
- `rules.json` — component-level do/don't rules across atoms, molecules, and larger recipes. Read
  this before a `design` variant commits to a component pattern (a card, a nav, a form) so the
  variant starts from an already-vetted rule rather than reinventing one.
- `prompts/` — a directory of per-content-type priming files (a system prompt plus one file per
  content type such as a hero headline or an error message). Useful as an additional grounding layer
  when a route is drafting a specific content type the directory covers by name.

A brand subject's system bundle may not always be complete — a project could be missing `rules.json`
or ship an empty `prompts/` directory. Treat a missing file as "no grounding available from this
artefact," not as a blocking error; a route should note the gap and proceed on what's actually
present rather than fail the phase.

## Discovery

Path: `.context/discovery/subjects/{subject}/foundation.md`.

The single synthesized artefact discovery produces for downstream consumption: brand purpose across
several altitudes, audience tiers, the core message, brand narrative, and a small set of positioning
words. This is the grounding artefact for page *intent* — when a `sitemap` route is deciding what a
page is for and who it's for, `foundation.md` is the source. Discovery also keeps per-category session
and synthesis files underneath `sessions/` and `syntheses/`, but `foundation.md` is the one artefact
every downstream framework is expected to consume; only descend into the session/synthesis files if a
route needs more grounding depth than the foundation summary provides for a specific decision.

## Marketing

Path root: `.context/marketing/subjects/{subject}/cycles/{cycle-id}/`.

Marketing organizes its context by planning cycle, so a route must first resolve which `{cycle-id}` to
read. A subject may have several cycle directories under `cycles/`; each cycle's `cycle.yaml` carries
a `status` field (`active` or `closed`), and at most one cycle is `active` at a time. Resolve the
cycle by listing `cycles/` and reading each `cycle.yaml` for `status: active`; if none is active, use
the most recently dated cycle and note the gap rather than guessing.

Within the active cycle, `sessions/` holds prose planning documents — there is no structured,
machine-readable sitemap anywhere in marketing's context. The load-bearing file for `frontend` is
`sessions/conversion-hub-v1.md` (or whatever the equivalent conversion-critical page inventory is
named in a given project) — the prose inventory of pages the site must ship with, along with which
page is the primary conversion door. `sessions/pillar-cluster-architecture-v1.md` (or its project
equivalent) is the closest thing to a messaging framework: a content pillar plus its derivative
pieces, useful when a `wireframe` route needs to derive per-page messaging beyond what discovery's
foundation and brand's voice already ground. Because these are prose session files rather than a
fixed schema, resolve the exact filename by listing `sessions/` and matching on the session name
(`conversion-hub`, `pillar-cluster-architecture`, and similar) rather than assuming a hardcoded path
component beyond the cycle directory — session filenames carry a version suffix (`-v1`, `-v2`) that
this reference does not track.

`frontend` owns the whole-site sitemap; marketing exposing no structured sitemap is expected, not a
gap to fill by reading harder — it is why `sitemap.md` exists as a `frontend`-authored artefact in the
first place.

## Runtime re-read instruction

This file is a map of where things live and what shape they take — it is not a cache of their
content. The sibling trees this file describes are live and drift past the session in which this
reference was authored: a brand voice gets revised, a marketing cycle closes and a new one opens, a
discovery foundation gets amended. Every route that loads context per this reference must **re-read
the live sibling artefact at the paths named above at the moment it runs**, and must treat what it
finds on disk as authoritative over anything this reference paraphrases or excerpts. If a path named
here doesn't resolve, or resolves to something structurally different from what's described, trust
the live file and adapt — do not proceed on a stale assumption carried from this document.

## What this reference does NOT do

It does not resolve the subject id itself — that comes from the route invocation or the active
`.context/frontend/` tree, per `init`. It does not define the `frontend`-side schema for what a route
does with the context it reads (sitemap shape, wireframe shape, pin shape) — those are the templates
under `.frameworks/frontend/templates/`, and how a route composes and re-points those pins into rendered
variants is documented separately in `composition-model.md`. It does not grant or imply write access to any sibling tree;
`frontend` reads brand, discovery, and marketing, and never writes to them.
