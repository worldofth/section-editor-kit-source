```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ds-4-2"
    handoff: "handoffs/validation-evidence.md"
    notes: "load-bearing — read for the exact deferral reasons (editor-inactive-fields-panel had no orphaned values in the seeded demo; premium-global-sections-list returned 'not allowed to access this page') and the usage-index-empty diagnosis (processed:6/total:6 but sections-ranked returned []), which this task's Steps 3-5 discharge."
  - task_id: "ds-4-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "read for the tier-discipline correction precedent (iteration 2 rewrote the Global Sections deferral prose to remove gating-mechanism naming) — applied the same discipline to this task's own reachability diagnosis, keeping it in generator-result-1.md/validation-evidence.md and out of manifest.yaml."
tool_friction:
  - pattern: "SEK_E2E_FIXTURES set via site/.env had no effect on WP_DEBUG_DISPLAY"
    detail: "Edited the gitignored site/.env with SEK_E2E_FIXTURES=1, expecting Dotenv (PutenvAdapter, loaded fresh per-request) to make getenv('SEK_E2E_FIXTURES') resolve to '1' in development.php's WP_DEBUG_DISPLAY ternary. wp eval confirmed getenv() still returned an empty string. Root cause: docker-compose.yml already declares SEK_E2E_FIXTURES: ${SEK_E2E_FIXTURES:-} on the php-fpm/php-cli services, pre-populating the OS env var (empty) before Dotenv's immutable loader ever runs — an already-present var blocks the file-level override. Fixed by exporting SEK_E2E_FIXTURES=1 in the shell before make down/up so the existing docker-compose interpolation path carries the real value in. Reverted the now-ineffective site/.env edit once this was found."
    count: 1
  - pattern: "agent-browser --full full-page screenshot stitching artifact on a tall admin page"
    detail: "A --full capture of the Hero section with the Inactive Fields panel expanded (page height 3022px) produced a duplicate wp-admin toolbar+sidebar mid-image. Reproduced identically on a second --full attempt (confirmed via visual inspection, not just assumed a fluke). Switched to a focused viewport screenshot (scrollintoview + plain screenshot, no --full) instead, per the RECIPE.md precedent for detail shots — resolved cleanly on the first attempt with the new approach."
    count: 2
  - pattern: "premium-section-usage-list Action column rendered outside the viewport regardless of viewport width"
    detail: "First --full capture at 1920x1080 showed no Action column / View Pages buttons even though snapshot -i listed them as present in the DOM. Investigated via agent-browser eval + getBoundingClientRect(): the table's CSS width tracks the full window width but starts after the sidebar+padding offset, so it always overflows by that offset regardless of viewport size (confirmed by re-testing at 2200px width — same overflow amount). Fixed by collapsing the WP admin sidebar via the existing 'Collapse Menu' toggle before capture, which reduced the offset enough to bring the column into frame at the standard 1920x1080."
    count: 1
  - pattern: "background-task notification for agent-browser scrollintoview"
    detail: "agent-browser scrollintoview e108 unexpectedly ran as a backgrounded task (returned a task ID instead of blocking), producing an empty first read and a stray 'failed' notification for a stale ref after the page had already navigated on. Re-ran the command directly when needed and it resolved without further issue; did not block the capture."
    count: 1
clean_runs:
  - "agent-browser snapshot -i → click → screenshot --full sequence worked first-time for both new admin-surface captures (premium-global-sections-list, premium-section-usage-list) once the underlying DB/file seed was in place."
  - "wp eval-file via docker cp + wp eval-file (per wp-eval-bootstrap-globals) worked cleanly for all four seed/revert script pairs (orphan seed/restore, global-sections seed/delete, usage-index seed/revert) — no autoload-global surprises since each script re-instantiated the service class directly rather than reaching for a bootstrap global."
  - "make down/up preserved the named mysql_data_{free,premium} docker volumes across two full stack restarts (once to apply SEK_E2E_FIXTURES, once to revert it) — confirmed via wp post list returning identical original content before/after both restarts."
  - "docs-site npm run build passed cleanly (33 pages, exit 0) confirming the manifest.yaml edit didn't break the Astro build's manifest consumers."
suggestions:
  - "For the tool_friction 'SEK_E2E_FIXTURES via .env' pattern: RECIPE.md or commands.json could gain a one-line pointer that WP_DEBUG_DISPLAY suppression for capture sessions goes through `export SEK_E2E_FIXTURES=1` before `make up` (a shell env var, not a .env file edit) — would save a future capture session the same three-layer-propagation rediscovery this task hit."
  - "For the tool_friction 'agent-browser --full stitching artifact' pattern: RECIPE.md's existing 'focused viewport for detail shots' precedent could be promoted from an implicit ds-4-2 evidence-log note to an explicit rule of thumb ('if a --full capture of a tall/tall-after-interaction page shows a duplicated toolbar, switch to scrollintoview + plain screenshot') so the next session recognises the symptom immediately instead of re-diagnosing it."
```
