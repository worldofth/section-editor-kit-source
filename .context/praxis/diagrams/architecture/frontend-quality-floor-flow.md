---
title: "Frontend Quality Floor and Expressive Budgets: Contract, Floor, Budget, Gate Flow"
type: flowchart
status: implemented
created: 2026-08-07
updated: 2026-08-19
spec: .context/praxis/specs/frontend-quality-floor-and-budgets
changelog:
  - date: 2026-08-07
    reason: Initial creation — prescriptive flow authored at spec time
  - date: 2026-08-09
    reason: Phase 5 review-fix (qfb-5-review) — updated pre-read node notes to reflect fourth input (variant HTML) added to SKILL wiring per M1 fix
  - date: 2026-08-09
    reason: "qfb-review-full closure: contract->floor->budget->motion->pre-read->feedback flow shipped and reviewed"
  - date: 2026-08-19
    reason: >-
      frontend-flow-restructure (ffr-9-1) reopened the diagram for accuracy: retargeted the
      fan-out / flatten / gate nodes to the Astro build-then-serve playground's built dist
      output (variants are Astro composition-model variants, not raw-Tailwind-HTML slabs),
      reaffirmed the detector floor / motion pass / expressive-budget direction-contract /
      adversarial pre-read as design-stage-only machinery the wireframe route never runs,
      and updated the pin note to the graph two-tree shape (rationale.md + content.md +
      meta.yaml under .context/ bound to the rendered .astro via render-link, eight keys,
      six-source parity). Status stays implemented — this is an edit-for-accuracy, not a
      status demotion.
---

# Frontend Quality Floor and Expressive Budgets: Contract, Floor, Budget, Gate Flow

Prescriptive workflow for the `frontend-quality-floor-and-budgets` spec, which extends the closed
`frontend-framework` with a mechanical quality floor and an expressive-budget layer, both hanging off
a single compiled design-contract derived from brand. The spine is the generated design-contract; the
detector floor and the five-axis budgets both consume it. The floor runs against the rendered/flattened
DOM at the Phase 3 gate; motion is measured in a separate pass outside the determinism envelope; a
fresh-context adversarial pre-read sharpens the human's read without replacing the human commit; and
discovered pressure flows back to brand as a proposal. Dotted edges are feedback loops.

Read alongside `spec.md` (Architecture Overview + Data Models),
`.context/praxis/research/frontend-quality-floor-and-budgets-research.md`, and the parent
`frontend-framework-flow.md` (the descent this extends).

## Contract, floor, budget, gate flow

```mermaid
flowchart TD
    %% ---- Brand sibling context (read-only) ----
    subgraph BRAND["Brand — read-only, subject wp-component-editor"]
        direction LR
        BT[("tokens.json — hex, type ramp, radii, motion; no spacing")]
        BR[("rules.json — component do/dont, brandWeight")]
        BV[("voice.yaml — banned vocab, do/dont")]
        BP[("distilled principles")]
    end

    %% ---- Compiled design-contract (the spine) ----
    GEN["generate:design-contract"]
    DC["design-contract (single generated file):<br>detector frontmatter (colours / type ramp / radii)<br>+ prose craft-floor<br>+ 5-axis budget vocabulary"]
    FR{{"check:design-contract freshness gate<br>(exit-1 stale / exit-2 computation failed)"}}
    BRAND --> GEN --> DC
    DC --- FR

    %% ---- design route: Phase 2 fan-out (design-stage only, never wireframe) ----
    subgraph FAN["design route — Phase 2 fan-out — design-only, not run in wireframe"]
        direction TB
        V["N Astro composition-model variants,<br>styled fan-out at page / section / element altitude"]
        BD["each carries a direction-contract comment:<br>thesis + budget-profile across 5 axes<br>(color-strategy / typographic-expression /<br>depth-materiality / motion / delight)"]
        OOB["1-2 out-of-box variants:<br>MAX expressive budget, fundamentals intact"]
        V --- BD --- OOB
    end
    DC -. budgets + principles .-> FAN

    %% ---- design route: Phase 3 gate, against the Astro built output ----
    subgraph GATE["design route — Phase 3 gate (agent-browser), against the Astro built output"]
        direction TB
        FLAT["flatten the built dist variant<br>(agent-browser eval inlines computed styles)"]
        DET["detector FLOOR (Impeccable cli, deps pinned):<br>contrast / on-token / a11y / slop tells"]
        FLAT --> DET
    end
    MO["motion pass — design-only, OUTSIDE determinism.css:<br>getAnimations manifest + reduced-motion render-proof"]
    FAN --> FLAT
    FAN -. motion axis .-> MO

    DET --> FINDINGS["floor findings + budget adherence"]
    MO --> MANIFEST["motion manifest vs budget caps"]

    %% ---- Adversarial pre-read (fresh context) ----
    PRE["adversarial pre-read (fresh context, design-only):<br>sharpened per-variant read — never replaces the human"]
    FINDINGS --> PRE
    MANIFEST --> PRE

    %% ---- Human commit + pin ----
    PRE --> HUM[/"human curates and commits — still the gate"/]
    HUM --> PIN["pin — graph node, two trees bound by render-link:<br>durable half — rationale.md + content.md + meta.yaml<br>(eight keys incl. child-references + budget-profile)<br>rendered half — the variant .astro, six-source parity"]
    PIN --> LIB[("library — altitude-keyed, accretes per target<br>across pages / sections / elements")]

    %% ---- Feedback loops (dotted) ----
    FAN -. discovered budget / token pressure .-> PROP["proposal back to brand<br>(frontend proposes, brand authors)"]
    PROP -. regenerate .-> GEN
    LIB -. brownfield reuse .-> FAN

    classDef ro fill:#eef2ff,stroke:#8899cc,color:#22314f
    classDef human fill:#e8f6ec,stroke:#5aa46a,color:#1e3d28
    classDef gen fill:#fff5e6,stroke:#d9a441,color:#5a3d0a
    class BT,BR,BV,BP ro
    class HUM human
    class DC,GEN,FR gen
```

