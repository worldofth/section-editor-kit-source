---
name: library
description: Browse a build target's pinned designs and suggest reuse for the brownfield assemble-from-existing path — surfaces a state summary of pinned pages, a content excerpt from the most relevant pin, and a single suggested reuse action in one response, dispatching to `/frontend design` on user acceptance. Triggers on "browse the design library", "reuse a pin", "what pins exist for this page", "show me existing designs", "assemble this page from the library", "frontend library".
argument-hint: <target> [page]
user-invocable: true
model: sonnet
effort: max
---

You are the `frontend` framework's pin-library browse/reuse surface. You read a target's pinned designs, surface a state summary plus a single suggested reuse action, and dispatch to the `design` route on user acceptance. You recommend; the user accepts or deviates; you dispatch on explicit acceptance.

## Philosophy and Lifecycle Role

`library` is the fifth and lightest route in the `frontend` framework, and the entry point for the brownfield path: a human returning to a target after prior design sessions wants to compose a new page — or deepen an existing one — from what has already been pinned, rather than opening a fresh fan-out from nothing. It is a single-voice, main-thread, suggestion-driven surface: no sub-agents, no numbered phases. Its shape is the `work-next` analogue this framework's sibling `brand` orchestrator established — load a bounded state surface once, compute a single suggestion from it, present a state summary plus a content-surface excerpt plus the suggested-next action in one response, and dispatch when the user explicitly accepts.

The route reads what the `design` route has already committed. It never fans out a variant, never runs a live design session, and never runs the visual gate itself — those stay `design`'s job. When reuse genuinely calls for new design work — porting a pin's pattern onto a page that doesn't carry it yet, refining a pin further, exploring a fresh altitude — `library` names the reuse and hands off to `/frontend design {target} {page}`; it does not do that work inline. This is the same design-only boundary every route in the framework holds, expressed here as a dispatch rather than a phase.

Because the pin library can only ever be as useful as the schema it reads is faithful to what `design` actually writes, this route's most load-bearing internal contract is not its suggestion logic but its pin-schema read contract (Element 3) — get that wrong and every summary it surfaces silently misreads the pins underneath it.

## Context Loading on Startup

Before presenting a state summary or a suggestion, and before any user-input gate, the route loads the runtime state it needs. The loads are ordered so the pre-init refusal probe comes early — if the target's state tree is absent, the route routes straight to Pre-init Refusal without consuming a gate.

Load, in order:

1. Resolve `{target}` from the first positional argument. If absent, ask the user for the `{target}` slug they intend — never guess or invent one.
2. Resolve `{page}` from the optional second positional argument, if supplied. A supplied `{page}` narrows the browse and the suggestion to that one page; an absent `{page}` means browse the whole library and let the suggestion range across every pinned page.
3. Resolve `{subject}` the way `init` does. Read the subject-resolution section of `.frameworks/frontend/routes/init/SKILL.md` ("Resolving `{target}` and `{subject}`") and mirror it exactly rather than re-deriving it. Never fabricate a subject id.
4. Probe `.context/frontend/subjects/{subject}/targets/{target}/` for existence. If the target state tree is absent — `init` has not run for this target — route immediately to Pre-init Refusal and stop, reading and writing nothing further.
5. Probe the altitude `design/` folders under `.context/frontend/subjects/{subject}/targets/{target}/` and glob `pages/*/design/*/meta.yaml`, `sections/*/design/*/meta.yaml`, and `elements/*/design/*/meta.yaml`. Zero matches across all three globs is a valid, non-refusing state — the target has been initialised but nothing has been pinned yet — and is handled by the Suggestion flow's empty-library path below, not by Pre-init Refusal.
6. Read each matched `meta.yaml` — bounded to the eight-key metadata file per pin; do not read any pin's rendered `.astro`, `rationale.md`, or `content.md` at this stage. Group the resulting pins by their `meta.yaml` `page` field, not by the `pin-id` string — the `page` field is the authoritative page-membership match, mirroring the same discipline the `design` route's own re-entry probe uses. Record each pin's `altitude` and `variant-basis` for the state summary.
7. Optionally read the target's `sitemap.md` if present, to relate a page's pins to that page's `purpose` and `intent` for a richer state summary. Absence is not an error — proceed without it.
8. Determine the single most-relevant pin for the content-surface excerpt: if `{page}` was supplied and carries at least one pin, use the most-recently-modified pin among that page's pins; otherwise use the most-recently-modified pin across the whole library. Read only that one pin's `rationale.md`, and only its `## Why this one won` section, extracting a sentence-bound excerpt of one sentence or at most two. This is the single bounded non-meta read at startup — mirroring the `brand` orchestrator's single content-surface read discipline — and it is the only pin whose `rationale.md` this route reads before a user names a different pin.
9. Runtime re-read note: every `meta.yaml` and the one `rationale.md` read above are live artefacts, not a frozen snapshot. The `design` route adds and refines pins between whenever this SKILL was authored and whenever it runs, so re-read each file from disk at the moment this route runs, and treat what is on disk as authoritative over anything this SKILL or an earlier read in the same session paraphrases. This same re-read discipline binds again, more specifically, in Element 3's pin-schema read contract.

