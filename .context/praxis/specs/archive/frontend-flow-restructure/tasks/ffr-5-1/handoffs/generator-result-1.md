# Generator Result — ffr-5-1: Rewrite the `wireframe` route SKILL (rendered, neutral-token, Astro)

## What was implemented

A wholesale rewrite of `.frameworks/frontend/routes/wireframe/SKILL.md`, turning the route from a
text-only two-stage (Priority-Guide content stage → layout-variant stage) route into a **render** route:
it now fans out cheap, divergent, **neutral-token grayscale layout variants** into the Astro playground,
reusing the `design` route's playground-drive + `agent-browser` mechanics **minus** the design-only
apparatus (detector floor, motion pass, expressive-budget direction-contract, adversarial pre-read). Plus
four ancillary changes: the SKILL frontmatter `description` was rewritten (authorised override), the
retired `page-scaffold.md` template was deleted, the `priority-guide.md` footer was repointed off the
deleted template, and the `wireframe` catalogue entry in `routes.md` was reworded to the render-only
scope. A live `agent-browser` render road-test proved a grayscale variant renders deterministically; it is
recorded verbatim in `handoffs/validation-evidence.md`.

The rewritten SKILL follows the frontend route house style (Philosophy and Lifecycle Role / Context
Loading on Startup / Pre-init Refusal / Phase-Gated Session Flow / Four-Element Contract / Boundaries /
What This Route Does NOT Do), matching the `design` and `content-hierarchy` sibling SKILLs.

### How the render mechanics were adapted from `design`, and what was omitted

- **Reused (adapted):** the playground-drive + visual-review shape — serve via the render scripts
  (`design:build` / `design:preview` / `design:dev` / `design:nav`), navigate by **direct URL**
  (`http://localhost:5173/{target}/{page}/{variant}.html`) after `agent-browser set viewport 1280 800`,
  screenshot, and rest on the `determinism.css` byte-identical-capture envelope. Authored to the Astro
  static subset from `composition-model.md` (plain `class`, real `<slot>`, no
  `className`/`class:list`/`{expr}`/`client:*`; `build.format: 'file'` direct-URL mapping; the
  `_`-prefix routing caveat). Phase 3 is the `agent-browser` render review, mirroring the design route's
  Phase 3 visual-gate loop shape.
- **Omitted, each named explicitly as design-only** (in Philosophy, in Phase 2, and in Element 3, so a
  future runtime cannot reintroduce them): the **detector floor** (`scripts/design-floor.mjs`), the
  **motion-measurement pass** (`scripts/design-motion.mjs`), the **expressive-budget direction-contract**,
  and the **fresh-context adversarial pre-read** dispatch. A wireframe spends no expressive budget, so it
  grades nothing — the review is the human looking at rendered neutral structure.
