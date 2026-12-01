# Review Fix Result: Phase 1 — F1

**Finding:** F1 — Scout references in praxis diagrams
**Severity:** MEDIUM
**Status:** RESOLVED

## Summary

Removed all scout references from the four praxis diagram files. The Phase 1 review identified 43 scout references across these files as a result of pv31-1-1's validation command not covering `.claude/diagrams/praxis/`. This fix closes that gap.

## Validation

```
rg -i "scout" .claude/diagrams/praxis/
```

Result: **zero matches**. All four diagram files are clean.

## Changes Made

### orchestrator-control-flow.md (9 references removed)
- Removed `IS_SCOUT` decision node definition
- Removed `FILTER_SCOUT` action node definition
- Removed `RESOLVE_MODEL --> IS_SCOUT` connection
- Removed `IS_SCOUT -->|"Previous scout completed"| FILTER_SCOUT` connection
- Removed `IS_SCOUT -->|No| LAUNCH_AGENT` (replaced with direct `RESOLVE_MODEL --> LAUNCH_AGENT`)
- Removed `FILTER_SCOUT --> LAUNCH_AGENT` connection
- Removed `IS_SCOUT` from decision classDef list
- Removed `FILTER_SCOUT` from action classDef list
- Updated Key Design Decisions: "Wave-Based Dispatch" changed from "(scout, generator, evaluator, documentation)" to "(generator, evaluator, documentation)"

### task-execution-pipeline.md (14 references removed)
- Updated intro paragraph: "scout, generator, evaluator pass, documentation" → "generator, evaluator pass, documentation"
- Removed Scout participant from sequence diagram
- Removed entire Step 1 Scout rect block (orchestrator reads scout handoff, parse approved[], append handoff entry)
- Renamed old Step 2 Generator → Step 1 Generator
- Simplified generator context resolution (removed scout-approved dynamic context, from:scout handoff)
- Updated generator launch: removed "scout-filtered context" language
- Renamed old Step 3 Evaluator → Step 2 Evaluator
- Renamed old Step 4 Documentation → Step 3 Documentation
- Removed "Scout is the one exception" Key Point
- Updated handoff index example: "clean four-step" → "clean three-step", six entries example updated to five
- Updated model example: "haiku for scout, opus for generator" → "opus for complex generator work, sonnet for evaluation"

### feedback-loop.md (2 references removed)
- Removed "scout approvals/rejections" from HANDOFFS data store label
- Removed "scout rejection candidates" from pattern analysis step d

### template-composition-flow.md (18 references removed)
- Updated standard pipeline step list: "scout, generator, evaluator, documentation" → "generator, evaluator, documentation"
- Changed `STANDARD_PIPE --> SCOUT_DECISION` to `STANDARD_PIPE --> GEN_SELECT` (pipeline base section now connects directly to generator selection)
- Removed entire "Scout Step Decision" section (heading, prose, and full mermaid diagram block)
- Removed `scout/prompt.md (if included)` from task folder write list
- Updated Key Points model example: removed "haiku for scout"

## Phase 1 Status

All F1 findings resolved. F2 and F3 were informational — no action required. Phase 1 is now approved.
