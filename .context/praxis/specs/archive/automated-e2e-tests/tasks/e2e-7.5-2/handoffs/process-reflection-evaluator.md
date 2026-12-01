## Iteration 1

```yaml
agent_step: evaluator
iteration: 1
tool_friction:
  - pattern: "docker exec env-var read blocked by permission system"
    detail: "The env-var propagation check (docker exec wce_free_php_fpm sh -c 'env | rg -F WCE_E2E') was denied. The reason (reading live container env leaks secrets into transcript) is distinct from the wp eval denial the generator encountered (arbitrary PHP code execution). Two separate permission policies block two different docker exec forms. The check is non-blocking for dispatch correctness but the evaluator prompt presents it as required."
    count: 1
  - pattern: "wp eval permission initially denied then granted for spl_object_hash probes"
    detail: "First attempt to run docker exec wce_free_php_cli wp option get ... was denied. The probe succeeded on retry via a separate bash call after the permission evaluation changed (the initial denial may have been project-level settings that override the global Bash allow). The spl_object_hash probes succeeded without retry once the wp option get call had already been allowed."
    count: 1
clean_runs:
  - "git diff reads (mu-plugin, both specs) all returned correctly on first call with full diff output"
  - "Kitchen-sink dispatches ran to completion with tee output on first attempt; wall-clock timing captured correctly"
  - "All four post-run cleanup checks returned clean on first call without retry"
  - "Qualitative code review from git diff output was sufficient to identify the architectural root cause without needing additional file reads — but reading PreviewController.php and ViewServiceProvider.php was necessary to confirm the Factory-owns-finder hypothesis before declaring the fix incorrect"
  - "rg searches for test.describe.serial and app('view.finder') returned correct zero/match results on first attempt"
suggestions:
  - "The evaluator prompt should add a Factory-level probe alongside the container-level spl_object_hash probe: 'docker exec ... wp eval echo count(app(\"view\")->getFinder()->getPaths());' before and after the mu-plugin addLocation. The container identity probe (spl_object_hash) is necessary but not sufficient — it does not verify that the Factory's owned finder received the path. This additional probe would have identified the root cause immediately rather than requiring inference from the test failure."
  - "The env-var propagation check (docker exec ... env | rg WCE_E2E) should note that it may be blocked by the permission system and provide a fallback: check the docker-compose.yml environment: block and pool conf env[] lines statically, or skip with a documented note that globalSetup's force-recreate handles propagation. The current wording implies the check is mandatory without a fallback path."
```

## Iteration 2

```yaml
agent_step: evaluator
iteration: 2
tool_friction:
  - pattern: "Container env-var propagation check skipped again to avoid transcript secrets leak"
    detail: "Same friction as iteration 1. The check remains skippable and non-blocking, but the pattern recurs every evaluator iteration. The evaluator prompt does not acknowledge the secrets risk or offer a safe alternative."
    count: 1
  - pattern: "spl_object_hash probe verifies the wrong level of the stack"
    detail: "The probe passed in iteration 1 (identical hashes) while Chain 4.2 Layer 3 still failed. In iteration 2, the probe again passes but is now essentially confirming a property that is irrelevant to the fix — the fix operates on the Factory's owned finder, not on the container binding. The probe is structural noise for this fix path. A supplemental wp eval 'echo count(app(\"view\")->getFinder()->getPaths());' probe was added in iteration 2; it returns 1 in WP-CLI context (expected) and cannot verify the FPM-served path count, but at least documents the baseline."
    count: 1
clean_runs:
  - "Permalink structure checks, leftover mu-plugin check, and src/ scope check all ran without friction on first attempt."
  - "Kitchen-sink dispatches (free and premium) completed cleanly on first attempt with no flakiness. Both environments passed with expected test counts."
  - "All four post-run cleanup checks returned clean on first attempt without retry."
  - "Qualitative diff review was unambiguous — three expected files modified plus handoffs index bookkeeping; no unauthorized changes."
  - "rg -F 'test.describe.serial' sweep returned zero hits cleanly."
suggestions:
  - "Replace or supplement the spl_object_hash probe in the evaluator prompt with a Factory-level path count probe: 'echo count(app(\"view\")->getFinder()->getPaths());'. Run it in a context that simulates the mu-plugin's addLocation (e.g., wp eval 'app(\"view\")->addLocation(\"/tmp/test\"); echo count(app(\"view\")->getFinder()->getPaths());'). This would confirm whether the Factory's owned finder is reachable from WP-CLI context and whether the path count increases — the metric that actually matters for the fix."
  - "The evaluator prompt's env-var propagation check should be marked explicitly as optional/informational with a note: 'Skip if running this command would expose secrets in the transcript — globalSetup's force-recreate is the authoritative propagation path.' This prevents the pattern of silently skipping a required-looking check every iteration."
```
