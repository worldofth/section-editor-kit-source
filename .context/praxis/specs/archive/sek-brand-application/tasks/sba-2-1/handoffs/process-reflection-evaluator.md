agent_step: evaluator
predecessor_reads:
  - task_id: "sba-2-1"
    handoff: "handoffs/generator-result-3.md"
    notes: "The iteration under evaluation — the single targeted F1 fix. Also read evaluator-result-2.md (source of Finding F1's exact defect and the full Phase 2/3 sweep baseline to diff against) and generator-result-2.md/evaluator-result-1.md for the fuller iteration history referenced by generator-result-3.md's carry-forward claims."
tool_friction:
  - pattern: "git diff HEAD on a git-mv'd file renders as a full new-file add"
    detail: "git diff HEAD -- .../Bootstrap.php showed the entire 181-line file as a `new file mode` addition rather than a small diff against the pre-rename path, because git diff (unstaged+staged combined, no -M) doesn't apply rename detection across a delete-at-old-path + add-at-new-path pair the way git diff --cached does. Anticipated by the fast-path note in the prompt, so not a blocker, but still required scanning the full 181-line output to find the one-line change (confirmed separately via a targeted rg for the old/new string) rather than reading a compact diff."
    count: 1
  - pattern: "Large piped/redirected command outputs exceeded inline preview"
    detail: "Two rg sweeps against the whole repo (broad wce/wpce case-insensitive counts, and the full ledger changelog diff) produced outputs large enough to auto-persist to a tool-results file; had to Read the persisted file or re-run with -c/wc -l to get a countable summary instead of the raw hit list."
    count: 2
clean_runs:
  - "All Phase 1 mechanical checks (8 total, plus the 3-step Docker preflight) ran clean on the first attempt with matching pass/assertion counts to iteration 2's baseline (2048/2048 vitest, 462+255 PHPUnit) — a strong signal the single-line PHP change introduced zero regression."
  - "Reproducing iteration 2's sweep methodology by file-count comparison (55/18/8 files for wce/wpce/cf-section-editor) rather than re-categorising every individual hit was an efficient way to confirm 'no new residue' without re-deriving the full category-1/2/3 breakdown iteration 2 already established — file counts matching exactly is strong evidence of no drift."
  - "Cross-checking F2's five named files against the full ledger via targeted rg for their filenames confirmed independently (not just trusting the generator's or iteration-2 evaluator's framing) that no ledger row governs the error-message-prefix strings, supporting the non-blocking disposition with a live-verified negative rather than an inherited assertion."
suggestions:
  - "For fast-path iterations verifying a single named finding, the prompt could explicitly permit a file-count-diff shortcut against the prior iteration's sweep table (rather than requiring full per-hit re-categorisation) when the file counts match exactly — this iteration effectively did that but had to infer it was acceptable rather than being told so directly."
