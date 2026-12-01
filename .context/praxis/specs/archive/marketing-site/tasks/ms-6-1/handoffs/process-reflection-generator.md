agent_step: generator
predecessor_reads:
  - task_id: "ms-3-2"
    handoff: "(read live source, not a handoff file)"
    notes: "Mode-B self-contained brief had an empty context[] by design — predecessor context was read live from StarterKitHero.astro's inline comment (the '# DOWNLOAD HREF (ms-3-3)' note) rather than from a ms-3-2/ms-3-3 handoff file, confirming the two Download CTA buttons are deliberately out of scope for this task and that no download endpoint existed yet prior to this task's ZIP."
tool_friction:
  - pattern: "Logged file-count off-by-deletion (0-count bug)"
    detail: "First draft of buildKitZip() computed sagePublicBuildCount by calling countFilesRecursive(sageBuild.builtPublicBuild) AFTER the try/finally block that already rmSync'd the throwaway Sage build dir — the log line printed '+0 pre-built public/build/' even though the ZIP itself correctly contained all 7 files (verified via unzip -l). Caught by eyeballing the first npm run build:kit output being suspicious, then confirming via unzip -l that the archive was actually correct. Fixed by capturing the count into a variable before the finally cleanup runs."
    count: 1
  - pattern: "make isAccessible exits non-zero on 404"
    detail: "make isAccessible SITE=free returns a Makefile error (exit 1) when the site 404s, which the Bash tool surfaces as a visible error block even though this was the EXPECTED pre-session state (docker was down) and the expected post-teardown state. Not a real friction point — just noting it reads alarming in tool output and required confirming it was the anticipated branch both times."
    count: 2
clean_runs:
  - "git ls-files / execFile / symlink-node_modules / npm run build round-trip for the Sage theme worked on the first manually-traced attempt (before writing it into the script) — vite built cleanly against the throwaway copy with the committed node_modules symlinked in, zero friction."
  - "astro:build:start hook wiring worked first try — confirmed hook-ordering (dist/downloads/ presence) and the freshness-skip path both on the first `npm run build` after wiring the integration into astro.config.mjs."
  - "Docker free-site brought up cleanly with `make up SITE=free` (no permission denial, no isAccessible fallback needed) and torn back down cleanly with `make down SITE=free`, matching the down-at-session-start baseline."
  - "Two-theme activation (Sage then classic) via `wp theme activate` + agent-browser load + screenshot worked without any locator/snapshot friction — straightforward page loads and screenshot captures, no dnd-kit/wysiwyg-iframe complications since this task's browser surface was pure static-page rendering, not editor interaction."
  - "`rg -F` five-pattern subprocess-discipline audit against the finished script returned the exact expected clean signal (zero matches in code, one expected match inside the documentation comment) on the first run."
suggestions:
  - "For the 0-count logging bug: a small inline rule-of-thumb for any script that computes a summary metric in a `finally`-cleaned-up resource — capture derived values (counts, sizes) into local variables BEFORE the cleanup step, not after. Not worth a dedicated lesson at weight 1 from a single occurrence caught immediately by eyeballing output, but worth flagging if a similar pattern recurs in another generator's build-script handoff."
