# Generator — ffr-9-1: Update both frontend flow diagrams to the three-stage / altitude / Astro shape

You are a generator refreshing two Mermaid architecture diagrams so they describe the framework as it is **now implemented** after the `frontend-flow-restructure` spec (Phases 1–8). Both diagrams currently describe the pre-restructure world and are wrong in specific, enumerable ways. Your job is to rewrite each diagram's flow and its reading-notes prose to the shipped shape, add a changelog entry, and prove each diagram still parses as valid Mermaid before you hand off.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

This is a **diagram-authoring** task. The base template your manifest names (`generator/praxis-reference-or-template-authoring.md`) explicitly disclaims Mermaid deliverables — you inherit its surgical-edit discipline (touch only the named sections; verbatim anchors; cold-read pre-flight) but NOT its cross-source schema-parity greps (a diagram is not a pin-schema parity source). You additionally MUST run the Mermaid parse self-check (see "Mermaid parse self-check" below), which is the load-bearing gate for this task.

## Deliverables (exactly two files)

1. `.context/praxis/diagrams/architecture/frontend-framework-flow.md`
2. `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md`

No other files change. Do not touch any route SKILL, spec, template, or the second Phase-9 task's surfaces (ffr-9-2 owns the spec reconciliation and `routes.md`).

## Step 1 — Runtime reads (live files win over anything quoted here)

Read these at session start. Where this prompt paraphrases their content, the live file is authoritative — read it and follow what it actually says.

- `.context/praxis/diagrams/architecture/frontend-framework-flow.md` — the first diagram to rewrite. Note its YAML frontmatter (`title`/`type`/`status`/`created`/`updated`/`spec`/`changelog`), its `## Design descent and pin flow` mermaid block, and its "Notes on reading the flow" prose paragraph.
- `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` — the second diagram. Note its frontmatter, its `## Contract, floor, budget, gate flow` mermaid block, and its "Notes on reading the flow" prose.
- `.frameworks/frontend/references/composition-model.md` — the canonical description of the new shape (page→section→element re-pointable Astro slots; altitude folders pages/sections/elements with elements design-only; two-tree split rendered-in-Astro vs durable-text-in-`.context/`; the `render-link` key). This is your source of truth for the new nodes.
- The two handoff templates you will write against: `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md`.

Optionally cross-read the live route SKILLs (`.frameworks/frontend/routes/{content-hierarchy,wireframe,design,library,sitemap,init}/SKILL.md`) if you need to confirm how the routes actually connect — but the delta below already captures what the diagrams must show.

## Step 2 — The delta: what each diagram must show now (vs what it shows today)

Both diagrams predate the restructure. The corrections, drawn from the shipped implementation:

**Pipeline shape.** The old framework-flow diagram shows a `sitemap → wireframe(content) → wireframe(layout) → design` descent (a two-stage wireframe). The shipped per-page pipeline is **three stages: `content-hierarchy → wireframe → design`**, non-enforced and **bidirectional** (a session can drop from design back to wireframe or back to content-hierarchy). `content-hierarchy` is the sole text-only, page-only stage (grounded copy sorted by hierarchy, zero layout notes). `wireframe` is now a **rendered** stage — cheap, divergent, neutral-token grayscale layout variants rendered into the Astro playground. `design` applies visual style to selected wireframe variants. `sitemap` is unchanged and **remains the upstream whole-site-IA stage** that authors the site's pages and feeds `content-hierarchy` (keep the sitemap node as the entry into the per-page three-stage pipeline, sourced from the sibling brand/marketing/discovery context; it is not one of the three per-page stages and is not retired). `init` remains the bootstrap that scaffolds the altitude structure + Astro playground.

**Render surface.** The old diagrams show raw-Tailwind-HTML variants in an isolated **Vite** playground. The shipped surface is **Astro build-then-serve** (`npm run design:build` → `dist/` → `npm run design:preview`), constrained to the static plain-`class` / `<slot>` subset; the visual gate runs on the **built** `dist/` output (byte-identical screenshots). Retire the Vite / raw-Tailwind-HTML framing.

