```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-1-1"
    handoff: "handoffs/generator-result-1.md, handoffs/generator-result-2.md"
    notes: "Iteration 2 is the latest; iteration 1 carries the coordination notes (B003 msgid carve-out, phpcs:ignore honouring question, php-parser hazard). pcp-baseline.md was the work list."
  - task_id: "pds-1-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed zero fix:pds-1-2 rows."
  - task_id: "pds-1-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed B051 resolved; re-read AssetLoader.php live before adding its guard and annotations."
tool_friction:
  - pattern: "rg -rn reflex despite the CLAUDE.md warning"
    detail: "One `rg -rn 'AlternativeFunctions' ...` while inspecting the Plugin Check ruleset rewrote every match to `n` (WordPress.WP.n...). Re-read the file with cat instead."
    count: 1
  - pattern: "Annotation placed on the wrong line for a multi-line call"
    detail: "MissingVersion reports on the `null` version-argument line, not the `wp_enqueue_script(` line, so the first annotation was not honoured. It took one extra Plugin Check run to see this and move the comment inside the argument list."
    count: 1
  - pattern: "Escaped message, but the sniff flags another argument"
    detail: "After esc_html()-ing the message, ExceptionNotEscaped still fired on two ConfigFileManager throws because of the third argument ($e, the previous exception). The column number in strict-json output identified it; this cost one extra Plugin Check run."
    count: 1
  - pattern: "Scripted multi-replace asserted count 1 where the snippet occurs twice"
    detail: "The AdminPages data-config island appears identically in both editor branches; the first python replace script aborted on its count assertion (nothing was written). Re-ran it with expected counts per snippet."
    count: 1
  - pattern: "Unexpected deprecation noise in the green test log"
    detail: "Needed a `phpunit --debug` run to attribute the wp_normalize_path/wp_is_stream deprecations to the pre-existing add_submenu_page(null, ...) in AdminPages::registerMenu rather than to this diff."
    count: 1
clean_runs:
  - "The Docker preflight (`make ps`) showed both stacks up, so no make up/down was needed."
  - "Every pcp-baseline.md command line (Pass S, R, per-category, Pass C stub recipe) ran first time exactly as recorded."
  - "Python replace scripts that assert the expected occurrence count per snippet were a fast and safe way to make multi-site edits across large files (Strings.php 108 domain replacements, ClipboardRepository, ConfigFileManager)."
  - "make make-pot / make check-pot and the pot-sweep rg -P check worked first time."
  - "make test was green on the first run after edits (tests forced by the change were updated beforehand)."
suggestions:
  - "In the pds prompt and the php-evaluator template, note that PHPCS reports some sniffs on the offending argument's line (e.g. MissingVersion on the `null` version argument, ExceptionNotEscaped on the chained $e argument), so a `phpcs:ignore` on the line before the call can miss. Verify each annotation with a Plugin Check re-run."
  - "Baseline authoring (pds-1-1-style tasks): when dispositioning a JSON data-island OutputNotEscaped row, check WPCS EscapingFunctionsTrait first. `wp_json_encode` inline at the echo counts as escaping, so `fix` is available and `annotate` is unnecessary. Likewise `%i` (WP 6.2+) removes InterpolatedNotPrepared/UnescapedDBParameter for table names."
  - "Baseline row reasons should be written from a read of the code: B015's 'atomic temp-file swap' and B046's 'config validation path' did not match the source and had to be corrected at annotation time."
```
