```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "## For pds-4-2 block (pin 7.1.2, Tested up to 7.1, B043 message) plus the stack-state coordination note"
  - task_id: "pds-4-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "confirmed the generator's Tested up to / B043 values (line 31); the evaluator's value wins on conflict, and there was none"
tool_friction:
  - pattern: "rg exclusion glob relative to a subdirectory search root"
    detail: "The prompt's `-g '!tests/**'` did not exclude site/web/app/plugins/section-editor-kit/tests/ when the search root was that plugin dir; the fonts sweep returned exit=0 on a test assertion. Re-ran with `-g '!**/tests/**'` (exit=1)."
    count: 1
  - pattern: "Evidence invalidated by a late wording edit"
    detail: "A final readme wording pass came after the first package:free / check:package / plugin_readme / Pass S runs. source-parity compares the artifact to the working tree, so all four had to be re-run to keep the evidence matched to the final file."
    count: 1
  - pattern: "Handoff line citations drifted from the live file"
    detail: "Three file:line citations in the truthfulness table were off by a few lines (cited from memory of a nearby read); a spot-check sed caught them and they were corrected before handoff."
    count: 1
clean_runs:
  - "make make-pot / make check-pot / make test / the --testdox per-file invocations (cross-dir bootstrap shape for the pro file) all worked first time"
  - "`plugin list-checks --format=csv` found the readme slug (`plugin_readme`) in one call; the Pass S strict-json output was parsed with the `rg -o '\"file\"…|\"code\"…'` shape from pcp-baseline.md without mis-slicing"
  - "A side-effect-free REST probe (`wp eval-file` with has_valid_params()/sanitize_params(), no dispatch) settled the maxLength question without writing a clipboard row"
  - "Indexing AdminPages.php (1565 lines) and StarterInstaller.php (939 lines) with `rg -n 'function '` before range reads avoided truncated whole-file reads"
suggestions:
  - "In future prompts, write sweep exclusions as `-g '!**/tests/**'` (or run rg from the plugin dir) so the exclusion actually applies to a subdirectory search root (friction 1)."
  - "Generator template note: run the content-dependent gates (package:free, check:package, Plugin Check readme, Pass S) only after the final prose pass, or plan one mandatory re-run, because source-parity is content-keyed (friction 2)."
```
