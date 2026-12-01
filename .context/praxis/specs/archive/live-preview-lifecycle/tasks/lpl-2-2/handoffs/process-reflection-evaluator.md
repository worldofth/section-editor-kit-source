agent_step: evaluator
predecessor_reads:
  - task_id: "lpl-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the generator's self-reported file list, deviation record, and lesson notes (string-rename-breaks-value-asserting-e2e-specs risk assessment) — used to cross-check rather than trust the sweep counts."
tool_friction:
  - pattern: "Relative artifact-path arguments to agent-browser screenshot get misparsed as CSS selectors"
    detail: "`agent-browser screenshot .context/praxis/specs/.../screenshots/foo.png` failed with `Unexpected token \"/\" while parsing css selector` — the CLI's path/selector disambiguation appears to key off a leading `.`, so a project-relative path starting with `.context/` reads as a class selector. Switching to the absolute path (`/data/projects/wp-component-editor/.context/...`) fixed it immediately."
    count: 1
  - pattern: "Brief-stated fixture identifiers (post IDs, container names) did not match the live environment"
    detail: "The prompt named posts 222/224 as known section-bearing premium pages — neither exists (`wp post list --post__in=222,224` returned zero rows); had to discover post 5 via `edit.php?post_type=page` + `wp post meta list`. Similarly the prompt's `<site>_php_cli` docker-exec pattern didn't resolve — `docker exec free_php_cli ...` / `premium_php_cli` both errored 'No such container'; had to run `make ps SITE=free` / `SITE=premium` to get the real names (`sek_free_php_cli`, `sek_premium_php_cli`). Both are explicitly anticipated fallback paths in the brief, so this cost extra round-trips but not backtracking."
    count: 2
  - pattern: "Capturing raw fragment/full response bodies for the strict-parity check required patching fetch inside the iframe's contentWindow, not the top window"
    detail: "First patched window.fetch on the top-level document — zero captures despite triggering edits. The preview app's fetch calls originate from the iframe's own JS context (same-origin, but a separate window object), so the patch had to target `document.querySelector('iframe').contentWindow.fetch`. Once redirected there, captures worked immediately. Also discovered that a full `agent-browser reload` destroys the iframe (and any patch on its contentWindow) before the patch can be reapplied in time to catch the resulting /full request — worked around by relying on the reloaded DOM's outerHTML plus the already-captured /fragments raw body for the parity comparison instead of chasing a raw /full body."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free/premium, make isAccessible) — both green first try, no retries."
  - "make test and npm run lint:config — both ran clean on the first invocation with no flag/path discovery needed."
  - "agent-browser login flow (snapshot -i, fill, click) worked first try using the documented wp-login-flow pattern from commands.json."
  - "All four Playwright dispatches ran sequentially with the prescribed wall-clock wrapper and passed on the first attempt — no concurrent-dispatch race encountered."
  - "All rg sweep commands (single-quoted, brace-containing patterns) matched correctly on the first try by following the search-tool-discipline note in the prompt."
suggestions:
  - "For the tool_friction 'brief-stated fixture identifiers' pattern: the evaluator prompt could soften the post 222/224 reference to 'if unavailable, discover any post_type=page entry with a non-empty _sek_data postmeta via wp post list/wp post meta list' — the fallback path already exists in spirit (target post_type=page entries) but naming specific stale IDs invites a dead-end lookup before the fallback kicks in."
  - "For the iframe-vs-top-window fetch-patch friction: a reusable snippet in commands.json or the evaluator template (e.g. a canonical `agent-browser eval` one-liner for patching `document.querySelector('iframe').contentWindow.fetch` to capture sek-preview payloads) would save the trial-and-error of patching the wrong window first on every future strict-engine-parity check."
