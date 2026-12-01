---
title: Content Piece Flow (co-authoring task shape)
type: flowchart
status: implemented
created: 2026-08-03
updated: 2026-08-04
spec: .context/praxis/specs/content-generation
changelog:
  - date: 2026-08-04
    reason: log-emit node realized — cg-6-1 authored log-emit template with two coordinated emissions (calendar-piece + dated open-key log entry), emit-only boundary, cycle-tier legibility check, and catalogue registration; spec closed at cg-final — status advanced prescriptive → implemented per plan Diagram Impact
  - date: 2026-08-03
    reason: Initial creation — prescriptive flow authored during create-spec Phase 5
---

# Content Piece Flow (co-authoring task shape)

Prescriptive diagram for the `content-generation` spec. It captures how a single content
piece moves through the praxis spine and the new co-authoring task shape. Key points to read
it by: a content piece enters through the ordinary spine (create-spec → work-next) and the only
new primitive is an opt-in, per-step co-authoring/pause flag — unflagged steps run exactly as
today (no pause), flagged steps run main-thread with the human present and loop. The angle is
assembled once and is immutable for the life of the piece. The draft-de-AI loop's reviewer is a
blank-context, read-only `Explore` agent (so it structurally cannot edit the draft) given a
curated bundle that deliberately excludes the change-rationale trail. The marketing
specialization phases (derivatives, log-emit, cross-posting) are opt-in; log-emit writes into
the existing marketing tree under a strict emit-only boundary. The content phase-review evolves
templates and lessons and never edits the draft.

## Content piece flow

```mermaid
flowchart TD
    Spine["create-spec → create-plan → create-tasks → create-next-tasks"] --> WN{"work-next runs each pipeline step"}
    WN -->|"step has no co-authoring flag"| Auto["Autonomous dispatch, no pause (unchanged behaviour)"]
    WN -->|"step carries the co-authoring/pause flag"| CoAuth["Main-thread, human present: pause and loop"]

    CoAuth --> Core

    subgraph Core["Co-authoring core (reusable for any prose)"]
        direction TB
        TTA["translate-to-angle: assemble and cite from the discovery/brand/marketing corpus; reconcile the noun/scope/term seams via the marketing cycle briefing"] --> Angle[("./content/{piece}/ — fixed, immutable angle")]
        Angle --> Draft["AI drafts against the fixed angle"]
        Draft --> HumanRW["Human rewrites/edits in own voice"]
        HumanRW --> Decide{"Human's next move"}
        Decide -->|"request a fresh critique"| Reviewer[["Blank-context read-only Explore reviewer (draft + brand voice/tone + angle; protect voice)"]]
        Decide -->|"quick inline highlight-and-ask"| Inline["Inline question-and-answer in the main thread"]
        Decide -->|"both happy: done"| Final["Anchor draft complete"]
        Reviewer --> Path{"Apply feedback how?"}
        Path -->|"hand-edit (bias for credibility-critical)"| HumanRW
        Path -->|"surgical AI-delegate, then re-inspect"| Draft
        Inline --> HumanRW
    end

    Draft -. "writes (excluded from reviewer)" .-> Trail[("change-rationale trail")]

    Final --> Marketing
    Final --> Review["Content phase-review: evolve templates + lessons from process-reflection + ./content. NEVER edits the draft"]

    subgraph Marketing["Marketing-content specialization (opt-in phases)"]
        direction TB
        Deriv["Derivative generation: facet-differentiated per channel; three post classes (drive-to-article / native-value / probe); lighter de-AI pass"]
        Deriv --> Emit["log-emit: calendar-piece + dated open-key log entry, emit-only"]
        Deriv --> Xpost["Cross-posting: manual-assist 'what to post, where' manifest"]
    end

    Emit --> MKT[("Marketing tree accretes: log → monthly → quarterly Decisions → new-cycle")]

    classDef store fill:#eef,stroke:#446,color:#223;
    class Angle,Trail,MKT store;
```
