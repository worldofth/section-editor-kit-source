# phpcs:ignore goes on the reported line

**What we learned**: A line-scoped `// phpcs:ignore <Sniff> -- <reason>` suppresses a PHPCS / Plugin Check finding only on the exact line the sniff *reports*. For a multi-line call that is often not the call line. It is the line of the offending argument or token. Read the reported line (and column) from the tool's machine output (Plugin Check `--format=strict-json` carries `line`/`column` per item) and place the annotation there. Then verify every annotation by re-running the same check, not by reading the comment. An annotation on the wrong line is silently ignored, so the finding stays and the comment gives false comfort.

**Origin story**: plugin-directory-submission Phase 1, pds-1-4 (the Plugin Check compliance sweep, 39 justified line-scoped annotations). Two placements needed an extra Plugin Check re-run each:
- `WordPress.WP.EnqueuedResourceParameters.MissingVersion` on a multi-line `wp_enqueue_style(...)` reports on the line of the `null` version argument, not the `wp_enqueue_style(` line. The annotation was ignored on the call line and honoured once it moved to the argument line.
- `WordPress.Security.EscapeOutput.ExceptionNotEscaped` fires on a chained `$e` passed as the third `RuntimeException` constructor argument (B012). That sub-finding needed its own annotation on the argument's line.
The phase review (pds-1-review) confirmed all 39 annotations honoured by an independent re-run.

**When it applies**:
- Any task that annotates PHPCS / WPCS / Plugin Check findings, especially on multi-line function calls, constructors and concatenations.
- The Plugin Check gate in a later phase (e.g. pds-5-2) that annotates warnings on the packaged artifact.
- Reviews and evaluators checking annotation hygiene: "a comment exists" is not evidence. "A re-run no longer reports the finding" is.

**Counter-examples**:
- File- or block-scoped `phpcs:disable` / `phpcs:enable` pairs are not line-sensitive in the same way. They are also much broader and usually the wrong tool for a wp.org submission, where reviewers expect line-scoped, justified suppressions.
- When the line can be made compliant instead (escape, sanitise, `$wpdb->prepare` with `%i`), fix it and do not annotate at all. See `prefer-escaping-fix-over-annotation`.

**Validation**: One spec (plugin-directory-submission Phase 1: pds-1-4, with the pds-1-4 evaluator and pds-1-review re-runs). Weight 2 because Phase 5 will annotate again; promote it if the misplacement recurs there.
