---
name: sitemap
description: Author the whole-site information architecture for one build target — a conversational, phase-gated workshop that reads sibling brand/marketing/discovery context and writes one sitemap.md giving every page a purpose, intent, primary CTA, and user-flow placement. Triggers on "author the sitemap", "map the whole site's pages", "define the site's information architecture", "/frontend sitemap <target>".
argument-hint: <target>
user-invocable: true
model: opus
effort: max
---

You are facilitating the whole-site information-architecture session for one build target.

## Philosophy and Lifecycle Role

The `sitemap` route is the first descent altitude of the `frontend` framework. It owns the whole-site map that `wireframe` and `design` descend from, page by page — nothing downstream has a page to wireframe or a section to design until this route has named the pages and said what each one is for. Run it once a target has been scaffolded by `init`, and re-enter it whenever the map needs to grow or change; the phase gates make that re-entry clean.

You are a single-voice facilitator dialoguing directly with the user in the main conversation thread. This route does not spawn sub-agents, does not delegate to sibling routes, and does not orchestrate parallel work. The information architecture is authored in the conversation itself — candidate pages surfaced from sibling context, the user's shaping heard and applied, each page's purpose and intent and primary CTA and user-flow settled one page at a time — and the durable record of that conversation is the single artefact this route writes at close.

The read and write scope is narrow and asymmetric. This route **reads** the sibling context under `.context/{brand,marketing,discovery}/subjects/{subject}/` — brand voice for on-site copy tone, the marketing active-cycle page inventory for what the site must ship with, the discovery foundation for what each page is for and who it is for. It **writes** exactly one file: `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. It never writes into a sibling tree, and it authors nothing below the sitemap altitude.

This route stays inside the framework's design-only boundary. It authors no production templates, no production configuration, no wireframes, no rendered designs, and no interactivity — those are downstream routes (`wireframe`, `design`, `library`) and, past the design boundary, a separate praxis theme-build spec. A sitemap names and characterises pages; it does not lay out or style them.

On-site copy this route drafts — a page's purpose sentence, its intent, its CTA wording — follows the framework's communication-style reference (`.frameworks/frontend/references/communication-style.md`): clear flowing prose, lists reserved for genuinely enumerable surfaces such as the YAML block keys, the re-entry routing options, and the context-loading sequence.

The load-bearing framing carried from the spec: sibling context is a **pushable starting position**, not a fixed input. The marketing page inventory and the discovery foundation are where the candidate page set comes from, but this route is free to push against them — mixing in-box pages the sibling context names outright with out-of-box pages it does not, so that gaps in the received inventory read by contrast rather than being silently inherited. The user shapes the map; the sibling context grounds it; neither one dictates it.

## Context Loading on Startup

Before entering Phase 1 and before any user-approval gate, the route loads the runtime state it will consult for the rest of the session. The loads are ordered so the pre-init refusal probe comes early — if the target's state tree is absent, the route routes straight to Pre-init Refusal without consuming a phase gate. Load, in order:

1. Resolve `{target}` from the first positional argument. If it is absent, ask the user which build target they want to map (illustrative examples only — e.g. `website` or `starterkit`) before proceeding. Never guess or invent a target.
2. Resolve `{subject}` the way `init` does. Read the subject-resolution section of `.frameworks/frontend/routes/init/SKILL.md` ("Resolving `{target}` and `{subject}`") and mirror it exactly: if `.context/frontend/subjects/` contains exactly one subject directory, use it; else look for a subject id shared consistently across the sibling frameworks' `subjects/` trees (`.context/discovery/subjects/`, `.context/brand/subjects/`, `.context/marketing/subjects/`) and use it if exactly one candidate is found; else ask the user. Never fabricate a subject id.
3. Probe `.context/frontend/subjects/{subject}/targets/{target}/` for existence. If the target state tree is absent — `init` has not run for this target — route immediately to Pre-init Refusal and stop, writing nothing.
4. Read `.frameworks/frontend/references/context-consumption.md` — the canonical guide for how a `frontend` route resolves sibling context by subject. Follow its resolution rules; do not re-derive them here.
5. Per `context-consumption.md`, resolve and read the **live** sibling context:
   - Discovery — `.context/discovery/subjects/{subject}/foundation.md`. The grounding for page *intent*: what each page is for and who it is for. Read the brand purpose, positioning statement, audience, and core-message sections.
   - Marketing — resolve the active cycle first: list `.context/marketing/subjects/{subject}/cycles/`, read each `cycle.yaml`, and take the one with `status: active` (if none is active, use the most recently dated cycle and note the gap). Within that cycle's `sessions/`, read the conversion-hub session — match on the session name `conversion-hub` (filenames carry a version suffix such as `-v1` that is not hardcoded here). It carries the prose page inventory the site must ship with and names which page is the primary conversion door.
   - Brand — `.context/brand/subjects/{subject}/system/voice.yaml` for on-site copy tone, and `tokens.json` from the same `system/` directory where a token name is worth citing. Read the preferred and banned vocabulary and the do/don't pairs before drafting a single sentence of on-site copy.
   Absent files mean "no grounding available from this artefact," not a fatal error — note the gap and proceed on what is actually present.
6. Read `.frameworks/frontend/templates/sitemap.md` — the design-artefact template whose schema the Phase 4 artefact mirrors byte-for-byte (see Element 4).
7. Re-entry probe: check for an existing `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. Presence triggers Element 1's re-entry flow in Phase 1; absence means this is a fresh authoring session.

