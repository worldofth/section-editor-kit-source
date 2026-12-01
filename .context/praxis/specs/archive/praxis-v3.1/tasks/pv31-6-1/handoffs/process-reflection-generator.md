```yaml
agent_step: generator
tool_friction:
  - pattern: "YAML scalar format mismatch"
    detail: "Initially wrote `handoffs: from: evaluator` as a nested YAML object in the generator step, then caught the inconsistency against standard-pipeline.yaml which uses the scalar string `from:generator`. Required an Edit to correct to `from:evaluator`."
    count: 1
clean_runs:
  - "Read calls for standard-pipeline.yaml and composition-diagram.md on first attempt — both found immediately at expected paths"
  - "Targeted Edit calls for the three composition-diagram.md replacements each succeeded on first attempt with sufficient context"
  - "Write for the new pipeline YAML file succeeded without friction"
suggestions:
  - "In the task brief, noting the scalar format for `handoffs: from:X` (as opposed to a nested mapping) would prevent the friction pattern above. A one-line comment example in the task body or a pointer to re-read standard-pipeline.yaml for the exact field format would be sufficient."
```
