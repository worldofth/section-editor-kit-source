```yaml
# iter-1 reflection (preserved for audit trail)
iter_1:
  agent_step: evaluator
  predecessor_reads:
    - task_id: "ftc-9-1"
      handoff: "handoffs/generator-result-1.md"
      notes: "Load-bearing read: confirmed bundle freshness timestamps, cross-source schema parity counts, mechanical verification claims, and section-add selector details before dispatch."
  tool_friction:
    - pattern: "Playwright global-setup required both sites to be up; only premium was started initially"
      detail: |
        First `npx playwright test --project=spot-check-premium` invocation failed immediately with
        "[globalSetup] Free Docker site is not accessible. Run `make up SITE=free` first." The
        evaluator prompt's Docker preflight section (Phase 2 step 1) instructs running
        `make up SITE=premium` and `make isAccessible SITE=premium`, and mentions checking
        `playwright.config.ts` for any shared-setup free-site references before deciding whether to
        also bring up the free site. The prompt condition "if playwright.config.ts references the
        free site in any shared setup — read the config and decide" was acted on, but the shared
        global-setup.ts check (which is not in playwright.config.ts itself) was not discovered until
        the first dispatch failed. One retry required.
      count: 1
    - pattern: "Test output too large for inline display; had to read tail of persisted file"
      detail: |
        `npm run test --` produced ~45 KB of output. The tool returned a truncated preview and a
        path to the persisted file. Required a second `cat ... | tail -50` bash call to confirm
        the overall pass/fail summary. Minor friction, not a blocking issue.
      count: 1
  clean_runs:
    - "Phase 1 mechanical checks (type-check, lint, test, build) all ran first-time with no retries or discovery loops."
    - "Docker status and permalink checks ran cleanly without retry."
    - "rg-based qualitative audit commands (describe.serial, wce_e2e_test, referenced_post, page.request patterns) all returned correct results on first invocation."
    - "Root-cause analysis via ComponentListItem.tsx read — file path located via rg 'ComponentSelector' on first attempt."
    - "Post-run cleanup verification (git status, git diff, ls mu-plugins, wp post list) all passed first-time."
  suggestions:
    - |
      For the Docker preflight step, the prompt says "read the config and decide" whether to bring
      up the free site. The global-setup.ts (not playwright.config.ts) is what gates on free-site
      accessibility. The prompt could be more precise: "Also check tests/e2e/shared/global-setup.ts
      for any free-site preflight — if globalSetup unconditionally checks both sites, run
      `make up SITE=free` proactively before the first `npx playwright test` invocation."

# iter-2 reflection
iter_2:
  agent_step: evaluator
  predecessor_reads:
    - task_id: "ftc-9-1"
      handoff: "handoffs/generator-result-2.md"
      notes: "Primary read for iter-2: F1 selector fix and F2 guard-to-assertion change documented. Load-bearing for understanding what changed since iter-1."
    - task_id: "ftc-9-1"
      handoff: "handoffs/generator-result-1.md"
      notes: "Required carry-forward reading: iter-2 references iter-1 by line numbers for layer shapes, reachability chain, and fixture topology."
  tool_friction:
    - pattern: "Bash output truncated by ~44 KB limit; secondary read required"
      detail: |
        `npm run test --` produced ~44 KB of output. Tool returned truncated preview and a persisted
        file path. Required a follow-up `cat ... | tail -60` to confirm the pass/fail summary.
        Same pattern as iter-1 — minor, not blocking.
      count: 1
    - pattern: "Playwright dispatch exit-1 interrupted wall-clock measurement"
      detail: |
        The timing snippet uses `&& echo "wall-clock: $((END - START)) ms"` — the echo never fires
        on non-zero exit. Observed runtime (~25 s) was read from the Playwright output line
        "1 passed (25.3s)" rather than a precise delta. Wall-clock not recorded in the handoff.
      count: 1
  clean_runs:
    - "Phase 1 mechanical checks (type-check, lint, test, build) all ran first-try with correct cwd prefix."
    - "Docker preflight (make up SITE=premium, make isAccessible, permalink check) ran correctly first-try — free site was already up from a prior run, no globalSetup gate failure this time."
    - "stat -c bundle freshness check ran correctly first-try."
    - "Post-run cleanup verification (git status, git diff, ls mu-plugins, wp post list) all ran correctly first-try."
    - "Root-cause analysis via Read of PostObjectField.tsx and search-combobox.tsx — both file paths known from prior reads; no discovery loop needed."
  suggestions:
    - |
      The timing snippet in the evaluator prompt uses `&& echo` for wall-clock output. On failure
      the echo is never reached and the wall-clock is lost. The prompt could use `;` instead of `&&`
      for the END/echo lines: `; END=$(date +%s%3N) && echo "wall-clock: $((END - START)) ms"` so
      the measurement fires regardless of exit code.
    - |
      The regression-net invariant verification section (Phase 2, step 4) assumes the baseline
      dispatch passed. The prompt should add an explicit branch: "If the baseline dispatch fails
      (exit-1), skip the revert cycle entirely. Record the skip rationale in the evaluator handoff.
      Running the reverted build against a failing baseline produces misleading results (the spec
      fails for a different reason both before and after the revert, masking whether the regression
      is detectable)."

# iter-3 reflection
iter_3:
  agent_step: evaluator
  predecessor_reads:
    - task_id: "ftc-9-1"
      handoff: "handoffs/generator-result-3.md"
      notes: "Primary read for iter-3: Option A fixture fix, accessible-name analysis, cross-source parity counts, and bundle-freshness confirmation."
  tool_friction:
    - pattern: "docker exec blocked by sandbox permissions for permalink check"
      detail: |
        The permalink-structure check (Phase 2 pre-dispatch step 2) requires
        `docker exec wce_premium_php_cli wp option get permalink_structure`. The sandbox denied
        this call. Verified indirectly via `curl -s https://<domain>/wp-json/` returning valid
        JSON (not HTML), which is a sufficient proxy for a non-empty permalink_structure.
        The workaround is valid but the evaluator prompt lists the docker exec step explicitly.
      count: 1
    - pattern: "Two Playwright runs required to confirm consistent failure"
      detail: |
        First run failed. The regression-net invariant verification (revert → rebuild → dispatch →
        restore → rebuild → dispatch) is only meaningful when the baseline passes. A second run
        confirmed the failure was consistent (not a flake), allowing the invariant verification to
        be formally skipped. Without the second run, it would be ambiguous whether to attribute
        the failure to environment instability vs a spec defect.
      count: 1
  clean_runs:
    - "Phase 1 checks (type-check, lint, test, build) all ran first-attempt with exit 0. No retries."
    - "Playwright globalSetup ran without the free-site gate failure seen in iter-1 — free site was already up."
    - "Root-cause discovery (exclude_from_search default for public=false post types) required one pass through usePostSearch.ts, search-combobox.tsx, PostObjectField.tsx, and mu-plugin PHP. No iterative re-reads."
    - "Post-run cleanup verification (git status, git diff, ls mu-plugins) ran first-attempt and correctly surfaced the generator's working-tree delta."
    - "curl-based permalink proxy check ran first-attempt and returned the expected JSON response."
  suggestions:
    - |
      Add an alternative permalink-check path to the evaluator prompt: `curl -s -o /dev/null -w '%{http_code}' https://<DOMAIN>/wp-json/` returning 200 AND response body starting with `{` is sufficient evidence of correct permalink_structure. The sandbox blocks docker exec on shared containers; the curl alternative achieves the same signal without the exec.
    - |
      The regression-net invariant verification section should explicitly document the skip condition: "If the baseline Playwright dispatch fails (non-zero exit code), skip the revert cycle. Record the skip rationale in the evaluator handoff. The invariant verification requires a passing baseline — running the reverted build against a failing baseline spec produces misleading results."

