# Human Decision Result — rsh-5-review: Phase 5

Recorded from the main-conversation transcript by the orchestrator (type: human gate).

## Decision 1: Code Findings — REQUEST_CHANGES ("fix all")

The human directed: **fix all** — every severity, overriding the reviewer's
recommendation to defer M1 to Phase 6. Route to **review-fix** for code.

Scope for review-fix (code):

- **M1 (Medium)** — CSS-rule injection via the unsanitized `block-padding` field
  interpolated into the hero `<style>` element. Fix now (do NOT defer to Phase 6).
  Durable fix belongs at the save/sanitizer layer: add a server-side CSS-dimension
  validator for the `block-padding` field type (whitelist each entry, e.g.
  `^[0-9.]+(px|rem|em|%|vh|vw)$`, or graduate `block-padding` out of
  `SectionDataSanitizer::PASS_THROUGH_TYPES` into a validated type). Prefer the
  save-layer fix over an inline per-template guard so both hero dialects
  (`starterkit/resources/views/blocks/hero.blade.php`,
  `starterkit-classic/blocks/hero.php`) and any future CSS interpolation of the
  field are covered. Add/extend unit tests for the new validation. Keep A5 intact
  (no React/TS changes required — validation is server-side).
- **L1 (Low)** — stale line-number citations in rsh-5-1's evidence table
  (`generator-result-1.md` / the CSRF evidence table). Re-number the capability-check
  / autosave-gate citations to their actual post-normalization line numbers.
- **L2 (Low)** — coordination-note source token at `project-plan.md:195`.
  ALREADY RESOLVED by the reviewer (flipped to `(closed: phase-5-review, from
  rsh-3-review L3)`). No further action unless the flip needs confirmation.
- **L3 (Low)** — pre-existing benign double-encoding `esc_html(esc_url(...))` in
  `starterkit-classic/blocks/showreel.php:32,50`. Drop the redundant outer
  `esc_html()` so query-string URLs don't render `&amp;#038;`.

## Decision 2: Lessons — APPROVE (no changes)

The human approved the reviewer's "no lesson recommendations" — no new lessons,
no weight adjustments, no summary rewrites, no deprecations/merges.

## Decision 3: Template Catalogue — APPROVE ALL THREE

review-fix applies all three catalogue edits inline:

1. **(medium)** `templates/documentation/standard.md` — coordination-note closure
   step must flip the `(open)` token in its SOURCE location (grep the spec dir for
   the origin token, flip in place, preserve origin tag + body verbatim, change only
   the state token + trailing clause), not only emit a fresh `(closed:)` session line.
2. **(low)** `config/commands.json` — add a `wp-eval-file-no-argv` note: `wp eval-file`
   does not forward extra CLI positional args as `$argv`; use a separate file, an env
   var, or a sentinel side-channel file, never `$argv[N]`.
3. **(low)** `templates/generator/general.md` — when a task's `validations` includes
   `browser` and the applicable lesson is
   `live-user-reproductions-belong-to-agent-browser-not-playwright`, state the
   reality-test must run through `agent-browser` (a `wp eval-file`+curl render check
   is acceptable supplementary evidence but does not by itself satisfy the browser gate).

## Routing

Decision 1 REQUEST_CHANGES → review-fix (code: M1 + L1 + L3; L2 already done).
Decisions 2/3 → review-fix also applies the (no) lesson edits and all three template
catalogue edits inline. Then documentation records the outcome and advances the phase.