- **Consumer contract served:** the design route reads its wireframe input at its Context Loading step 5
  and Element 2; that contract is the reason wireframe renders + writes loose layout ideas the design
  route can descend from. (Design's current SKILL still names the *old* flat `wireframes/{page}.md` path
  and "page-scaffold sections" — that mismatch is Phase 6's rework, carried as a coordination note below.)

### Neutral-token = restrained-every-axis wiring (keyed to the live `design-contract.md`)

The grayscale is defined as **the `restrained` level of every expressive axis** read live from
`.context/frontend/subjects/{subject}/design-contract.md` (`budget-axes:` frontmatter + `## Expressive-budget
axes` body). The SKILL instructs its runtime to re-read the live contract for the current axis names and
their leveled vocabulary rather than hardcoding the axis list (Context Loading step 10; Element 3; the
Philosophy "Neutral tokens =" paragraph). The live contract confirms five axes — `color-strategy`,
`typographic-expression`, `depth-materiality`, `motion`, `delight` — each with `[restrained, considered,
maxed]`; `restrained` `color-strategy` is "Neutral and on-surface tokens only … no primary/secondary/
tertiary family plays a compositional role," which is the grayscale floor the road-test exercised.

### Write-path decision and pre-Phase-7 ad-hoc directory handling

- **Durable half (light, loose):** the SKILL pins the FOLDER as `pages/{page}/wireframes/` (and
  `sections/{section}/wireframes/` at section altitude) under `.context/`, and settles the durable-notes
  shape as **a single loose notes record per page** capturing what each rendered variant explored — not a
  heavy structured schema, and not one file per variant. This is the pre-approved latitude the prompt
  granted; the load-bearing pin is the folder, which is fixed. (See Deviations.)
- **Rendered half:** the grayscale `.astro` variants build into the Astro tree at
  `playground/src/pages/{target}/{page}/{variant}.astro`. The two halves are bound by naming the rendered
  paths in the notes — the informal link the two-tree split (`composition-model.md`) calls a link key,
  described conceptually, never as a frozen field.
- **Pre-Phase-7 reality:** because `init` does not yet scaffold the `pages/`/`sections/` altitude, the
  route creates its own `pages/{page}/wireframes/` (or `sections/{section}/wireframes/`) directory ad hoc
  at Phase 4 close under an existing target tree, mirroring how `content-hierarchy` handles the same
  pre-Phase-7 gap. Pre-init Refusal still fires only when the *target* tree itself is absent (Context
  Loading step 3 / Pre-init Refusal / Element 4 interim note).

### Frontmatter rewrite (authorised override)

`praxis-route-update.md` forbids frontmatter changes; this task overrode that because the route's nature
changed. Preserved: `name: wireframe`, `argument-hint: <target> <page>`, `user-invocable: true`,
`model: opus`, `effort: max` (kept — the render facilitation is judgement-deep, matching design's
opus/max; no change warranted). Rewritten: the `description` and its trigger phrases.

- **Old description (excerpt):** "Wireframe a single page for one build target in two taste-free stages —
  a Priority-Guide content stage that sorts grounded copy and elements by hierarchy … then a
  layout/grouping-variant stage … writes one `wireframes/{page}.md`." **Old triggers:** "wireframe a
  page", "run the priority-guide content stage", "lay out a page", "wireframe {page}", "/frontend
  wireframe".
- **New description (excerpt):** "Render cheap, divergent, neutral-token grayscale layout variants for a
  single page (or a section of it) … into the Astro playground … Reads the page's settled
  content-hierarchy.md as a soft input … writes loose layout ideas into the altitude wireframes/ folder
  and renders grayscale .astro variants … This is the second stage of the three-stage content-hierarchy →
  wireframe → design pipeline; movement between the three stages is non-enforced and bidirectional."
  **New triggers:** "wireframe a page", "render layout variants", "explore the page layout", "lay out a
  page", "grayscale wireframe", "wireframe {page}", "/frontend wireframe". The content-stage triggers
  ("run the priority-guide content stage") were dropped — those are content-hierarchy's now.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/wireframe/SKILL.md` — **wholesale
  rewrite.** New render-based route (frontmatter description + triggers rewritten; Philosophy naming the
  three-stage pipeline, the non-enforced bidirectional loop, the infra-driving positive statement, the
  deterministic-dispatch-vs-dynamic-execution split, neutral=restrained-every-axis, and the four omitted
  design-only apparatus pieces; Context Loading with the deterministic arg-resolution step and the
  live-Astro-tree + live-design-contract two-level re-read; Pre-init Refusal; four phases —
  Load/Re-entry, Grayscale Fan-out, agent-browser Render Review, Artefact Close — each with a verbatim
  praxis gate sentence; four Elements; Boundaries; What This Route Does NOT Do).
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/page-scaffold.md` — **deleted**
  (textual-layout role superseded by rendered grayscale variants; plain file deletion, orchestrator
  commits).
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/priority-guide.md` — **footer
  comment only** repointed: the dangling "belong to `page-scaffold.md` and the `design` route's variants"
  now reads "layout exploration belongs to the `wireframe` route's rendered grayscale variants downstream,
  and colour, type, and component styling to the `design` route's variants past that." Rest of the file
  (content-hierarchy's) untouched.
- `/data/projects/wp-component-editor/.frameworks/frontend/routes.md` — the `wireframe` catalogue entry
  under `## Planning` reworded to the render-only scope (sibling entry shape). `## Status` count NOT
  changed (still "six routes"); no other route entry touched.
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-flow-restructure/tasks/ffr-5-1/handoffs/validation-evidence.md`
  — verbatim road-test record (+ `handoffs/screenshots/wire-a.png`, `det-1.png`, `det-2.png`).

## Deviations

The following are **pre-approved design decisions** the prompt explicitly delegated (pre_approved: true;
budget-counted: false):

1. **Frontmatter rewrite (authorised override of `praxis-route-update.md`'s no-frontmatter rule).** Applied
   because the route's nature changed from text-only to render. Description + trigger phrases rewritten;
   `name` / `argument-hint` / `user-invocable` / `model` / `effort` preserved (old-vs-new recorded above).
2. **Reuse-vs-lighter Astro conventions → LIGHTER.** Resolved against the live composition model and the
   live Astro tree. The design route's *current* SKILL still describes the pre-Astro **flat** playground
   model (`playground/{target}/{page}/{variant}.html` + `<link rel="stylesheet">`), which is stale versus
   the live build-then-serve Astro tree (`src/pages/**/*.astro` → `dist/**/*.html`). Rather than mirror
   design's stale prose, the wireframe route binds to the **live Astro tree** per `composition-model.md`
   and the on-disk `placeholder-variant.astro` pattern, and authors a **lighter** variant: standalone
   grayscale `.astro` pages in the static subset (import `playground.css`, plain `class`, real `<slot>`
   where a component is composed), omitting the pin/graph/named-slot **composition** apparatus and all
   expressive machinery. A wireframe variant is a neutral standalone render, not a pinned graph node.
3. **Write path.** Durable notes under the altitude `pages/{page}/wireframes/` folder (folder pinned;
   notes shape settled as a single loose per-page notes record — the pre-approved latitude); rendered
   `.astro` under `playground/src/pages/{target}/{page}/`; two-tree binding described conceptually.
4. **page-scaffold.md retirement.** Deleted the template; its textual-layout role is superseded by
   rendered grayscale variants.
5. **Durable-notes shape.** Settled as loose, light per-page notes (one notes record naming what each
   rendered variant explored), not a per-variant idea-file set and not a structured schema — matching the
   route's cheap-and-divergent nature.

No unapproved deviations.

## Coordination notes

Deleting `page-scaffold.md` and shifting wireframe's output path leaves references in two files that later
phases own. Per the prompt, these are **NOT** fixed in scope — recorded here as open coordination notes:

- **`-> ffr-6-1` (Phase 6, design rework):** `design/SKILL.md` still consumes "page-scaffold sections the
  wireframe route settled" as its input contract (description; Philosophy line 14; Context Loading step 5,
  line 32; Phase 1, line 75; Element 1 routing, line 127; Element 2 grounding, line 137; Pre-init Refusal
  line 42; Boundaries lines 178/180) **and** reads the flat `wireframes/{page}.md` path (same lines) —
  both change. Wireframe now renders grayscale `.astro` variants and writes loose notes under
  `pages/{page}/wireframes/`, producing no page-scaffold text sections and no flat `wireframes/{page}.md`.
  Phase 6 reworks design to consume the rendered wireframe variants and the new altitude path.
  (Verbatim line references captured at HEAD by `rg -n` over `design/SKILL.md`.)
- **`-> ffr-7-1` (Phase 7, init rework):** `init/SKILL.md` lists `page-scaffold.md` among the
  design-artefact templates it does not seed, in two locations — line 18 and line 460. Phase 7 removes
  `page-scaffold.md` from those lists when it reworks init for the altitude structure. (The standing
  `init/SKILL.md` DRIFT-GUARD playground-infra-mirror note, origin `[ffr-1-1]`, Phase 7 / ffr-7-1, is
  untouched by this task and stays carried forward.)

## Acceptance Reasoning

**1. The rewritten SKILL's sections + render-mechanic adaptation.** All seven house-style H2 sections are
present at (verified by `rg -n`): `## Philosophy and Lifecycle Role` (L12), `## Context Loading on
Startup` (L32), `## Pre-init Refusal` (L50), `## Phase-Gated Session Flow` (L76), `## The Four-Element
Contract` (L116), `## Boundaries` (L151), `## What This Route Does NOT Do` (L163). The four Elements are
present: Element 1 Re-entry Detection (L120), Element 2 Content + Sibling-Context Ingestion and Runtime
Re-read (L131), Element 3 Neutral-Token Grayscale Render Discipline (L137), Element 4 Wireframe Artefact
Format (L143). Four phases each close with the verbatim praxis gate sentence "Wait for user to explicitly
approve moving forward" — `rg -c` returns **4**. The four omitted design-only apparatus pieces are named
explicitly in Philosophy (L26), Phase 2 (L96), and Element 3 (L137-block) — floor, motion pass,
direction-contract budget-profile, adversarial pre-read — each tagged design-only.

**2. Frontmatter rewrite.** `name: wireframe`, `argument-hint: <target> <page>`, `user-invocable: true`,
`model: opus`, `effort: max` preserved (confirmed by reading the frontmatter block, lines 1-9). Old-vs-new
description and trigger phrases enumerated above in "Frontmatter rewrite".

**3. Deleted page-scaffold.md + priority-guide footer fix + routes.md reword — scope-containment.**
`git status --short` over `.frameworks/ playground/ scripts/ src/ package.json` shows EXACTLY four
changed files and nothing else:
```
 M .frameworks/frontend/routes.md
 M .frameworks/frontend/routes/wireframe/SKILL.md
 D .frameworks/frontend/templates/page-scaffold.md
 M .frameworks/frontend/templates/priority-guide.md
```
`ls .frameworks/frontend/templates/page-scaffold.md` → "No such file or directory" (deleted). The
priority-guide edit touched only the footer `<!-- ... -->` block (the rest is content-hierarchy's,
verbatim). The routes.md edit touched only the `wireframe` entry; `rg -n "six routes"` still returns the
unchanged `## Status` line 9.

**4. Neutral-token = restrained-every-axis wiring keyed to live `design-contract.md`.** Context Loading
step 10 instructs re-reading `design-contract.md`'s `budget-axes:` + `## Expressive-budget axes` for the
current axis names/levels; Element 3 and the Philosophy paragraph define neutral as the `restrained` level
of every axis and forbid hardcoding the axis list. The live contract confirms five axes each with
`[restrained, considered, maxed]`. The road-test empirically exercised the grayscale floor
(`sekPrimaryTokenDefined: false`, `nonGrayCount: 0`).

**5. The two coordination notes** are recorded above with `-> ffr-6-1` / `-> ffr-7-1` targets and verbatim
line references at HEAD.

**6. No pin-field schema restated (cross-source parity guard).** `rg -n` over the SKILL for
`variant-basis|budget-profile|child-references|render-link|interactivity-flags|provenance|meta.yaml`
returns only design-attributed **negations**: `budget-profile` appears at L26 and L96 naming the
**design** direction-contract as design-only (what wireframe does NOT declare); `meta.yaml` appears at
L147 and L167 as "writes no `meta.yaml` … the `design` route's to write and the `library` route's to
read." No frozen pin-field list, no `render-link`/`variant-basis`/`child-references`/`interactivity-flags`/
`provenance` enumeration — the pin's metadata/reference-graph/link-binding are named descriptively and
attributed to design/library, pointing at `composition-model.md`. This route is not a schema source.

**7. Path-reference preflight.** Every path the SKILL names in a reading list was confirmed present:
`init/SKILL.md`, `context-consumption.md`, `composition-model.md`, `communication-style.md`,
`design-contract.md`, `playground/astro.config.mjs`, `playground/playground.css`,
`playground/determinism.css`, `scripts/generate-playground-nav.mjs`,
`playground/src/pages/website/placeholder-page/placeholder-variant.astro`,
`playground/src/components/PlaceholderCard.astro` — all `OK` in the preflight loop.

**8. Browser road-test outcome.** Serve + listen ✓ (HTTP 200), direct-URL nav ✓ (not a scrape), grayscale
render ✓ (`nonGrayCount 0`, no `--sek-primary` resolved), determinism ✓ (md5 `4112aa35…` equal across two
captures), cleanup ✓ (`ls` errors on both trees; port probe → connection refused; `git status` clean).
Full verbatim record in `handoffs/validation-evidence.md`.

## Lessons applied

- **`conversational-skill-validation-discipline` (weight 4):** the SKILL is a main-thread conversational
  facilitation; its `[browser]` behavioural validation ran **main-thread in this generator's own context
  with no nested subagent dispatch** — no `Agent`/`Task` call appears in `validation-evidence.md`. The
  road-test record captures the SKILL's core render behaviour verbatim from the shell/tool output.
- **`deterministic-dispatch-vs-dynamic-execution` (weight 3):** the SKILL keeps the two surfaces distinct
  — the deterministic dispatch (`/frontend wireframe {target} {page}` → route file by name; positional
  arg resolution) is a Context-Loading step; the render facilitation that follows is the dynamic
  execution. The prose states this split explicitly (Philosophy + Context Loading step 1).
- **`cross-source-schema-parity` (weight 5):** applied as the parity **guard** — the rewrite restates NO
  pin-field schema; any pin field named is attributed to design/library and points at
  `composition-model.md`, never a frozen list (see Acceptance Reasoning §6). The SKILL is deliberately not
  a seventh schema source.
- **`handoff-runtime-read` (weight 5):** read the current on-disk state of every live source before
  drafting (design/content-hierarchy/init SKILLs, composition-model, design-contract, priority-guide,
  page-scaffold, routes.md, the live Astro tree + scripts) rather than trusting the prompt's paraphrase;
  the reuse-vs-lighter decision turned on the live design SKILL still describing the stale flat model.
- **`spec-assumption-verification` (weight 3, template-author-embeds-runtime-reverification sub-pattern):**
  verified the axis names against the live `design-contract.md` at authoring time AND embedded a runtime
  re-read instruction in the SKILL (Context Loading step 10 + the two-level closing note) so future runs
  re-check the live tree and the live contract rather than trusting this authoring snapshot.
