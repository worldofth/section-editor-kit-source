```yaml
agent_step: generator
tool_friction:
  - pattern: "Composition-diagram entry word-count overshoot requiring a second Edit pass"
    detail: "First draft of the Pipeline Types entry was 83 words (3 over the 80-word budget). Caught by explicit wc -w probe post-authoring; required a second Edit call to trim to 77 words. A pre-authoring word-budget rough-count against the three existing entries would have caught this before the first write."
    count: 1
clean_runs:
  - "Pre-authoring Bash probes (ls base/, rg Pipeline Types heading, rg evaluator-first-pipeline) all returned expected results first attempt — no stale paths, no renamed headings."
  - "audit-pipeline.yaml authored and written in a single Write call; no retries needed."
  - "All five pre-publish verification greps (step count, type: human count, type: orchestrator count, composition-diagram entry presence, line ordering) returned expected results first attempt."
  - "Parallel Read calls for all five context files (spec.md, handoff templates, three base pipelines) resolved cleanly in one batch."
suggestions:
  - "For composition-diagram Pipeline Types entries, add an explicit pre-authoring word-budget check: count words in the three existing entries (they average ~65 words) and target that range before writing. This prevents the post-write trim cycle."
```
