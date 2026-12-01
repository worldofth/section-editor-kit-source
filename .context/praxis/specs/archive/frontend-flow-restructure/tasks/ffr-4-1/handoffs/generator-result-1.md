# Generator Result — ffr-4-1

## What was implemented

Authored a new praxis route SKILL, `.frameworks/frontend/routes/content-hierarchy/SKILL.md`, extracting the content half of the existing `wireframe` route into a standalone, text-only, page-only route, and registered it in `.frameworks/frontend/routes.md`.

The new route is the sole text-only stage of the restructured three-stage pipeline (`content-hierarchy` → `wireframe` → `design`). It sorts grounded copy by hierarchy, top to bottom, for one page of one target, with zero colour, type, layout, or component decisions of any kind — including zero layout notes, which is a sharper cut than the wireframe route's former content stage allowed (that stage permitted structural layout notes in its second phase; this route allows none at all, in either of its phases). The SKILL was authored freshly against the sibling conventions rather than copied-and-trimmed from `wireframe/SKILL.md`: its prose is scoped entirely to this route's single job, mirroring `sitemap/SKILL.md`'s overall conversational shape (Philosophy/Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, the Four-Element Contract, Boundaries, What This Route Does NOT Do) while lifting the content-stage substance — sibling-context ingestion, derived messaging, the taste-free discipline, and the priority-guide artefact schema — from `wireframe/SKILL.md`'s Phase 2, Element 2, Element 3, and the priority-guide half of its Element 4.

The route runs exactly three phases (stated plainly in the Phase-Gated Session Flow's opening paragraph): Phase 1 — Page Load and Re-entry Check; Phase 2 — Content-Hierarchy Stage (taste-free, zero-layout); Phase 3 — Artefact Close. There is deliberately no fourth, layout phase — that omission is the entire point of the extraction, and the SKILL says so explicitly rather than leaving it to inference.

## Write-path decision and the pre-Phase-7 `pages/{page}/` handling

The route writes exactly one artefact per page: `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md` — the altitude `pages/` folder from the composition model, distinct from the current wireframe route's flat `wireframes/{page}.md` shape. Because `init` does not yet scaffold `pages/{page}/` (that rework is Phase 7's scope), the SKILL documents at Phase 3 close and in Element 4's "Interim directory-creation note" that the route creates its own `pages/{page}/` directory under an *existing* target tree as a page-scoped mkdir-then-write. This is explicitly distinguished from the Pre-init Refusal, which fires only when the *target* tree itself (`.context/frontend/subjects/{subject}/targets/{target}/`) is absent — a missing `pages/{page}/` inside an existing target tree is a non-fatal, route-handled case, not a refusal. The distinction is stated in three places for redundancy against partial reads: Context Loading step 3, the Pre-init Refusal section's opening paragraph, and the Boundaries section.

The artefact is documented as pure durable text with no rendered counterpart — no link key, no `render-link`, no pin-schema fields (`altitude` scalar, `variant-basis`, etc.) — because it is the pre-rendering stage; those are the design route's pin-schema concerns, and this route authors no pins.

## routes.md registration

Two edits, both required by the task:

1. **Planning entry.** Added a `### [content-hierarchy](routes/content-hierarchy/SKILL.md)` entry between the `sitemap` and `wireframe` entries (lines 23–25 of the updated file) so the catalogue reads in pipeline order. It mirrors the sibling entries' shape: a markdown-link H3, one description paragraph of comparable length, a "This is a conversational route: …" sentence, and trigger phrases.
2. **Status count.** Changed "All five routes … are shipped" / "`sitemap` and `wireframe` (planning)" to "All six routes … are shipped" / "`sitemap`, `content-hierarchy`, and `wireframe` (planning)" (line 9). Verified against the actual route directories (`ls .frameworks/frontend/routes/` showed `design`, `init`, `library`, `sitemap`, `wireframe` before this task — five — plus the newly created `content-hierarchy` — six), not against the prior heading's number.

