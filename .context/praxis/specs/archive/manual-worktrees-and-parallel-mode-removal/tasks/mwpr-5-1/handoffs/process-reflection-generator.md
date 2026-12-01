agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Cross-grep gate surfaced a second hit requiring a second Edit"
    detail: "After editing the 'How to apply' paragraph in feedback_sequential_only.md, the cross-grep sanity gate (`rg -i 'parallel.worktree|parallel mode'`) returned one remaining hit — the YAML frontmatter `description` field contained 'never as a parallel worktree batch'. The discovery-checklist's Step B instructed to Read each file, but did not explicitly flag frontmatter fields as candidate sites for parallel-mode content. Required a second Edit to clean the frontmatter description. The static-context checklist could have prevented this by noting frontmatter as a classification target alongside prose body content."
    count: 1
clean_runs:
  - "MEMORY.md Edit matched first attempt — live content was byte-identical to the snapshot in memory-section-anchors.md, so no drift-handling was needed."
  - "All six detail-file Reads succeeded first attempt using absolute home-dir paths."
  - "Both post-edit verification greps (section heading + distinctive bullet) returned zero matches on first run."
  - "Final cross-grep sanity gate returned zero matches after the two feedback_sequential_only.md Edits."
suggestions:
  - "In discovery-checklist.md Step B or Step C, add an explicit note that YAML frontmatter fields (name, description, detail keys) must be scanned for parallel-mode content alongside the file's prose body. The current checklist focuses on 'content' as prose paragraphs; the frontmatter scan was not prompted and required a gate-driven second Edit to catch."
