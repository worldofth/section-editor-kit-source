agent_step: generator
predecessor_reads:
  - task_id: "lpl-3-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Read to confirm status=passed and to source the new client's id-keyed dirty-tracking (sectionValuesEqual, previousValuesByIdRef) and the tracked-id removal-scoping contract, both load-bearing for interpreting the fragments captures during probing. generator-result-1.md was also read for the batch/lifecycle mechanics context, though it was not directly load-bearing for the A8 question itself."
tool_friction:
  - pattern: "wp db query / wp-cli DB access fails with a TLS self-signed-cert error"
    detail: "`docker exec sek_premium_php_cli wp db query ...` failed with `ERROR 2026 (HY000): TLS/SSL error: self-signed certificate in certificate chain` regardless of `--skip-ssl`/`--extra=--ssl-mode=DISABLED`. This is a known, previously-documented environment quirk (found via `.context/praxis/specs/archive/*` session notes after the fact) — the fallback is querying the mysql container directly: `docker exec sek_premium_mysql sh -c \"mysql -uroot -pmysql8 -D wordpress_premium -e '...'\"`, using the root password from `docker/premium-site/docker-compose.yml`'s `MYSQL_ROOT_PASSWORD` default. Worked immediately once found.
    count: 1"
  - pattern: "agent-browser console command returns empty even when a genuine uncaught error occurred"
    detail: "`agent-browser console` (and `console --clear`) never surfaced the crash's stack trace, before or after the crash, across several attempts. Worked around by installing a `window.addEventListener('error'/'unhandledrejection')` + `console.error` monkey-patch via `eval` (mirroring the fetch-capture snippet's pattern) into `window.__sekErrors` BEFORE re-triggering the action, which captured the full stack trace on the next attempt. Likely the console command attaches a listener at invocation time rather than replaying a buffer, so events before the command runs are lost."
    count: 2
  - pattern: "network requests / network requests --filter showed nothing despite real HTTP traffic"
    detail: "`agent-browser network requests` (with and without --filter) returned 'No requests captured' even immediately after a captured fetch was visible via the custom fetch-patch. Abandoned this surface entirely in favor of the prescribed `sek-preview-payload-capture` fetch-patch snippet, which worked reliably throughout."
    count: 1
  - pattern: "scoped snapshot noise from the full WP admin menu tree"
    detail: "Unscoped `agent-browser snapshot -i` on the post-edit screen returned dozens of admin-menu links before reaching the editor content; `snapshot -s '#wpbody-content'` cut this down substantially but the ref numbering still shifted between calls as sections expanded/collapsed, requiring a fresh snapshot before each click rather than reusing refs across multiple actions."
    count: 3
clean_runs:
  - "wp post create --porcelain / wp post delete --force / wp post meta get --format=json worked cleanly for throwaway-page lifecycle management."
  - "The prescribed sek-preview-payload-capture snippet (patched onto ifr.contentWindow.fetch) worked correctly across a full editor page reload triggered by PreviewPanel's document.write()-based reload path — the patch survives because contentWindow identity is preserved across document.open()/write()/close()."
  - "Creating the throwaway global section and adding/duplicating __global_wrapper__ references through the real editor UI (agent-browser fill/click/select against snapshot refs) worked smoothly for every step that didn't hit the unrelated add-picker crash."
suggestions:
  - "For future Docker-DB-touching tasks on this repo, commands.json's docker section could add the mysql-container-direct-query fallback (container name + default root password + note about the wp-cli TLS incompatibility) so agents don't have to rediscover it via archived session notes."
  - "For future console-error-capture needs, prefer installing an eval-based error/rejection listener proactively at the start of any probe sequence rather than reaching for `agent-browser console` first — it saves one failed round-trip."