Per the task's explicit instruction, the `wireframe` catalogue entry itself was **not** reworded — it still describes a "taste-free Priority-Guide content stage … before fanning out layout," which content-hierarchy now owns. This is a deliberate, tracked interim overlap; see Coordination notes below.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/content-hierarchy/SKILL.md` — new route SKILL (created).
- `/data/projects/wp-component-editor/.frameworks/frontend/routes.md` — added the Planning entry between `sitemap` and `wireframe`; reconciled the `## Status` line from "five" to "six" routes and updated the planning-group list.

No other files were touched. `git status --short` at close shows exactly:

```
 M .frameworks/frontend/routes.md
?? .frameworks/frontend/routes/content-hierarchy/
```

## Deviations

Per the task prompt, three concrete structural decisions were pre-approved planner divergences deferred to this task's authoring judgement, recorded here as `pre_approved: true, budget_counted: false`:

1. **Phase structure** — authoring exactly three phases (Page Load and Re-entry Check / Content-Hierarchy Stage / Artefact Close), one fewer than wireframe's four, with the omitted fourth (layout) phase named explicitly as the deliberate cut. `pre_approved: true, budget_counted: false`.
2. **Artefact-naming reconciliation** — resolving the route-name-vs-artefact-name question by keeping the written file `content-hierarchy.md` while mirroring the template's `# Priority Guide — {page}` H1 verbatim, with one clarifying sentence in Element 4 naming the stage/artefact relationship (mirroring the `sitemap` route's stage-vs-`sitemap.md`-artefact relationship). `pre_approved: true, budget_counted: false`.
3. **Altitude write-path settlement** — writing to `pages/{page}/content-hierarchy.md` (not a flat `content-hierarchy/{page}.md` or similar) and having the route create its own `pages/{page}/` directory ad hoc pending Phase 7's `init` rework, rather than refusing or blocking on the directory's absence. `pre_approved: true, budget_counted: false`.

No further runtime departures occurred beyond these three pre-approved decisions — the task prompt's remaining instructions (write path, boundaries, frontmatter fields, negative-assertion-grep discipline, coordination notes) were followed as specified. No `budget_counted: true` deviations.

## Coordination notes

Three forward obligations, as named in the task prompt, surfaced here so the documentation step can emit `COORDINATION-NOTE (open):` lines for them:

1. **[ffr-4-1] → ffr-7-1 (Phase 7):** `init` must scaffold the altitude structure (`pages/` / `sections/` / `elements/` under a target, pages carrying `wireframes/` and `design/`) so the `pages/{page}/` directory content-hierarchy writes into is scaffolded by `init` rather than created ad hoc by the route. Deferred: the `init` rework is Phase 7's scope; content-hierarchy creates its own `pages/{page}/` dir in the interim, documented in `content-hierarchy/SKILL.md`'s Phase 3 and Element 4 ("Interim directory-creation note").
2. **[ffr-4-1] → ffr-5-1 (Phase 5):** the `wireframe` catalogue entry in `routes.md` still describes a "taste-free Priority-Guide content stage" that content-hierarchy now owns. ffr-5-1's wireframe rewrite must reword that entry to the render-only scope. Deferred: rewording the wireframe entry belongs to the Phase-5 wireframe rewrite, not this additive registration — left verbatim in this task per explicit instruction.
3. **[ffr-4-1] → ffr-5-1 (Phase 5):** the `priority-guide.md` template's footer comment still points content decisions to the `page-scaffold.md` template, which ffr-5-1 retires. When `page-scaffold.md` is retired, that footer reference dangles and must be updated. Deferred: `page-scaffold.md` is still a live file until Phase 5, so the footer is not yet stale — premature to edit now. ffr-4-1 mirrors only the template's schema and does not edit the template; the retiring phase owns the footer cleanup. Note that content-hierarchy is the going-forward owner of `priority-guide.md` (stated in `content-hierarchy/SKILL.md` Element 4), so if Phase 5 does not absorb the footer cleanup, the owner (content-hierarchy, i.e. this route's future maintenance) must.

## Lessons applied

The task's `lessons` array is empty — no lessons were prescribed for this task. Two universal disciplines were genuinely load-bearing regardless:

- **`conversational-vs-autonomous`** — content-hierarchy is authored as a conversational route: every facilitation instruction (phase gates, re-entry probing, sibling-context grounding, taste-free discipline) lives directly in the SKILL prose as instructions for a future single-voice facilitator, not as an autonomous subagent-dispatching pipeline. The SKILL's Boundaries section states explicitly that it spawns no sub-agents and runs entirely in the main conversation thread (`.frameworks/frontend/routes/content-hierarchy/SKILL.md` lines 141–142). I did not build any dispatch or delegation logic into the route.
- **`spec-assumption-verification`** (two-level, template-author-embeds-runtime-reverification sub-pattern) — at authoring time I verified every sibling convention and path against the live source files rather than trusting the task prompt's paraphrase: read `wireframe/SKILL.md`, `sitemap/SKILL.md`, `priority-guide.md`, `composition-model.md`, `context-consumption.md`, `communication-style.md`, `init/SKILL.md`, and `routes.md` in full before drafting, and confirmed the "five routes" baseline via `ls .frameworks/frontend/routes/` rather than trusting the routes.md heading. At the second level, the new SKILL embeds the same runtime re-read instruction its siblings carry ("Runtime re-read — the live file wins" in Context Loading, and per-element re-read pointers in Elements 2 and 4) so its own future runtime re-verifies the live templates and sibling trees rather than trusting a frozen snapshot baked in at authoring time.

## Acceptance Reasoning

Grepped after writing both files (`rg -n` against `.frameworks/frontend/routes/content-hierarchy/SKILL.md` unless noted):

- **Text-only + page-only boundary statements**: frontmatter `description` line 3 ("strictly text-only and page-only stage"); Philosophy paragraph line 22 ("This route holds the sharpest boundary in the pipeline: **text-only and page-only**. Text-only means … no layout notes at all …. Page-only means the route works one page at a time …"); Element 4's rendered-counterpart disclaimer line 134.
- **Non-enforced bidirectional-movement statement**: frontmatter `description` line 3; Philosophy paragraph line 18 ("Movement between the pipeline's three stages … is **non-enforced and bidirectional** …"); Boundaries/What-This-Route-Does-NOT-Do line 162.
- **Artefact-format element mirroring `priority-guide.md`**: Context Loading step 7, line 38; Element 4's opening line, line 126 ("Its schema mirrors `.frameworks/frontend/templates/priority-guide.md` byte-for-byte"); the divergence-resolution sentence, line 132.
- **Pre-init refusal**: Context Loading step 3, line 34; the dedicated `## Pre-init Refusal` section, line 43 onward, including the explicit missing-target-tree-vs-missing-pages-dir distinction (line 45) and the Boundaries restatement (line 144).
- **Three-phase count stated plainly**: line 71 ("The session runs in exactly **three** phases — deliberately one fewer than the route it descends from …"); phase headings at lines 73, 81, 89.
- **routes.md Planning entry and reconciled Status count**: `routes.md` line 9 ("All six routes … `sitemap`, `content-hierarchy`, and `wireframe` (planning)"); the new entry at line 23 (`### [content-hierarchy](routes/content-hierarchy/SKILL.md)`), placed between `sitemap` (line 19) and `wireframe` (line 27).
- **`wireframe/SKILL.md` and `priority-guide.md` untouched**: `git status --short` at close shows only `M .frameworks/frontend/routes.md` and `?? .frameworks/frontend/routes/content-hierarchy/` — no entry for `wireframe/SKILL.md` or `templates/priority-guide.md`, confirming both are byte-identical to their pre-task state.
- **Negative-assertion-grep collision avoidance**: `rg -ni 'wordpress|npm run|\bmake\b|playground|wp-component-editor|\bsek\b|section editor kit|astro|\bphp\b|\.tsx|\.ts\b'` against the new SKILL file returned exactly one hit — the ordinary verb "make" inside "the phase gates make that re-entry clean" (line 14), a false-positive match of `\bmake\b`'s scan pattern against ordinary English usage, not the banned `make`-the-build-tool invocation. No genuine project-tooling or project-identity token appears anywhere in the new file.
