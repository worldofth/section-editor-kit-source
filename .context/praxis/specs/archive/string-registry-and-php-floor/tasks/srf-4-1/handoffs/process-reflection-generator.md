agent_step: generator
predecessor_reads:
  - task_id: "srf-2-1"
    handoff: "site/web/app/plugins/section-editor-kit/../../../../../packages/sek-core/src/Support/ArrayRegistry.php (read as live source, not a handoff file)"
    notes: "Read the live trait source directly rather than srf-2-1's generator-result handoff, since the task prompt pointed at the live file path as the authoritative contract and the trait hasn't changed since srf-2-1 shipped."
  - task_id: "srf-3-1"
    handoff: "site/web/app/plugins/section-editor-kit/includes/DocsLinks.php (read as live source, not a handoff file)"
    notes: "Read the live converted file directly as the shape template, per the task prompt's explicit instruction to confirm the shape against the live file rather than trust a paraphrase."
tool_friction:
  - pattern: "Bash tool double-tag call rejected"
    detail: "First attempt to run two independent Bash commands used two <Bash> tags inside one invocation instead of two separate tool_use blocks in the same message; the harness rejected it with an InputValidationError (unexpected parameter Bash). Fixed by issuing the two Bash calls as separate tool_use blocks in the same message."
    count: 1
  - pattern: "No local php binary"
    detail: "php -l against the plugin files failed with 'command not found' since PHP only exists inside the docker containers, not on the host. Discovered via docker ps that the project's docker stack (sek_free_*, sek_premium_*) was already running, then used docker compose exec against php-cli for syntax checks and make test / make make-pot for the real validation gates."
    count: 1
clean_runs:
  - "The bulk mechanical rename in AdminPages.php (44 of 49 methods, zero-arg and 5-arg parameterized) was done via a single Python script using per-method regex substitution rather than 49 manual Edit calls — ran clean on first attempt, verified immediately after with the repo-wide rg sweep."
  - "docker compose exec php-cli php -l per changed file, then make test (both suites) and make make-pot ran clean on first attempt with the docker stack already up — no container startup friction."
  - "grep-based cross-file caller discovery (looping rg -c/-l per method name across the whole repo before editing) correctly surfaced all 3 non-AdminPages.php caller files (Settings.php, ConfigFormHandler.php, DemoContentHandler.php) and correctly flagged the pro-plugin false positives (addNewLabel/categoryColumnHeader/actionsColumnHeader/editLabel) for investigation before assuming they were in-scope callers."
suggestions:
  - "For the 'Bash tool double-tag' friction: no prompt change needed — this was a one-off harness-interaction mistake, not a repeated pattern from ambiguous task instructions."
  - "For future free-plugin Strings.php migration slices (srf-4-2/srf-4-3): the task prompt could pre-empt the pro-plugin false-positive by naming it explicitly (pro ships its own separate SEKPro\\Strings class with several identically-named methods, e.g. addNewLabel/editLabel/categoryColumnHeader/actionsColumnHeader) so the next generator doesn't have to independently re-derive that these are unrelated via a namespace/use-statement check."
