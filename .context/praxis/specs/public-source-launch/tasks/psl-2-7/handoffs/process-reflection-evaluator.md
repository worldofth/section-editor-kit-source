# Process Reflection: psl-2-7 evaluator (iteration 1, assessment)

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-1.md, generator-result-2.md, evaluator-result-2.md"
    notes: "enumeration command and strata (reconcile.mjs STRATA) were load-bearing; per-stratum baseline from reconciliation.md"
  - task_id: "psl-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "A8 evidence (psl-2-3) section"
  - task_id: "psl-2-4"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "wp_is_block_theme baseline-notice attribution; docs-site informational residuals"
  - task_id: "psl-2-5"
    handoff: "handoffs/generator-result-1.md, evaluator-result-1.md"
    notes: "route/handle tables, docs-site D4 hits, browser method (throwaway page from existing _sekeditor_data)"
  - task_id: "psl-2-6"
    handoff: "handoffs/generator-result-1.md, evaluator-result-1.md"
    notes: "template and framework residue; whole-domain zero"
tool_friction:
  - pattern: "Read shell-hazards.md with cat instead of the Read tool"
    detail: "The first Bash call batched `cat shell-hazards.md` with an ls. It worked (no `=====` separator), but it went against the prompt's instruction."
    count: 1
  - pattern: "Passing an argument to `wp eval` inline"
    detail: "`wp eval \"$CODE\" 4` failed with 'Too many positional arguments'. Re-ran with the post id printf-substituted into the code string."
    count: 1
  - pattern: "Environment variable placement in a one-line node -e"
    detail: "`node -e '...' S=$S` does not set env; process.env.S was undefined and writeFileSync failed. Fixed with `export S=...` before the call."
    count: 1
  - pattern: "Parsing a markdown table with a letters-only regex"
    detail: "My reconciliation.md stratum regex `[a-z-]+` skipped `tests-e2e` (it has a digit), so two baseline cells read `undefined`; filled from the file by hand."
    count: 1
clean_runs:
  - "check:prefix (whole, per slice, --include-docs) and the DOMAIN_ROOTS/EXCLUDED_PATHS node -e domain list worked first time; I stored the NUL list in a file and reused it for all four Phase 2 checks."
  - "Allowlist attribution: I wrote a small scratch script that applies each allowlist.yaml regex per line, instead of reading hundreds of hits by eye."
  - "Running Plugin Check's own Prefix_Scanner standalone in the free php-cli container (docker cp to /tmp, plugin-check vendor autoload, three WP shims) gave the exact prefix sets for both pass views in one call, and explained F1."
  - "One planted run covered both includes/ and starter/ (distinct stems, so the plants could not form a candidate prefix themselves)."
  - "Sequential Playwright runs, both releases and both builds green first time; agent-browser login, preview fetch patch and save round trip worked first time on both sites."
suggestions:
  - "Phase 3 step 1 asks which prefixes the scanner detects but gives no method. Name the standalone-scanner probe in the prompt (docker cp the artifact to the php-cli container's /tmp, then run Prefix_Scanner::load_files with the default ignore list on and off). That is the only way to see final_prefixes, because the report does not record them."
  - "Phase 2 check 3's Data Models literals `sek-docs-` and `sek-pro-` are prefixes broader than the allowlist was built for. They hit repo names and DOM ids that reconciliation.md dispositions out-of-scope. Either list these in the prompt as expected or have psl-2-1-style rules cover them, so the check reads zero without judgement."
  - "Add a `wp eval-file` or argument-substitution example to commands.json for seeding throwaway pages, since `wp eval` takes no positional args."
```

## Iteration 2

```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-7"
    handoff: "handoffs/evaluator-result-1.md, generator-result-1.md, decision-1.md, generator-result-2.md"
    notes: "own iteration-1 scratch scripts (e/enum.mjs, e/attr.mjs, e/slugtok.txt) survived in the session scratchpad and were reused verbatim, so the re-run is method-identical"
tool_friction:
  - pattern: "make isAccessible reports only one site"
    detail: "The recipe's tail output showed only the premium URL; confirmed the free site separately with curl -k. Minor, one extra call."
    count: 1
clean_runs:
  - "Diffing the new enum-report.json against iteration 1's isolated the single new arrival (the plugin-check.sh comment prose) in one node call, instead of re-reconciling 1159 forms by hand."
  - "Planted control with _v2 names, real run and the step-1 node -e tally all worked first time; generator's harness-note claims were checked line by line against the installed source."
  - "git diff -U0 | rg for non-comment changed lines proved the plugin-check.sh edit comment-only in one call."
suggestions:
  - "In verification mode, the prompt could say explicitly that the iteration-1 scratch enumeration/attribution scripts may be reused, and that the diff of the enumeration report against iteration 1 is the expected Phase 1 evidence; that keeps the re-run cheap and method-identical."
```
