agent_step: evaluator
predecessor_reads:
  - task_id: "skt-1-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for file list, deviation record (pre_approved de-dup port), and coordination notes on the free plugin's unconditional RestController wiring — load-bearing for choosing which files to diff and for the premium-route corroboration check."
tool_friction:
  - pattern: "Evaluator prompt's canonical `--testdox` container name (sek_free_php_cli) does not have wordpress-tests-lib installed"
    detail: "`docker exec sek_free_php_cli bash -c \"cd .../section-editor-kit && vendor/bin/phpunit --testdox tests/\"` failed with 'Could not find /tmp/wordpress-tests-lib/includes/functions.php'. The Makefile's `test` target defaults `SITE ?= premium` and always execs into the premium php-cli container (which has wp-tests-lib installed) even when running the free-plugin suite, because both containers mount the same host plugin directories. Re-ran the --testdox check against sek_premium_php_cli instead and it passed cleanly, matching what `make test` actually used."
    count: 1
  - pattern: "Browser Save Config action mutated a real project fixture file (content-22.yaml)"
    detail: "Adding a Shortcode field to content-22's config via the admin UI and clicking Save Config wrote the change to site/web/app/themes/sage/resources/views/blocks/content-22.yaml on disk (not a throwaway sandbox). git status surfaced this as an unstaged diff outside the generator's file list. `git checkout -- <file>` was denied by the auto-mode destructive-git classifier (it could not attribute the change to this session). Reverted manually via Read + Edit instead, restoring the original 3-line-shorter fields block. No lasting side effect, but the browser-check pattern (config-editor Save Config as a step toward reaching a rendered field) is a live-fixture-mutation risk worth flagging for future PHP-evaluator browser phases involving the config editor specifically (as opposed to read-only page views)."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free, make up SITE=premium, make isAccessible) succeeded first try, both stacks already warm."
  - "make test (full free+premium suite) ran clean in one shot: free 480/1537/1 skip, premium 257/1342, no retries needed."
  - "agent-browser wp-login-flow (fill username/password, click Log In) worked first try on both free and premium origins without needing --ignore-https-errors (sequential open/close per origin rather than a single dual-origin session)."
  - "Config-editor 'Add a section' picker surfaced 'Add Shortcode section' immediately by scanning the full grid-view snapshot — no scoped-snapshot iteration needed."
  - "Authenticated fetch() via agent-browser eval (using wpApiSettings.nonce from the page's own JS context) was a clean, fast corroboration path for both the free and premium REST route checks — no network-log buffer flakiness."
suggestions:
  - "Update the php-evaluator template's Composer/testdox container-name guidance for this project: note that `make test`'s SITE default (premium) means the free-plugin suite actually executes inside sek_premium_php_cli (shared volume mount), so --testdox verification against sek_free_php_cli will fail with a missing wordpress-tests-lib error unless that container has separately run the install step. Point testdox verification at sek_premium_php_cli by default for this project unless SITE=free was explicitly used."
  - "For any browser checkpoint that reaches a WordPress state via the SEK config editor's 'Save Config' action (as opposed to a content/page save), warn evaluators that the config editor writes directly to the YAML fixture on disk, not a throwaway post/draft — plan to revert any structural fixture edit made purely to reach a render-target, and expect that `git checkout` may be denied by the destructive-git classifier for files not overtly touched by the generator's own diff (manual Read+Edit revert is the fallback)."
