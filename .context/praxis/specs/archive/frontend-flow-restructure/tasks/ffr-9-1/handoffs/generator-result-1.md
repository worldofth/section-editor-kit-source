## What was implemented

Rewrote both frontend architecture diagrams so their flow and reading-notes prose describe the
`frontend-flow-restructure` shape as shipped across Phases 1–8, rather than the pre-restructure
descent they still described.

**`frontend-framework-flow.md`**: replaced the two-stage `sitemap → wireframe(content) →
wireframe(layout) → design` descent with the shipped three-stage, non-enforced, bidirectional
`content-hierarchy → wireframe → design` per-page pipeline, keeping `sitemap` as the upstream
whole-site-IA entry that feeds `content-hierarchy` rather than one of the three stages. The old
`WF1`/`WF2` nodes became `CH`/`WF`, joined to `DES` by solid double-headed (`<-->`) arrows to depict
the bidirectional movement, plus a new dotted `DES -.-> CH` edge for the direct content-stage
skip-back the prose specifically calls out (dropping straight back to content-hierarchy, not only to
the adjacent wireframe stage). The "isolated Vite + Tailwind" playground subgraph became the "Astro
playground — build then serve, static plain-class / slot subset," and its variants became "N Astro
composition-model variants... built dist output." The visual gate node now names screenshotting the
built output with byte-identical captures. The flat `index.html + rationale.md + content.md +
meta.yaml` pin became the graph two-tree pin: durable half (`rationale.md` + `content.md` +
`meta.yaml`, eight keys including `child-references`) under `.context/`, rendered half the variant
`.astro` in the Astro tree, bound by `render-link`. The library node became altitude-keyed
(`pages/sections/elements`). The top prose paragraph and the "Notes on reading the flow" paragraph
were both rewritten to match; the changelog got one new entry dated 2026-08-19, `updated` was bumped
to match, and `status: implemented` was left untouched per the task's explicit default.

**`frontend-quality-floor-flow.md`**: retargeted the Phase 2 fan-out and Phase 3 gate nodes to the
Astro built-output surface — the `V` node became "N Astro composition-model variants," the `FLAT`
node became "flatten the built dist variant," and the `GATE` subgraph title now says "against the
Astro built output." The floor/motion/budget/adversarial-pre-read machinery was left exactly where it
sits in the flow (fan-out → gate → findings → pre-read → human), but I added explicit "design-only" /
"not run in wireframe" labels to the `FAN` subgraph, the `MO` motion node, and the `PRE` pre-read node
so the diagram reaffirms — per the task's explicit instruction to not just leave it implicit — that
none of this apparatus runs in the wireframe stage. The `PIN` node was rewritten to the graph two-tree
shape (matching the framework-flow diagram's language: three durable files bound to the rendered
`.astro` via `render-link`, eight keys, six-source parity — up from the stale "four-source parity"
language, since the live `pin-meta.yaml` template documents six parity sources). The `LIB` node became
altitude-keyed. The "Notes on reading the flow" paragraph was rewritten to state the design-only
apparatus boundary explicitly, reconcile the flatten-step language to the built `dist/` document (the
floor still can't resolve `var()`-based custom properties directly, so flattening still runs — just
against the built output now, not an unbuilt raw file), and update the pin description to the graph
two-tree shape. The top prose paragraph was left untouched (it carried no residue and the task's
Step-3 TOUCH list for this file does not include it). Changelog got one new entry dated 2026-08-19,
`updated` bumped to match, `status: implemented` untouched.

I did not add separate nodes for every item in the prompt's delta list (e.g., no standalone
"altitude" node) — per the task's explicit "draw the flow honestly at the diagram's existing level of
abstraction" instruction, altitude is expressed through node labels (`fanned out across page /
section / element altitude`, the altitude-keyed library node) rather than new boxes, matching how the
diagrams already represented section/element fan-out inline before this edit.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/frontend-framework-flow.md` — rewrote the top prose paragraph, the `## Design descent and pin flow` mermaid block, and the "Notes on reading the flow" paragraph to the three-stage bidirectional pipeline / Astro built-output playground / altitude-keyed graph two-tree pin shape; appended one 2026-08-19 changelog entry; bumped `updated` to 2026-08-19; `status: implemented` unchanged.
- `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` — retargeted the `## Contract, floor, budget, gate flow` mermaid block's fan-out/flatten/gate nodes to the Astro built output, reaffirmed the floor/motion/budget/pre-read machinery as design-stage-only (explicit labels), rewrote the pin node and the "Notes on reading the flow" paragraph to the graph two-tree pin shape; appended one 2026-08-19 changelog entry; bumped `updated` to 2026-08-19; `status: implemented` unchanged. Top prose paragraph left untouched (not in this file's Step-3 TOUCH list; no residue present).

