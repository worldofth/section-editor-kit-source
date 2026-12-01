```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Post-process script not in scope caused lint:config:field-types to fail with 37/0 on first run"
    detail: "The deliverable inventory listed 6 files; post-process-schema.js was not among them. After the first generate:schema + lint run, all 37 YAMLs failed with 'unknown field type' errors. Diagnosing required running node -e to inspect the generated schema's SectionConfigField structure, which revealed allOf/if/then instead of oneOf. The root cause (post-process-schema.js missing the new file) required a second read of post-process-schema.js, a Deviation edit, and a second generate:schema run."
    count: 1
  - pattern: "Prompt stated 23 field-type YAMLs; actual count was 37"
    detail: "The prompt's discovery-first section said 'validate the 23 existing field-type YAMLs'. The actual directory contained 37. This required no extra work (all 37 passed) but created mild confusion when reading lint output totals."
    count: 1
clean_runs:
  - "All 5 primary source file edits (index.ts, generate-schema.js, check-schema-freshness.js, lint-config-core.js, lint-config.js, package.json) applied on first attempt using verbatim old_string/new_string shapes read from live files."
  - "Pre-edit sanity check bash commands all produced expected hit counts with zero retries."
  - "npm run generate:schema, npm run check:schema, npm run type-check, npm run lint, and npm run test -- all passed first time after the post-process deviation was fixed."
  - "Reading all required context files (lessons, spec.md, templates, source files) completed cleanly via parallel Read calls."
suggestions:
  - "The deliverable inventory should list post-process-schema.js as a potential edit target alongside generate-schema.js, noting 'if a new schema type is added, it must also be added to the schemas array in post-process-schema.js'. The omission was load-bearing — it caused a first-pass lint failure that required diagnosis and a deviation edit."
  - "The prompt's '23 existing field-type YAMLs' count was stale; the spec-creation tooling should verify live file counts before publishing task prompts, or the prompt should use 'all existing field-type YAMLs in the configs/field-types directory' rather than a hardcoded count."
```
