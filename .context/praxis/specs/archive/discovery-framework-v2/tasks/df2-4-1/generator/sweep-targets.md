# Frozen File Inventory — Sweep Targets

Authored: 2026-06-04 (task-creation time for df2-4-1). The inventory is frozen
at this point; per-file hit counts are pre-sweep state captured by ripgrep at
task-creation time and recorded here as the baseline the evaluator's Phase Sw3
re-runs.

The inventory has seven entries: six in-place edit targets and one file
deletion. The four category SKILLs are excluded — see `out-of-scope.md` for
the rationale.

## In-place edit targets

### 1. `.frameworks/discovery/routes/category-retrospective/SKILL.md`

Pre-sweep hits per token shape:

- `question-ledger`: 2 hits
  - Line 33 — Context Loading step 8 ("The question ledger at
    `.context/discovery/subjects/{subject-id}/question-ledger.yaml`. Open
    entries surfaced during sessions inform tension-candidate analysis; they
    are read-only from the retrospective's perspective.")
  - Line 257 — Boundaries paragraph naming the question ledger as read-only.
- `skip-log`: 1 hit
  - Line 257 — parenthetical clause "(the session skills mutate skip-log
    entries there; the retrospective leaves it alone)".
- `skipped-frameworks`: 0 hits.
- `multi-framework`: 0 hits.

**Rewrite plan**: delete the entire Context Loading step 8 (renumber step 9 to
step 8). In the Boundaries paragraph at line 257, delete the question-ledger
sentence and the skip-log parenthetical clause. The surrounding sentence about
the framework registry being a non-mutation target survives.

### 2. `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`

Pre-sweep hits per token shape:

- `question-ledger`: 1 hit
  - Line 179 — "Read the question ledger at
    `.context/discovery/subjects/{subject-id}/question-ledger.yaml` if it is
    present to identify open questions that sessions flagged as low-confidence.
    Surface the ones that the foundation sections did not resolve."
- `skip-log`: 0 hits.
- `skipped-frameworks`: 0 hits.
- `multi-framework`: 0 hits.

Additional confirmation: line 191 (Boundaries paragraph) reads "The question
ledger and question corpus are read-only." — verify whether this hit was
captured by the pre-sweep grep above; if it was not, treat as a third hit and
delete the "question ledger and" clause so the sentence reads "The question
corpus is read-only." (note: ripgrep's literal-form search will catch this
phrase if the surrounding text matches; the generator should re-run the
per-file `rg -F 'question'` check to confirm before declaring the file done).

**Rewrite plan**: in the "Next steps" paragraph at line 179, delete the
two question-ledger sentences entirely. Replace with substance about downstream
readiness signals only if the surrounding paragraph becomes structurally
incomplete; otherwise let the paragraph stand on its remaining sentences. In
the Boundaries paragraph (line 191), if "question ledger" appears, delete the
clause naming it.

### 3. `.frameworks/discovery/routes/review-questions/SKILL.md`

Pre-sweep hits per token shape:

- `question-ledger`: 0 hits.
- `skip-log`: 0 hits.
- `skipped-frameworks`: 0 hits.
- `multi-framework`: 0 hits.

**Rewrite plan**: NO EDITS REQUIRED. The file contains zero target-term hits.
This file is in the inventory as a defensive verification target — the spec's
project plan lists it as a sweep target so the evaluator's Phase Sw1/Sw2
grep over `.frameworks/discovery/routes/review-questions/SKILL.md` returns the
expected zero. Verify and move on.

### 4. `.frameworks/discovery/routes/init/SKILL.md`

Pre-sweep hits per token shape:

- `question-ledger`: 7 hits
  - Line 205 — inside File 2's session-template inline write, the prose mention
    "forward into the structured appendix's question-ledger reference."
    (mirror of the session.md template line 20 hit).
  - Line 372 — H3 heading `### File 5 of 9 — .context/discovery/templates/question-ledger.yaml`.
  - Line 559 — inside File 9's preferences.yaml inline write, the
    `auto-open-question-ledger-on-session-start` comment block (lines 559-563
    inclusive; four-line block).
  - Line 638 — Step 4b verification table row 5 naming
    `.context/discovery/templates/question-ledger.yaml`.
  - Line 648 — Step 4c parse-check prose listing
    `templates/question-ledger.yaml` among the YAML files to parse.
  - Line 675 — Step 5 success report code-block list naming
    `templates/question-ledger.yaml` as an inline scaffold.
  - There is also the implicit File 5 of 9 body — the YAML code block from
    approximately line 376 to line 400 — that the H3 at line 372 introduces.
    Delete that block as one coordinated unit with the H3 deletion.
