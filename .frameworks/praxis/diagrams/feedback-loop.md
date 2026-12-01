---
title: "Feedback Loop: From Frozen Task Folders to Template Evolution"
type: flowchart
status: prescriptive
created: 2026-04-02
updated: 2026-04-07
spec: .claude/specs/archive/praxis-v3.1
tasks: [pv3-6-1, pv31-7-1, pv31-7-2]
changelog:
  - date: 2026-04-02
    reason: Rebuilt for v3 — added process reflections as data source in review step
  - date: 2026-04-07
    reason: "Phase 7 — added human gate layer (three sequential decisions), task-creation handoffs node, updated data source count to six"
---

# Feedback Loop: From Frozen Task Folders to Template Evolution

The feedback loop is the learning mechanism of the praxis system. It operates through frozen snapshot comparison: task folders preserve what was planned, handoff artifacts preserve what happened, progress entries capture what was learned, and process reflections capture structured insights from execution agents. A phase review compares these sources (plus cross-spec lessons) to produce template evolution recommendations. Those recommendations feed back into the template library, producing better task folders on the next cycle.

## Complete Feedback Cycle

```mermaid
flowchart TD
    %% ── Layer 1: Planning (what was planned) ──
    TEMPLATES[("Template Library<br/><em>base pipelines, step templates,<br/>composition diagram</em>")]
    CREATE_TASKS["create-tasks<br/>selects templates, composes task folders"]
    FROZEN[("Frozen Task Folder<br/><em>index.yaml (pipeline),<br/>manifest.yaml (template selections),<br/>step prompts, proposed context files</em>")]

    TEMPLATES --> CREATE_TASKS
    CREATE_TASKS --> FROZEN

    %% ── Layer 2: Execution (what happened) ──
    ORCHESTRATOR["work-next orchestrator<br/>sequences pipeline, launches agents"]
    HANDOFFS[("Handoff Artifacts<br/><em>agent outputs per step,<br/>evaluator pass/fail/iterate verdicts</em>")]

    FROZEN --> ORCHESTRATOR
    ORCHESTRATOR --> HANDOFFS

    %% ── Layer 3: Learning (what was learned) ──
    DOC_AGENT["Documentation agent<br/>records session after execution"]
    PROGRESS[("Progress Entries<br/><em>session summaries,<br/>deviation records,<br/>lesson application reports,<br/>retry narratives</em>")]

    HANDOFFS --> DOC_AGENT
    DOC_AGENT --> PROGRESS

    %% ── Layer 3b: Process Reflections (structured execution insights) ──
    REFLECTIONS[("Process Reflections<br/><em>generator self-assessment,<br/>what worked / what didn't,<br/>template feedback,<br/>context quality signals</em>")]

    HANDOFFS --> REFLECTIONS
    REFLECTIONS_NOTE["Written by generator agents<br/>as part of handoff artifacts<br/>using process-reflection template"]
    REFLECTIONS -.- REFLECTIONS_NOTE

    %% ── Cross-spec knowledge ──
    LESSONS[("Lessons<br/><em>cross-spec patterns,<br/>weighted by recurrence,<br/>index + detail files</em>")]

    %% ── Task creation intent ──
    TASK_CREATION[("Task-Creation Handoffs<br/><em>task author intent,<br/>prompt reasoning,<br/>template selection rationale</em>")]

    CREATE_TASKS -->|"records reasoning in"| TASK_CREATION

    %% ── Layer 4: Review (comparison) ──
    REVIEW["Phase Review<br/><em>template evolution analysis</em>"]

    FROZEN -->|"what was planned"| REVIEW
    HANDOFFS -->|"what happened"| REVIEW
    PROGRESS -->|"what was learned"| REVIEW
    REFLECTIONS -->|"execution insights"| REVIEW
    LESSONS -->|"cross-spec patterns"| REVIEW
    TASK_CREATION -->|"task author intent"| REVIEW

    %% ── Review sub-steps ──
    LOAD_MANIFESTS["a. Load manifests<br/>which templates were used"]
    COMPARE["b. Compare plan vs execution<br/>structural deviations,<br/>format mismatches"]
    SIGNALS["c. Identify template-quality signals<br/>retries from template gaps,<br/>out-of-scope blockers,<br/>process reflection themes"]
    PATTERNS["d. Pattern analysis across tasks<br/>customisation candidates,<br/>optional step candidates,<br/>model selection effectiveness"]
    RECOMMENDATIONS[("Recommendations<br/><em>template modifications,<br/>context list changes,<br/>task-sizing adjustments,<br/>composition diagram updates,<br/>model selection guidance</em>")]

    REVIEW --> LOAD_MANIFESTS
    LOAD_MANIFESTS --> COMPARE
    COMPARE --> SIGNALS
    SIGNALS --> PATTERNS
    PATTERNS --> RECOMMENDATIONS

    %% ── Layer 5: Human Gate (three sequential decisions) ──
    HUMAN_GATE["Human Decision Gate<br/><em>three sequential decisions</em>"]
    DECISION1["Decision 1: Code Findings<br/><em>APPROVE / REQUEST_CHANGES / BLOCK</em>"]
    DECISION2["Decision 2: Lessons<br/><em>Approve / Modify / Skip per item</em>"]
    DECISION3["Decision 3: Template Catalogue<br/><em>Approve / Modify / Skip per item</em>"]
    REVIEW_FIX["review-fix<br/><em>code remediation, lesson edits,<br/>catalogue updates</em>"]

    RECOMMENDATIONS --> HUMAN_GATE
    HUMAN_GATE --> DECISION1
    DECISION1 --> DECISION2
    DECISION2 --> DECISION3
    DECISION3 --> REVIEW_FIX

    %% ── Layer 6: Evolution (cycle completes) ──
    UPDATE_TEMPLATES["Update templates<br/><em>modify step prompts,<br/>adjust default context lists</em>"]
    UPDATE_COMPOSITION["Revise composition diagram<br/><em>update ordering guidance,<br/>add/remove optional steps,<br/>refine model selection criteria</em>"]
    UPDATE_LESSONS["Evolve lessons<br/><em>weight adjustments,<br/>new lessons from review findings<br/>and process reflection themes</em>"]

    REVIEW_FIX --> UPDATE_TEMPLATES
    REVIEW_FIX --> UPDATE_COMPOSITION
    REVIEW_FIX --> UPDATE_LESSONS

    %% ── Cycle back to start ──
    UPDATE_TEMPLATES -->|"improved templates"| TEMPLATES
    UPDATE_COMPOSITION -->|"updated selection guidance"| TEMPLATES
    UPDATE_LESSONS -->|"updated patterns"| LESSONS

    %% ── Styles ──
    classDef planning fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef execution fill:#f0fdf4,stroke:#16a34a,stroke-width:2px,color:#14532d
    classDef learning fill:#fdf2f8,stroke:#db2777,stroke-width:2px,color:#831843
    classDef knowledge fill:#f5f3ff,stroke:#7c3aed,stroke-width:2px,color:#4c1d95
    classDef reflection fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#92400e
    classDef review fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef reviewstep fill:#fff7ed,stroke:#ea580c,stroke-width:1px,color:#9a3412
    classDef evolution fill:#fefce8,stroke:#ca8a04,stroke-width:2px,color:#713f12
    classDef store fill:#f8fafc,stroke:#475569,stroke-width:2px,color:#1e293b

    classDef humangate fill:#fce7f3,stroke:#be185d,stroke-width:2px,color:#831843
    classDef humanstep fill:#fce7f3,stroke:#be185d,stroke-width:1px,color:#831843

    class TEMPLATES,CREATE_TASKS planning
    class FROZEN store
    class ORCHESTRATOR execution
    class HANDOFFS store
    class DOC_AGENT learning
    class PROGRESS store
    class REFLECTIONS reflection
    class REFLECTIONS_NOTE reflection
    class LESSONS knowledge
    class TASK_CREATION knowledge
    class REVIEW review
    class LOAD_MANIFESTS,COMPARE,SIGNALS,PATTERNS reviewstep
    class RECOMMENDATIONS store
    class HUMAN_GATE humangate
    class DECISION1,DECISION2,DECISION3 humanstep
    class REVIEW_FIX execution
    class UPDATE_TEMPLATES,UPDATE_COMPOSITION,UPDATE_LESSONS evolution
```

