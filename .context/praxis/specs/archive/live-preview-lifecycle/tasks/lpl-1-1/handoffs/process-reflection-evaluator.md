agent_step: evaluator
predecessor_reads:
  - task_id: "lpl-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the diff's stated file list, the deliberate 400ms/+500ms (900ms total) timer-advance rationale, and the acceptance-gate self-checks the generator already ran — cross-checked rather than duplicated."
tool_friction:
  - pattern: "Brief's browser-scenario URL does not resolve on either site"
    detail: "The prompt instructs navigating to /wp/wp-admin/edit.php?post_type=main, citing main.yaml's preview:true. Both free and premium sites return WordPress's 'Invalid post type.' error for that URL. Required a background research agent + `wp post-type list` in both docker php-cli containers + reading site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php:80-93 to establish that 'main' is a config-fallback key (used by any post type lacking its own yaml, here 'page' via the absence of page.yaml), not a registered WP post-type slug. Pivoted to post_type=page / Sample Page (post=2) to reach the same config surface."
    count: 1
  - pattern: "iframe src-attribute check does not apply to this implementation"
    detail: "The prompt's iframe-verification step expects to read the iframe element's `src` attribute to confirm the /sek-preview/{id}/full shape. PreviewPanel.tsx never sets `src` — it POSTs to the URL and writes the response into iframe.contentDocument via document.open/write/close. `agent-browser eval` on `iframe.src` and `getAttribute('src')` both returned empty/null, prompting a pivot to `agent-browser network requests --clear` + `reload` to capture the POST fetch in the network log, plus a contentDocument readyState/title/body-length eval to confirm real rendered content."
    count: 1
  - pattern: "agent-browser network requests missed the initial-load fetch"
    detail: "First `network requests` call (after the page had already fully loaded) showed only admin-ajax.php POSTs, not the /sek-preview fetch — the capture evidently only reflects requests since the log was last read/cleared, or the initial load's fetch fell outside the window queried. Clearing the log (`--clear`) and forcing a fresh `reload` reproduced and captured the /sek-preview/2/full fetch reliably."
    count: 1
clean_runs:
  - "All eight mechanical checks (type-check, lint, test, build:free, build:premium, php-test incl. three-command Docker preflight, lint-config) ran clean on the first attempt with plain redirected-log + `echo exit=$?` invocations — no stash-test diagnostic was needed since nothing failed."
  - "agent-browser login flow (open login-url → fill username/password by @ref → click submit) worked first try with the wordpress.free.credentials from commands.json."
  - "Surface-containment and assertion-flip-direction sweeps (git diff --stat on the four must-be-zero files; the .toBe(false) rg sweep) both matched expectations exactly on first run."
suggestions:
  - "For tool_friction #1: update the lpl-1-1 evaluator/generator prompts (or the linked research artefact) to name post_type=page / an existing page id instead of post_type=main — 'main' is documented in ConfigLoader.php as a fallback config key, not a WP post-type slug, so any future browser-smoke step reusing this brief will hit the same 'Invalid post type' dead end."
  - "For tool_friction #2: rephrase the iframe-verification instruction to match PreviewPanel.tsx's actual mechanism (POST fetch + document.write into contentDocument, no src attribute) rather than an src-attribute check, e.g. 'confirm a POST request to /sek-preview/{id}/full appears in the network log, and the iframe's contentDocument has non-trivial rendered content.'"
