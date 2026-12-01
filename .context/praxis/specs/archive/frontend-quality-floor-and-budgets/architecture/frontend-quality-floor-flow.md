---
title: "Frontend Quality Floor & Budgets — Pipeline Flow"
type: flowchart
status: implemented
created: 2026-08-07
updated: 2026-08-09
spec: .context/praxis/specs/frontend-quality-floor-and-budgets
tasks: [qfb-1-1, qfb-1-2, qfb-2-1, qfb-2-2, qfb-3-1, qfb-3-2, qfb-3-3, qfb-4-1, qfb-4-2, qfb-5-1, qfb-6-1, qfb-review-full]
changelog:
  - date: 2026-08-07
    reason: "Initial creation — authored during qfb-1 review-fix (M2) to resolve the dangling reference shared by 12 tasks; grounded in spec.md Architecture Overview"
  - date: 2026-08-09
    reason: "qfb-review-full closure: contract->floor->budget->motion->pre-read->feedback flow shipped and reviewed (spec-local mirror of the shared root; shared root at .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md is authoritative for resolution and carries the same flip)"
---

# Frontend Quality Floor & Budgets — Pipeline Flow

This diagram captures the end-to-end quality-floor-and-budgets pipeline the spec builds
across its six phases, and the shared architecture each phase's tasks plug into. It is
the spec-wide flow referenced from the `diagrams` arrays of every implementation task.

The spine is the **generated design-contract** (Phase 1): a single dual-audience file
compiled deterministically from brand's `tokens.json` / `rules.json` / `voice.yaml` and
the distilled principles, guarded by a side-effect-free freshness gate (exit-1 stale /
exit-2 computation-failed) mirroring `check:tokens`. Brand is the source of truth; the
contract regenerates when brand changes. Downstream phases hang off that contract: the
`design` route's Phase 2 fan-out reads the craft-floor + five-axis budget vocabulary and
emits per-variant budget declarations; the Phase 3 gate flattens each rendered variant
(`agent-browser eval` inlines computed styles, stripping `var(`) and runs Impeccable's
pinned detector as a fundamentals floor; a motion-measurement pass emits a deterministic
`getAnimations()` manifest evaluated against motion-budget caps; an adversarial pre-read
sharpens the human's starting read without replacing the human commit; and discovered
pressure flows back to brand as a proposal through the contract pivot.

## End-to-End Pipeline

