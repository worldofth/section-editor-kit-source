# Process Reflection — review-fix (bsh-2-review)

## Tool-call friction

- **One ConfigFileManager source-path miss**: the review handoff and review-fix template reference the
  source under `src/Config/ConfigFileManager.php`; the file actually lives at
  `includes/ConfigFileManager.php`. An `rg` against the wrong path failed (exit 2); recovered with one
  `fd` to locate it. Net cost: one failed call. No other retries.

- **esc_html escaping was the one substantive design decision**: the human-decision scope gave the
  expected prefix as the bare literal (`Failed to parse section config "bad-section.yaml"`), but the
  notice text is `esc_html`'d before output, so the `"` characters are HTML-escaped in the captured
  output. Asserting the raw literal would have produced a red gate. Reading the `addAdminNotice` closure
  first (confirming `esc_html($message)`) before writing the assertion avoided a generate-then-fail
  cycle — I wrapped the expected prefix in `esc_html(...)` in the test. The full `make test` run
  confirmed green on the first attempt, validating the choice.

## What went smoothly

- The decided scope was unambiguous (one Low code finding + two approved template edits + no lessons),
  so no interactive scoping was needed. The review-fix template's "scope already decided" note matched
  the pipeline reality.
- Composition-diagram parity: both touched templates already had subsection + Template Reference
  entries, so the sync was four targeted edits with clear insertion points.

## Suggestion

The friction with the wrong source path (`src/Config/` vs `includes/`) is a handoff-content accuracy
issue, not a process gap — the review handoff cited a plausible-but-wrong path. Minor; not worth a
lesson. A single `fd` recovered it.
