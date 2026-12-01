```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Replace-all vs single-occurrence edit disambiguation"
    detail: "The two pre-existing execFileSync sites in migrations-recursive-descent.spec.ts used 'DOCKER_PREMIUM_CLI' in their 'exec' array position. Using replace_all on \"'exec', DOCKER_PREMIUM_CLI,\" was safe because the string was unique to those two array positions (not duplicated in other code paths). However, I had to be careful to run replace_all only for that specific substring and not for the constant name itself (which appeared in the import and the const declaration). Required deliberate scoping of each Edit call."
    count: 1
  - pattern: "Sequential multi-site editing in a large file (mass-migration-admin.spec.ts)"
    detail: "mass-migration-admin.spec.ts has 1324 lines with 7 independent test bodies, each with its own fixture setup and teardown block. Each conversion required targeting a unique surrounding context (the test title or a distinct variable name like acceptTestPostId vs deleteTestPostId). No edits failed, but the large number of sequential Edit calls (14+ for this file alone) required careful context-window management — each old_string needed to be unique enough in the file to avoid ambiguity."
    count: 1
clean_runs:
  - "TypeScript type-check (npx tsc --noEmit) passed on first run with exit 0 — no type errors introduced."
  - "ESLint passed on first run with exit 0 — no lint warnings or errors."
  - "rg -F 'execSync(' sweep returned zero matches (exit 1) on first check after all edits — no missed sites."
  - "All lesson-fold edits (index.yaml weight bump, summary rewrite, detail file append, new lesson creation) went through cleanly without requiring re-reads or retries."
  - "Write-then-register sequence for the new lesson was followed cleanly: test-docker-exec-discipline.md was written first, then index.yaml was edited to append the entry and increment total_lessons."
suggestions:
  - "For large spec files with many independent test bodies (each with fixture setup + teardown), the prompt could include a structured list of test body names and their approximate line ranges so the generator can target each edit with confidence rather than searching the file mentally."
```