```mermaid
flowchart TD
    %% ── Brand sources (source of truth) ──
    TOKENS[("brand/system/tokens.json<br/><em>CAM16 palettes, type ramp, radii</em>")]
    RULES[("brand/system/rules.json<br/><em>component do/dont + _global</em>")]
    VOICE[("brand/system/voice.yaml<br/><em>banned vocabulary</em>")]
    PRINCIPLES[("brand/sessions/<br/>distilled-principles-v1.md")]

    %% ── Phase 1: Compiled design-contract ──
    GEN["generate:design-contract<br/><em>qfb-1-1 generator + qfb-1-2 transclusion</em><br/>pure computeArtifacts, no timestamp"]
    CONTRACT[("design-contract.md<br/><em>frontmatter value layer<br/>(colors / typography.scale / rounded)<br/>+ prose craft-floor + 5-axis budget vocab</em>")]
    CHECK{"check:design-contract<br/><em>side-effect-free recompute + diff</em>"}
    FRESH_TEST["vitest freshness test<br/><em>qfb-1-1</em>"]

    TOKENS --> GEN
    RULES --> GEN
    VOICE --> GEN
    PRINCIPLES --> GEN
    GEN --> CONTRACT
    CONTRACT --> CHECK
    CHECK -->|"drift"| STALE["exit 1 — stale<br/>run generate to fix"]
    CHECK -->|"source unreadable/malformed"| FAILED["exit 2 — computation failed<br/>regeneration will NOT fix"]
    CHECK -->|"match"| OK["exit 0 — up to date"]
    FRESH_TEST -.->|"guards"| CHECK

    %% ── Phase 2: Detector floor ──
    FANOUT["design route — Phase 2 fan-out<br/><em>reads craft-floor + budget vocab</em>"]
    VARIANT[("rendered variant HTML<br/><em>+ direction-contract comment<br/>+ per-variant budget declaration</em>")]
    FLATTEN["flatten step<br/><em>agent-browser eval inlines<br/>computed styles, strips var(</em>"]
    DETECTOR["Impeccable detector<br/><em>pinned lib/CLI, ~55 rules<br/>qfb-2-1 / qfb-2-2</em>"]
    FINDINGS[("floor findings<br/><em>{antipattern, name, severity,<br/>category, line, snippet}</em>")]

    CONTRACT -->|"craft floor + budget vocab"| FANOUT
    FANOUT --> VARIANT
    VARIANT --> FLATTEN
    FLATTEN -->|"flattened DOM"| DETECTOR
    DETECTOR --> FINDINGS

    %% ── Phase 3: Expressive-budget layer ──
    BUDGET["five expressive axes<br/><em>color-strategy, typographic-expression,<br/>depth-materiality, motion, delight<br/>qfb-3-1 / qfb-3-2 / qfb-3-3</em>"]
    PIN[("pin meta.yaml<br/><em>+ additive budget-profile key<br/>4-source parity contract</em>")]

    CONTRACT -->|"5-axis vocabulary"| BUDGET
    BUDGET --> FANOUT
    BUDGET -->|"winning variant"| PIN

    %% ── Phase 4: Motion-measurement pass ──
    MOTION["motion-measurement pass<br/><em>agent-browser eval + getAnimations()<br/>outside determinism envelope<br/>qfb-4-1 / qfb-4-2</em>"]
    MANIFEST[("motion manifest (per-variant JSON)<br/><em>durations, easings, iteration counts,<br/>longest/infinite, reduced-motion respected</em>")]
    CAPS{"evaluate vs motion-budget caps"}

    VARIANT --> MOTION
    MOTION --> MANIFEST
    MANIFEST --> CAPS

    %% ── Phase 5: Adversarial pre-read at the gate ──
    PREREAD["adversarial pre-read<br/><em>fresh context, non-softenable<br/>qfb-5-1</em>"]
    HUMAN["Human commit gate<br/><em>judges, still owns the commit</em>"]

    FINDINGS --> PREREAD
    CAPS --> PREREAD
    BUDGET -->|"budget adherence"| PREREAD
    PREREAD -->|"sharpened per-variant read"| HUMAN
    FINDINGS -->|"surfaced verbatim"| HUMAN
    HUMAN -->|"winner"| PIN

    %% ── Phase 6: Frontend→brand feedback loop ──
    PRESSURE["discovered budget/token pressure<br/><em>qfb-6-1</em>"]
    PROPOSAL["proposal back to brand<br/><em>frontend proposes, never authors</em>"]

    HUMAN -.->|"pressure discovered"| PRESSURE
    PRESSURE --> PROPOSAL
    PROPOSAL -->|"brand adjudicates + regenerates"| TOKENS

    %% ── Styles ──
    classDef brand fill:#f5f3ff,stroke:#7c3aed,stroke-width:2px,color:#4c1d95
    classDef gen fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef store fill:#f8fafc,stroke:#475569,stroke-width:2px,color:#1e293b
    classDef gate fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef exec fill:#f0fdf4,stroke:#16a34a,stroke-width:2px,color:#14532d
    classDef human fill:#fce7f3,stroke:#be185d,stroke-width:2px,color:#831843

    class TOKENS,RULES,VOICE,PRINCIPLES brand
    class GEN,FANOUT,FLATTEN,DETECTOR,BUDGET,MOTION,PREREAD,PRESSURE,PROPOSAL,FRESH_TEST exec
    class CONTRACT,VARIANT,FINDINGS,PIN,MANIFEST store
    class CHECK,CAPS gate
    class STALE,FAILED,OK gate
    class HUMAN human
```

## Key Points

- **The design-contract is the spine.** Every downstream phase reads from the single
  generated contract — Phase 2 the craft floor, Phase 3 the five-axis budget vocabulary —
  so a brand change propagates through one regeneration rather than many hand-edits. Never
  hand-edit the committed `design-contract.md`; change the generator and regenerate.

- **Two distinct freshness exit codes.** `check:design-contract` recomputes in memory and
  diffs: a stale committed contract exits 1 (regeneration fixes it), while an unreadable or
  malformed brand source exits 2 (regeneration cannot fix it). Both paths are side-effect-free
  — the gate never regenerates on a failing run.

- **Borrow-and-flatten, not deps-less checkout.** The detector is consumed as a pinned
  library/CLI. Because its light engine reads inline styles and skips `var(`, each rendered
  variant is flattened first (`agent-browser eval` inlines computed styles) before the
  detector runs, so the floor judges what actually rendered.

- **The floor holds uniformly; budgets vary.** Fundamentals (contrast, legibility, a11y)
  hold across every variant, while the five expressive axes are spent — out-of-box variants
  max the expressive budget with fundamentals intact.

- **Motion is measured outside the determinism envelope.** A deterministic `getAnimations()`
  manifest per variant is the primary motion judge, evaluated against motion-budget caps,
  with an optional reduced-motion render-proof diff.

- **The human still owns the commit.** The adversarial pre-read runs in a fresh context and
  returns a sharpened, non-softenable per-variant read the parent surfaces verbatim; it
  sharpens the human's starting read but never replaces the human commit gate.

- **Brand authority is absolute.** Discovered pressure flows back to brand as a *proposal*
  through the contract pivot — the frontend proposes, brand adjudicates and regenerates.
  The frontend never authors brand artifacts.
