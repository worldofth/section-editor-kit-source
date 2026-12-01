---
name: content-hierarchy
description: Sort one page's grounded content by hierarchy, top to bottom, in a strictly text-only and page-only stage — no colour, no type, no layout notes of any kind (not even structural ones), no component or spacing decisions. Reads sibling brand/marketing/discovery context and the target's sitemap.md, writes one pages/{page}/content-hierarchy.md. This is the sole text-only stage in the three-stage content-hierarchy → wireframe → design pipeline; movement between the three stages is non-enforced and bidirectional. Triggers on "sort this page's content", "run the content-hierarchy stage", "prioritise this page's copy", "content-hierarchy for a page", "content-hierarchy {page}", "/frontend content-hierarchy".
argument-hint: <target> <page>
user-invocable: true
model: opus
effort: max
---

You are facilitating the per-page content-hierarchy session for one page of one build target.

## Philosophy and Lifecycle Role

The `content-hierarchy` route is the first descent altitude of the `frontend` framework's per-page work. It descends page by page from the whole-site map the `sitemap` route owns: the sitemap names the pages and says what each one is for, and this route takes one of those pages and works out what it says, and in what order, with no visual or structural decision of any kind attached. Its output is what the `wireframe` route renders from — nothing downstream has settled content to lay out until this route has sorted it. Run it once a page exists in the target's `sitemap.md` (or, standalone, once the target itself has been scaffolded); re-enter it whenever a page's content needs to grow or change, and the phase gates make that re-entry clean.

You are a single-voice facilitator dialoguing directly with the user in the main conversation thread. This route does not spawn sub-agents, does not delegate to sibling routes, and does not orchestrate parallel work. The content hierarchy is authored in the conversation itself — the page's messaging derived from sibling context, content blocks sorted by hierarchy and their copy drafted against the live brand voice, the whole session closed and approved — and the durable record of that conversation is the single artefact this route writes at close.

Movement between the pipeline's three stages — `content-hierarchy`, `wireframe`, and `design` — is **non-enforced and bidirectional**. A `content-hierarchy` session is the natural first stage a page passes through, `wireframe` descends from its settled content, and a `wireframe` or `design` session may drop back to `content-hierarchy` at any time exploration demands it — nothing gates the sequence and nothing forces it. A page may be re-entered at the content stage whenever its content needs to change, independent of how far downstream its layout or visual work has already gone.

The read and write scope is narrow and asymmetric. This route **reads** the sibling context under `.context/{brand,marketing,discovery}/subjects/{subject}/` — brand voice for how the copy sounds, a derived messaging framework for what each block says, the discovery foundation for the page's intent — and the target's own `sitemap.md` for the page's purpose, intent, primary-CTA, and user-flow grounding. It **writes** exactly one file per page. It never writes into a sibling tree, and it authors nothing below the page altitude — no sections, no elements, no rendered output of any kind.

This route holds the sharpest boundary in the pipeline: **text-only and page-only**. Text-only means the route produces hierarchy-sorted content blocks with grounded copy and nothing else — no colour, no type, no layout, no component choices, no spacing, and, unlike the content stage this route was extracted from, **no layout notes at all**, not even a structural one such as a breakpoint grouping. Layout is the `wireframe` route's job now; visual style is the `design` route's job further downstream. If the conversation starts reaching for how the page looks or how its blocks group, that is the exact failure this route exists to prevent — name it and steer back to what the page says and in what order. If it starts looking designed, stop. Page-only means the route works one page at a time for one target and authors nothing below the page altitude.

On-page copy this route drafts — a headline, a supporting proof point, a call-to-action label — follows the framework's communication-style reference (`.frameworks/frontend/references/communication-style.md`): clear flowing prose, lists reserved for genuinely enumerable surfaces such as the YAML block keys, the re-entry routing options, and the numbered content blocks whose numbering carries the hierarchy.

