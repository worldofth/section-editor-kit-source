# Process reflection: documentation, psl-3-4 retry (session-020)

## Friction

1. The first `sed -i` batch that flipped the open notes used `/` as the substitution delimiter, and four closure clauses held paths, so three of the four `sed` calls failed ("unknown option to s") after the fourth had already applied. I re-ran the whole batch with `#` as the delimiter and a small shell function; the already-flipped session-019 line was skipped. Choose a delimiter that cannot occur in the clause (`#`) before writing the first command.
2. The task prompt said to flip the notes "this task satisfied" and gave no count; the anchored inbound sweep found 15 copies (14 in sessions 016 to 018 plus the session-019 attempt-1 token), and five of them (the diagram redraw copies) could not be closed because the redraw did not land. Rule 6 of Step 3d (an owner that has passed never keeps "as found") meant superseding them to a new token for psl-3-review instead of leaving them open; that took a judgement the prompt did not state.
3. The standard template's runtime switch sent me to `deviation.md`, which exceeds one Read; the section map's 301/302 split worked as advertised (two reads).
4. Easy to miss: the retry's `cases.json` lives under the plugin path, so committing it moves `last_updated` and the `update.json` digest recorded in every handoff. No handoff said so; I found it by reading the derivation (`git log -1 -- site/web/app/plugins/section-editor-kit`) against the file list. A generator that edits a file under a path a derived value reads should name the effect.

## Suggestion

A retry prompt that adds a boundary file should say whether the file lies under any path a generated artefact derives a value from.