Notes on reading the flow. The four brand cylinders are consumed but never written — `generate:design-contract`
compiles them (with the distilled principles) into one dual-audience `design-contract`, guarded by the
`check:design-contract` freshness gate on the `generate:tokens` precedent. That contract is the spine: it
grounds the Phase 2 budgets and principles, and it is the value source the Phase 3 detector floor checks
against. This whole apparatus — the fan-out's direction-contract comments, the detector floor, the motion
pass, and the adversarial pre-read — is **design-stage machinery only**; the `wireframe` route, which
renders neutral-token grayscale layout variants with every expressive axis held at its most restrained
level, spends no expressive budget and runs none of it. In fan-out, every variant carries a direction-contract
comment declaring a budget-profile across the five expressive axes; the one-or-two out-of-box variants max the
expressive budgets while the floor holds the fundamentals uniformly for every variant. At the gate, the Astro
playground runs build-then-serve (`design:build` into `dist/`, `design:preview` to serve it) and each variant
is navigated to at its built `dist/` URL and flattened (computed styles inlined via `agent-browser eval`)
before the borrowed Impeccable detector runs — the floor still cannot resolve the token layer's `var()`-based
custom properties directly, so the flatten step still runs, now against the built static document rather than
an unbuilt raw file. Motion is the exception the static gate cannot judge: it runs in a separate pass outside
the `determinism.css` envelope, emitting a deterministic `getAnimations` manifest. The adversarial pre-read
runs in a fresh context and consumes four inputs — the floor findings, budget adherence, motion manifest, and the
variant's own HTML/markup — enabling it to compare an empty or thin manifest against what the variant's markup
authors (the `limitations` caveat's motion-degradation safeguard) — to hand the human a sharpened per-variant read.
But the green human-commit node is still the sole gate, and the pin stays revisable. The pin is a graph node,
not a flat file bundle: its durable half — `rationale.md`, `content.md`, and `meta.yaml` (eight keys, including
the additive `budget-profile` map this spec introduced and the `child-references` graph edges the flow-restructure
added) — lives under `.context/`, its rendered half is the variant `.astro` in the Astro tree, and the
`render-link` key binds the two, all held byte-symmetric across six parity sources. The dotted `fan-out → proposal → generate`
edge is the frontend-informs-brand feedback loop: frontend proposes budget/token pressure, brand keeps authority and
regenerates the contract. The dotted `library → fan-out` edge is the existing brownfield reuse shortcut, now reading
the altitude-keyed library across `pages/`, `sections/`, and `elements/`, carried over from the parent framework.