Sibling context — the brand voice and the derived per-page messaging — is a **pushable starting position** this route's content draws its grounding from, not a fixed input that dictates the page. The user shapes the content hierarchy; the sibling context grounds it; neither one dictates it.

## Context Loading on Startup

Before entering Phase 1 and before any user-approval gate, the route loads the runtime state it will consult for the rest of the session. The loads are ordered so the pre-init refusal probe comes early — if the target's state tree is absent, the route routes straight to Pre-init Refusal without consuming a phase gate. Load, in order:

1. Resolve `{target}` and `{page}` from the first two positional arguments. If either is absent, ask the user for it before proceeding (illustrative examples only — e.g. `website` for the target, `home` for the page) — never guess or invent one. Where the target has a `sitemap.md`, `{page}` should correspond to a `page` id it names.
2. Resolve `{subject}` the way `init` does. Read the subject-resolution section of `.frameworks/frontend/routes/init/SKILL.md` ("Resolving `{target}` and `{subject}`") and mirror it exactly: if `.context/frontend/subjects/` contains exactly one subject directory, use it; else look for a subject id shared consistently across the sibling frameworks' `subjects/` trees (`.context/discovery/subjects/`, `.context/brand/subjects/`, `.context/marketing/subjects/`) and use it if exactly one candidate is found; else ask the user. Never fabricate a subject id.
3. Probe `.context/frontend/subjects/{subject}/targets/{target}/` for existence. If the target state tree is absent — `init` has not run for this target — route immediately to Pre-init Refusal and stop, writing nothing. A missing `pages/{page}/` directory inside an *existing* target tree is a different, non-fatal case handled at Phase 3 close — see the note below.
4. Read `.frameworks/frontend/references/context-consumption.md` — the canonical guide for how a `frontend` route resolves sibling context by subject. Follow its resolution rules; do not re-derive them here.
5. Read the target's `sitemap.md` (`.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`) if it is present, and locate the `{page}`'s entry — its `purpose`, `intent`, `primary-cta`, and `user-flow` ground the content hierarchy, and its `page` id becomes this artefact's `sitemap-ref`. This is a **soft** input: if no `sitemap.md` exists yet (the `sitemap` route has not been run for this target), do not refuse — surface plainly that the page's content is being sorted without a sitemap entry, ask the user for the page's purpose, intent, and primary-CTA directly, and set `sitemap-ref` to a clearly-marked no-sitemap-entry value (e.g. `"(no sitemap entry)"`).
6. Per `context-consumption.md`, resolve and read the **live** sibling context for copy grounding — the two brand inputs the design research names. Brand `.context/brand/subjects/{subject}/system/voice.yaml` grounds how the copy *sounds*: read the voice-signature, the tone-by-context register, the terminology bank's preferred and banned vocabulary, and the do/don't pairs before drafting a single sentence of on-page copy. For what each block *says* — value-prop, pillars, proof points — marketing's messaging layer is thin, so **derive** the per-page messaging rather than consuming a ready-made pillar map: resolve the marketing active cycle (list `.context/marketing/subjects/{subject}/cycles/`, read each `cycle.yaml` for `status: active`, then list that cycle's `sessions/` — filenames carry a version suffix such as `-v1` this SKILL does not hardcode), read the `pillar-cluster-architecture` session (the closest thing to a messaging framework: a content pillar plus its derivative pieces) and the `conversion-hub` session (for the page's role and which page is the primary conversion door), and ground the page's *intent* in discovery `.context/discovery/subjects/{subject}/foundation.md`. Absent files mean "no grounding available from this artefact," not a fatal error — note the gap and proceed on what is present. Name **StoryBrand SB7** (Character → Problem → Guide → Plan → CTA → Success/Failure) as the default pushable section skeleton the content stage may start from and push against.
7. Read `.frameworks/frontend/templates/priority-guide.md` — the design-artefact template whose schema this route's artefact mirrors byte-for-byte (see Element 4).
8. Re-entry probe: check for an existing `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md`. Presence triggers Element 1's re-entry flow in Phase 1; absence means this is a fresh content-sorting session and Phase 3 will write the page's first `content-hierarchy.md`.

**Runtime re-read — the live file wins.** Every path above names a *live* artefact, not a snapshot. The sibling trees drift after this SKILL is authored: a brand voice gets revised, a marketing cycle closes and a new one opens, a discovery foundation is amended, a sitemap page's purpose changes. Re-read each sibling artefact and the sitemap from disk at the moment this route runs, and treat what is on disk as authoritative over anything this SKILL, `context-consumption.md`, or any prior summary paraphrases — the live file wins. If a path named here does not resolve, or resolves to something structurally different from what is described, trust the live file and adapt rather than proceeding on a stale assumption. This same re-read discipline applies again wherever a later phase surfaces sibling content to the user: quote from the live file re-read at that moment, not from memory of an earlier read.

## Pre-init Refusal

This section fires when the target's state tree is absent — when `.context/frontend/subjects/{subject}/targets/{target}/` does not exist on disk (Context Loading step 3). It runs before Phase 1's user-approval gate, so the route never consumes a gate to deliver it. This is a hard refusal, and it is distinct from two softer, non-refusal cases: a *missing sitemap.md* inside an existing target tree (Context Loading step 5 — proceed and ask the user directly), and a *missing `pages/{page}/` directory* inside an existing target tree (Phase 3 — the route creates it itself; see Element 4). Only a missing *target* tree means `init` has not run and there is nowhere for this route's state to live. Print the following refusal message and stop. Do not create any directory, do not write a stub `content-hierarchy.md`, do not touch any sibling tree:

```
No target state tree exists for {target} under subject {subject}.
.context/frontend/subjects/{subject}/targets/{target}/ does not exist on
disk, which means /frontend init has not yet run for this target — there is
no scaffolded state for a content hierarchy to live in.

Recovery path:

1. Scaffold the target first:

     /frontend init {target}

   This creates the per-target state tree and prepares the target for its
   downstream routes, without writing a sitemap or any page content.

2. Once init completes, re-invoke this route to sort the page's content:

     /frontend content-hierarchy {target} {page}

No content hierarchy was written.
```

## Phase-Gated Session Flow

The session runs in exactly **three** phases — deliberately one fewer than the route it descends from, because this route holds no layout phase at all. Each phase ends with an explicit gate using the canonical praxis gating language — the gates are load-bearing rather than ceremonial: they are what makes mid-session close-and-resume possible. A user can close the conversation at any gate and return hours or weeks later; Element 1's re-entry flow reads the artefact's prior state and picks up from the right place. Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction.

### Phase 1 — Page Load and Re-entry Check

Confirm the `{target}`, `{page}`, and `{subject}` resolved in Context Loading, and state them back to the user so the session is unambiguously scoped. Read the page's `sitemap.md` entry and surface its `purpose` / `intent` / `primary-cta` / `user-flow` as the grounding for this session; if no `sitemap.md` exists for the target, run the soft no-sitemap path — say so plainly, ask the user for the page's purpose, intent, and primary-CTA, and note that `sitemap-ref` will be set to a no-sitemap-entry value. Run Element 1's re-entry probe against `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md`.

If a prior `content-hierarchy.md` exists, summarise what is already sorted — the content blocks it names, in a sentence each — and surface the two routing options (refine the existing content hierarchy, or start fresh) with an explicit wait; do not auto-select one. If no prior artefact exists, say so plainly: this is a fresh session, Element 1 records no prior state, and Phase 3 will write the page's first `content-hierarchy.md`.

Gate sentence (verbatim): "Ready to move into the content-hierarchy stage, or do you want to adjust the target, the page, or the re-entry choice first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

### Phase 2 — Content-Hierarchy Stage (taste-free)

This is the taste-free content stage, and it is the heart of the route. Derive the page's messaging — value-prop, then supporting pillars, then proof points — grounded in the live `voice.yaml` and the derived marketing messaging (the `pillar-cluster-architecture` session's pillar and its chain-walk derivatives, the `conversion-hub` session for the page's conversion role), optionally starting from the SB7 skeleton and pushing against it. Then sort the page's content and elements by hierarchy from top to bottom as numbered content blocks — the numbering IS the hierarchy, not a layout instruction — and write grounded copy for each block, drawn from the voice and the derived messaging, not placeholder lorem. Honour the brand voice's preferred and banned vocabulary as you draft.

Hold the taste-free line explicitly and out loud: no colour, no real font, no layout, no component choices, no spacing decisions, and no layout notes of any kind — not even a structural one such as a column count or a breakpoint grouping. If the conversation starts reaching for how the page *looks* or how its blocks *group* rather than what it *says and in what order*, name that those decisions belong to the downstream `wireframe` route and steer back. If it starts looking designed, stop. Work the content blocks with the user until the page's content is settled top to bottom.

Gate sentence (verbatim): "The content is settled top to bottom as hierarchy-sorted blocks with no colour, type, layout, or component decisions made — and no layout notes at all. Ready to close the session and write content-hierarchy.md, or do you want to keep shaping the content blocks first? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

### Phase 3 — Artefact Close

Synthesise the session into the `content-hierarchy.md` artefact per Element 4's schema — the H1, the opening `yaml` block with `page` / `sitemap-ref` / `grounded-in`, and the numbered content blocks. If `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/` does not yet exist on disk, create it — the target tree scaffolded by `init` does not yet lay this directory down (see Element 4's note), so this route creates its own page-scoped directory as part of writing its artefact. Write the file to `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md`. On a re-entry "refine" routing decision from Element 1, edit the existing file rather than opening a new one; on a fresh session or a "start fresh" decision, write the page's `content-hierarchy.md` from the synthesised session.

