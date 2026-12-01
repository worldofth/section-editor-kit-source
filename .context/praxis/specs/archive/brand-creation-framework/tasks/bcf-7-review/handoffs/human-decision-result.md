# Human Decision — bcf-7-review

## Decision

- **Code findings**: FIX ALL — apply both Low findings (L1 + L2) via review-fix step
- **Lessons**: APPROVE — promote `conversational-skill-validation-discipline` weight 3 → 4
- **Templates**: APPROVE — no template catalogue changes

## Decisions in detail

### L1 — Self-correction parenthetical in validation-evidence.md

Fix: remove the meta-commentary parenthetical at `validation-evidence.md:520-522` ("Adjusted: actual session count is 2, but the gate-sentence schema asks for it — corrected to 2 in actual recording.") and ensure the recorded gate sentence carries the correct session count without inline meta-commentary.

### L2 — Nine-vs-fourteen file count phrasing

Fix: amend the Scenario 3 observation #2 evidence note phrasing to be internally consistent — either name "nine required files" with the correct nine-file enumeration (the prompts/ subdirectory's 7 files count separately from the parent-level 6 required + prompts/ entry), or name "fourteen total files including the prompts/ subdirectory". The substance is correct; the wording is ambiguous.

### Lesson promotion

`conversational-skill-validation-discipline` weight 3 → 4 per the review's grounded promotion trigger (three demonstrated applications across two specs: df2-6-1 first behavioural instance; bcf-5-2 + bcf-6-1 structural-realisation instances; bcf-7-1 second behavioural instance covering substantially broader SKILL surface). The documentation step will edit `.context/praxis/lessons/index.yaml` and `.context/praxis/lessons/conversational-skill-validation-discipline.md` per the canonical weight-update pattern.

### Templates

No catalogue changes — the four-appendix pattern is already canonicalised in phase-review.md and bcf-7-review is the second worked-example instance confirming it adequate.

## Recorded at

2026-06-06