## Key Points

- **Six data sources feed comparison** -- Frozen task folders (the plan), handoff artifacts (the execution), progress entries (the learning), process reflections (structured execution insights), cross-spec lessons (broader patterns), and task-creation handoffs (task author intent). Task-creation handoffs capture why prompts were crafted the way they were, enabling the review to assess whether the implementation matched the author's intentions and whether template selections were appropriate.

- **Process reflections are a distinct data source** -- Unlike progress entries (written by the documentation agent summarizing what happened), process reflections are written by generator agents as part of their handoff artifacts using the `process-reflection` template. They capture what worked, what didn't, template friction points, and context quality signals from the perspective of the agent doing the actual work.

- **Lessons are a cross-spec input** -- Unlike the other sources which are task-scoped, lessons capture cross-spec patterns. They provide broader context that helps distinguish task-specific anomalies from systemic template problems.

- **Review is the comparison engine** -- The phase review template's "Template Evolution Analysis" section (steps a through d) is where the comparison happens. Step c now explicitly incorporates process reflection themes alongside retry signals and out-of-scope blockers. Step d includes model selection effectiveness as a pattern to analyze.

- **Three-decision human gate** -- Before any evolution step runs, the human reviews recommendations through three sequential decision points: (1) Code Findings (APPROVE / REQUEST_CHANGES / BLOCK), (2) Lessons (Approve / Modify / Skip per item), and (3) Template Catalogue (Approve / Modify / Skip per item). All three decisions feed into a single review-fix step, which then drives the evolution outputs.

- **Three evolution outputs** -- Recommendations flow into template modifications, composition diagram updates (including model selection criteria), and lesson evolution. Each feeds back to a different part of the planning layer.

- **The cycle is continuous** -- Updated templates produce better task folders on the next spec. Updated lessons inform future reviews. Process reflections provide a richer signal than progress entries alone, enabling more targeted template evolution.
