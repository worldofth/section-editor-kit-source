agent_step: generator
predecessor_reads:
  - task_id: "rsh-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing: read for the exact sanitize(array,array):array signature + values-map/config-fields argument shapes; cross-checked against SectionDataSanitizer.php (agreed)."
tool_friction:
  - pattern: "Data-model archaeology across two _sek_data shapes"
    detail: "The wrapper (`{values,lostValues}`) vs flat (values-map keyed by field handle, e.g. `{sections:[…]}`) shapes were not stated in the callsite map; had to read extractValuesAndLostValues(), SectionDescent, and the existing RestEndpointsTest fixtures to determine where the values-map lives for writePostData. Several targeted Reads before the wiring was correct."
    count: 1
  - pattern: "Test harness slashing mismatch"
    detail: "First PostMeta test run: 2 failures. $_POST is slashed by WP and save() wp_unslash()es it; my test set $_POST['sek_data'] to an unslashed wp_json_encode() string, so JSON containing embedded quotes (href=\"…\", console.log(\"…\")) was corrupted by wp_unslash → json_decode failed → save bailed. Fixed by wp_slash()ing the POST value to mirror a real request. Also one assertion looked for an unescaped substring inside JSON-escaped text; fixed by decoding first."
    count: 1
clean_runs:
  - "Both new test suites went green after the two fixes above; full `make test` passed both suites first try (no baseline red)."
  - "Reused the RestEndpointsTest anonymous-subclass ConfigLoader stub pattern for both new test files with no friction."
  - "Reflection invocation of the private writePostData for the defense-in-depth branch worked first attempt."
suggestions:
  - "The callsite map could name the two `_sek_data` shapes (wrapper vs flat) and where the values-map lives for writePostData, to save the data-model archaeology in the friction list above."
  - "A shared test note that `$_POST['sek_data']` must be wp_slash()ed in save-path unit tests (mirroring WP superglobal slashing) would prevent the slashing-mismatch class of failures."