# iter-4 reflection
iter_4:
  agent_step: evaluator
  predecessor_reads:
    - task_id: "ftc-9-1"
      handoff: "handoffs/generator-result-4.md"
      notes: "Primary read for iter-4: documented the mu-plugin exclude_from_search fix, bundle freshness, and mechanical checks. Load-bearing for understanding the iter-4 delta."
  tool_friction:
    - pattern: "Generator diagnosis was wrong; root cause required manual REST endpoint investigation"
      detail: |
        The generator claimed `exclude_from_search => false` would fix the `/wp/v2/search?subtype=wce_e2e_test`
        endpoint. The Playwright dispatch failed at the same Layer 1 assertion. Diagnosing the real cause
        required: (1) manually copying the mu-plugin to the site, (2) running docker compose --force-recreate
        with WCE_E2E_FIXTURES=1, (3) curling the REST endpoint to confirm a 400, (4) checking the PHP-FPM
        container's env vars, (5) reading the WordPress core class
        `class-wp-rest-post-search-handler.php` to discover the `public=true` constraint in the subtypes
        constructor. Total: 5 additional Bash commands beyond the standard dispatch flow.
      count: 5
    - pattern: "php exec in fpm container returned exit 255 for interactive php -r"
      detail: |
        Attempted `docker exec wce_premium_php_fpm php -r "require wp-load.php; ..."` to inspect post
        type properties. The php-fpm container has a restricted shell environment and returned exit 255
        without output. Had to fall back to `docker exec -e WCE_E2E_FIXTURES=1 wce_premium_php_cli wp eval`
        (the CLI container) for PHP introspection.
      count: 1
  clean_runs:
    - "Phase 1 mechanical checks (type-check, lint, test, build) all ran first-try with exit 0."
    - "Docker preflight (make up SITE=premium, make isAccessible, permalink check) ran cleanly."
    - "stat -c bundle freshness check confirmed correct timestamps on first invocation."
    - "Post-run cleanup verification (git status, git diff, ls mu-plugins, wp post list) ran correctly first-try."
    - "WordPress core class file was located via docker exec find on first attempt."
  suggestions:
    - |
      The evaluator prompt's Phase 2 root-cause guidance for prior iterations mentioned `exclude_from_search`
      as the fix direction. The prompt should add a forward-pointer: "If the /wp/v2/search endpoint returns
      HTTP 400 with 'subtype is not one of...', the post type is not in WP_REST_Post_Search_Handler::$subtypes.
      This list is built from get_post_types(['public' => true, 'show_in_rest' => true]). The fix is a
      rest_post_search_subtypes filter, not exclude_from_search." This would have allowed the iter-3 evaluator
      to prescribe the correct fix and avoid iter-4's wrong path.
    - |
      When manually deploying the mu-plugin to verify REST behavior, the evaluator needs to run
      `docker compose --force-recreate` with WCE_E2E_FIXTURES=1 in the environment to activate the
      env-gated plugin. The prompt could add a "Manual REST endpoint verification" sidebar: copy mu-plugin,
      run force-recreate with the env vars set, verify via curl, then clean up. This would have surfaced
      the 400 error diagnosis in one step instead of five.

