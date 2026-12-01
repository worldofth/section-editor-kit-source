# Process Reflection — ds-4-2 generator

Focus: tool-call friction during the live capture pass.

## What went smoothly
- Docker bring-up per stack (`make up/ps/isAccessible/permalinks SITE=<site>`) was clean and
  reliable; one-stack-at-a-time avoided the shared-docker race.
- Demo seeding via the admin Import-Demo button worked idempotently on both stacks; the panel
  state ("Re-import"/"View the Fieldwork page") confirmed import without guessing.
- `agent-browser` determinism/viewport set once persisted across the session. Absolute output
  paths worked every time (no silent repo-relative failures — the known fr-6-1 trap avoided).
- `agent-browser eval` was the workhorse for scoping: scrolling a specific field into view,
  reading select/JSON state, and reconciling the config-editor Edit URL from the row href.

## Friction points
1. **`make npm SITE=premium run build` is broken here.** No node in `sek_premium_php_cli`, and
   the Makefile's `THEME_DIR=sage` ≠ the active `starterkit` theme. Cost a detour to confirm
   the committed build already existed and the front end renders. Follow-up: fix the Makefile
   target (or document host-node build).
2. **`agent-browser screenshot` has no selector scoping** (full-page or viewport only), unlike
   `snapshot -s`. Element-scoped manifest shots (`#sek-...`) had to be full-page; detail shots
   were framed via `eval(scrollIntoView)` + viewport capture. Worth noting in the RECIPE for
   future passes.
3. **`agent-browser drag` is atomic** — no mid-drag frame. Had to dispatch synthetic
   PointerEvents to activate dnd-kit and hold the drop-target state for capture. Fiddly but
   worked; the coords came from an `eval` measuring the grab handle's bounding box.
4. **Controlled source-view textarea reverts injected keys.** The native-value-setter +
   `input` event trick did not stick (React re-rendered from validated state), blocking the
   attempt to manufacture an Inactive Fields state. Deferred that shot.
5. **`wait --load networkidle` occasionally timed out** on the React editor (long-lived
   connections); switched to short `sleep` + `snapshot`/`eval` polling, which was reliable.
6. **`wp db query` failed on a self-signed-cert TLS error**; used the REST endpoints (with the
   page's localized nonce) instead to diagnose the usage-index gap, which was cleaner anyway.

## Assumptions made
- The active premium theme's committed build is current enough to render (verified visually).
- Client-side editor edits are safe as long as Update is never clicked (verified: reload
  restored original order; state JSON showed reverted headline). This underpins the
  fixture-isolation compliance.