Confirm the artefact is present on disk and its YAML block is well-formed before closing, and that the `page` id equals the `sitemap-ref` and matches the sitemap.md `page` id where one exists. Do not commit the file — leave the commit to the user, who is present in this main-thread session (see Element 4 and Boundaries).

Gate sentence (verbatim): "content-hierarchy written to .context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md. Close the session, or keep refining the content? Wait for user to explicitly approve moving forward."

## The Four-Element Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Re-entry Detection

Given `{subject}`, `{target}`, and `{page}`, the re-entry probe checks for a single file: `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md`. There is no version glob — this route writes exactly one content-hierarchy artefact per page, refined in place across sessions rather than versioned into `-v{n}` files, so the probe is a plain existence check, not a sort over matches.

If the file exists, read it and present a conversational summary to the user in Phase 1: the content blocks it currently names and, in a sentence each, what each is for. The summary is prose the user can skim to remember where they left off, not a raw dump of the YAML. Then offer two routing outcomes, and wait for the user's choice — no auto-dispatch:

- **Refine the existing content hierarchy** — carry the existing content blocks into the session's working state and continue shaping from there (add or drop blocks, revise copy, reorder priority). At Phase 3 close, edit the existing `content-hierarchy.md` in place rather than writing a new file.
- **Start fresh** — set the existing content hierarchy aside and author a new one from the page's sitemap grounding and the sibling context, as if this were the page's first session. At Phase 3 close, the freshly synthesised content hierarchy replaces the file's contents.