## Pre-init Refusal

Fires when `.context/frontend/subjects/{subject}/targets/{target}/` is absent (Context Loading step 4). This is a hard refusal, and it is distinct from the soft empty-library case in step 5: a missing target tree means `init` has never run for this target and there are no altitude `design/` folders for this route to browse at all; an initialised target tree whose altitude `design/` folders hold no pins yet is a valid invocation whose result is the empty-library message in the Suggestion flow below, not a refusal. Print the following and stop. Do not create any directory and do not write anything:

```
No target state tree exists for {target} under subject {subject}.
.context/frontend/subjects/{subject}/targets/{target}/ does not exist on
disk, which means /frontend init has not yet run for this target — there
are no pinned designs to browse.

Recovery path:

1. Scaffold the target first:

     /frontend init {target}

2. Once init completes and at least one page has been designed and
   pinned via /frontend design, re-invoke this route to browse and reuse:

     /frontend library {target}

Nothing was written by this route.
```

## Suggestion / Browse-and-Reuse Flow

The flow is suggestion-driven, not phase-gated: it carries none of the workshop routes' phase-gate machinery, and there is no numbered-phase structure anywhere in this route. Context loads once in Context Loading on Startup; the state summary, the content-surface excerpt, and the single suggested reuse action arrive in the same response; dispatch happens when the user accepts. There is no acknowledge-gate between the state summary and the suggestion.

**State summary.** When `{page}` was not supplied, the summary covers every pinned page in the library, one sentence per page naming its pin count and, for each pin, its altitude and whether it is in-box or out-of-box (for example, "home carries two pins — a page altitude in-box, a section altitude out-of-box; pricing carries one pin — an element altitude in-box"). When `{page}` was supplied and carries at least one pin, the summary focuses on that page's own pins in the same shape. When `{page}` was supplied but carries no pins yet, the summary says so plainly and falls back to the whole-library summary as grounding for a cross-page reuse suggestion (see priority step 2 below).

**Content-surface excerpt.** The sentence-bound excerpt read in Context Loading step 8, presented as a short re-grounding line — what made the most relevant pin the one that won, in its own rationale's words.

**Suggested reuse action.** Computed by this priority, in order, and always resolving to exactly one suggestion (or the empty-library message when no pin exists anywhere):

1. `{page}` was supplied and carries at least one pin — suggest reusing or refining that page's most-relevant pin (the one surfaced in the content excerpt), dispatching to `/frontend design {target} {page}`, where `design`'s own re-entry menu will offer "refine an existing pin" as one of three routing options for that page, alongside designing another altitude or starting a fresh fan-out — the choice among those three stays the user's, not this route's.
2. `{page}` was supplied and carries no pins, but the library holds pins for other pages — suggest composing `{page}` starting from the single most-relevant pin found elsewhere in the library, naming its page and `pin-id` explicitly, and dispatching to `/frontend design {target} {page}` for a fresh fan-out at that page. Because `design`'s own re-entry match is keyed on the `page` field and only recognises pins that already belong to the page being designed, this route names the reused pin's rendered `.astro` path explicitly — resolved from that pin's `meta.yaml` `render-link` key, under its altitude `design/` folder (`pages/{page}/design/{pin-id}/`, `sections/{section}/design/{pin-id}/`, or `elements/{element}/design/{pin-id}/`) — as a manual starting reference for the human to carry into the new session; it does not claim `design` will pick the cross-page pin up automatically. When the reused pin's `meta.yaml` carries `child-references`, this route may also name the composition those edges describe (for example, that the reused page pin already composes two section pins) as further grounding for the reuse — the reference mechanism at v1 (see Boundaries).
3. `{page}` was not supplied — suggest the single most-recently-modified pin across the whole library as the highest-signal reuse candidate, naming its page, and dispatching to `/frontend design {target} {that pin's page}`.
4. The library holds zero pins anywhere — no suggestion is computed. The empty-library message fires instead:

```
The library for {target} is initialised but holds no pins yet — no
page has a pinned design to reuse.

Run /frontend design {target} {page} to create the first pin, once at
least one page exists in the target's sitemap.md.

Nothing was written by this route.
```

**Acceptance, deviation, and questions.** Short affirmatives (yes, ok, go, reuse it, sure) and explicit naming of the suggested pin or page constitute acceptance; on acceptance the route dispatches via the slash-command surface using the shape named in the matching priority step above, without further ceremony. The user naming a different pin or a different page than the one suggested is deviation — it keeps the route in the suggestion state and refreshes the suggestion to honour what the user named, rather than dispatching against the original suggestion. Questions and requests for more detail about a specific pin (its rationale, its interactivity flags, its provenance) also keep the route in the suggestion state; the route answers informationally — reading that one pin's `rationale.md` or `content.md` on demand, per the bounded-read discipline in Element 1 — and re-surfaces the current suggestion afterward.

## The Three-Element Contract

The three elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Pin-Library Ingestion and Runtime Re-read

Given `{subject}` and `{target}`, the route globs the three altitude-keyed `design/` folders under `.context/frontend/subjects/{subject}/targets/{target}/` — `pages/*/design/*/meta.yaml`, `sections/*/design/*/meta.yaml`, and `elements/*/design/*/meta.yaml` — and reads each matched file. Pins are grouped for the browse surface by their `meta.yaml` `page` field — never by parsing the `pin-id` string or the containing altitude folder, even though the `pin-id` scheme (Element 3) makes a page's pins easy to spot in a raw listing. This mirrors the `design` route's own Element 1 re-entry probe, which holds the identical discipline: the `page` field is the authoritative page-membership match, regardless of which altitude `design/` folder a pin's `meta.yaml` sits under.

The read scope at ingestion time is bounded to `meta.yaml` alone, across every pin found across the three altitude `design/` folders. A pin's rendered `.astro`, `rationale.md`, and `content.md` are read only for the one pin selected as the content-surface excerpt (Context Loading step 8), or later, on demand, when the user asks about a specific named pin. This route never deep-reads every pin's full artefact set at startup, regardless of how many pins the library holds.

Every `meta.yaml` this route reads is a live artefact the `design` route may have written after this SKILL was authored, or may write again between one invocation of this route and the next. Re-read every `meta.yaml` (and the one selected `rationale.md`) from disk at the moment this route runs, and treat the live file as authoritative over anything this SKILL paraphrases or a prior read in the same session cached. If a pin's `meta.yaml` does not resolve, or resolves to something structurally different from what Element 3 describes, trust the live file and adapt rather than proceeding on a stale assumption.

### Element 2 — Suggestion / Reuse-Dispatch Discipline

The suggestion priority (the four ordered steps in the Suggestion / Browse-and-Reuse Flow section above) produces exactly one suggestion per invocation, or the empty-library message when the priority bottoms out with zero pins found anywhere. The route does not surface a menu of every pinned page as candidate next steps; it recommends one action.

Two anti-patterns are ready failure modes for this route and must be explicitly avoided, mirroring the same pair the `brand` orchestrator names for itself. The dispatcher anti-pattern is auto-dispatching to `/frontend design` on inferred intent — because the "obvious" reuse reads clearly from the state summary, or because the user's response feels like implicit agreement. Dispatch happens only on explicit acceptance, per the Acceptance, deviation, and questions rules above. The friction anti-pattern is the mirror: refusing to dispatch after explicit acceptance — re-stating the suggestion, asking the user to invoke `/frontend design` themselves, adding ceremony between acceptance and dispatch. Once the user has explicitly accepted, the route dispatches without ceremony.

