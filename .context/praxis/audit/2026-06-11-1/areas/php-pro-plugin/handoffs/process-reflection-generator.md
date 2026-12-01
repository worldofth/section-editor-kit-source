```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "rg with pipe character in pattern requires careful quoting"
    detail: "First rg invocation used shell OR syntax (\\|) which silently returned no results; switched to separate rg calls or multi-pattern quoting. Affected test-coverage searches."
    count: 2
  - pattern: "RestController.php required paginated reads"
    detail: "RestController.php is 2384 lines; the Read tool capped at 1417 lines on first call, requiring a second Read with offset=1418 to reach the migration handlers."
    count: 1
clean_runs:
  - "Catalogue entry read cleanly on first attempt — all four required sections (pre-filter, prompt fragment, Do NOT flag, exemplar findings) present and clearly delineated."
  - "Source file discovery via ls was clean; directory structure matched recon-plan description."
  - "Baseline directory identified cleanly; lint.txt and type-check.txt confirmed clean state."
  - "BootstrapTest.php read confirmed test coverage for the key registration surfaces, allowing correct exclusions from findings."
suggestions:
  - "For large PHP controller files (>1000 lines), the dispatch prompt could note that multi-page reads are expected and include the file's line count in the area context, avoiding the truncation surprise on the first read."
```
