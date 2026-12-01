agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Underscore-prefixed pages directory silently builds zero routes"
    detail: "First `npm run design:build` after authoring `src/pages/_ffr-2-2-example/demo-page/demo-variant.astro` reported only '1 page(s) built' — the pre-existing website placeholder page — with no error and no mention of the new file. Astro excludes any `_`-prefixed path segment under src/pages/ from route generation; this is undocumented in the task prompt or composition-model.md and had to be diagnosed by comparing the build's route list against the expected new route, then confirmed by renaming the directory (dropping the leading underscore) and rebuilding successfully."
    count: 1
  - pattern: "Edit tool requires a fresh Read before editing a just-Written file"
    detail: "Attempted an Edit on demo-variant.astro immediately after Write created it in a prior turn; the Edit tool rejected it with 'File has not been read yet.' Read the file (one call) then the Edit succeeded on retry."
    count: 1
clean_runs:
  - "agent-browser sequence (close -> set viewport -> open -> snapshot -i -> screenshot) worked first-try at every one of the three capture checkpoints (baseline/determinism, A6 after, A2 after), with @ref resolution via snapshot -i confirming the correct button label before each screenshot."
  - "Absolute screenshot paths to handoffs/screenshots/*.png wrote successfully on every call, no silent-failure repeats of the relative-path pitfall."
  - "Port-probe cleanup verification (curl exit code 7 / connection refused) after `pkill -f \"astro preview --root playground\"` confirmed the server was actually down in one shot, no retries needed."
  - "npm run design:build (astro build + nav regen) ran cleanly at every rebuild checkpoint (baseline, post-A6-edit, post-A2-edit, post-cleanup) with no flakiness."
suggestions:
  - "Add a one-line note to the generator/general.md template or composition-model.md itself: Astro excludes any `_`-prefixed path segment under src/pages/ from route generation, so throwaway page-route examples must use a non-underscore-prefixed directory name (component directories are unaffected since they aren't scanned for routing). This would save future Astro-playground tasks the one build-and-diagnose cycle this task spent discovering it."