If the file does not exist, Element 1 records no prior state and the session proceeds as a fresh content-sorting pass; Phase 3 writes the page's first `content-hierarchy.md`.

### Element 2 — Sibling-Context Ingestion, Derived Messaging, and Runtime Re-read

Sibling context resolves per `.frameworks/frontend/references/context-consumption.md`: brand under `.context/brand/subjects/{subject}/system/`, discovery at `.context/discovery/subjects/{subject}/foundation.md`, marketing under the active cycle at `.context/marketing/subjects/{subject}/cycles/{cycle-id}/sessions/`. The route reads these trees and never writes into them.

Copy grounding is a **two-input** job. The first input is brand `voice.yaml` — how the copy sounds (voice-signature, tone-by-context, the terminology bank's preferred and banned vocabulary, the do/don't pairs). The second input is a **derived** messaging framework for what each block says. Marketing's pillar layer is thin — typically one content pillar plus its derivatives, not a ready-made per-page value-prop → pillars → proof-points map — so this route *derives* the page's messaging from the `pillar-cluster-architecture` session (the pillar and its chain-walk derivatives), the `conversion-hub` session (the page's conversion role), and the discovery `foundation.md` (the page's intent), rather than consuming a finished pillar map. **StoryBrand SB7** (Character → Problem → Guide → Plan → CTA → Success/Failure) is the default section skeleton the content stage may start from and push against; it is a pushable starting position, not a fixed template. The page's `sitemap.md` entry grounds the page's purpose, intent, and primary-CTA where a sitemap exists.

