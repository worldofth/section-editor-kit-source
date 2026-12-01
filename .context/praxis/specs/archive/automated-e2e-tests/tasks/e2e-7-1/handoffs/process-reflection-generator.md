agent_step: generator
tool_friction:
  - pattern: "Bash 'parallel call' constraint surface"
    detail: "Tried to send `ls /...` and `wc -l ...` as two parallel Bash tool calls; the second was cancelled because it raced the first (Bash tool serialises). Resolved by combining into a single chained Bash command with `&&`."
    count: 2
  - pattern: "Docker site state opaque at smoke-test time"
    detail: "First `npx playwright test` invocation failed with `Free Docker site is not accessible`. Containers were partially up (php-fpm only, nginx and mysql down). Required `make up SITE=free` before smoke-test could proceed. Default workflow assumes both sites are ready; nothing in the predecessor briefing flags 'verify both stacks are up before smoke-testing'."
    count: 1
  - pattern: "WP-CLI eval truncates output for some commands"
    detail: "`docker exec ... wp eval '...'` calls produced no output for some heredoc-style scripts; switching to `wp eval 'inline'` worked. Required two attempts to get the view-finder introspection."
    count: 2
  - pattern: "IDE diagnostics echo Node-types false-positives"
    detail: "After Edit calls to a .ts file with `import fs from 'node:fs'`, the IDE diagnostics hook reported 'Cannot find name node:fs' even though `npm run type-check` was already green. False positives — the hook output was noise; resolved by running `tsc --noEmit` to confirm and proceeding."
    count: 1
  - pattern: "Edit revert: secondary edit not idempotent"
    detail: "Made one Edit that introduced an unwanted no-op assertion line (`expect(sectionData).toBeDefined()`); needed a follow-up Edit to revert. The original Edit was prompted by the IDE-diagnostics 'await has no effect' false read of a different line."
    count: 1
clean_runs:
  - "Initial Read of all 9 prescribed context files via parallel Read calls completed without retries."
  - "type-check, lint, vitest, build, build:free, build:premium ran clean on first attempt twice (before and after edits)."
  - "Spec body authoring (kitchen-sink free + premium) saved correctly on first Write attempt; subsequent Edits were narrow and targeted."
  - "Cross-source-schema-parity grep counts validated on first run for all six identifiers."
suggestions:
  - "Pre-flight check in the prompt: explicitly instruct the generator to run `make isAccessible SITE=free` and `make isAccessible SITE=premium` (or `make up SITE=free / premium`) BEFORE any smoke-test invocation. Avoids the 30-second turnaround on first failed dispatch."
  - "Document in a project-level note that the IDE diagnostics PostToolUse hook is sometimes a false positive on Node type imports — check `npm run type-check` as the source of truth, not the hook output."
