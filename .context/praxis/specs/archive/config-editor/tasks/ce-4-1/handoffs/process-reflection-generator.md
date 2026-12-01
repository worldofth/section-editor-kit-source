agent_step: generator
tool_friction:
  - pattern: "Multiple parallel Read calls needed to gather context before starting"
    detail: "Seven files needed upfront (two content-type YAMLs, section.yaml reference, TypeScript type, AdminPages.php, ConfigFileManager.php, schema). All were read in two parallel batches — no individual call failed, but the volume of context loading is noticeable."
    count: 2
clean_runs:
  - "Edit calls all succeeded on first attempt — files were Read before editing so the old_string matches were exact"
  - "Glob for AdminPagesTest.php found the file immediately without needing multiple search patterns"
  - "Write calls for the new YAML and handoff files succeeded on first attempt"
suggestions:
  - "The prompt lists seven context files to read before starting but doesn't specify which are load-bearing vs reference-only. Flagging the two or three most critical files (e.g. AdminPages.php, section.yaml) would let the agent front-load the essential reads and defer the schema JSON, which turned out not to be needed."
