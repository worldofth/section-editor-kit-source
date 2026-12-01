agent_step: generator
predecessor_reads:
  - task_id: "psl-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: confirmed channelRules/excludedRelPrefixes/KEEP_TOP_LEVEL/isHardExcluded/declaredSymbols exports, the compareSource(rules) signature, and psl-3-1's D1 (allowlist.yaml line pointer), which fired again here; also read evaluator-result-1.md (pass) and progress/session-016.md"
tool_friction:
  - pattern: "Layered escaping when generating TypeScript test source through a Python string"
    detail: "The first vendor-tree fixture was written through a python heredoc with four escaping layers for backslashes in PHP namespaces; it compiled and passed, but I had to re-read the generated lines to be sure. The later test blocks went through the Write tool to a scratch file and were spliced in, with no re-read needed."
    count: 1
  - pattern: "Allowlist line pointer broken by a header edit"
    detail: "scripts/prefix-rename/allowlist.yaml holds a line-number example into check-package.mjs, so adding header text moved the pointed line (174 to 295). Known from psl-3-1's D1; I applied the fix after the last edit to the file so the number would not move again."
    count: 1
  - pattern: "Pre-existing tests broke on the realistic vendor tree"
    detail: "Making cleanTree() realistic made 15 existing cases fail on first run (vendor-no-dev, updater class plants, channel-less). All were documented co-firing; fixing them took one pass using editInstalled/addMappedClass helpers."
    count: 1
clean_runs:
  - "Reading the Pro rule, the packager exports and the real artifact's vendor/ files before writing: the free rule passed against both real artifacts on its first run."
  - "mutate() throwing on a missing 'from' string made every test mutant provably non-no-op."
  - "perl \\Q..\\E code-level mutants with cp -p backup and cmp restore, eight in one Bash call, no residue."
suggestions:
  - "The prompt could name the allowlist.yaml line pointer up front (psl-3-1 D1 recurred as the same one-line deviation); better, task creation could switch the allowlist example to a line-content anchor so header edits stop breaking it."
  - "State in the prompt that the Pro helpers (phpCodeMask, phpIncludeStatements, map parsers) must be copied, not imported, together with the line range, so the generator does not spend a read deciding."
