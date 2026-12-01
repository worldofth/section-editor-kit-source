# Process Reflection — review-fix (ar-review-full)

Tool-call friction only.

## Friction encountered

- **Two prompt-named paths did not exist as written**, costing a discovery round-trip each:
  - `tasks/ar-5-1/handoffs/export-verdict-table.md` → actual `tasks/ar-5-1/export-verdict-table.md`
    (the deliverable lives at the task-folder root, not under `handoffs/`).
  - `templates/generator/audit-procedure.md` → actual
    `templates/generator/audit-procedure-template.md`.
  Both were resolved with one `fd`/`ls` sweep. A prompt that names a path should either match the
  tree or flag "resolve the actual path" — the confident-but-wrong path invites a failed Read
  before the correction.

- **L1 was already fixed at HEAD but the review report described it as unfixed.** The friction was
  epistemic, not mechanical: the naive action ("edit the counts to (11)/(7)/24") would have been
  wrong because the file *already* reads (11)/(7)/24. Distinguishing "already correct" from
  "needs fixing" required a `git show fc897d17:<file>` vs HEAD vs working-tree comparison to find
  that commit `fe65cb03` had already applied the fix and the full-spec review captured a stale
  reading. This is the "narrated-but-unedited row" trap in reverse — here the trap was
  *editing a row that was already correct*. The `git diff`/`git show` cross-check was the tool
  that disambiguated it; without it, the safe-looking edit would have silently corrupted correct
  values or no-op'd against a non-existent old_string.

## What went smoothly

- The exit-code-capture discipline this task codified (T3) was itself used for every validation
  run (`> logfile 2>&1; echo "exit=$?"`) — zero PIPESTATUS ambiguity, single-pass exit reads on
  type-check / lint / runner-test.
- Edit `old_string` uniqueness held on the first attempt for all five edits (the M1 AVL row, the
  L2 import + annotation, the three template inserts) — no replace-all disambiguation needed.
- `git diff -- spec.md` confirmed the A4 cell actually changed in one call (the prescribed
  verification against the recurring narrated-but-unedited trap).
