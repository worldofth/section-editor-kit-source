```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-review-full"
    handoff: "handoffs/review-fix-result-1.md (head) + documentation-result-1.md (via prompt: deviations_recorded: [])"
    notes: "Confirmed with git log that 66d1b357 did not touch src/index.css, vite.config.ts or the two scripts; live files were read before every edit."
tool_friction:
  - pattern: "comm on selector lists without LC_ALL=C"
    detail: "The first removed/added diff ran `comm` over `sort` output in the user's locale against a code-point-sorted extractor output. comm warned 'not in sorted order' and printed a bogus 530-row 'added' list. Re-run with LC_ALL=C on both sort and comm."
    count: 1
  - pattern: "tail -5 rejected"
    detail: "`tail -5 a.log b.log` failed ('option used in invalid context'); the multi-file form needs `tail -n 5`."
    count: 1
  - pattern: "Prompt facts that no longer held at dispatch"
    detail: "The root .env did not exist (commit 09a758c2 also removed .env.example); the selector count was 1,208, not about 1,314, and it was no larger than at review time. Cross-checking the extractor with postcss-selector-parser cost one extra script to rule out an extractor bug."
    count: 2
  - pattern: "Sorting removed-selector hits into classes (b)/(c)"
    detail: "A plain `rg -F` substring sweep labelled 49 removed classes as hits in src. All 49 turned out to be substrings of longer kept tokens, or occurrences inside CSS files that Tailwind never scans. Telling them apart needed a token-boundary pass plus a CSS-file probe."
    count: 1
clean_runs:
  - "Every gate (type-check, lint, Vitest, both builds, make test, package:free, check:package, make plugin-check, both Playwright projects) ran first time, strictly sequentially, with exit codes captured from logfiles."
  - "Installed-source reads of minified Tailwind lib.js and @tailwindcss/vite via `rg -o '.{0,N}<anchor>.{0,N}'` found the source(none) and @source handling in two calls."
  - "Scratch-path persistence: one mktemp dir, written to the session scratchpad, with its literal path used in every later call."
suggestions:
  - "Node-build-script template, selector-diff step: say that a removed-selector sweep must apply token boundaries (rg -F substring hits are mostly longer kept tokens) and that Tailwind skips CSS files even inside an explicit @source directory. Otherwise class (b) looks alarming at first read."
  - "Prompts that compare sorted lists with comm should prescribe LC_ALL=C for both sort and comm."
  - "When a prompt says 'never touch the real .env', also ask the generator to record first whether it exists, so its absence is an explicit fact rather than a surprise."
```