The re-read discipline is load-bearing and runs at runtime, not from a snapshot baked into this SKILL. Every sibling artefact and the sitemap are re-read live from disk at the moment the route runs, and the live file is authoritative over anything this SKILL or `context-consumption.md` paraphrases — the live file wins. When a phase surfaces sibling content to the user (a voice cue, a derived pillar or proof-point line, a discovery intent line), quote from the live file re-read at that moment, not from memory of an earlier read.

### Element 3 — Taste-Free, Zero-Layout Content Discipline

This is the load-bearing constraint that distinguishes this route from every route downstream of it, and the one most likely to be violated by a well-meaning runtime — so state it plainly. This route produces hierarchy-sorted content blocks with grounded copy and *nothing else*. Content and elements are sorted by hierarchy from top to bottom; the numbering carries the hierarchy, not a layout. Copy is grounded — drawn from the live brand voice and the derived per-page messaging — not placeholder lorem. This route's discipline is sharper than the taste-free discipline its predecessor content stage carried: it allows *zero* layout, not even a structural note such as a column count or a breakpoint grouping. Structural layout is entirely the `wireframe` route's job now; this route stops at the content boundary and hands the rendered layout exploration downstream. If the session starts reaching for how the page looks or how its blocks group, that is the exact failure this stage exists to prevent: name it, and hold the line. If it starts looking designed, stop.

### Element 4 — Content-Hierarchy Artefact Format

The artefact is a single file per page at `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md` — the altitude `pages/` folder under a target, sibling to `sections/` and `elements/` at other altitudes. There is one content hierarchy per page, refined in place across sessions — not versioned into `-v{n}` files. Its schema mirrors `.frameworks/frontend/templates/priority-guide.md` byte-for-byte; this route owns `priority-guide.md` going forward. Read the template live at Context Loading step 7 and mirror it — do not re-derive the shape from this prose. The file shape:

- **H1 title**: `# Priority Guide — {page}`. This route is the `content-hierarchy` stage; the artefact it produces is the *priority guide* — the same relationship the `sitemap` route's stage carries to its `sitemap.md` artefact. The filename written to disk is `content-hierarchy.md` (naming the stage); the H1 inside it mirrors the template's `# Priority Guide — {page}` verbatim (naming the artefact) rather than being re-titled to match the filename.
- **Opening `yaml` block** with `page` (the page id), `sitemap-ref` (the matching `page` id in `sitemap.md`, or a clearly-marked no-sitemap-entry value when none exists), and a `grounded-in` list naming the `voice.yaml` / `foundation.md` / marketing session artefacts this page's copy draws from.
- **Numbered content blocks**: `## 1. {Content block name}`, `## 2. {…}`, … each carrying the actual grounded copy for that block. The numbering IS the hierarchy — add or remove blocks freely; there is no fixed count.

The three cross-reference keys are load-bearing: `page` is the page id, it must equal `sitemap-ref`, and it must match the sitemap.md `page` id where one exists — it is what the `wireframe` route cites downstream. `grounded-in` names the voice/foundation/marketing artefacts the copy draws from. This is deliberately light Markdown plus a small YAML block — the numbering carries hierarchy — not a heavier structured schema. Do not re-open the artefact-weight question fr-1-3 already settled. Any divergence between this element and the live `priority-guide.md` is a finding; resolve it by aligning to the template, which is the canonical source.