**Quality-floor apparatus is DESIGN-ONLY.** The detector floor (`design-floor.mjs`), the motion pass (`design-motion.mjs`), the expressive-budget direction-contract, and the fresh-context adversarial pre-read run **only in the design stage** — NOT in wireframe. The quality-floor diagram must keep showing these as design-stage machinery, and wherever the framework-flow diagram touches the stages it must not attribute any of that apparatus to wireframe.

**Altitude folder dimension.** `pages/`, `sections/`, `elements/` are sibling collection folders under a target. Pages and sections carry `wireframes/` and `design/`; elements carry only `design/`. Rendered artefacts live in the Astro tree; durable text lives in `.context/`.

**Graph pin, two-tree split.** The old diagrams show a flat four-file pin (`index.html` + `rationale.md` + `content.md` + `meta.yaml`) accreting into a flat `library` per target. The shipped pin is a **graph node**: the durable half is **three** files (`rationale.md`, `content.md`, `meta.yaml`) under `.context/`, the rendered half is the variant `.astro` in the Astro tree, and the two are bound by the **`render-link`** key. `meta.yaml` now carries **eight keys** and the graph edges live in **`child-references`** (a list of `{ altitude, id, variant }` triples: page→section→element). Pins write into **altitude-keyed** `pages|sections|elements/{id}/design/{pin-id}/` folders, not a flat `library/{pin-id}/`.

**Library is altitude-keyed / graph-aware.** The `library` route reads pins across all three altitudes via the altitude-keyed `design/` folders (it no longer reads a flat `library/{pin-id}/`).

You do not need to draw every one of these as a separate node — draw the flow honestly at the diagram's existing level of abstraction. The test is that a reader of the updated diagram sees the three-stage bidirectional pipeline, the Astro built-output render surface, the design-only apparatus, the altitude dimension, and the graph/two-tree pin — and sees **no** surviving Vite / raw-Tailwind-HTML / flat-library / four-file-`index.html`-pin residue.

## Step 3 — Sections to TOUCH and NOT to touch

### frontend-framework-flow.md

TOUCH:
- The top prose paragraph (the "Prescriptive workflow for the `frontend` framework…" description) — reconcile the stale phrasing (raw-Tailwind-HTML, isolated Vite playground, the old descent) to the shipped shape.
- The `## Design descent and pin flow` **mermaid block** — rewrite nodes/edges/subgraphs to the three-stage bidirectional pipeline, Astro built-output playground, altitude, graph two-tree pin, altitude-keyed library.
- The "Notes on reading the flow" prose paragraph beneath the fence — rewrite to match the new flow.
- The frontmatter `changelog:` list — **append** one new dated entry (date `2026-08-19`) describing the frontend-flow-restructure reopen + rewrite. Do not rewrite prior changelog entries.
- The frontmatter `updated:` field — set to `2026-08-19`.

### frontend-quality-floor-flow.md

TOUCH:
- The `## Contract, floor, budget, gate flow` **mermaid block** — retarget the fan-out / flatten / gate nodes to Astro **built** output (the flatten walks a built static `dist/` document; variants are Astro composition-model variants, not raw-Tailwind-HTML slabs). Keep the floor / motion / budget / adversarial-pre-read machinery exactly where it is — as design-stage machinery — and reaffirm (do not remove) that it is design-only.
- The "Notes on reading the flow" prose — reconcile the render-surface references (raw `var()`-based file, the flatten step) to the Astro built-output model; the pin note updates to the graph two-tree shape (three durable files + rendered `.astro` bound by `render-link`; `meta.yaml` gains `child-references` + `render-link`, eight keys) if it names the pin file set.
- The frontmatter `changelog:` — append one new dated entry (`2026-08-19`).
- The frontmatter `updated:` field — set to `2026-08-19`.

### NOT to touch (any hunk here is a scope-containment finding)

- Either diagram's `title`, `type`, `created`, or `spec` frontmatter keys.
- The `status:` field — **keep `status: implemented`** (default; see below). Do NOT demote it.
- Prior changelog entries (append only).
- Any file other than the two diagrams.

### Status field — default and rationale

