agent_step: evaluator
predecessor_reads:
  - task_id: "ffr-1-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 delta handoff — the lint fix (globalIgnores `**/.astro/**`) and its isPathIgnored rationale; load-bearing for what to re-verify this iteration"
  - task_id: "ffr-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iter-1 full deliverable — built-output path-shape contract, determinism/token decisions, serve command, COORDINATION-NOTE; needed because iter-2 only documents the delta"
  - task_id: "ffr-1-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "my prior evaluation — the non-blocking GREEN checks recorded there and the skipped-browser rationale; confirmed the lint delta was the only open item"
tool_friction:
  - pattern: "ls-piped path with ANSI color codes fed to a subsequent command"
    detail: "Captured a built-CSS filename via `ls playground/dist/_astro/*.css | head -1` and passed it into a node readFileSync; the shell's aliased `ls` injected ANSI escape sequences into the path, so readFileSync got a path with literal \\x1B[...m bytes and threw ENOENT. Fixed by using the literal known filename instead of the ls-captured variable."
    count: 1
  - pattern: "rg leading-double-dash literal parsed as a flag"
    detail: "`rg -F '--color-primary: var(--sek-color-primary)'` failed with 'unrecognized flag' because the pattern begins with `--`. Re-ran with `rg -F -e '<pattern>'` to force it as a pattern, which succeeded."
    count: 1
clean_runs:
  - "Both mechanical build commands (`npm run build`, `npm run design:build`) and `npm run lint` ran first-try from the pinned working directory with `cd … &&` prefixes; exit codes captured cleanly."
  - "`ESLint#isPathIgnored` via `node --input-type=module -e` confirmed the `.astro` ignore first attempt — decisive proof the fix was real, not vacuous."
  - "agent-browser flow (close → set viewport → open direct URL → screenshot x2 → eval → close) ran without a single retry; absolute screenshot paths written correctly first time."
  - "Port-probe teardown check (`curl` → exit 7 connection refused) confirmed the backgrounded preview server stopped on the first probe."
suggestions:
  - "For the determinism-rule and token-layer CSS checks, the prompt could note that the built `_astro/*.css` filename should be captured with a bare-path method (e.g. a glob in node, or `ls --color=never`) rather than piping the shell's aliased `ls`, whose ANSI codes corrupt a path reused in a later command."
  - "When grepping CSS custom-property literals that start with `--` (e.g. `--color-primary`), the prompt's example commands should use `rg -F -e '<pattern>'` (or `rg -F -- '<pattern>'`) so the leading `--` is not parsed as a flag."