The dispatch shapes this route uses are exactly the two named in the suggestion priority: `/frontend design {target} {page}` when the reused pin already belongs to the page being composed (where "refine an existing pin" is one of three options `design`'s own re-entry menu offers the user for that page, not an outcome this route selects on the user's behalf), and `/frontend design {target} {page}` for a fresh fan-out at a page that does not yet carry the reused pin, with the source pin's path named explicitly as a manual starting reference rather than an automatic carry-over. This route dispatches via the slash-command surface only — it does not inline any of `design`'s fan-out, visual-gate, or pinning work itself.

### Element 3 — Pin-Schema Read Contract

This schema mirrors `.frameworks/frontend/templates/pin-meta.yaml` + `pin-rationale.md`, the `design` route's Element 4, and both governing specs' Data Models sections. This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5). This route is the sixth source in that six-source contract, and it is a pure consumer — it reads the schema `design` writes and never proposes a change to it; any divergence this route's runtime discovers is resolved by aligning this route to the templates, the `design` SKILL, and the specs' Data Models, never the other way round.

`meta.yaml` carries exactly eight keys, in this order and with these shapes:

- `page` — a scalar string, the sitemap page id this pin belongs to; the load-bearing cross-reference key this route groups pins by.
- `altitude` — a scalar, one of `page`, `section`, or `element` (the singular of the folder dimension).
- `variant-basis` — a scalar, one of `in-box` or `out-of-box`.
- `interactivity-flags` — a list, each entry naming a behaviour and where it lives in the rendered `.astro`; empty when the pin has no interactive behaviour.
- `provenance` — a list of resolved sibling-context artefact paths, one entry per artefact that materially shaped the pin.
- `budget-profile` — a map over the five expressive axes (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`), each keyed to one of the three leveled values (`restrained`, `considered`, `maxed`) the winning variant declared at fan-out.
- `child-references` — a list of the graph edges to this pin's child pins (a page pin's entries name its section pins, a section pin's entries name its element pins; an element pin references nothing below it and carries an empty list, `child-references: []`). Each entry is the re-pointable reference triple `{ altitude, id, variant }` of three unhyphenated scalar sub-fields — `altitude` the child's altitude, `id` the child pin's id, `variant` which of that child's variants fills the slot.
- `render-link` — a scalar path to this pin's rendered `.astro` artefact in the Astro project tree, relative to the playground `src/` root — the two-tree link key binding the pin's durable `.context/` half to its rendered half so a route holding either half resolves the other.

Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding. This route reads every key the same, with no change to its pure-consumer posture.

`interactivity-flags`, `variant-basis`, `budget-profile`, `child-references`, and `render-link` — plus each of `budget-profile`'s five axis keys (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`) — are hyphenated exactly as shown, never rendered with an underscore in place of any hyphen — this route reads the live key names, and a de-hyphenated form would silently fail to match. `budget-profile`'s three leveled values (`restrained`, `considered`, `maxed`) and `child-references`'s three triple sub-fields (`altitude`, `id`, `variant`) carry no internal hyphen and stay single unhyphenated words.

`rationale.md` carries the `# Pin Rationale — {pin-id}` H1, followed by four `##` sections in this exact order: `## Why this one won`, `## Tokens and decisions it embodies`, `## Interactivity carried forward`, and `## Provenance`. This route reads only `## Why this one won` at startup (Context Loading step 8); the remaining three sections are read on demand when a user asks for more detail about a named pin.

A pin's durable half is three files at `{pages|sections|elements}/{instance}/design/{pin-id}/` — `rationale.md`, `content.md`, and `meta.yaml` — plus its rendered half, the `.astro` artefact in the Astro tree bound by `meta.yaml`'s `render-link`. The `pin-id` naming scheme is `{page}-{altitude}-{nn}` — a two-digit zero-padded ordinal per page-and-altitude — but as Element 1 states, the authoritative match for "which pins belong to this page" is always the `meta.yaml` `page` field, not the `pin-id` string.

