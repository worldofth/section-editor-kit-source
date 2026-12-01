# Process Reflection — lpl-1-review review-fix (iteration 1)

## Tool-call friction

- No retries or failed tool calls on the edits themselves — all four target files were located in one `find` pass and edited with exact-match `Edit` calls on the first attempt.
- `npm run lint:config | tail -30` masked the pipeline exit code through `PIPESTATUS` (read back empty — the same shell quirk lesson `ar-3-review` T2 codifies in the evaluator template's Error Capture note). The `11 passed / 3 passed` summary lines made the pass unambiguous regardless, and I confirmed the YAML edit independently via a direct `js-yaml` parse rather than relying on the swallowed exit code. Next time, redirect to a logfile and read `$?` off the command directly, or drop the `| tail` when the summary is short.

## Scope-verification note (not friction, worth recording)

- The change set is documentation-only, so `lint:config` (which validates the shipped **site** config YAMLs, not `lessons/index.yaml`) is the closest canonical gate but does not actually cover the file I edited. I supplemented it with an explicit `js-yaml` parse of `lessons/index.yaml`. For future lesson-index edits, the parse-check is the real validation; `lint:config` is corroborating-but-orthogonal.

## Catalogue-sync decision

- The review-fix template offers a choice: update `composition-diagram.md` or state it was reviewed and left unchanged. Reading the catalogue's `evaluator/prompt.md` H3 first showed an unbroken changelog precedent (every prior material evaluator-prompt change is logged as an "As of the X update" bullet in BOTH the H3 and the bottom Template Reference entry). That precedent made the decision mechanical — append two matching bullets rather than write a "left unchanged" rationale. Reading the target catalogue section before deciding sync-vs-note avoided a wrong call.
