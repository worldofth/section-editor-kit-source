agent_step: generator
predecessor_reads:
  - task_id: "ftc-7-1"
    handoff: "generator/predecessor-output.md"
    notes: "Static-context file — runtime-read to confirm line numbers and hook implementation shape before authoring. Load-bearing for the regression-net invariant description."
  - task_id: "ftc-9-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iter-1 generator output — read at iter-2 start to identify the exact lines needing correction per evaluator-result-1.md findings F1 and F2."
  - task_id: "ftc-9-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "iter-1 evaluator output — read at iter-2 start to get the specific findings (F1 selector mismatch, F2 silent guard) and suggested fixes."
tool_friction:
  - pattern: "iter-1 section-picker selector mismatch not caught before dispatch"
    detail: "The ComponentListItem source (src/components/ComponentListItem.tsx) was not read during iter-1 authoring to verify the aria-label template. The task prompt described the section-picker pattern without specifying that aria-label uses config.label (space-separated human label), not the YAML handle (hyphenated). iter-2 required reading ComponentListItem.tsx line 41 to confirm the aria-label shape. Reading the source component would have prevented the F1 finding."
    count: 1
clean_runs:
  - "iter-2: Read of evaluator-result-1.md and generator-result-1.md both in parallel on first attempt — no dependency ordering issues."
  - "iter-2: Edit call to replace the section-picker block (selector + guard) applied cleanly on first attempt — old_string was unique in the file."
  - "iter-2: All seven mechanical verification rg commands returned expected output on first attempt."
  - "iter-2: stat -c bundle freshness check confirmed (same bundle hash main-ZP979-eQ.js, now stamped 2026-05-28) — no rebuild needed."
  - "iter-2: Write of generator-result-2.md succeeded on first attempt."
  - "iter-1 (carry-forward from iter-1 reflection): All Read/Bash/Write tool calls in iter-1 resolved on first attempt with no friction."
suggestions:
  - "Add a 'Reachability Pre-Flight: ComponentListItem' step to the generator prompt's Reachability Pre-Flight section, directing the generator to read src/components/ComponentListItem.tsx and verify the aria-label template before authoring the section-picker locator. This would have prevented the F1 finding in iter-1."
  - "The spec-patterns.md note that the clipboard spec uses 'draft' status (line 153) is slightly misleading — the live-preview spec also uses 'draft'. The ftc-9-1 spec correctly uses 'publish' per the Layer 2 REST-search indexing requirement. A one-line addendum clarifying that BOTH existing specs use 'draft' (for their respective Layer 2 surfaces) would prevent a future reader from inferring that only the clipboard spec uses 'draft' (carry-forward from iter-1 reflection)."

# iter-3 addendum

predecessor_reads_iter3:
  - task_id: "ftc-9-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-3 — confirmed F1/F2 fixes intact; used line-pointer references for unchanged sections"
  - task_id: "ftc-9-1"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "critical design finding: subtype mismatch root cause analysis, Option A / Option B decision surface, accessible-name verification note"

tool_friction_iter3: []
clean_runs_iter3:
  - "Edit of kitchen-sink-premium.yaml (Option A: add options.post_type: wce_e2e_test) applied cleanly on first attempt"
  - "Edit of spec header comment applied cleanly on first attempt"
  - "All mechanical verification commands succeeded on first attempt"
  - "Option A selected immediately from evaluator feedback — no ambiguity"
suggestions_iter3:
  - "The predecessor-output.md Existing Fixture Surface section (lines 71–87) stated 'No fixture authoring is required — the existing committed fixture supports the spec end-to-end.' This was accurate for the fixture topology (section binding) but missed the subtype-routing aspect. A 'subtype routing pre-flight' step in the generator prompt — explicitly directing the generator to read getSubtypes() in PostObjectField.tsx and verify the fixture's options.post_type aligns with the spec's created post type — would have prevented the iter-2 critical finding and saved one dispatch cycle."

# iter-4 addendum

