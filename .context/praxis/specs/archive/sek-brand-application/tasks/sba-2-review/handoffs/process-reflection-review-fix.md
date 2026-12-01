agent_step: review-fix
predecessor_reads:
  - task_id: "sba-2-review"
    handoff: "handoffs/review-result-1.md"
    notes: "the review handoff; parsed M1/L1/L2/L3 + Section 2/3 recommendations"
  - task_id: "sba-2-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "authorization contract — fix-all scope, approve-all lessons + templates"
tool_friction:
  - pattern: "Edit refused on a file viewed only via Bash cat, not the Read tool"
    detail: "Edit of progress/index.yaml failed with 'File has not been read yet' because the file's contents were seen via `cat` in a Bash call rather than the Read tool; had to Read the first lines, then re-issue the Edit. Same class recurred with evaluator/prompt.md, where the initial Read was truncated (partial view) so the tool treated the target block as unread — had to Read the specific offset range before editing."
    count: 2
  - pattern: "Large template file exceeds single-Read cap"
    detail: "evaluator/prompt.md is 827 lines / >25k tokens; the first Read returned a partial view (lines 1-541) with a continuation reminder. Cost one extra targeted Read at an offset to confirm the exact edit-anchor text before editing."
    count: 1
clean_runs:
  - "Type-check and lint gates passed first try, exit 0 both, on the playwright.config.ts change."
  - "JSON/YAML syntax validation of the four edited data files passed first try via a single node/python one-liner."
  - "All targeted Edits (tasks/index.yaml M1+L1, .vscode L3, refactor.md Recs 1+3, composition-diagram sync) applied on first attempt with unique old_string anchors."
suggestions:
  - "For review-fix on already-Read-via-Bash index files (progress/index.yaml, tasks/index.yaml), prefer the Read tool up front over `cat` when an Edit is anticipated — avoids the read-gate round-trip. Applies to the recurring Edit-requires-Read friction the phase-2 review's Process Observations also flagged."
  - "When a template file to be edited is known-large (evaluator/prompt.md, composition-diagram.md), Grep for the anchor line first to get its offset, then Read a tight range at that offset rather than reading from line 1 — avoids the truncated-partial-view re-read."