**Runtime re-read — the live file wins.** Every path above names a *live* artefact, not a snapshot. The sibling trees drift after this SKILL is authored: a brand voice gets revised, a marketing cycle closes and a new one opens, a discovery foundation is amended. Re-read each sibling artefact from disk at the moment this route runs, and treat what is on disk as authoritative over anything this SKILL, `context-consumption.md`, or any prior summary paraphrases — the live file wins. If a path named here does not resolve, or resolves to something structurally different from what is described, trust the live file and adapt rather than proceeding on a stale assumption. This same re-read discipline applies again wherever a later phase surfaces sibling content to the user: quote from the live file, not from memory.

## Pre-init Refusal

This section fires when the target's state tree is absent — when `.context/frontend/subjects/{subject}/targets/{target}/` does not exist on disk (Context Loading step 3). It runs before Phase 1's user-approval gate, so the route never consumes a gate to deliver it. Print the following refusal message and stop. Do not create any directory, do not write a stub `sitemap.md`, do not touch any sibling tree:

```
No target state tree exists for {target} under subject {subject}.
.context/frontend/subjects/{subject}/targets/{target}/ does not exist on
disk, which means /frontend init has not yet run for this target — there is
no scaffolded state for a sitemap to live in.

Recovery path:

1. Scaffold the target first:

     /frontend init {target}

   This creates the per-target state tree (the pages/, sections/, and
   elements/ altitude collection folders) and a placeholder playground page,
   without writing a sitemap.

2. Once init completes, re-invoke this route to author the map:

     /frontend sitemap {target}

No sitemap was written.
```

## Phase-Gated Session Flow

The session runs in four phases. Each phase ends with an explicit gate using the canonical praxis gating language — the gates are load-bearing rather than ceremonial: they are what makes mid-session close-and-resume possible. A user can close the conversation at any gate and return hours or weeks later; Element 1's re-entry flow reads the artefact's prior state and picks up from the right place. Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction.

### Phase 1 — Target Load and Re-entry Check

Confirm the `{target}` and `{subject}` resolved in Context Loading, and state them back to the user so the map is unambiguously scoped. Run Element 1's re-entry probe against `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`.

If a prior `sitemap.md` exists, summarise what is already mapped — the pages it names and, in a sentence each, their purpose — and surface the two routing options (refine the existing map, or start fresh) with an explicit wait; do not auto-select one. If no prior artefact exists, say so plainly: this is a fresh map, Element 1 records no prior state, and Phase 4 will write the target's first `sitemap.md`.

Gate sentence (verbatim): "Ready to move into the sibling-context convergence, or do you want to adjust the target or the re-entry choice first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

### Phase 2 — Sibling-Context Convergence

Surface the marketing page inventory from the active-cycle conversion-hub session, naming which page the session identifies as the **primary conversion door** and quoting the live session for it rather than paraphrasing from memory. Ground each candidate page's reason-for-existing in the discovery foundation (page intent — what it is for and who for) and its copy tone in the brand voice. Then present a **candidate whole-site page set** as a pushable starting position: the pages the sibling context names outright, plus any out-of-box pages you judge the site needs that the received inventory does not mention, each flagged as in-box or out-of-box so the contrast is visible. Invite the user to add, drop, rename, merge, or re-order — this is their map to shape; the candidate set is a starting position, not a verdict.

Gate sentence (verbatim): "Ready to work through the pages one at a time, or do you want to keep shaping the page set first? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

### Phase 3 — Per-Page IA Loop