- `skip-log`: 0 hits.
- `skipped-frameworks`: 1 hit
  - Line 228 — inside File 2's session-template inline write, the
    `skipped-frameworks: []` line plus the comment block immediately beneath
    it (lines 228-232 approximately; symmetric with the session.md template
    deletion).
- `multi-framework`: 0 hits.

Plus four out-of-scope hits naming the four to-be-deleted category SKILLs in
the Lifecycle Role prose (line 10) and the Step 5 success report (lines 685,
686). The spec's project plan names these as in scope for this task too:
"update any references to the four deleted category SKILL names (these get
fully rewritten in Phase 5, but pre-sweep prose drops them where they appear
in Lifecycle Role and What This Route Does NOT Do sections)".

- Line 10 — Lifecycle Role first paragraph lists "(`discovery`,
  `discovery-identity`, `discovery-positioning`, `discovery-audience`,
  `discovery-messaging`)" as the workshop skills the scaffold serves. Drop
  the four category-SKILL names; rewrite to "(`discovery` and
  `discovery-framework`)".
- Lines 685-686 — Step 5 success report final paragraph names "the four
  category skills (discovery-identity, discovery-positioning,
  discovery-audience, discovery-messaging)". Rewrite to name the orchestrator
  and unified discovery-framework SKILL instead, per the same Phase 5
  refactor target.

**Rewrite plan**: see `init-coordinated-edits.md` for the full atomic group.
The File-5-of-9 deletion, the count-arithmetic updates (Step 3 prose, Step
4b table, Step 5 success report), the preferences.yaml comment-block
deletion (line 559), and the session-template inline edits (line 205 prose,
line 228 skipped-frameworks block) all coordinate.

### 5. `.context/discovery/templates/session.md`

Pre-sweep hits per token shape:

- `question-ledger`: 1 hit
  - Line 20 — prose mention "flag it here and carry the open question forward
    into the structured appendix's question-ledger reference."
- `skip-log`: 0 hits.
- `skipped-frameworks`: 1 hit
  - Line 43 — `skipped-frameworks: []` plus the four-line comment block
    immediately beneath it (lines 44-47 approximately).
- `multi-framework`: 0 hits.

**Rewrite plan**: at line 20, delete the second clause ("and carry the open
question forward into the structured appendix's question-ledger reference")
and end the sentence at "flag it here." or equivalent stand-alone form. At
line 43, delete the `skipped-frameworks: []` line and the four-line comment
block immediately beneath it as one block.

### 6. `.context/discovery/config/preferences.yaml`

Pre-sweep hits per token shape:

- `question-ledger`: 1 hit
  - Line 26 — the `auto-open-question-ledger-on-session-start` comment block
    (lines 26-30 inclusive; five lines including the blank line above it if
    that is the block's natural boundary).
- `skip-log`: 0 hits.
- `skipped-frameworks`: 0 hits.
- `multi-framework`: 0 hits.

**Rewrite plan**: delete the four-comment-line block introducing the
`auto-open-question-ledger-on-session-start` preference (lines 26-30 in
current file state). The preceding three preference blocks (facilitator-tone,
question-weight-bump-increment, prompt-for-session-notes-at-close) remain
unchanged. The file is comment-only currently so this is a comment-block
deletion only.

## File deletion target

### 7. `.context/discovery/templates/question-ledger.yaml`

Git-tracking status: **tracked** (confirmed via `git ls-files
.context/discovery/templates/question-ledger.yaml`).

Removal command: `git rm .context/discovery/templates/question-ledger.yaml`.

The file content is the question-ledger template that init scaffolded into the
context tree under v1. With the documented question-ledger surface removed, no
consumer references the template; the file is deleted wholesale.

## Post-sweep verification (the same greps the evaluator re-runs in Phase Sw2)

After all six in-place edits land and the file deletion completes, run each
bare-form grep across the in-scope tree:

```
cd /data/projects/wp-component-editor/ && \
  rg -F 'question-ledger' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skip-log' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skipped-frameworks' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/

cd /data/projects/wp-component-editor/ && \
  rg -F 'multi-framework' .frameworks/discovery/
```

Expected outcome: **all four return non-zero hits ONLY in the four
to-be-deleted category SKILL directories** (`.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`).
Every other hit is a real miss and must be diagnosed before the sweep is
declared complete.

The category-SKILL hits are the documented residual that Phase 5 df2-5-2
removes by deleting the four directories wholesale. See `out-of-scope.md`
for the discipline.
