# Process Reflection — Evaluator (qfb-3-2, iteration 1)

Friction only.

- The prompt's Phase Q axis-parity instruction says "each must hit, and none may appear underscored" but doesn't specify how to handle an axis name (`motion`) that legitimately appears a second time elsewhere in the file for an unrelated reason (the Phase 3 motion-measurement-pass discussion). A raw `rg -c` returning 2 instead of 1 briefly reads as ambiguous against a "should hit once" expectation that the prompt never states explicitly (it only says "must hit"). Reading the second hit in context resolved it in seconds, but a future task-authored prompt could save a step by noting that axis-name greps are presence checks, not exact-count checks, when the axis word is also common prose vocabulary (`motion`, `delight` are more prose-prone than `color-strategy`).
- No other friction — the task's own prompt was self-contained (didn't need to open the sibling `fr-6-1` evaluator prompt beyond the one Behavioural-S cross-reference already named), and the Python containment check for verbatim quote verification was faster and more reliable than eyeballing three multi-hundred-word paragraphs side by side.
