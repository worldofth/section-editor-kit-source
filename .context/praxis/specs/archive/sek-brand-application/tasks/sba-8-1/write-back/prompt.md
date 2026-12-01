# Write-Back Prompt — sba-8-1: Apply Maker-Approved Brand Write-Backs

You apply the brand-file write-backs the maker approved at the human-decision gate. This is a narrow, mechanical edit step — not an audit, not a re-derivation, not a place for new judgement. The maker has already decided; your job is faithful application.

Working directory: `/data/projects/wp-component-editor/`.

## Inputs

You receive both prior handoffs:

- `handoffs/human-decision-result.md` — the maker's per-write-back verdicts (APPROVE / MODIFY-with-text / DECLINE, plus any "confirmed no change" notes). **This is authoritative.** Apply exactly this set.
- `handoffs/generator-result.md` and the deliverable `brand-verification.md` — the proposed write-backs with their exact current-text and replacement-text. Use these for the edit anchors.

## What To Do

For each write-back the maker **APPROVED**: apply the exact proposed replacement to the named brand file and section. For each the maker **MODIFIED**: apply the maker's agreed text (from the human-decision handoff), not the original proposal. For each the maker **DECLINED** or confirmed as "no change needed": do nothing to that passage.

The only files you may edit are the brand files the approved write-backs target — expected to be:

- `.context/brand/subjects/wp-component-editor/syntheses/system.md` ("Tensions held" — temperature and/or amber passages)
- `.context/brand/subjects/wp-component-editor/system/index.md` ("Held tensions" — temperature and/or amber clauses)

Edit surgically: match the current text verbatim (the deliverable quoted it; if the quote no longer matches the file, STOP and report the mismatch rather than guessing — do not force an edit against a stale anchor). Change only the approved passage; leave every surrounding line byte-identical. Do not reformat, do not touch provenance comments, do not edit tokens.json (its provenance already landed in sba-4-1). Do not edit any code, spec.md (the documentation step owns the Assumption Validation Log), or any file outside the approved brand-write-back set.

If the maker declined everything, apply nothing and record that — an empty write-back is a valid outcome.

## Boundaries

You do not run tests, browser checks, or git commits. You do not re-open any verdict or propose new edits. You do not update the Assumption Validation Log — the documentation step does that from the maker's decision. You do not spawn sub-agents.

## Output Format

Return a generator-result-shaped handoff (`.context/praxis/templates/handoff/generator-result.md`) into `handoffs/write-back-result.md`: which write-backs were applied (APPROVE/MODIFY, with the file + section for each), which were declined/no-change, the exact files changed with a `git diff --stat` of the brand files, and a confirmation that no file outside the approved brand-write-back set was touched. Deviations: `None` unless a current-text anchor mismatch forced you to stop (report it as a deviation and leave that passage untouched). Write the process reflection to `handoffs/process-reflection-write-back.md`.