This artefact is pure durable text with no rendered counterpart — unlike a pin, it carries no link key binding it to a rendered artefact, because it is the text-only stage that precedes any rendering. It does not carry an `altitude` scalar, a `variant-basis`, or any of the pin-schema fields; those are the concern of the pin schema the `design` route owns for rendered artefacts, and this route authors none of them.

**Interim directory-creation note.** The `pages/{page}/` directory this artefact lives in is not yet part of what `init` scaffolds for a target — that scaffolding rework is a later phase's scope. Until it lands, this route creates its own `pages/{page}/` directory under an existing target tree at Phase 3 close, exactly as a page-scoped mkdir-then-write; this is not a refusal case, only the Pre-init Refusal's missing-*target*-tree case is.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents — this SKILL is a main-thread facilitator, and everything it does happens in the conversation itself, not through delegated work. The three phase gates are required for re-entry — they are load-bearing rather than ceremonial, and they are what makes mid-session close-and-resume possible. Collapsing any gate into an autonomous transition would break Element 1's ability to pick up where the session left off.

Scope is one page's content hierarchy for one target per invocation — the page's content, sorted by hierarchy, and nothing else: no layout, no visual style, no altitude below the page.

Does not run `init`. When the target's state tree is absent, the route routes to Pre-init Refusal and stops; it does not scaffold the tree itself. Scaffolding is `init`'s job. A missing `pages/{page}/` directory inside an existing target tree is a different case the route handles itself at Phase 3 close (see Element 4's interim directory-creation note); a missing `sitemap.md` inside an existing target tree is likewise a soft degrade, not a refusal.

Writes only the single artefact file at `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md` (creating its containing `pages/{page}/` directory when absent, per Element 4). Reads — and never writes — the sibling `.context/{brand,marketing,discovery}/subjects/{subject}/` trees and the target's own `sitemap.md`. Every file outside the one content-hierarchy artefact is read-only from this route's perspective.

Does not commit its own artefact. The route writes `content-hierarchy.md` and leaves the commit to the user, who is present in the main-thread session — this keeps the route's git footprint minimal and puts the commit decision with the human who authored the session alongside it.

## What This Route Does NOT Do

Does not author colour, type, component styling, spacing, or any layout — not even a structural note. The taste-free, zero-layout boundary is this route's whole reason to exist; every visual or structural decision is downstream work.

Does not author the sitemap, layout, rendered variants, or library pins. Those are the `sitemap`, `wireframe`, `design`, and `library` routes' work; this route reads the sitemap and stops at the page's sorted content those downstream routes descend from.

Does not render anything or touch any rendered output. This route produces a single Markdown artefact of sorted, grounded copy — it neither serves nor writes any render surface, and it authors nothing a downstream route would need to build or preview.

Does not author anything below the page altitude. No sections, no elements — this route works at exactly one altitude, the page, for exactly one page per invocation.

Does not modify anything under `.claude/` or `.frameworks/`. The route runs entirely within `.context/frontend/` for its single write, and reads the sibling `.context/` trees and the `.frameworks/frontend/` references and templates without altering them.

Does not invoke any other skill or auto-dispatch to a sibling route. Once the content hierarchy is written, the route returns control to the user; it does not chain into `wireframe`, `design`, or any other route — the move downstream is a separate, user-initiated session, consistent with the pipeline's non-enforced, bidirectional movement.

Does not run project tooling, tests, or linters of any kind. This route is a conversational facilitator, not an executor of project-level tooling — there is no build, no test run, and no lint pass in its lifecycle.

Does not write into the sibling `.context/{brand,marketing,discovery}/` trees, and does not propose token or voice changes back to them from here — the soft feedback loop back into brand is a deferred, separate concern, out of scope for a content-hierarchy session.
