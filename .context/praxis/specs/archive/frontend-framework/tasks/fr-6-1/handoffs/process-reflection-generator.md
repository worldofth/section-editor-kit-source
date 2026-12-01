# Process Reflection — fr-6-1 generator

Tool-call friction only; not what was authored.

## agent-browser screenshot path resolution

The one real friction. `agent-browser screenshot <relative-path>` failed silently (exit 1, no error text) when given a repo-relative path — the screenshot's working directory is the browser session's, not the shell's cwd, so relative paths did not resolve and no file was written. Two capture rounds were lost to this before switching to **absolute** paths, which worked first time (exit 0 with an explicit "Screenshot saved to …" confirmation). Lesson for future browser road-tests: always pass `agent-browser screenshot` an absolute output path. The project's agent-browser memory notes cover snapshot/`@ref` discipline and the default screenshot tmp dir, but not the relative-path failure mode for the explicit-path form — worth adding.

## Background dev-server teardown

`pkill -f "playground/vite.config.ts"` inside a compound `&& … ; rm -rf …` command aborted the whole command (non-zero exit from the signal), so the intended cleanup `rm` did not run and had to be repeated as independent statements. `pgrep -f "playground/vite.config.ts"` then reported a false "STILL RUNNING" because the pattern matched the grep command's own line; a `curl` liveness probe (connection refused) was the reliable stop-confirmation. Lesson: separate the kill and the cleanup into independent statements, and confirm a server is down by probing the port, not by `pgrep -f` on a string that appears in the probe command itself.

## Everything else clean

The Write tool handled the SKILL and all fixture/pin files without heredoc workarounds. `npm run design:dev` and `npm run design:nav` ran as documented (nav pre-step regenerates `index.html` on each dev start). `rg -F` verified the four durable-source quotes first try. The determinism `md5sum` check passed on the first pair. No parallel-read cancellations.
