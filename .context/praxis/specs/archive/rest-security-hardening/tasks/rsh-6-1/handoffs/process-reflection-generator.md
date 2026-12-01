agent_step: generator
predecessor_reads:
  - task_id: "rsh-5-review"
    handoff: "reviews/phase-5-review.md"
    notes: "Read to understand the hero <style> residual's origin (finding M1) before Step 1 sweep; this read, combined with a live-source check, is what surfaced that the residual was already closed by commit 61478561 rather than open as the task prompt described."
  - task_id: "rsh-1-1 through rsh-5-2"
    handoff: "spec.md (Predecessor Output summary) + live source re-verification per handoff-runtime-read"
    notes: "Task prompt's Predecessor Output section was used as a map, not a source of truth; every cited file:line was re-read live before inclusion in the checklist table."
tool_friction:
  - pattern: "WordPress classic-editor TinyMCE Code/Visual mode sync trap"
    detail: "Typing a script payload into a wysiwyg field's raw-text ('Code') mode via agent-browser fill/type, then clicking Save Draft directly, silently discarded the typed content — the stored _sek_data came back with an empty quote field twice in a row. Root cause: WP's classic editor calls tinymce.triggerSave() before submit, which copies FROM the TinyMCE iframe INTO the textarea; since the iframe was never resynced after editing in Code mode, the stale (empty) iframe content overwrote the raw text I'd typed. Fix: after typing in Code mode, click 'Visual' to force switchEditors.go() to push the raw HTML into the iframe, THEN save."
    detail_extra: "Also needed 'type' (real keystrokes) rather than 'fill' (direct value assignment) for the first successful capture, though the root cause was the mode-sync issue, not the input method."
    count: 3
  - pattern: "Stale accessibility-tree refs after snapshot re-scope"
    detail: "Switching between a full-page snapshot and a selector-scoped snapshot (snapshot -s '#wp-wysiwyg-...-wrap') resets ref numbering from e1 each time. Clicking an @eN ref captured from a full-page snapshot after taking a scoped snapshot (or vice versa) fails with 'Unsupported token' or targets the wrong element. Had to re-snapshot at the correct scope immediately before each click/fill rather than reusing refs across scope changes."
    count: 2
  - pattern: "WP REST required-arg validation runs before permission_callback"
    detail: "First curl probe for the Contributor/Editor 403 check omitted the create route's required params (unique_id, section_data, name) and got HTTP 400 rest_missing_callback_param instead of 403 — WP_REST_Server validates required args before invoking permission_callback, so an under-specified probe looks like it 'passed' the permission gate when it never reached it. Fixed by reading the route's args schema (RestController.php:610-660) and supplying valid values for every required field before re-probing."
    count: 1
clean_runs:
  - "Application-password-based curl probes (wp user application-password create --porcelain, then curl -u user:apppass) worked first try for all four roles' write-403/200 checks — a clean, fast way to exercise the real permission_callback code path without fragile nonce/cookie plumbing."
  - "docker-db-query fallback-1 (wp eval with global $wpdb) worked first try for reading _sek_data and row counts, no TLS-cert friction encountered since I used wp post meta get / wp eval directly rather than wp db query."
  - "Two parallel general-purpose research subagents (grep completeness sweep + five-part checklist walk) both returned clean, well-cited, independently-verifiable evidence tables on the first dispatch — no re-prompting needed. One of them independently caught the stale hero-<style>-residual framing without being told to look for it, which is a strong signal the delegation was well-scoped."
  - "make up SITE=free / make up SITE=premium / make test / make down (both sites) all worked without retry."
suggestions:
  - "For any future task authoring TinyMCE Code-mode payload edits via agent-browser: add an explicit note to browser-testing config (commands.json classic-theme-testing section) that after typing in Code mode, the editor MUST be switched back to Visual before the outer form is submitted, or the raw edit is silently discarded by tinymce.triggerSave(). This bit rsh-2-2's evaluator too (per its handoff, it used the hidden sek_data field directly rather than TinyMCE) — worth codifying as a named gotcha since two separate tasks now independently worked around the same trap."
  - "For pre-ship grep / checklist tasks with this much research breadth, delegating to parallel background subagents (rather than doing the file-reading in the main generator thread) was a good call — it kept the main thread free to drive the stateful browser session concurrently and completed faster than sequential execution would have."
