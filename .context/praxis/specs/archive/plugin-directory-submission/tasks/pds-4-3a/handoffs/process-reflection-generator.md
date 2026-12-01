```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-4-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Gave the free-site state bracket: the dump fields, docker cp + wp eval-file, the theme-dir listing diff, and the remove flow. The Sections page has two removal controls: 'Remove demo install' (starter) and 'Remove demo content' (showcase). Clicking the wrong one would have wiped the showcase, so I matched the button label in the snapshot output before clicking. The pds-4-3 dump script was not preserved (container /tmp was cleaned), so I rewrote it and saved a copy in handoffs/live-state-dump.php for the evaluator."
tool_friction:
  - pattern: "IDE PHP diagnostics noise on test edits"
    detail: "Each Edit to a WP_UnitTestCase test returned ~15KB of 'Undefined type WP_UnitTestCase' / 'Undefined method assert*' diagnostics. The language server does not index the WP test library, so these are false positives. They cost context but no rework."
    count: 4
  - pattern: "check:package source-parity red after a PHP source edit"
    detail: "The gitignored package artifact predates the edit. The fix is `npm run package:free`. The bare `check:package` also fails `placeholder-urls` until pds-6-1, so the useful run is `check:package -- --allow-placeholder-urls`."
    count: 1
clean_runs:
  - "Focused PHPUnit filter (`docker exec -w .../section-editor-kit sek_premium_php_cli vendor/bin/phpunit --filter 'DemoImporter|StarterDemoImporter'`) gave a 5 s loop, and the negative-control swap of the pre-change file gave 4 failures, as expected."
  - "agent-browser login, starter install, editor DOM probe, isolated logged-out session, and both full-page screenshots to absolute paths all worked first time, in both runs."
  - "Both state brackets were STATE-IDENTICAL on the first try; run 2's before dump equalled run 1's before dump."
suggestions:
  - "When a task prompt asks for a live check and the implementation may still be refactored, run the live bracket last, after the final code shape is settled. This run had to repeat the bracket after a late helper collapse."
  - "Keep a canonical state-dump script in the repo (for example under .context/praxis/config/ or as a commands.json snippet) so live-check tasks stop re-authoring it; pds-4-3's copy was lost with the container /tmp cleanup."
  - "Add a commands.json note that the plugin's package/check:package pair should be re-run after any shipped-PHP edit, with `--allow-placeholder-urls` until pds-6-1."
```