predecessor_reads_iter4:
  - task_id: "ftc-9-1"
    handoff: "handoffs/generator-result-3.md"
    notes: "iter-4 — confirmed all iter-3 fixes intact; used line-pointer references for unchanged sections"
  - task_id: "ftc-9-1"
    handoff: "handoffs/evaluator-result-3.md"
    notes: "root cause confirmed (exclude_from_search=true default for public=false), preferred fix named (mu-plugin Path 1), sibling-registration convention named (wce_descent_test + wce_e2e_test_tabs)"

tool_friction_iter4: []
clean_runs_iter4:
  - "Edit of wce-e2e-fixtures.php (add exclude_from_search => false to wce_e2e_test) applied cleanly on first attempt — unique old_string, no retry"
  - "All four mechanical checks (type-check, lint, test, build) passed on first attempt"
  - "All rg verification commands confirmed correct results on first attempt"
  - "Parallel context-file reads at session open all resolved without friction"
  - "generator-result-4.md written successfully on first attempt"
suggestions_iter4:
  - "The generator prompt's 'Cross-Source Schema Parity' section already directs reading the mu-plugin to confirm wce_e2e_test registration, but does not include a check that the registration has exclude_from_search=false. Adding an explicit bullet — 'verify exclude_from_search => false for any public=false post type that will be queried via /wp/v2/search?subtype=<type>' — would catch this class of issue at spec-authoring time (iter-1) rather than requiring a Playwright dispatch cycle to discover it. The check is mechanical: rg -F 'exclude_from_search' tests/e2e/mu-plugin/wce-e2e-fixtures.php and verify the target post type has it."

# iter-5 addendum

predecessor_reads_iter5:
  - task_id: "ftc-9-1"
    handoff: "handoffs/generator-result-4.md"
    notes: "iter-5 — confirmed all iter-4 fixes intact (exclude_from_search, fixture options.post_type, spec file); used as delta baseline"
  - task_id: "ftc-9-1"
    handoff: "handoffs/evaluator-result-4.md"
    notes: "root cause confirmed (WP_REST_Post_Search_Handler public=true gate), recommended rest_post_search_subtypes filter — required verification against installed WP version"

tool_friction_iter5:
  - pattern: "Evaluator-recommended filter hook absent in installed WP 6.9.1"
    detail: "rest_post_search_subtypes was recommended in evaluator-result-4.md and the prompt. rg -rn 'rest_post_search_subtypes' site/ returned zero hits. Required reading WP core source directly to find the correct alternative (wp_rest_search_handlers at rest-api.php lines 334-342). The prompt's verification directive ('confirm the filter hook name by reading WordPress core source') was the correct guard that prevented applying a non-existent filter."
    count: 1
  - pattern: "Obfuscated WP core class names in grep results"
    detail: "rg for 'WP_REST_Post_Search_Handler' returned lines containing 'class n extends WP_REST_Search_Handler' (obfuscated class name), making it briefly ambiguous whether the file was a minified artifact or the authoritative source. Resolved by reading the actual class file which showed full unobfuscated source."
    count: 1

clean_runs_iter5:
  - "All four mechanical checks (type-check, lint, test, build) passed on first attempt — PHP-only change"
  - "Edit to mu-plugin applied cleanly on first attempt — unique old_string"
  - "Reading WP core files (class-wp-rest-post-search-handler.php, class-wp-rest-search-handler.php, rest-api.php) confirmed correct hook and property visibility in a single pass"
  - "generator-result-5.md written successfully on first attempt"

suggestions_iter5:
  - "When an evaluator recommends a specific WordPress filter hook name (e.g. 'rest_post_search_subtypes'), the evaluator prompt should include a directive to verify the filter exists in the installed WP version (rg -rn '<filter_name>' site/web/wp/wp-includes/) before naming it. The evaluator-result-4.md recommendation was accurate for some WP versions but incorrect for WP 6.9.1, costing one generator iteration to discover the correct alternative."
  - "The prompt's 'verify the fix by reading the WordPress core source to confirm the filter hook name' instruction was the correct preventive guard. Future prompts that name WordPress filter hooks should always include this verification step."
