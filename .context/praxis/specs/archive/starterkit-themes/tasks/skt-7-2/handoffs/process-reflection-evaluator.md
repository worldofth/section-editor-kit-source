agent_step: evaluator
predecessor_reads:
  - task_id: "skt-7-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to know which files changed, the deviations (transient-based notice payload, capability choice, admin-page home), and the reality-check state the generator left the site in — used to interpret the leftover marker-tagged 'Fieldwork' page found on premium during pre-test wp-cli inspection as expected (by-design, not a bug) rather than a stray artefact."
tool_friction:
  - pattern: "Wrong site targeted on first browser pass"
    detail: "Ran the full import/idempotency/remove/guard round-trip against the premium site first (commands.json's unqualified `wordpress.*` keys point at premium 'for backwards compatibility', and that's the more familiar default from past sessions). The task prompt's Phase 2 explicitly says 'Free site (config/commands.json -> wordpress.free)'. Caught it after finishing the premium pass, then reran the entire sequence against free.sek.dev.tom-hopkins.com from scratch. No data was lost (premium was cleanly returned to its pre-test state either way), but it doubled the browser-testing time."
    count: 1
  - pattern: "Native confirm() dialog blocks the Remove form submit"
    detail: "First click on 'Remove demo content' did nothing (Playwright's default is to auto-dismiss native dialogs, and agent-browser exposes no dialog-accept command per --help). Worked around by running `agent-browser eval \"window.confirm = () => true\"` immediately before the click, so the real onclick handler's own confirm() call returns true and the real form (with its real nonce field) submits organically. This matches the generator's own note about the same limitation, so it was a known pattern, not a fresh discovery -- but the reflection is repeated here since this is a recurring agent-browser gap worth fixing centrally."
    count: 1
clean_runs:
  - "Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`, `make isAccessible SITE=free`) all succeeded first try, idempotent against already-running containers."
  - "`make test` ran clean in one shot; both suites' pass/fail summary was easy to grep from tail output without needing to read a truncated log file."
  - "agent-browser login flow (fill username/password by ref, click submit, then direct `open` to the target admin.php page) worked first try on both sites, no ref-guessing needed after `snapshot -i`."
  - "wp-cli via `docker exec <container> wp ... --allow-root` was reliable for all count/list verification (no TLS-error fallback needed since none of these queries went through `wp db query`)."
suggestions:
  - "For the 'wrong site targeted' friction: the evaluator prompt could state the free-site requirement even more prominently (e.g., as a bolded first line of Phase 2) since `commands.json`'s own notes field describes unqualified `wordpress.*` as the premium default, which is easy to default back to out of habit."
  - "For the confirm()-dialog friction: since this is the second task in a row where a generator and then an evaluator have independently hit and worked around agent-browser's lack of dialog handling, it may be worth adding a documented pattern (like the docker-db-query fallbacks in commands.json) so future evaluators don't have to rediscover the `window.confirm = () => true` override."