Keep `status: implemented` on both diagrams. The restructure's code shipped fully across Phases 1–8, so the diagrams describe implemented reality; the reopen is an edit-for-accuracy, not a status demotion. Record the reopen in the changelog entry instead. If — and only if — you judge a transient reopened/`prescriptive` status is genuinely warranted, that is pre-approved latitude: make the call, keep the changelog entry regardless, and record the choice explicitly in your handoff's Deviations section with a one-line rationale.

## Step 4 — Cold-read pre-flight (before editing)

For each diagram, before you rewrite its mermaid block: grep the two files for the residue tokens you are retiring and enumerate every hit, so you know exactly what must change and you do not leave a stale token behind. Run (working-directory-prefixed):

```
cd /data/projects/wp-component-editor/ && rg -n -i "vite|raw.tailwind|tailwind.html|library/\{|index\.html" .context/praxis/diagrams/architecture/frontend-framework-flow.md .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md
```

Classify each hit as (a) inside a node/edge/prose region you are rewriting (fix it) or (b) an unavoidable changelog/history line naming the old model (leave prior changelog entries untouched — they are history). Note the classification in your handoff.

## Step 5 — Author the edits

Use verbatim-anchor Edits: match the exact current text of the mermaid block / prose region you are replacing (read it live first; do not reconstruct from this prompt). Keep node ids and subgraph structure coherent — a Mermaid `flowchart` must have well-formed node declarations and edges.

**Mermaid lexer discipline (load-bearing).** Inside a ```mermaid``` fence, avoid characters the Mermaid lexer breaks on even though they read as valid prose: literal semicolons `;`, raw `<` / `>` / `/`, and HTML entities like `&lt;` / `&gt;`. Prefer plain-word phrasings ("re-pointable slot", "built output", "design-only") over literal punctuation inside node labels. Keep any literal syntax you want in the markdown prose OUTSIDE the fence (the top paragraph and the "Notes on reading" paragraph render fine there). The existing diagrams already use `<br>` inside labels — that specific tag is tolerated by these diagrams' current syntax, so mirror the existing label style rather than introducing new raw `<`/`>` forms.

## Step 6 — Mermaid parse self-check (mandatory gate before handoff)

For EACH diagram you edited, run the Mermaid CLI parse and confirm a clean exit and no lexer/parse error in the output:

```
cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-framework-flow.md -o /tmp/ffr91-framework.svg
cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md -o /tmp/ffr91-floor.svg
```

A non-zero exit or a parse error means the diagram will not render — fix the fence and re-run until both parse clean. Do not hand off with an unparsed diagram; catching it here costs one re-run, catching it at the evaluator costs a whole iteration. Record the parse result (exit status per diagram) in your handoff.

## Step 7 — Post-edit residue confirmation

Re-run the Step 4 residue grep. The only surviving hits permitted are prior changelog/history lines. If a node label or a reading-note sentence still names Vite / raw-Tailwind-HTML / flat `library/{...}` / the four-file `index.html` pin, fix it. State the final residue result in your handoff.

## Boundaries — what you do NOT do

- Do NOT edit any route SKILL, any spec, `routes.md`, any template, or `tasks/index.yaml`. ffr-9-2 owns spec/route reconciliation.
- Do NOT demote the `status` field by default (see Step 3 rationale).
- Do NOT rewrite prior changelog entries — append only.
- Do NOT run tests, lint, git staging, or commits — the evaluator validates and the orchestrator commits. You may run `git diff` / `git log` to understand current state, and the mermaid-cli parse self-check.
- Do NOT spawn sub-agents. You are a leaf-level specialist.

## Output format

Return a summary in the generator result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what you rewrote in each diagram and why, files changed (exactly the two diagrams), any deviations (e.g., a status-field call if you departed from the default), the Step 4/7 residue classification and result, and the Step 6 mermaid parse result per diagram. Include a **Lessons-applied** section: this task has no prescribed `lessons`, but name any universal lesson that fired (e.g., `handoff-runtime-read` if a live diagram differed from this prompt's paraphrase).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (anchor drift, mermaid parse retries, discovery loops), not on what you authored.