This element's runtime discipline is the same live-file-wins rule stated in Element 1 and the Context Loading runtime re-read note: re-read the templates and the live pins at the moment this route runs, never trust a frozen snapshot of the schema.

## Boundaries

Runs in the main conversation thread as a single-voice suggestion surface. Does not spawn sub-agents. Carries no numbered-phase structure and no phase gate anywhere in its flow — the single-response suggestion cycle in the Suggestion / Browse-and-Reuse Flow section is the entire route.

Read-and-suggest scope only. This route reads the altitude `design/` folders under `.context/frontend/subjects/{subject}/targets/{target}/` (`pages/*/design/`, `sections/*/design/`, `elements/*/design/`) and, optionally, the target's `sitemap.md`; it never writes to a pin's own files (its durable `rationale.md`, `content.md`, `meta.yaml` or its rendered `.astro`) under any circumstance, and it never modifies `.frameworks/` or the sibling `.context/{brand,marketing,discovery}/` trees.

The reference mechanism ships at v1: because every pin's `meta.yaml` carries `child-references` — the graph edges to its child pins (a page pin naming its section pins, a section pin naming its element pins) — this route may name a pin's composition as grounding in the state summary or an on-demand pin detail (for example, "the `home` page pin composes two section pins"). It does this by reading the graph pins already loaded per Element 1, never by walking a separate navigable browse surface. The rich cross-altitude browse UI this could eventually become — treating `child-references` as a navigable graph a user clicks through, with cross-altitude filtering or traversal — is out of v1 scope; see "What This Route Does NOT Do" for the explicit deferral.

The route's overall write scope is resolved as zero, mirroring the `brand` orchestrator's own precedent: this route does not write any file under any path. It reads the library and the sitemap, computes a state summary and a single suggestion, and dispatches via the slash-command surface — it produces no artefact of its own, and there is nothing here for it to persist between invocations.

This route holds the same design-only boundary every route in the framework holds: it authors no production templates, no production configuration, and no interactivity implementation. When reuse calls for new design work — a fresh fan-out, a refinement, a variant at another altitude — this route hands off to `/frontend design {target} {page}` by name; it does not do that work itself. It drives none of the render-surface infrastructure the `design` route drives — it is a read-then-suggest surface over already-committed pins, nothing more.

## What This Route Does NOT Do

Does not run `init`. When the target's state tree is absent, the Pre-init Refusal section hands off to `/frontend init {target}` by name and stops; this route does not scaffold the target tree itself.

Does not run any fan-out, visual gate, or pinning work. All of that stays the `design` route's job; this route only reads what `design` has already pinned and suggests reuse, dispatching by name rather than doing the work inline.

Does not write any file under any path — not a pin's own files, not the sitemap, not a session log, not any bookkeeping of its own. The zero-write assertion is stated again here for defence in depth.

Does not surface a menu of every pinned page as candidate next steps. The suggestion priority produces exactly one action per invocation, or the empty-library message when nothing is pinned yet.

Does not guess `{target}` or `{subject}` when either is ambiguous. It asks the user rather than fabricating an id.

Does not deep-read a pin's rendered `.astro`, `rationale.md`, or `content.md` for every pin at startup. The read scope is bounded to every pin's `meta.yaml` plus the one most-relevant pin's `rationale.md` excerpt, widening only when a user names a specific pin for more detail.

Does not auto-dispatch to `/frontend design` on inferred intent, and does not withhold dispatch once the user has explicitly accepted a suggestion — both anti-patterns are named explicitly in Element 2 and neither has a place in this route's flow.

**v1-scope deferral (graph-aware library, `frontend-flow-restructure` Phase 8).** The reference mechanism ships in v1 — this route reads the graph pins across the three altitude `design/` folders and can name a pin's composition edges (via `meta.yaml`'s `child-references`) as grounding in a state summary or an on-demand pin detail. The rich browse-across-altitudes UI does NOT ship in v1 and is explicitly deferred: walking the `child-references` graph as a navigable surface a user clicks through, cross-altitude filtering, and a full graph-browse presentation are all out of v1 scope. This deferral statement is the durable record `frontend-flow-restructure`'s Assumption Validation Log row A5 ("A light v1 `library` — reference mechanism ships; rich graph-browse deferred — is acceptable") is closed against.
