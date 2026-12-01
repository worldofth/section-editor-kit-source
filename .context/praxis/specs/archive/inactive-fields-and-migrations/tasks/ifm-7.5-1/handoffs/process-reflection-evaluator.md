```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: ifm-7.5-1
    handoff: handoffs/generator-result-1.md
    notes: Read at session start to understand the Approach Decision (Option B),
           files changed, sectionPath shape, and test corpus coverage claims before
           running mechanical checks.
tool_friction:
  - pattern: docker exec sandbox permission denial
    detail: >
      `docker exec wce_premium_php_cli wp post meta get 222 _wce_data --allow-root`
      was denied by the sandbox (reading post meta from a shared Docker site).
      The live-fixture check for post 222 could not be completed with the
      canonical command. Used the header-5.yaml grep as the available fixture
      verification instead.
    count: 1
  - pattern: Playwright trace inspection via Python zip parsing
    detail: >
      `npx playwright show-trace --json` is not a valid flag. Had to parse
      trace.zip directly using Python's zipfile module to extract action events
      from 0-trace.trace. The trace file structure (multiple *.trace files per
      zip, NDJSON encoding) required inspecting each file's line count and
      event types before identifying the actionable trace (0-trace.trace
      containing the fixture-creation and page-navigation actions). This
      added ~5 round-trips of Bash calls before the root-cause `[SectionEditor]
      No .cf-section-editor containers found` console warning was found.
    count: 5
clean_runs:
  - "type-check, lint, test, build:free, build:premium all exited 0 on first invocation without surprises."
  - "git stash-test was not needed — the Playwright spec is new code from the generator; there was no pre-existing baseline to separate."
  - "rg -F path-enumeration grep returned 0 hits on first attempt."
  - "Source-vs-bundle mtime comparison was straightforward: bundle was rebuilt minutes after source edits."
suggestions:
  - >
    The evaluator prompt does not specify how to inspect a Playwright trace.zip
    when `npx playwright show-trace` has no structured output mode. Adding a
    note to the prompt (or a utility script) that extracts the last N action/
    console events from the NDJSON trace files would eliminate the Python
    zip-parsing discovery loop. Alternatively, noting that 0-trace.trace is the
    per-test action trace and that console events appear in it would save 3-4
    Bash calls.
  - >
    The evaluator prompt instructs `docker exec wce_premium_php_cli wp post meta
    get 222 _wce_data --allow-root` as a fixture-preservation check. This command
    is routinely blocked by sandbox permissions. The prompt should offer an
    alternative (e.g., read the staged meta from a fixture file, or note that the
    header-5.yaml grep alone is sufficient for the evaluator's purposes). Documenting
    the expected sandbox restriction avoids the "try then hit denial" friction.
```
