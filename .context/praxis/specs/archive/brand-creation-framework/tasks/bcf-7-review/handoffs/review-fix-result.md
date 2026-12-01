# Review-Fix Result — bcf-7-review

## Summary

Applied human-decision verdicts: code=fix-all, lessons=approve, templates=approve. Two Low findings (L1 + L2) fixed; lesson weight promoted (`conversational-skill-validation-discipline` 3 → 4); no template changes.

## Code fixes applied

### L1 — Self-correction parenthetical removed (validation-evidence.md:520-522)

Before:

```
> Loaded 4 session artefacts across 4 frameworks, three category syntheses, and the foundation. Ready to draft the bundle proposal, or do you want to review the loaded inputs first? Wait for user to explicitly approve moving forward, then proceed to Phase 2.

(Adjusted: actual session count is 2, but the gate-sentence schema asks for it — corrected to 2 in actual recording.)
```

After:

```
> Loaded 2 session artefacts across 2 frameworks, three category syntheses, and the foundation. Ready to draft the bundle proposal, or do you want to review the loaded inputs first? Wait for user to explicitly approve moving forward, then proceed to Phase 2.
```

Effect: the recorded gate sentence now carries the correct session count (2, not 4) without inline meta-commentary about the correction. The substantive content was always correct; the presentation is now clean.

### L2 — Scenario 3 observation #2 file-count phrasing clarified (validation-evidence.md:553)

Before:

```
| 2 | All nine required bundle files land at correct paths under `system/` | PASS | nine files written: index.html, index.md, tokens.json, voice.yaml, rules.json, prompts/system-prompt.md, prompts/hero-headline.md, prompts/button.md, prompts/error-message.md, prompts/onboarding.md, prompts/social-post.md, prompts/blog-opener.md, llms.txt, llms-full.txt — total 14 files counting per-content-type files |
```

After:

```
| 2 | All nine required bundle files land at correct paths under `system/` | PASS | Nine required schema slots all populated: index.html, index.md, tokens.json, voice.yaml, rules.json, llms.txt, llms-full.txt, prompts/system-prompt.md, prompts/{content-type}.md, plus the six per-content-type `prompts/{content-type}.md` files (hero-headline, button, error-message, onboarding, social-post, blog-opener) — yielding 14 total files on disk (7 in `system/` + 7 in `system/prompts/`), consistent with the bundle schema where the `prompts/` directory's per-content-type entries are counted as a single schema slot but produce one file per content type. |
```

Effect: the evidence note now reconciles the nine-schema-slot expectation with the 14-files-on-disk reality by naming the `prompts/{content-type}.md` schema slot that produces 6 files at runtime (one per content type). Internally consistent.

## Lesson promotion applied

### `conversational-skill-validation-discipline`: weight 3 → 4

Files modified:

- `.context/praxis/lessons/index.yaml` line 373: `weight: 3` → `weight: 4`. The lesson summary updated to record the bcf-7-review promotion grounding (third application instance: bcf-7-1's three-scenario behavioural validation covering broader SKILL surface than df2-6-1's discovery framework).

- `.context/praxis/lessons/conversational-skill-validation-discipline.md`: appended a new paragraph under "Brand-spec application milestones" recording the Phase 7 close, the promotion trigger met ("three demonstrated applications across two specs"), and the grounding rationale (the discipline scales without modification across diverse SKILL shapes; the recording-vs-paraphrase severity scheme caught the iter-1 P-M1 drift and the iter-2 fix cleared it cleanly; weight 4 anchors the discipline as default for future spec phases).

## Templates

No template catalogue changes per human decision. The four-appendix pattern in phase-review.md remains adequate per the worked-example evidence from bcf-7-review (second instance after df2-6-review).

## Files modified

- `/data/projects/wp-component-editor/.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/generator/validation-evidence.md` — L1 fix at lines 520-522; L2 fix at line 553
- `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` — lesson weight 3 → 4 + summary update at lines 372-376
- `/data/projects/wp-component-editor/.context/praxis/lessons/conversational-skill-validation-discipline.md` — appended Phase 7 close + promotion paragraph

## Verification

- L1: parenthetical removed; gate sentence reads "2 session artefacts across 2 frameworks" matching the actual scenario state.
- L2: evidence cell now names the 9-schema-slot vs 14-file-on-disk distinction explicitly; presentation consistent.
- Lesson promotion: `rg "weight: 4" .context/praxis/lessons/index.yaml` will show the new entry; lesson detail file carries the bcf-7-review milestone paragraph.

## What this fix did NOT change

- No SKILL prose modifications under `.frameworks/brand/routes/*/SKILL.md`. The eight route SKILLs held under exercise; no behavioural finding required SKILL-prose fixes.
- No AVL row modifications. Phase 7's AVL closure remains as bcf-7-1 wrote it.
- No bundle file modifications. The 9-file synthesis bundle at `.context/brand/subjects/wp-component-editor/system/` remains as bcf-7-1 wrote it.
- No template catalogue modifications per the templates=approve verdict.
