# Process Reflection — review-fix (fr-5-review)

Tool-call friction only.

## What went smoothly

- The scope was fully pre-decided by the human-decision handoff, so no scoping round-trip was needed. Reading the six named context files in one parallel batch gave everything required before the first edit.
- Locating each template recommendation's true home took one targeted `rg` sweep. The behavioural-recording discipline lives in `generator/general.md`'s Conversational-vs-Autonomous Validation section (not `session-skill.md`), which the review's "and/or" wording left open — the grep resolved it quickly rather than guessing.

## Friction

- The recommendation-2 target was mildly ambiguous: the canonical Phase Po token set in `evaluator/prompt-markdown-only.md` already used the safe enumerated `make up|make down|make ps` form, so there was no literal bare `make ` substring in a template to "change". The false positive originated in the generator's own ad-hoc sweep, not a template pattern. Resolved by codifying the word-boundary discipline explicitly on the stratum-2 guidance rather than swapping a pattern — the faithful reading of "change the guidance", but it required a judgment call to confirm the bare `make ` was not sitting in a template rg pattern (two extra greps across all templates to be sure).
- `prompt-markdown-only.md` is 586 lines and the first Read paged at 464 lines (token cap). The Phase Behavioural-S / Phase Po sections I needed were split across the paged boundary, so I re-Read a targeted offset window for the Phase Po stratum text before editing. Minor; the partial-view system-reminder made the pagination obvious.
- The Rec-3 edit renumbered a following checklist item (old 4 → 5). Verified by eye that no other prose in the template cross-references "item 4"; a numbered-list insert always carries this small manual-check cost.

## Suggestions

- None structural. The review report's Section 3 already named candidate template files per recommendation, which shortened the location step considerably; keeping that "Template:" line on every recommendation is worth preserving.
