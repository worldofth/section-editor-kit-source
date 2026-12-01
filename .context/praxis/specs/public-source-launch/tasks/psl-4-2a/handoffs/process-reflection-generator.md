agent_step: generator
predecessor_reads:
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "decision item 3 and the licence audit row gave the provenance claim (installed 0.9.1, all 10 files differ); the tarball comparison showed the difference was the final newline plus four real edits"
tool_friction:
  - pattern: "rm -rf of a $(cat file) path blocked by the safety check"
    detail: "My combined gate command ended with rm -rf \"$(cat scratch.txt)\", which the built-in check refused because the target is a command substitution. The whole command was refused, so the gates did not run either. I re-ran the gates without the rm, printed the path with cat, then removed the literal path in a separate call."
    count: 1
  - pattern: "Large template read in pages"
    detail: "lessons/index.yaml and templates/generator/general.md both exceeded the Read cap and were truncated; the truncated parts were not needed for this task, so I did not page further."
    count: 2
clean_runs:
  - "npm view / npm pack with timeout wrapper returned promptly; no hang."
  - "Edit calls on four files succeeded first time after a Read of each file's head."
  - "git show a51d8f62:<path> into a scratch dir gave exact base content for diffing."
suggestions:
  - "In prompts that end with a scratch cleanup, say to print the mktemp path first and remove it by literal path in a later call (the safety check refuses rm on a command substitution)."
  - "Mention in the prompt that the vendored files may lack a final newline, so a byte diff reports every file as different; compare with that in mind (or normalise EOF) before concluding anything is modified."
