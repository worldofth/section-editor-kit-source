# Process Reflection — review-fix (qfb-2-review)

Tool-call friction only.

- **`${PIPESTATUS[0]}` returned empty under zsh.** First gate run piped `npm run ...` into `tail` and
  tried to read `${PIPESTATUS[0]}` — came back empty because this shell is zsh (the exit array is the
  lowercase `$pipestatus`, 1-indexed, not bash's `PIPESTATUS`). Recovered by redirecting each command to
  a logfile and reading `$?` directly on separate statements. Worth defaulting to the redirect-then-`$?`
  form for exit-code capture in this repo rather than PIPESTATUS.

- **composition-diagram.md exceeded the Read size cap (270 KB > 256 KB).** Could not Read it whole;
  navigated via targeted `rg -n` for the "How to add a new entry" preamble, the evaluator H3 anchors, and
  the Template Reference list, then Read only the relevant 45-line windows. The file's own backtick-aware
  grep convention (`^### .evaluator/...`) was needed to verify the new H3 registered — the bare pattern
  returns zero against this file's format, as the preamble warns.

- **No other friction.** All five edits (4 Edit, 1 Write) landed first-try; the unique-context anchors for
  the two spec.md edits (A4 assumption text vs A1's identical `Assumed (medium confidence) | Pending`
  prefix) were disambiguated by including the following-column text in the match string.
