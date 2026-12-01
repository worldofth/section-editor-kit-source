# Session 13 - 2026-08-18T12:00:00Z DEVIATION SESSION

### Task: ffr-4-1 - Author the new content-hierarchy route SKILL and register it in routes.md
**Status**: passed
**Complexity**: 4hr -> actual: 4hr (on estimate)

### What was done

Authored a new praxis route SKILL, `.frameworks/frontend/routes/content-hierarchy/SKILL.md`, extracting the content half of the existing `wireframe` route into a standalone, text-only, page-only route. The new route is the sole text-only stage of the restructured three-stage pipeline (content-hierarchy → wireframe → design).

Registered the new route in `.frameworks/frontend/routes.md` with two edits: (1) Added a Planning entry between the sitemap and wireframe entries with markdown-link H3, one description paragraph, and trigger phrases; (2) updated the Status line from "All five routes" to "All six routes" with updated planning-group list.

Files changed:
- `.frameworks/frontend/routes/content-hierarchy/SKILL.md` — new route SKILL (created, ~175 lines)
- `.frameworks/frontend/routes.md` — added Planning entry and reconciled Status count (5 insertions, 1 deletion)

Confirmed via git status and evaluator results: exactly the two declared deliverables modified, no scope drift.

### Deviations from Plan

**Expected approach:**
The plan deferred three structural decisions to this task's authoring judgement: the exact phase structure (how many phases the content-hierarchy route would carry), the artefact-naming reconciliation (whether the route-name and artefact-name would align), and the altitude write-path settlement (which folder structure the route would write to before Phase 7's init rework).

**Reality required:**
The generator authored all three decisions during implementation, settling them based on requirements and sibling conventions:

1. **Phase structure**: Content-hierarchy runs exactly three phases (Page Load and Re-entry Check / Content-Hierarchy Stage / Artefact Close) — deliberately one fewer than wireframe's four, with the omitted fourth (layout) phase named explicitly as the deliberate cut. This is the right structure because this route holds no layout phase at all, and the explicit omission guards against future misunderstanding.

2. **Artefact-naming reconciliation**: The written file is `content-hierarchy.md` (route-name-aligned) and the SKILL's frontmatter `description` mirrors the template's `# Priority Guide — {page}` H1 verbatim, with one clarifying sentence in Element 4 naming the stage/artefact relationship. This mirrors the `sitemap` route's stage-vs-`sitemap.md`-artefact relationship.

3. **Altitude write-path settlement**: The route writes to `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md` (the altitude `pages/` folder from the composition model) and creates its own `pages/{page}/` directory ad hoc pending Phase 7's `init` rework, rather than refusing or using a flat `content-hierarchy/{page}.md` shape.

