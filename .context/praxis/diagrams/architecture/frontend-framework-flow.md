---
title: "Frontend Framework: Design Descent and Pin-to-Library Flow"
type: flowchart
status: implemented
created: 2026-08-04
updated: 2026-08-19
spec: .context/praxis/specs/frontend-framework
changelog:
  - date: 2026-08-04
    reason: Initial creation — prescriptive flow authored at spec time
  - date: 2026-08-06
    reason: >-
      fr-7-1 authored the library route SKILL, which dispatches its brownfield
      reuse suggestion to `/frontend design {target} {page}` on explicit user
      acceptance — never to the wireframe stage. Redirected the dotted
      brownfield edge from LIB->WF2 to LIB->DES to match the authored
      dispatch target, and updated the accompanying prose note.
  - date: 2026-08-06
    reason: >-
      frontend-framework spec closed at full-spec review (fr-review-full);
      the prescriptive flow is now the shipped framework. Status flipped
      prescriptive -> implemented.
  - date: 2026-08-19
    reason: >-
      frontend-flow-restructure (ffr-9-1) reopened the diagram for accuracy: rewrote the
      descent to the three-stage bidirectional content-hierarchy -> wireframe -> design
      pipeline (sitemap remains upstream, not one of the three per-page stages), retired
      the isolated Vite / raw-Tailwind-HTML playground framing in favor of the Astro
      build-then-serve surface gated against its built dist output, added the altitude
      folder dimension (pages/sections/elements), and replaced the flat four-file pin with
      the graph two-tree pin (three durable .context files plus a rendered .astro bound by
      render-link, eight-key meta.yaml, child-references edges) feeding an altitude-keyed
      library. Status stays implemented — Phases 1-8 shipped the code; this is an
      edit-for-accuracy, not a status demotion.
---

# Frontend Framework: Design Descent and Pin-to-Library Flow

Prescriptive workflow for the `frontend` framework (spec `frontend-framework`, extended by
`frontend-flow-restructure`). It captures the convergent, human-in-the-loop, design-only loop: the
framework consumes brand/marketing/discovery context as a grounded starting position, and the
`sitemap` route authors the whole-site IA that feeds a per-page pipeline of three stages —
`content-hierarchy` (text-only, page-only) then `wireframe` (rendered, neutral-token grayscale layout
exploration) then `design` (styled variant fan-out at multiple altitudes) — non-enforced and
bidirectional, so a session can drop back to an earlier stage at any time. Variants render into an
Astro playground run build-then-serve (`design:build` into `dist/`, `design:preview` to serve it),
gated visually against that built output via `agent-browser`, and the human-selected design is pinned
as a graph node — a durable `.context/` half (`rationale.md` / `content.md` / `meta.yaml`) and a
rendered Astro half, bound by the `render-link` key — into an altitude-keyed library the `library`
route reads across `pages/`, `sections/`, and `elements/`. The dotted edges are feedback loops and the
out-of-scope handoff to a separate praxis theme-build spec.

Read alongside `spec.md` (Architecture Overview + Data Models) and
`.context/praxis/research/frontend-framework-research.md`.

## Design descent and pin flow

