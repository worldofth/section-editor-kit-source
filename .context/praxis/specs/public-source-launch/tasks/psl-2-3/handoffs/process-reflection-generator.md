## Iteration 1

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "highest iteration; scope came from the live mapping.yaml rows, not the handoff"
  - task_id: "psl-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "its State-for-psl-2-3 note (MARK_RE left old, shared files) was load-bearing"
tool_friction:
  - pattern: "php not on the host PATH"
    detail: "A host-side `php -l` loop over 100+ changed files failed for every file (command not found) and printed ~200 lines of noise; reran inside the premium php-cli container. The one file outside the site/ bind mount (tests/e2e/mu-plugin) cannot be linted there."
    count: 1
  - pattern: "zsh glob with no match aborting a compound command"
    detail: "`rg ... docs-site/*.md*` failed with 'no matches found' and the whole line, including the rg that mattered, did not run; reran without the glob."
    count: 1
  - pattern: "JSON shape assumption"
    detail: "`_sek_data` is `{page_tabs:{content_tab:{content:[...]}}}`, not a flat array; the first node one-liner threw 'a.map is not a function' and had to be rewritten after looking at the head of the value."
    count: 2
clean_runs:
  - "Reusing the checker's own loadContract/findLineHits to drive the substitution made the row-by-row cross-check automatic: the dry run listed every old->new pair with a count, the apply run took one command, and the sweep reached zero first time."
  - "Running the whole edit set in one process met the no-request-between-edits rule for the version gate without any ordering juggling."
  - "All gates (make test, vitest, check-pot, release:free, plugin-check, both Playwright projects) passed first time."
suggestions:
  - "Add to the prompt that the host has no php binary and PHP syntax checks run in the php-cli container (premium container for Pro files), and that a plain `wp eval-file` seed needs the script under site/; this removes the host php -l detour."
  - "State in the prompt that for the sage browser check Fieldwork (post 4) carries starterkit handles and renders nothing in sage, so a seeded header-5/cta-1 page (envelope shape in commands.json) is the expected path, not a fallback."
```
