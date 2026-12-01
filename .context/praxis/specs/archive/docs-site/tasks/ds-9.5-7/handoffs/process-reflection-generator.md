agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Astro preview server left running after kill, needed port-probe to find real PID"
    detail: "Launched `astro preview --port 4322` backgrounded via a subshell `(...&)`, then tried `pkill -f \"astro preview --port 4322\"` to stop it — the pkill pattern didn't match the actual process command line (Astro's Node entrypoint isn't literally named 'astro preview' in ps), so the server stayed up and a subsequent curl still returned 200. Found the real PID via `lsof -i :4322 -t` and killed that directly, then confirmed with a port-probe curl (connection refused)."
    count: 1
clean_runs:
  - "Reading the installed Starlight source directly (Hero.astro, hero.d.ts, schema.js, CardGrid.astro, Card.astro, LinkCard.astro) resolved every component-prop and frontmatter-shape question on the first read — no iteration needed on the splash template or Card API."
  - "`npm run build` was green on the first attempt with the authored MDX; no prop mismatches, no broken links."
  - "Post-build route verification (`rg -o` for hrefs against dist/index.html, then a loop checking `dist/<route>/index.html` exists) was a clean, fast way to confirm every linked route resolved without needing a browser."
  - "agent-browser open/snapshot/screenshot/scroll/close sequence worked without any flag-discovery friction."
suggestions:
  - "For any future task that backgrounds a dev/preview server for agent-browser validation, prefer finding the PID via `lsof -i :<port> -t` (or capturing the PID at launch time with `$!`) rather than `pkill -f '<command substring>'` — Node/Vite/Astro process command lines often don't literally contain the string you'd naively pattern-match, making pkill silently miss. This mirrors the project memory's existing port-probe lesson for *confirming* a server is down; the same port-based approach should be used for *finding* the PID to kill in the first place, not just for confirming afterward."