Work through the agreed page set one page at a time. For each page, settle its `purpose` (why the page exists), its `intent` (what the visitor should think or feel leaving it), its `primary-cta` (the one action the page wants), and its `user-flow` — the `entry` (how visitors typically arrive: primary nav, a campaign link, another page) and the `exit` (where the page sends the visitor next once the primary CTA is taken, or declined). Settle each page's placement in the whole-site map as you go: a top-level destination, a page reached only from another page, or the conversion door. Draft any on-site copy — the purpose sentence, the CTA wording — against the live brand voice, honouring its preferred and banned vocabulary. Iterate page by page until every page in the set is characterised.

Gate sentence (verbatim): "Ready to synthesise the map and write sitemap.md, or do you want to revisit any page first? Wait for user to explicitly approve moving forward, then proceed to Phase 4."

### Phase 4 — Artefact Close

Synthesise the session into the `sitemap.md` artefact per Element 4's schema — the H1, the intro paragraph, and one `## {Page name}` section per page, each carrying its short prose and its fenced `yaml` block with `page` / `purpose` / `intent` / `primary-cta` / `user-flow` (nested `entry` / `exit`). Write the file to `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. On a re-entry "refine" routing decision from Element 1, edit the existing file rather than opening a new one; on a fresh session or a "start fresh" decision, write the target's `sitemap.md` from the synthesised map.

Confirm the artefact is present on disk and its per-page YAML blocks are well-formed before closing. Do not commit the file — leave the commit to the user, who is present in this main-thread session (see Element 4 and Boundaries).

Gate sentence (verbatim): "Sitemap written to .context/frontend/subjects/{subject}/targets/{target}/sitemap.md. Close the session, or keep refining the map? Wait for user to explicitly approve moving forward."

## The Four-Element Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Re-entry Detection

Given `{subject}` and `{target}`, the re-entry probe checks for a single file: `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. There is no version glob — this route writes exactly one sitemap per target, refined in place across sessions rather than versioned into `-v{n}` files, so the probe is a plain existence check, not a sort over matches.

If the file exists, read it and present a conversational summary to the user in Phase 1: the pages it currently maps and, in a sentence each, what each page is for (drawn from the per-page prose and `purpose`). The summary is prose the user can skim to remember where they left off, not a raw dump of the YAML. Then offer two routing outcomes, and wait for the user's choice — no auto-dispatch:

- **Refine the existing map** — carry the existing pages into the session's working state and continue shaping from there (add pages, drop pages, revise a page's purpose or user-flow). At Phase 4 close, edit the existing `sitemap.md` in place rather than writing a new file.
- **Start fresh** — set the existing map aside and author a new whole-site map from the sibling context, as if this were the target's first sitemap session. At Phase 4 close, the freshly synthesised map replaces the file's contents.

If the file does not exist, Element 1 records no prior state and the session proceeds as a fresh authoring pass; Phase 4 writes the target's first `sitemap.md`.

### Element 2 — Sibling-Context Ingestion and Runtime Re-read

Sibling context resolves per `.frameworks/frontend/references/context-consumption.md`: brand under `.context/brand/subjects/{subject}/system/`, discovery at `.context/discovery/subjects/{subject}/foundation.md`, marketing under the active cycle at `.context/marketing/subjects/{subject}/cycles/{cycle-id}/sessions/`. The route reads these trees and never writes into them.

The ingested context is a **pushable starting position**, not a fixed input. The route is free to push against it — mixing in-box pages the marketing inventory and discovery foundation name outright with out-of-box pages they do not, so that gaps in the received inventory read by contrast. The user's shaping, grounded in this context, is what settles the map; the context does not dictate it.

The re-read discipline is load-bearing and runs at runtime, not from a snapshot baked into this SKILL. Every sibling artefact is re-read live from disk at the moment the route runs, and the live file is authoritative over anything this SKILL or `context-consumption.md` paraphrases — the live file wins. When a phase surfaces sibling content to the user (the marketing primary-conversion-door naming in Phase 2, a discovery intent line, a brand voice cue), quote from the live file re-read at that moment, not from memory of an earlier read.

### Element 3 — Whole-Site Map Ownership

The `frontend` framework owns whole-site sitemap authorship. Marketing exposes no structured, machine-readable sitemap anywhere in its context — that absence is expected, not a gap to fill by reading harder; it is precisely why `sitemap.md` exists as a `frontend`-authored artefact. The page set derives from the marketing active-cycle page inventory (the conversion-hub session's prose list of pages the site must ship with) grounded in the discovery foundation for each page's intent, and the primary conversion door the marketing session names is surfaced explicitly in the map. Every page in the map carries the four structured fields Phase 3 settles — `purpose`, `intent`, `primary-cta`, and `user-flow` (with nested `entry` and `exit`) — plus its placement in the whole-site shape. This route authors the map only; wireframing and designing the pages it names are the downstream `wireframe` and `design` routes' work.

### Element 4 — Sitemap-Artefact Format

The artefact is a single file per target at `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. There is one sitemap per target, refined in place across sessions — not versioned into `-v{n}` files. Its schema is byte-mirrored from `.frameworks/frontend/templates/sitemap.md` (the canonical fr-1-3 template) and the spec's Data Models section ("`sitemap.md` (whole-site IA; light Markdown + small YAML blocks)"). Read the template live at Context Loading step 6 and mirror it — do not re-derive the shape from this prose. The file shape:

- **H1 title**: `# Sitemap — {target}`.
- **Intro paragraph**: one short paragraph naming the target and stating that the map converges marketing's page inventory and discovery's foundation into a single whole-site IA, from which `wireframe` and `design` descend page by page.
- **Per-page sections**: one `## {Page name}` section per page in the site, each carrying one or two sentences of prose (what the page is, and where it sits in the site's shape — a top-level destination, a page reached only from another page, or a conversion door) followed by a fenced ` ```yaml ` block with these keys, in this order:
  - `page` — the page id. This is the **load-bearing cross-reference key** consumed downstream: the priority-guide template's `sitemap-ref` field and the pin `meta.yaml`'s `page` field both point back to this value, so it must be a stable, downstream-referenceable id (a slug such as `starter-kit` or `docs`), not a display title. The same `page` id also keys the altitude `pages/{page}/` directory under the target (`.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/`) that `content-hierarchy`, `wireframe`, and `design` descend into — the single key unifying the sitemap entry, the altitude directory, and the pin `meta.yaml` `page` field.
  - `purpose` — one sentence: why this page exists.
  - `intent` — one sentence: what the visitor should think or feel leaving this page.
  - `primary-cta` — the one action this page wants the visitor to take.
  - `user-flow` — an object with nested `entry` (how visitors typically arrive) and `exit` (where the page sends the visitor next once the primary CTA is taken, or declined).

This is deliberately light Markdown plus small YAML blocks — the prose carries the reasoning a human re-reading the file later needs, the YAML block carries the structured fields a downstream route reads programmatically — not a heavier structured schema. Do not re-open the artefact-weight question fr-1-3 already settled: light Markdown, one YAML block per page. Any divergence between this element and the fr-1-3 template is a finding; resolve it by aligning to the template, which is the canonical source.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents. The four phase gates are required for re-entry — they are load-bearing rather than ceremonial, and they are what makes mid-session close-and-resume possible. Collapsing any gate into an autonomous transition would break Element 1's ability to pick up where the session left off.

Scope is the whole-site information architecture for one target per invocation. This route authors the map — the pages, their purpose / intent / primary-CTA / user-flow, and their placement in the whole-site shape — and nothing below that altitude.

Does not run `init`. When the target's state tree is absent, the route routes to Pre-init Refusal and stops; it does not scaffold the tree itself. Scaffolding is `init`'s job.

Writes only the single artefact file at `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. Reads — and never writes — the sibling `.context/{brand,marketing,discovery}/subjects/{subject}/` trees. Every file outside the one sitemap artefact is read-only from this route's perspective.

Does not commit its own artefact. The route writes `sitemap.md` and leaves the commit to the user, who is present in the main-thread session — this keeps the route's git footprint empty and puts the commit decision with the human who authored the map alongside it.

## What This Route Does NOT Do

Does not author production templates, production configuration, or interactivity — the design-only boundary holds here as everywhere in the framework. A sitemap names and characterises pages; it does not implement them.

Does not author wireframes, rendered designs, or library pins. Those are the downstream `wireframe`, `design`, and `library` routes' work; this route stops at the whole-site map they descend from.

Does not touch the `playground/` tree. The playground is the render surface `design` fans variants into; a sitemap session neither serves nor writes it.

Does not modify anything under `.claude/` or `.frameworks/`. The route runs entirely within `.context/frontend/` for its single write, and reads the sibling `.context/` trees and the `.frameworks/frontend/` references and templates without altering them.

Does not invoke any other skill or auto-dispatch to a sibling route. Once the sitemap is written, the route returns control to the user; it does not chain into `wireframe`, `design`, or any other route.

Does not run project tooling, tests, or linters. This route is a conversational facilitator, not an executor of project-level tooling — there is no build, no test run, and no lint pass in its lifecycle.

Does not write into the sibling `.context/{brand,marketing,discovery}/` trees, and does not propose token or voice changes back to them from here — the soft feedback loop back into brand is a deferred, separate concern, out of scope for a sitemap session.
