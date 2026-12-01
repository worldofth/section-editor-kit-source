```yaml
agent_step: generator
tool_friction:
  - pattern: "Parallel-tool-call cancellation when one sibling call errors"
    detail: "I batched a Bash ls check for .context/discovery/ alongside several Reads; the ls errored (directory absent — expected), and the parallel tool runtime cancelled a sibling Read (routes.md) as a consequence. Had to re-issue that Read on the next turn. Cost: one extra round-trip."
    count: 1
  - pattern: "Pattern-source reading overhead"
    detail: "To internalise the shape of a praxis conversational skill, I read create-spec/SKILL.md end-to-end (380 lines) and pause/SKILL.md end-to-end. This was prompt-mandated (the prompt's Pre-authoring Checks named both files) and produced genuine signal, but it was the single largest context cost of the task — roughly 10x larger than reading the identity-framework definition files, which were individually ~30 lines each."
    count: 2
clean_runs:
  - "Reading the prompt, context-references, lessons index, and progress index in one parallel batch — all four succeeded first try and gave me enough context to begin structural drafting before any pattern-source reads."
  - "Reading all four identity-framework definition files plus the ikigai question index plus both handoff templates in one parallel batch of seven Reads — all succeeded, no re-reads needed."
  - "Writing the SKILL.md in a single Write call with the full body composed in one shot — no iterative Edit passes were needed."
  - "Confirmatory portability grep ran clean first try with zero matches against the full strip list."
suggestions:
  - "When pre-authoring checks require reading pattern sources end-to-end, the prompt could name the specific line ranges of each pattern source that carry the load-bearing structure (e.g., create-spec phases 1 and 4 plus the gate language, pause context-loading plus primary-tools). The current prompt says 'read at minimum its opening... plus one inter-phase gate' for create-spec, which worked, but reading the whole file was easier than cherry-picking ranges. A pre-extracted shape-guide document would eliminate the cost for future category-skill generators (disc-5-1, disc-5-2, disc-5-3) who will repeat the same pattern-source reads. Relates to 'Pattern-source reading overhead' friction."
  - "For parallel batches that include a Bash availability-probe for an optional/absent path, the probe should go in its own turn — otherwise a non-zero exit code on the probe can cancel sibling Reads. Relates to 'Parallel-tool-call cancellation when one sibling call errors' friction."
```
