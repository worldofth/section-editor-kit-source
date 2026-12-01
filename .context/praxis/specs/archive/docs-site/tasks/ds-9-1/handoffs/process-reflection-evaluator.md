agent_step: evaluator
predecessor_reads:
  - task_id: "ds-9-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Sole load-bearing predecessor read — the generator's own result for this task, read first per the prompt's instruction, before running any phase."
tool_friction:
  - pattern: "rg flag collision with -h/-r shorthand"
    detail: "First attempt to strip filenames from an rg -o link-extraction pipeline used `-h` intending 'no filename', but rg's `-h` is `--help` (long-form no-filename is `-I`/`--no-filename`), so the command printed rg's full help text instead of matches. Re-ran without -h and post-processed with sed instead. Separately, the project's CLAUDE.md already warns that `-r` means `--replace` not recursive — this session didn't trip that one, but the same category of short-flag assumption (borrowed from GNU grep) caused the -h miss."
    count: 1
clean_runs:
  - "docs-build re-run, git diff --name-status scope check, and all rg-based sweeps (image sweep, tier-label leak grep, dangling-reference check, coordination-note sweep) ran clean on the first invocation once the -h slip above was corrected."
  - "Dispatching a background Explore-agent to trace the actual PHP gating mechanism for the config-editor.mdx 'premium plugin's own directory' claim (rather than accepting the generator's plausibility judgment at face value) returned a clean, well-cited answer in one round — no follow-up needed."
suggestions:
  - "None beyond the existing CLAUDE.md rg guidance, which already covers the -r trap; could extend that note to mention -h/--help vs -I/--no-filename since it's the same 'GNU grep muscle memory doesn't map cleanly onto rg short flags' failure mode."
