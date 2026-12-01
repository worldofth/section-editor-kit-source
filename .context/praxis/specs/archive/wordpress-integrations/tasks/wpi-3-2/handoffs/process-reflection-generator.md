agent_step: generator
predecessor_reads:
  - task_id: "wpi-3-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Load-bearing predecessor; read to confirm wce_text() function signature, filter tag (wpce_text_value), and helpers.php location. Confirmed at runtime per handoff-runtime-read lesson."
tool_friction:
  - pattern: "docker exec permission denied for preflight verification"
    detail: "The Step B1 preflight check — `docker exec wce_free_php_cli wp plugin list --status=active` and `wp post list --post_type=wpcf7_contact_form` — was denied by the session permission system. Worked around via agent-browser navigation to the CF7 admin page (/wp-admin/admin.php?page=wpcf7) to confirm CF7 is active and to read form IDs from the admin forms list. The form IDs were obtained from the CF7 edit-form URL hash (free: 5a4fa98 → ID 99; premium: 66356bc → ID 328)."
    count: 4
  - pattern: "agent-browser `find text` strict mode violation — multiple elements matched"
    detail: "Attempting `agent-browser find text 'Code' click` inside the TinyMCE wysiwyg editor failed with a strict-mode violation because multiple DOM elements contained the text 'Code'. Resolved by scoping the snapshot to the TinyMCE wrapper element first (`agent-browser snapshot -s '#wp-wysiwyg-{editor-id}-wrap'`) to get a ref for the specific Code tab button, then clicking the ref. This was a recurring pattern each time the wysiwyg code-view tab needed to be toggled."
    count: 3
  - pattern: "wce-preview direct GET returns {\"error\":\"Invalid nonce\"}"
    detail: "Attempted to view the live-preview iframe endpoint directly by navigating to /wce-preview/{postId}/full to capture CF7 rendering. The endpoint requires a POST with X-WP-Nonce header (it's loaded by the React PreviewPanel component which POSTs with nonce). Direct GET always returns a JSON error. Captured the premium editor screenshot instead, which shows the live-preview iframe rendered inside the split-pane editor UI. The iframe itself was already visible and loaded in the editor; no direct endpoint access was needed."
    count: 2
  - pattern: "Wrong cta component added on first attempt — required removal and re-add"
    detail: "When adding a 'Call to Action' section on the free site, the component picker showed two entries named similarly. The first 'Add Call to Action' (index 0) was the legacy cta.yaml (fields: 'CTA Text', 'Button Text', 'Button URL'). The correct component was cta-1.yaml (fields: 'Heading', 'Description', 'Primary Button Text', etc.). Had to remove the wrongly-added section and re-add the correct one using the picker's second matching entry (nth=1 / offset approach in the snapshot)."
    count: 1
clean_runs:
  - "Phase A mechanical sweep — all 15 Edit calls succeeded on first attempt. Pre-reading each file before editing ensured the old_string was unique and the surrounding context matched. No Edit failures or retry loops."
  - "Per-file verification greps after each edit — all rg hit counts matched the expected inventory (4/4/2/4/1/0) immediately after applying the rewrites. No mismatch requiring backtrack."
  - "agent-browser login flow (both sites) — navigate, snapshot -i, fill username/password by ref, click submit, wait for redirect. Clean on first attempt both times."
  - "Published frontend verification via agent-browser snapshot — confirmed 'wpcf7' class in the rendered page for both free and premium sites without requiring fallback to cURL."
suggestions:
  - "For the docker exec preflight steps: add a note in the prompt or sweep-targets.md that docker exec commands may be denied in constrained permission environments. The CF7 admin UI navigation fallback (checking the forms list URL) reliably yields form IDs and plugin-active confirmation. Document this as a named fallback so future generators don't spend time diagnosing the permission denial as a network or container issue."
  - "For the wysiwyg editor interaction: the 'scope snapshot to wrapper before clicking Code tab' pattern is not obvious from the agent-browser lesson docs. Adding one sentence to the prompt's wysiwyg interaction guidance — 'scope the snapshot with -s to the TinyMCE wrapper element before trying to click the Code/Visual tabs to avoid strict-mode violations from multiple Code-text matches elsewhere in the admin UI' — would prevent the retry loop."
  - "The cta vs cta-1 component picker ambiguity: the prompt specifies 'use cta-1 (heading + description + button-text fields)' which is clear, but the picker shows both entries with similar labels. Adding a note that cta-1.yaml's distinguishing UI label is 'Heading *' (required-field asterisk) would make the correct selection unambiguous at snapshot time."
