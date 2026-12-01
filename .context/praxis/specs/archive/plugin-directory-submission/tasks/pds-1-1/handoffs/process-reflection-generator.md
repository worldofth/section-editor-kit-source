```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "docker compose exec inside a while-read loop consumed the loop's stdin"
    detail: "The per-check attribution loop stopped after the first slug because docker compose exec read the remaining slugs from stdin even with -T. Re-ran with a for loop and `< /dev/null` on every exec."
    count: 1
  - pattern: "Redirected stdout of `make wp-cli ... --help` was truncated"
    detail: "`make wp-cli CMD='plugin check --help'` printed only a short stub (and wrote a CLI_Runner fatal to the debug log because the plugin argument is empty); `docker compose exec ... wp help plugin check` gave the full help text."
    count: 1
  - pattern: "Plan flag hypotheses did not match the installed CLI"
    detail: "`--format=json` omits file names and results carry no category, so the category column needed per-category and per-check runs plus `--format=strict-json --fields=file,...`. `--categories` is documented as a bare flag but takes a value."
    count: 2
  - pattern: "Row IDs shifted after splitting mixed-disposition rows"
    detail: "Cross-references to B-IDs written into prose before the final split were stale and had to be re-pointed once the table was regenerated."
    count: 1
clean_runs:
  - "composer show -a / require --dev through direct `docker compose exec` (bypassing `make composer`) worked first time; payload landed gitignored and only composer.json/composer.lock changed."
  - "Byte-for-byte cmp of the re-run output against the saved baseline output confirmed reproducibility for all four passes in one call."
  - "Reading the installed plugin source (Prefixing_Check, Prefix_Scanner, LocalhostSniff, Direct_File_Access_Check) answered the prefixing and coverage-gap questions without guesswork."
suggestions:
  - "In the prompt, name `--format=strict-json --fields=file,...` and note that findings carry no category (use `--categories=<c>` or per-check runs), so the generator skips the discovery pass."
  - "Add a note that the free plugin's dev `vendor/` ships nikic/php-parser v5 which breaks isolated `--checks=direct_file_access`/`prefixing` runs, and recommend `--skip-plugins=section-editor-kit` for any single-check investigation."
  - "Tell generators to assign table IDs only after row splitting is final, or generate prose cross-references from the data."
```
