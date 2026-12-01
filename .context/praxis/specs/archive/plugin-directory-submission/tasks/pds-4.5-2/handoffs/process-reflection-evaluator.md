# Process reflection (evaluator, pds-4.5-2)

- Running all gates from one backgrounded script with per-gate logs and a summary file worked well; Playwright projects stayed sequential.
- Writing an independent probe through the real handler path (rather than reusing the generator's) was cheap and confirmed wrapped, flat, nested and no-leak behaviour; the corpus script was also quick to rerun.
- `wp eval-file` with `wp_redirect` filtered still prints a WP-CLI redirect warning; harmless but noisy. Overriding `terminate()` is enough; the warning can be ignored.
- Reversion proof was read, not repeated, since the current-run counts and recorded hashes agree.
