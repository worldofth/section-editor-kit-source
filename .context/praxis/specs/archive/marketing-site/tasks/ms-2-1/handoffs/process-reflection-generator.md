```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ms-1-4"
    handoff: "live file read, not handoff: marketing-site/src/layouts/BaseLayout.astro"
    notes: "Mode-B self-contained-astro brief has an empty context[] by design; the prompt directs reading the LIVE Phase-1 files rather than a predecessor handoff. Read BaseLayout.astro, global.css, urls.ts, package.json directly from the marketing-site tree instead of ms-1-4's generator-result handoff."
  - task_id: "ms-1-2"
    handoff: "live file read, not handoff: marketing-site/src/styles/global.css (tokens.generated.css chain)"
    notes: "Same Mode-B live-read discipline; confirmed the @theme color-utility surface before touching any element markup."
tool_friction:
  - pattern: "Voice-gate collision discovered only via full `npm test`, not the prescribed `type-check`/`build` gates"
    detail: "The task's Verify section names only `astro check` and `astro build`, neither of which scans code-comment prose. Running `npm test` (not prescribed) surfaced 6 failing assertions from the inherited em-dash/banned-term gate (ms-1-5) because the lifted playground comment headers use em dashes throughout and one instance of the banned singular 'component'. Required a follow-up perl-based sed pass across all five new files plus one targeted reword, then a second `npm test` to confirm 29/29 green."
    count: 1
  - pattern: "Perl in-place em-dash substitution left double-space artifacts"
    detail: "First pass `s/\\x{2014}/ - /g` produced ' -  ' (double space) around join points where source text already had trailing/leading spaces around the em dash. A second cleanup pass `s/ {2,}- {2,}/ - /g; s/ - $//; s/ +$//` normalized the residue. Caught by re-reading the edited files' system-reminder diffs, not by a separate grep."
    count: 1
clean_runs:
  - "npm install in marketing-site/ (isolated sub-package, own node_modules) completed cleanly on first try with zero ERESOLVE warnings after adding @tabler/icons + svgstore at their npm-view-verified current versions."
  - "npm run build:icons succeeded on first run: script paths were re-rooted correctly against marketing-site/ (node_modules/@tabler/icons/icons/outline, src/icons/manifest.json, public/icons/sprite.svg, src/generated/icon-version.js) with no path-resolution retries."
  - "astro check and astro build both passed cleanly on first run against the five new .astro element files — no prop-type or markup errors from the lift."
suggestions:
  - "For lift-and-port tasks that copy comment-heavy source files from a tree NOT covered by a voice/style gate (playground) into a tree that IS (marketing-site, per ms-1-5), the task prompt's Verify section should explicitly include the project's full `npm test` alongside type-check/build — the gate is real and inherited, but a generator following only the literal prescribed Verify commands would ship a red `npm test` undetected until a later phase's full-suite run. This task caught it only because `npm test` was run as due diligence beyond the prescribed gates, not because the prompt named it."
```
