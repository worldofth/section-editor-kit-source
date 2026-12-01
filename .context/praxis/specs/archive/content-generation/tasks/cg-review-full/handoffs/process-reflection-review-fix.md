agent_step: generator
predecessor_reads:
  - task_id: "cg-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "full-spec review report — findings + Section 2/3 recommendations"
  - task_id: "cg-review-full"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "authoritative scoping (Decisions 1/2/3); honoured verbatim"
tool_friction:
  - pattern: "T3 recommendations already implemented — required git-blame reconciliation before authoring"
    detail: "T3(a)/(b)/(c) all read as new template changes in the review, but Phase Q's cross-element check and skill-implementation's pre-cited-anchors section were already present (git log -S traced both to cg-5-review commit 65145a10; the backtick-aware convention to audit-2-review ca759938). Had to run three git -S history probes to confirm they predated this review rather than duplicate live guidance. The review re-raised already-landed remediations without flagging them as such."
    count: 3
  - pattern: "rg pattern contaminated by shell color-alias output"
    detail: "A verification loop that built rg patterns from `ls` output failed with 'unclosed character class' / 'invalid range' because the ls alias injected ANSI color codes ([0m) into filenames. Re-ran with `find -printf '%f'` instead of ls to get clean basenames."
    count: 1
  - pattern: "rg -F leading-dash pattern rejected as a flag"
    detail: "`rg -c -F \"- \\`generator/...\\`\"` failed with 'unrecognized flag -' because the literal pattern begins with '- '. Re-ran with `-e` to pass the leading-dash text as pattern, not flag. (Documented in the evaluator template's own leading-dash guidance.)"
    count: 1
clean_runs:
  - "The two L1 Edit calls landed first-attempt with byte-exact old_string matches (sibling convention-note wording read directly from the three sibling templates via one rg -n)."
  - "The T2 new-template Write and its two catalogue registrations (H3 subsection + Template Reference line) landed cleanly; backtick-aware verification confirmed count=1 on each surface."
  - "YAML index edits (lessons summary; progress index registration) parsed on first attempt."
suggestions:
  - "Full-spec review Section 3 should cross-check each recommendation against prior phase-review remediations before re-raising it — three of this review's T3 sub-items were already codified by cg-5-review / audit-2-review, and the review-fix step had to spend git-history probes distinguishing 'author this' from 'already present, do not duplicate'. A one-line 'already-landed?' check in the review template would have pre-empted that."
  - "For any verification loop that builds rg patterns from filenames, prescribe `find -printf '%f'` (or `--color=never`) rather than `ls` to avoid the color-alias contamination that breaks regex parsing under the user's zsh config."
