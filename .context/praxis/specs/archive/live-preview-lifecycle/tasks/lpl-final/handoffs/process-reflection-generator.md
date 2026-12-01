agent_step: generator
predecessor_reads:
  - task_id: "lpl-review-full"
    handoff: "reviews/full-spec-review.md"
    notes: "primary source for the closure verdict, Phase 999 appendix dispositions, gate-set results, and the nine-row AVL/acceptance-criteria re-walks that the completed.yaml summary had to reflect faithfully"
tool_friction:
  - pattern: "Edit old_string match failure on an em-dash-bearing anchor"
    detail: "First Edit call against completed.yaml used an old_string containing em-dash characters transcribed from the file as displayed by the Read tool's cat -n output; the Edit tool reported 'String to replace not found' even though a direct od -c byte inspection of the target file region showed the anchor text present verbatim. Retried with a shorter, punctuation-plain (hyphen-only) anchor immediately adjacent to the same insertion point, which matched on the first attempt."
    count: 1
clean_runs:
  - "Parallel-batched the three required-reading files (generator prompt, lessons index, progress index) in one message, then parallel-batched the five runtime-read files (full-spec-review.md, spec.md, project-plan.md, active.yaml, completed.yaml, plus the two handoff templates) in a second message — no sequential re-reads needed."
  - "Both YAML edits applied cleanly against active.yaml (single old_string match, no retry) and post-edit validated with a quick python3 yaml.safe_load parse confirming structure and entry counts before writing the handoff."
  - "git status/git diff --stat confirmed only the two intended files were touched, with no source-code residue."
suggestions:
  - "For prompts that instruct copying multi-line prose spans out of a markdown/YAML file via Edit's old_string, consider noting that Edit anchors should be re-derived from a fresh grep/od check rather than transcribed by eye from Read's cat -n rendering when the source prose contains non-ASCII punctuation (em-dashes, curly quotes) — this would have avoided the one retry observed here (tool_friction entry above)."