# iter-5 reflection
iter_5:
  agent_step: evaluator
  predecessor_reads:
    - task_id: "ftc-9-1"
      handoff: "handoffs/generator-result-5.md"
      notes: "Primary read for iter-5: documented the WCE_E2E_Post_Search_Handler subclass + wp_rest_search_handlers filter. Load-bearing for understanding the iter-5 delta and pre-checking REST reachability claims before dispatch."
  tool_friction:
    - pattern: "Trace zip required manual extraction to read network events"
      detail: |
        The Playwright trace is a binary zip at test-results/premium/.../trace.zip. There is no CLI tool
        for structured trace reading without the GUI viewer. Required: unzip to /tmp, then python3 scripts
        to parse the JSON-lines trace and network files. Three separate python3 calls were needed —
        one to locate the DOM snapshot, one to find network events by URL pattern, one to read the response
        body sha1 reference and resolve it from the resources/ directory. Total: 5 additional Bash commands
        beyond the standard dispatch flow.
      count: 5
    - pattern: "Playwright timing snippet uses && so wall-clock echo fires only on success"
      detail: |
        Same pattern as iter-2: the timing snippet `&& echo "wall-clock: $((END - START)) ms"` fires on
        exit 0 only. The spec failed (exit 1), so the echo fired anyway because END was set before EXIT_CODE
        capture. Wall-clock was recorded: 25728 ms. Minor — no blocking issue this iteration.
      count: 1
  clean_runs:
    - "Phase 1 mechanical checks (type-check, lint, test, build) all ran first-try with exit 0. No retries."
    - "Docker preflight (make up SITE=premium, make isAccessible, permalink check, bundle-freshness stat) ran correctly first-try."
    - "Manual REST endpoint verification (copy mu-plugin, docker compose --force-recreate with env prefix, curl) confirmed the iter-5 fix works at the REST level — ran correctly without retry."
    - "Trace extraction (unzip + python3 JSON parsing) located the correct network response and DOM snapshot without iteration."
    - "Post-run cleanup verification (git status, git diff, ls mu-plugins, wp post list) all ran correctly first-try."
    - "Root-cause identification was fast: the DOM snapshot showed a single role=combobox element with data-slot=select-trigger (Radix Select, not SearchCombobox input). Combined with the network trace confirming HTTP 200 from the search endpoint, the selector bug was unambiguous within the first trace inspection pass."
  suggestions:
    - |
      The evaluator prompt should add a "selector-type audit" step in Phase 3 for specs that use
      `[role="combobox"]` as a locator. Radix UI SelectTrigger also renders role="combobox" (as a button),
      so the locator is ambiguous on any page with both a SearchCombobox and a Radix Select. The prompt
      could flag: "Verify the combobox locator discriminates between input[role='combobox'] (SearchCombobox)
      and button[role='combobox'] (Radix Select). A .filter({ hasText: '' }) does not discriminate —
      empty string matches any element."
    - |
      The regression-net invariant verification skip condition is now established across 3 iterations
      (iter-2, iter-3, iter-5). The evaluator prompt should promote this from a suggestion to a first-class
      rule with an explicit heading: "Skip Condition: If the baseline dispatch fails, skip steps 2-7 entirely.
      Record the reason. Do NOT run the revert cycle against a failing baseline."

