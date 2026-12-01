agent_step: generator
predecessor_reads:
  - task_id: "ms-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm BaseLayout's body-chrome fix (Deviation 1) already applies site-wide, so no repeat per-page fix was needed, and to mirror the Home assembly pattern (relative imports, trigger-button composition, metadata shape)."
  - task_id: "ms-2-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Read to confirm the Lightbox-hoist (M1) current state: BaseLayout mounts the one shared <Lightbox/>, sections emit only trigger buttons."
  - task_id: "ms-2-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the LivePreview/ProductShowcase trigger-contract pattern and the entity-form em-dash (&mdash;) mechanical-substitution precedent, directly reused for how-it-works.astro's intro paragraph."
predecessor_reads_sources:
  - "playground/src/pages/website/pages/starter-kit/designs/variant-c.astro"
  - "playground/src/pages/website/pages/how-it-works/designs/variant-c.astro"
  - "playground/src/pages/website/pages/compare/designs/variant-b.astro"
tool_friction:
  - pattern: "agent-browser screenshot CLI argument order"
    detail: "First screenshot call used `agent-browser screenshot /abs/path.png --full-page`, which failed (Playwright tried to parse the path as a CSS selector because `--full-page` isn't a recognized flag — the real flag is `--full`/`-f`, and the output path must be the sole positional argument). Ran `agent-browser screenshot --help` to discover the correct `agent-browser screenshot [path] [--full]` form, then succeeded on every subsequent call."
    detail_resolution: "Checked --help once, then five subsequent screenshot calls across the three routes all succeeded first-try."
    count: 1
clean_runs:
  - "All four validation gates (type-check, test, build, browser road-test) passed cleanly on first run against the final tree — no iteration needed on any gate."
  - "Pre-authoring banned-term + em-dash grep sweep across the three playground design sources (run before writing any page file) correctly predicted the only real fix needed (the how-it-works &mdash; entity pair); the post-authoring sweep against the three new files confirmed zero residue with no surprises."
  - "agent-browser open/snapshot/eval/click/key sequence across all three routes plus the reduced-motion pass worked without retries once the screenshot flag was corrected."
  - "Preview-server cleanup (PID resolution via `ps aux`, kill, port-probe confirmation) worked first try, following the ms-2-5/ms-2-review precedent of avoiding `pkill -f`."
suggestions:
  - "Consider adding a one-line note to the agent-browser skill or project lessons documenting the correct `agent-browser screenshot [path] [--full]` syntax (positional path, `--full` not `--full-page`) — this is the second observed friction point on this exact command shape across recent marketing-site sessions and a quick `--help` check resolves it every time, but codifying it would save the lookup."
