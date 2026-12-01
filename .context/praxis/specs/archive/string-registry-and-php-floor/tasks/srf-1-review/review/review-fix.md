# Review Fix: srf-1-review — Phase 1 (Compatibility floor)

You remediate approved findings from the Phase 1 review. Follow `.context/praxis/templates/review/review-fix.md` in full — its context-loading, finding-parsing, complexity-assessment, inline-vs-task-creation paths, template-catalogue-sync, and output format all apply as written. This prompt notes only what is Phase-1-specific.

## Scope is already decided — do not re-ask

The human-decision step ran before you and recorded the scope in its handoff (`handoffs/human-decision-result.md`), which the orchestrator passes to you at dispatch. Read it and honour the recorded decisions (which code findings to fix, which lesson/template recommendations to apply). Do NOT re-run the "what would you like to fix?" dialogue — that scoping is done. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where human-decision owns scoping.)

## What this phase's fixes look like

Phase 1 touches only plugin-header lines, the `SEK_VERSION`-agreement invariant, the pro core-vs-custom-header comment, and two net-new `readme.txt` files. Any remediation is therefore almost certainly a small **inline** fix (well under the 5-file / test-rewrite / architectural-change thresholds that would push toward task creation). Likely remediation shapes:

- A residual `Version: 1.0.0` in the free header, or a `Stable tag` that disagrees with `Version`/`SEK_VERSION` → correct the header/readme so the three-way agreement holds.
- A missing or misplaced `Requires PHP` / `Requires at least` line → add it inside the correct header block with the file's comment-continuation prefix.
- A missing pro core-vs-custom-header distinguishing comment → add the one-line comment.
- A malformed `readme.txt` header → fix the offending header field.
- An Assumption Validation Log row that the review flagged as stale → apply the small `spec.md` edit.

Fixes must REPLACE the problematic line, not add a workaround alongside it.

## Validation after fixing

Re-run the phase's gate — `php-test` (`make test`, per `.context/praxis/config/commands.json`) with the Docker preflight — and confirm green. The TypeScript checks are not-applicable for this header/readme phase. Because these edits touch runtime-adjacent plugin headers, if any find you made changed a header that affects plugin load, re-run `make test` (both suites) rather than assuming green.

## Lesson and template changes

Apply any approved lesson-index or template-catalogue recommendations inline regardless of the code-fix path, and sync `templates/composition-diagram.md` if any template file was added/renamed/removed (state "reviewed, no changes needed" with reasoning if not). Record a `type: review-fix` progress note per the template, then recommend a re-review to verify the remediation landed.
