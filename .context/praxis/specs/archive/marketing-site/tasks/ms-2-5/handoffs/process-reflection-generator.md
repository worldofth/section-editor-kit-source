agent_step: generator
predecessor_reads:
  - task_id: "ms-2-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the Lightbox trigger contract: the exact data-lightbox-full/data-lightbox-alt attribute names, the requirement that the trigger be a real labelled <button>, the .src-usage sanction for the full-size image, and the 'one instance per page' id-collision constraint that shaped this task's two-round browser spot-check (each media section mounts its own <Lightbox />, but only one such section can be probed per page at a time)."
  - task_id: "ms-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm the Button/ArrowLink/Icon element prop APIs (class prop name, slot shape, icon `name` values) before composing them into StarterKitHero, MechanismSpine, and CompareMatrix."
docs_site_reference_reads: []
playground_source_reads:
  - path: "playground/src/components/sections/ProductShowcase.astro"
    notes: "Read to see the checkbox-hack lightbox being replaced and the markup/classes to re-derive faithfully."
  - path: "playground/src/components/sections/LivePreview.astro"
    notes: "Read to see the figure/annotation-pill structure needing an enlarge affordance added (the playground source had none)."
  - path: "playground/src/components/sections/StarterKitHero.astro"
    notes: "Read for verbatim re-derivation."
  - path: "playground/src/components/sections/MechanismSpine.astro"
    notes: "Read for verbatim re-derivation; contained the one HTML-entity em dash pair in visible body copy."
  - path: "playground/src/components/sections/CompareMatrix.astro"
    notes: "Read for verbatim re-derivation."
  - path: "playground/src/components/sections/ArticleHero.astro"
    notes: "Read for verbatim re-derivation."
  - path: "playground/src/components/sections/ArticleReadingBody.astro"
    notes: "Read for verbatim re-derivation."
tool_friction:
  - pattern: "rg -E flag collision with ripgrep's --encoding short flag"
    detail: "Ran `rg -noiE '\\b(solution|page builder|...)\\b'` expecting POSIX extended-regex mode; rg's `-E` is actually `--encoding`, so it errored with 'unknown encoding: \\b(solution|...)'. Fixed by dropping `-E` entirely — rg's default regex engine already supports alternation/word-boundaries without an extended-mode flag."
    count: 1
  - pattern: "agent-browser viewport-setting subcommand name"
    detail: "Tried `agent-browser resize 1280 900` (fails: unknown command). Correct form, consistent with ms-2-4's documented precedent, is `agent-browser set viewport 1280 900`."
    count: 1
  - pattern: "Backgrounded preview-server PID does not match its npm-script string"
    detail: "`pkill -f \"astro preview\"` silently failed to stop the server (confirmed still accepting connections via curl) in both browser-check rounds; the real process command line is `node .../astro/bin/astro.mjs preview --port <port> --json`, which pkill's -f substring match against \"astro preview\" doesn't reliably catch. Resolved by finding the PID via `ps aux | grep astro` and killing it directly, per the ms-2-4 handoff's already-documented precedent for this exact failure mode."
    count: 2
clean_runs:
  - "All seven .astro files type-checked and built cleanly on the first pass after authoring (astro check: 0 errors across all rounds)."
  - "The astro:assets <Image> imports resolved and optimized correctly on the first build attempt for both screenshots (no import-path errors, no missing width/height issues) — Astro's local-import size inference worked as documented."
  - "The Lightbox trigger contract worked identically for both ProductShowcase and LivePreview on first wiring: open → focus-in-dialog, Escape → close + focus-restore, all verified via agent-browser eval against document.activeElement/dialog.open with no retries needed."
  - "The banned-term allowlist mechanism (BANNED_TERM_ALLOWLIST array + isAllowlisted lookup) worked exactly as ms-1-5 designed it — adding four (file, line, term, reason) entries immediately turned the failing assertion green with no further test-file changes needed."
suggestions:
  - "For any task whose Verify section includes an rg sweep command, consider noting explicitly in the brief that rg's `-E` flag is `--encoding`, not POSIX extended-regex mode — this is a recurring trap (see CLAUDE.md's own ripgrep usage notes) and cost one discovery cycle here."
  - "The residual-path sweep command (`rg -n '/screenshots/' marketing-site/src`) as literally specified cannot distinguish an absolute public/-style path from a relative astro:assets import specifier into a directory that happens to share the word 'screenshots' — which the brief itself mandates as the destination directory name. A future version of this sweep instruction could scope the pattern to `src=\"/screenshots/` or `href=\"/screenshots/` (an attribute-value match) to avoid this structural false-positive without needing a human to reconcile it by hand each time."
