agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "WebFetch on Starlight docs returned summarized/lossy content instead of verbatim page text"
    detail: "WebFetch(https://starlight.astro.build/getting-started/) returned a meta-commentary reply ('the page doesn't include manual setup instructions') instead of the fetched markdown. The follow-up WebFetch(https://starlight.astro.build/manual-setup/) returned a paraphrased summary rather than exact package.json/tsconfig snippets, and a second attempt asking for verbatim reproduction still summarized. Fell back to `npm view` against the live registry (peerDependencies, dependencies, engines) for the load-bearing version facts, which gave exact machine-readable answers, and used the WebFetch summary only for the non-version-critical shape (astro.config.mjs / content.config.ts skeletons), cross-checked against the successful local `astro build` output (no errors/warnings about unrecognized config).
    count: 3
clean_runs:
  - "npm view @astrojs/starlight peerDependencies / npm view astro version / npm view astro@7.3.2 engines all returned clean, directly usable JSON on the first call — the registry was reachable and gave exact answers the Version Gate needed."
  - "npm install in docs-site/ completed with zero ERESOLVE conflicts on the first attempt once astro was pinned to the Starlight-compatible ^7.3.2 range instead of the repo's 6.4.8."
  - "astro build and vitest run both passed on the first attempt after the scaffold files were written — no config-shape trial-and-error was needed."
  - "Edit tool calls on root package.json and commands.json succeeded first-try after Read-ing the live files immediately before editing, per the Read-before-Edit precondition."
suggestions:
  - "For tasks that need verbatim framework-doc snippets (exact package.json/tsconfig contents), prefer `npm view <pkg> <field> --json` and a real `npm install && npm run build` dry-run over WebFetch for anything version- or schema-critical — WebFetch on these docs pages consistently summarized/lost exact code blocks across three attempts with re-worded prompts, while the registry and a live build gave ground-truth answers directly."