No other files were touched.

## Deviations

None. I kept `status: implemented` on both diagrams per the task's default rationale (the restructure's
code shipped fully across Phases 1–8; the reopen is an edit-for-accuracy, not a status demotion) — I did
not judge a transient reopened/prescriptive status warranted, so the pre-approved latitude to deviate
was not exercised.

## Cold-read pre-flight (Step 4) — residue classification

Ran the prescribed grep before editing:

```
rg -n -i "vite|raw.tailwind|tailwind.html|library/\{|index\.html" frontend-framework-flow.md frontend-quality-floor-flow.md
```

Hits and classification (all six hits were inside regions this task's Step 3 TOUCH list authorizes
editing — none were pre-existing changelog/history residue requiring preservation):

| File | Line | Hit | Region | Disposition |
|---|---|---|---|---|
| `frontend-framework-flow.md` | 30 | `raw-Tailwind-HTML variants in an isolated` | top prose paragraph | fix |
| `frontend-framework-flow.md` | 31 | `Vite playground` | top prose paragraph | fix |
| `frontend-framework-flow.md` | 69 | `subgraph PG["Playground — isolated Vite + Tailwind...` | mermaid block | fix |
| `frontend-framework-flow.md` | 72 | `VARS["N raw-Tailwind-HTML variants...` | mermaid block | fix |
| `frontend-framework-flow.md` | 82 | `PIN["pin:<br>index.html + rationale.md...` | mermaid block | fix |
| `frontend-quality-floor-flow.md` | 54 | `V["N raw-Tailwind-HTML variants"]` | mermaid block | fix |
| `frontend-quality-floor-flow.md` | 82 | `PIN["pin: index.html + rationale.md...` | mermaid block | fix |

No hits fell inside a prior changelog entry in either file at pre-flight time, so no "leave as history"
case arose in this pass.

## Post-edit residue confirmation (Step 7)

Re-ran the same grep after all edits:

```
frontend-quality-floor-flow.md:19:      output (variants are Astro composition-model variants, not raw-Tailwind-HTML slabs),
frontend-framework-flow.md:28:      the isolated Vite / raw-Tailwind-HTML playground framing in favor of the Astro
```

Both surviving hits are inside the *new* 2026-08-19 changelog entries I appended in this task — they
name the old model (Vite / raw-Tailwind-HTML) specifically to describe what was retired, which is the
permitted "history line naming the old model" case the task explicitly carves out. No node label, edge
label, or live reading-note sentence retains any Vite / raw-Tailwind-HTML / flat `library/{...}` /
four-file `index.html`-pin token. Residue confirmation: **clean**.

## Mermaid parse self-check (Step 6)

```
npx --yes @mermaid-js/mermaid-cli -i frontend-framework-flow.md -o /tmp/ffr91-framework.svg
→ Found 1 mermaid charts in Markdown input; ✅ ffr91-framework-1.svg; exit 0

npx --yes @mermaid-js/mermaid-cli -i frontend-quality-floor-flow.md -o /tmp/ffr91-floor.svg
→ Found 1 mermaid charts in Markdown input; ✅ ffr91-floor-1.svg; exit 0
```

Both diagrams parsed cleanly on the first attempt after authoring — no lexer/parse errors, no retries
needed. One environment hiccup preceded the first run: the sandboxed mermaid-cli's bundled Puppeteer
wanted `chrome-headless-shell@150.0.7871.24`, and only `151.0.7922.71` was cached at
`/home/tom/.cache/puppeteer/`; running `npx --yes puppeteer browsers install
chrome-headless-shell@150.0.7871.24` once resolved it for both parse runs. This was a local-environment
gap, not a diagram-authoring issue. Generated SVGs were deleted after confirming a clean parse (not a
task deliverable).

## Lessons applied

This task has no prescribed `lessons`. One universal lesson fired:

- **`handoff-runtime-read`**: I re-read both live diagram files, `composition-model.md`, and the live
  `pin-meta.yaml` / `pin-rationale.md` templates at session start rather than trusting this prompt's
  paraphrase. This mattered concretely for the pin schema: the prompt paraphrases "meta.yaml now
  carries eight keys," but the exact key set (`page`, `altitude`, `variant-basis`,
  `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`) and the
  live "six parity sources" language (superseding the quality-floor diagram's stale "four-source
  parity" claim) only came from reading the live templates directly.