# iter-6 reflection
iter_6:
  agent_step: evaluator
  predecessor_reads:
    - task_id: "ftc-9-1"
      handoff: "handoffs/generator-result-6.md"
      notes: "Primary read for iter-6: ancestor-scoped combobox locator fix, reachability pre-flight verification, bundle freshness claim. Load-bearing for understanding what changed since iter-5."
  tool_friction:
    - pattern: "Bash output truncated by ~45 KB limit; secondary read required"
      detail: |
        `npm run test --` produced ~45 KB of output. Tool returned truncated preview and a persisted
        file path. Required a follow-up `cat ... | tail -20` to confirm the overall pass/fail summary
        ("130 passed (130) / 2037 tests"). Same recurring pattern across all evaluator iterations.
      count: 1
    - pattern: "git diff tests/e2e/fixtures/ ambiguity — pre-existing generator change vs spec-runtime mutation"
      detail: |
        The post-run cleanup check `git diff tests/e2e/fixtures/` showed a diff in
        kitchen-sink-premium.yaml. Required three additional commands to rule out spec-runtime mutation:
        (1) `git status tests/e2e/fixtures/` to confirm the file was already unstaged before the run,
        (2) `git log --oneline -5 tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` to check
        commit history, (3) `git show HEAD:tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` to
        confirm HEAD lacks the options block. The file is the generator's iter-2 working-tree artifact,
        not a spec mutation. The prompt does not distinguish between these two cases.
      count: 1
  clean_runs:
    - "Phase 1 mechanical checks (type-check, lint, test, build) all ran first-try with exit 0. No retries."
    - "Docker preflight (make up SITE=premium, isAccessible, permalink, bundle freshness) all ran correctly first-try."
    - "All three Playwright dispatches (baseline, reverted, restored) executed cleanly and returned the expected pass/fail/pass results."
    - "Edit + git checkout -- revert/restore cycle for regression-net worked cleanly without friction."
    - "Qualitative audit commands (describe.serial, rg wce_e2e_test, rg wpApiSettings, rg page.request.*) all returned correct results on first invocation."
    - "Cross-spec helper divergence comparison required no file-discovery loops — file paths were already known."
  suggestions:
    - |
      The cleanup invariant check prompt could distinguish the two failure modes for git diff showing
      fixture changes: (a) file was clean before the run and dirty after (spec mutated it — blocker)
      vs (b) file was already dirty before the run (generator working-tree artifact — informational).
      A practical addition: "Before running the Playwright dispatch, capture `git status --short
      tests/e2e/fixtures/` as a pre-run baseline. After the run, compare. Any NEW dirty entries are
      spec-runtime mutations; previously-dirty entries are generator artifacts."
    - |
      The test output truncation is a recurring friction source (every evaluator iteration). The prompt
      could add a one-liner note: "If 'npm run test --' output is truncated, run `tail -20` on the
      persisted file path shown in the tool response to confirm the pass/fail summary line."