```mermaid
flowchart TD
    %% ---- Sibling context (read-only) ----
    subgraph SIB["Sibling context — read-only, keyed on subject wp-component-editor"]
        direction LR
        BR[("brand: tokens.json / voice.yaml / rules.json / prompts")]
        MK[("marketing: page-ideas + campaign targets")]
        DC[("discovery: foundation.md")]
    end

    %% ---- Bootstrap ----
    INIT["/frontend init/"]
    INIT --> CTX[(".context/frontend scaffold + altitude folders + Astro playground project")]

    %% ---- Sitemap: upstream of, not one of, the three per-page stages ----
    SM["sitemap route:<br>owns whole-site IA — upstream of the per-page pipeline<br>page = purpose / intent / CTA / flow"]

    %% ---- Three-stage per-page pipeline ----
    subgraph FLOW["Three-stage per-page pipeline per target — non-enforced, bidirectional"]
        direction TB
        CH["content-hierarchy:<br>text-only, page-only<br>grounded copy sorted by hierarchy, zero layout notes"]
        WF["wireframe:<br>rendered stage — cheap, divergent,<br>neutral-token grayscale layout variants"]
        DES["design route:<br>applies visual style to selected wireframe variants<br>fanned out across page / section / element altitude"]
        CH <--> WF
        WF <--> DES
    end

    CTX --> SM
    SM --> CH
    SIB -. grounds IA .-> SM
    SIB -. voice + derived messaging .-> CH

    %% ---- Playground + visual gate ----
    subgraph PG["Astro playground — build then serve, static plain-class / slot subset"]
        direction TB
        NAV["nav device:<br>roam target then page then variant"]
        VARS["N Astro composition-model variants,<br>rendered side by side, built dist output"]
        NAV --- VARS
    end

    DES --> VARS
    VARS --> REC["machine recommendation:<br>which one, and why"]
    REC --> AB{{"agent-browser visual gate:<br>screenshot the built output then compare then list diffs then fix, byte-identical captures"}}
    AB --> HUM[/"human curates and commits the pin"/]

    %% ---- Pin + library ----
    HUM --> PIN["pin — graph node, two trees bound by render-link:<br>durable half under .context — rationale.md + content.md + meta.yaml,<br>eight keys incl. child-references<br>rendered half — the variant .astro in the Astro tree"]
    PIN --> LIB[("library — altitude-keyed, accretes per target<br>across pages / sections / elements")]

    %% ---- Feedback loops (dotted) ----
    DES -. "drop directly back to content-hierarchy" .-> CH
    LIB -. "brownfield: suggest reuse, dispatch to design" .-> DES
    DES -. token pressure — deferred, soft .-> BR

    %% ---- Downstream handoff (out of scope) ----
    LIB -. committed designs .-> PX["praxis: Blade / SEK theme build<br>separate spec, out of scope"]

    classDef ro fill:#eef2ff,stroke:#8899cc,color:#22314f
    classDef human fill:#e8f6ec,stroke:#5aa46a,color:#1e3d28
    classDef out fill:#f6f6f6,stroke:#bbbbbb,color:#555555,stroke-dasharray:4 3
    class BR,MK,DC ro
    class HUM human
    class PX out
```

Notes on reading the flow. The three cylinders at the top are consumed but never written — the
framework reads sibling `.context/` artefacts and keys them on subject `wp-component-editor`, while
organizing its own deliverables by *target*. The `sitemap` route sits upstream of, and is not one of,
the three per-page stages — it authors the whole-site IA and feeds the pipeline's first stage. The
descent `content-hierarchy → wireframe → design` is non-enforced and bidirectional: solid
double-headed arrows mark the adjacent-stage movement, and the dotted
`design → content-hierarchy` edge marks the direct skip-stage drop a design session can also take when
a page's content itself needs reworking, not just its layout. The dotted `library → design` edge is
the brownfield shortcut, where the `library` route reads the target's pinned designs across all three
altitudes, surfaces a single suggested reuse action, and dispatches to
`/frontend design {target} {page}` on explicit user acceptance — it never assembles a page itself and
never dispatches into the wireframe stage. The green parallelogram is the sole human-commit gate,
gating against the Astro playground's **built** output (`dist/`, served via `design:preview`) — the
pin is a human decision and stays revisable. The pin itself is a graph node, not a flat four-file
bundle: its durable half (`rationale.md`, `content.md`, `meta.yaml` — eight keys, including the
`child-references` graph edges) lives under `.context/`, its rendered half is the variant `.astro` in
the Astro tree, and the `render-link` key binds the two. The dotted `design → brand` edge is the
deferred, soft token-pressure proposal (brand keeps authority; the framework proposes, never authors).
The dotted edge into praxis is the design-only boundary: committed pins hand off to a separate spec for
the Blade/SEK theme build.
