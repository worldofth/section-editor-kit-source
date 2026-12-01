# Process Reflection: evaluator (pds-1-1, iteration 2)

## What worked
- Scripting the table-vs-JSON comparison (file+code+type+line, message verbatim) verified all rows rather than a five-row spot-check, and confirmed F1/F2 fixes definitively.
- Re-running every recorded command line exactly validated the reproducibility claim.

## Friction
- First comparison script mis-indexed the location column and silently skipped every row ("noloc" with bad 0); only the printed skips exposed it. Lesson: assert the number of rows actually compared, not just mismatches.

## Suggestions
- Evaluator prompt could state the table column order so comparison scripts need no trial.
