agent_step: evaluator
predecessor_reads:
  - task_id: "ms-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read first per the evaluator prompt's instruction; cross-checked every claim (files changed, sweep outputs, allowlist line numbers, aria-current root cause) against live source rather than trusting the summary."
tool_friction:
  - pattern: "Two qualitative-review rg sweeps named literally in the evaluator prompt (`rg -n 'Lightbox' index.astro` and `rg -n 'fonts.googleapis.com|determinism|<!doctype' index.astro`) returned non-zero hits that turned out to be comment-prose false positives, not real defects"
    detail: "Had to run follow-up targeted sweeps (`rg -n 'import Lightbox|<Lightbox' index.astro`) to distinguish an actual second-Lightbox mount from a header comment that merely mentions the word 'Lightbox' while documenting the trigger contract. Same pattern for the doctype/determinism sweep (comment literally contains the substring `<!doctype>` while describing what was dropped). Non-blocking once verified, but cost two extra verification round-trips."
    count: 2
clean_runs:
  - "All three scoped marketing-site gates (type-check, test, build) ran clean on the first attempt — node_modules was already present, no install/legacy-peer-deps step needed."
  - "agent-browser road-test (open → snapshot -i → click → eval → screenshot → Escape → eval → reduced-motion → screenshot → close) ran start to finish with zero retries; refs resolved correctly after the one navigation (clicking the lightbox trigger does not navigate, so refs stayed valid throughout)."
  - "Preview server start/stop via explicit port (4321) + lsof -ti:4321 + curl port-probe worked cleanly on the first attempt, per the project's documented pgrep-false-positive lesson."
suggestions:
  - "The two literal-sweep false positives (Lightbox/doctype-in-comments) recurred against a pattern the generator had already solved once (Deviation 2's checkbox-hack-sweep reword). Consider either naming all three zero-sweeps (checkbox-hack, Lightbox, doctype/determinism) consistently in the generator prompt's Verify section so the same reword treatment is applied up front, or scoping the evaluator's sweep commands to exclude comment lines (e.g. a `rg -v '^\\s*//'` pre-filter) so the check matches its stated intent (no live import/mount) rather than any string occurrence."
