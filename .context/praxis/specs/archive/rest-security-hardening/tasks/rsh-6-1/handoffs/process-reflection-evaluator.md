agent_step: evaluator

predecessor_reads:
  - task_id: "rsh-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration-1 generator handoff read in full before starting; load-bearing for the grep reconciliation table, the five-part checklist citations, the hero <style> residual disposition, and the role-matrix claims — all of which were independently reproduced rather than trusted at face value."

tool_friction:
  - pattern: "REST base-path discovery loop (Bedrock split-webroot mismatch)"
    detail: "First independent REST probes (curl POST to https://sek.dev.tom-hopkins.com/wp/wp-json/sek/v1/global-sections, mirroring the site's wp-login-url/admin-url convention of a /wp/ prefix) returned HTTP 404 for every role, including admin — which briefly looked like a real regression. Confirmed the routes WERE registered server-side via `wp eval` walking `rest_get_server()->get_routes()` (all 4 global-sections routes present), then diffed https://.../wp-json/ (404) against https://.../wp-json/... without the /wp/ prefix (400, i.e. reached the REST dispatcher) to find the actual base. This Bedrock install serves REST at the site root (/wp-json/...), not under /wp/ like the admin/login URLs in commands.json's wordpress.* block — the two path conventions diverge and commands.json doesn't call this out."
    count: 1
clean_runs:
  - "Independent re-run of the pinned grep enumeration (`rg -n 'global-sections'` with the same 6 exclusions, and the rest_do_request/wp_remote_*/->dispatch( seam) reproduced the handoff's counts exactly (371 matches; zero wp_remote_* hits) on the first try — no flag or pattern discovery needed."
  - "Docker preflight (make up SITE=free/premium, make isAccessible) and make test both succeeded on the first invocation, matching the generator's claimed counts exactly (665/3296/1 skipped free; 313/1647 premium)."
  - "Fresh throwaway-user + application-password REST probing (wp user create, wp user application-password create --porcelain, Basic-Auth curl with base64-encoded credentials) worked cleanly once the base-path issue above was resolved — no retries needed for the create/delete/read 403-vs-200 matrix across editor/contributor/admin."
  - "Reading the 8 PNG screenshots directly via the Read tool (rather than trusting the prose alone) worked without friction and materially increased confidence in the matrix-01/02/04/07 claims."

suggestions:
  - "Add a note to commands.json's `wordpress` block (or a new entry alongside `admin-url-quoting`) documenting that this Bedrock install's REST API base is the site root (`https://<domain>/wp-json/...`) even though `login-url`/`admin-url`/`new-page-url` all carry a `/wp/` prefix. Any future task driving REST probes via curl (as opposed to agent-browser, which resolves relative URLs correctly inside the app) will hit the same 404 discovery loop this reflection describes."