**Why the deviation:**
These decisions were pre-approved planner divergences, deferred because they required understanding the exact sibling conventions and composition model shape before they could be locked. The plan explicitly anticipated this: the task prompt named all three as "pre-approved planner divergences settled at task-creation time by the human." The generator made these decisions during implementation by applying the requirements directly (text-only/page-only mandate, one-artefact-per-page contract, altitude-folder shape from composition-model) and mirroring sibling conventions (wiref frame's Phase 2 content-stage substance, sitemap's overall conversational structure, priority-guide's schema).

**What assumption was wrong:**
No assumption was wrong — the plan correctly anticipated that the phase structure, artefact naming, and write-path would need to be settled by the task's author based on concrete knowledge of sibling patterns.

**What this teaches us:**
Deferred design decisions (settling structural questions during implementation rather than up-front) work well when the deferral is bounded (these three specific questions only), explicit (named in the plan), and scoped to a load-bearing author (a task prompt that says "author this route, settling these three design questions as you go"). The three decisions here are now locked and documented, and all three are sound technical choices based on the composition model and sibling parity.

**Impact on remaining tasks:**
- **Phase 5 (ffr-5-1)** must reword the `wireframe` catalogue entry in `routes.md` to reflect that content-hierarchy now owns the taste-free priority-guide content stage. This is deferred because rewriting the wireframe route's scope is ffr-5-1's own job.
- **Phase 7 (ffr-7-1)** must scaffold the altitude structure (`pages/` / `sections/` / `elements/` under a target) in the `init` route so that content-hierarchy's interim ad-hoc `pages/{page}/` directory-creation is replaced by proper scaffolding.
- **Phase 5 (ffr-5-1)** must also address the `priority-guide.md` template footer comment that still references `page-scaffold.md` (which ffr-5-1 retires). The footer should be cleaned up when that template is retired. For now the footer is not stale because page-scaffold.md is still live; it will become stale in Phase 5.

### Disposition Shifts

**Reinforced patterns:**
- **Deferred-but-bounded design decisions work well**: The plan's choice to defer the three decisions (phase structure, artefact naming, write-path) rather than over-specifying them in advance was correct. The generator authored all three by applying requirements + sibling parity, producing sound technical choices that are now locked.
- **Conversational routes are the right abstraction for facilitator-driven work**: The content-hierarchy route is authored as a conversational route (every facilitation instruction lives directly in SKILL prose, no autonomous subagent dispatch). This mirrors sitemap and wireframe, and is the correct pattern for routes that guide a human facilitator through a multi-phase session.
- **Text-only/page-only boundaries are sharper and clearer than mixed concerns**: Content-hierarchy enforces a zero-layout boundary more tightly than wireframe's old content stage allowed (which permitted structural layout notes in Phase 2). The sharp boundary guards the stage's focus and prevents scope creep.

**Challenged patterns:**
- No challenged patterns — the deviations reinforced rather than challenged existing assumptions.

**New patterns emerged:**
- **Altitude write-path handling before full scaffold**: Content-hierarchy writes to the altitude `pages/` folder even though `init` does not yet scaffold the full `pages/` structure. The route creates its own `pages/{page}/` directory on demand, documented as an interim measure pending Phase 7. This pattern (route-level directory creation pending full framework support) is reusable for other routes that write to altitude folders before those folders are scaffolded by init.

### Coordination Notes

Three forward obligations, emitted as greppable COORDINATION-NOTE lines for tracking:

```
COORDINATION-NOTE (open): [ffr-4-1] .frameworks/frontend/routes/init/SKILL.md — init does not scaffold the pages/sections/elements altitude structure that content-hierarchy writes into; the route creates its own pages/{page}/ dir in the interim (deferred: the init altitude-scaffold rework is Phase 7 / ffr-7-1's scope) → RESOLVED: closed by ffr-7-1 (init/SKILL.md now scaffolds the pages/sections/elements altitude collection folders — session-020.md deviation #5) — see progress/session-020.md and session-021.md. [Retroactive traceability back-pointer added by ffr-review-full.]

COORDINATION-NOTE (closed: phase-5-review): [ffr-4-1] .frameworks/frontend/routes.md — the wireframe catalogue entry still describes a taste-free Priority-Guide content stage that content-hierarchy now owns (deferred: rewording the wireframe entry belongs to the Phase-5 wireframe rewrite / ffr-5-1)

COORDINATION-NOTE (closed: phase-5-review): [ffr-4-1] .frameworks/frontend/templates/priority-guide.md — the template footer comment still references page-scaffold.md, which ffr-5-1 retires; the reference dangles once page-scaffold.md is retired (deferred: page-scaffold.md is live until Phase 5, so the footer is not yet stale; the retiring phase / ffr-5-1 owns the footer cleanup)
```

Additionally, the standing COORDINATION-NOTE from ffr-1-1 is carried forward unchanged:

```
COORDINATION-NOTE (open): [ffr-1-1] .frameworks/frontend/routes/init/SKILL.md (DRIFT-GUARD playground-infra mirrors) — Files 1–5 (vite.config.ts, astro.config.mjs, package.json, tsconfig.json, postcss.config.mjs) inline-embedded mirrors; Phase 7 / ffr-7-1 must audit parity (deferred: Phase 7) → RESOLVED: closed by ffr-7-1 (mirror-parity audit ran; all seven Astro-substrate mirrors byte-match their real sources) — see progress/session-020.md and session-021.md. [Retroactive traceability back-pointer added by ffr-review-full.]
```

### Assumption Validation Log Audit

Read `.context/praxis/specs/frontend-flow-restructure/spec.md` and confirmed the Assumption Validation Log exists at line 44 with six rows (A1–A6). Walked each row:

- **A1** (Astro's static output + determinism): Confirmed (Phase 1). Not re-exercised by ffr-4-1; status unchanged.
- **A2** (Reference-based propagation): Confirmed (Phase 2). Not re-exercised by ffr-4-1; status unchanged.
- **A3** (Neutral-tokens-only wireframe fidelity): Pending (Phase 5 wireframe render). Not exercised by this task; status unchanged.
- **A4** (Graph pin schema parity): Confirmed (Phase 3). Not re-exercised by ffr-4-1; status unchanged.
- **A5** (Light v1 library): Pending (Phase 8). Not exercised by this task; status unchanged.
- **A6** (Astro's re-pointable slot mechanism): Confirmed (Phase 2). Not re-exercised by ffr-4-1; status unchanged.

**Disposition**: No row closes this phase. Content-hierarchy route authoring exercises no assumption row — it is a markdown/YAML skill-authoring task that introduces no new assumptions, validates no existing assumptions, and does not exercise any row's validation method. All six rows remain at their current status. The phase completes with no AVL updates required.

### Lessons Applied

- **`conversational-vs-autonomous`** — Content-hierarchy is authored as a conversational route: every facilitation instruction (phase gates, re-entry probing, sibling-context grounding, taste-free discipline) lives directly in the SKILL prose as instructions for a future single-voice facilitator, not as an autonomous subagent-dispatching pipeline. The SKILL's Boundaries section states explicitly that it spawns no sub-agents and runs entirely in the main conversation thread. This lesson shaped the route's architecture and prose voice.

- **`spec-assumption-verification`** (two-level, template-author-embeds-runtime-reverification sub-pattern) — At authoring time I verified every sibling convention and path against the live source files rather than trusting paraphrases: read `wireframe/SKILL.md`, `sitemap/SKILL.md`, `priority-guide.md`, `composition-model.md`, `context-consumption.md`, `communication-style.md`, `init/SKILL.md`, and `routes.md` in full before drafting, and confirmed the "five routes" baseline via `ls .frameworks/frontend/routes/` rather than trusting the routes.md heading. At the second level, the new SKILL embeds the same runtime re-read instruction its siblings carry ("Runtime re-read — the live file wins") so its own future runtime re-verifies the live templates and sibling trees rather than trusting a frozen snapshot. This discipline ensured accurate artefact mirroring and prevented copy-paste drift.

### Validations

- **Structural verification (evaluator Phase S)**: No scope drift — exactly the two declared deliverables modified; no `wireframe/SKILL.md`, `priority-guide.md`, pin templates, or `.ts`/`.tsx` files touched.
- **Pattern-parity verification (evaluator Phase P)**: Heading structure matches sibling conventions with intentional three-phase structure (one fewer than wireframe's four, with layout omission explicit); frontmatter fields well-formed; routes.md entry shape and placement correct; Status count reconciled from "five" to "six" routes.
- **Qualitative review (evaluator Phase Q)**: Text-only + page-only boundary statements present in four locations; non-enforced bidirectional-movement statement present; artefact format mirrors priority-guide.md byte-for-byte; pre-init refusal correctly scoped to missing target tree (not missing pages dir); write path confirmed; sibling-context grounding present; conversational-route parity confirmed; wireframe entry NOT reworded (deferred per explicit instruction).
- **Portability grep (evaluator Phase Po)**: Zero genuine project-identity/tooling leaks — one substring false-positive ("message" contains "sage") confirmed in context and dispositioned.

Overall evaluator verdict: **pass** (iteration 1, no retries needed).

### Next action

Phase 4 is now complete: ffr-4-1 is the last non-review task in Phase 4. The next task is `ffr-4-review` (Phase 4, depends on ffr-4-1), the phase-boundary review.
