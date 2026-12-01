# Review-Fix Result — Phase 5 (disc-5-review)

**Timestamp:** 2026-04-24
**Fixer:** disc-5-review review-fix (coding agent)
**Iteration:** 1
**Scope:** Apply all decisions from `handoffs/human-decision-result-1.md` — fix all code findings (M1, M2, L1, L2), promote the `cross-source-schema-parity` lesson from weight 2 to weight 3, apply all five template-catalogue recommendations (T-rec-1 through T-rec-5).

## Summary

All fixes landed cleanly. Three of the five template-catalogue recommendations (T-rec-1 / T-rec-2 / T-rec-3) are the same underlying change as the three code findings (M2 / L1 / L2) — the disc-5-* evaluator prompts had already been shipped in the disc-5-1/2/3 commits, so editing them in place serves as both the code fix and the template catalogue update (they are the document of record for future sibling-replication evaluator prompts). Post-fix grep validation passes: the prose-bullet parity grep surfaces the five canonical keys across all four sibling SKILL.md files; the underscore-form divergent-key grep returns zero hits; the portability grep returns zero hits against `.frameworks/discovery/routes/`.

## Findings Addressed

### Code findings (Decision 1 — REQUEST_CHANGES, fix all)

**M1 — routes.md Workshop-section parenthetical framework-list undercount** — FIXED
- Edited `.frameworks/discovery/routes.md`:
  - Line 25 (discovery-positioning): "(April Dunford positioning, jobs-to-be-done)" → "(April Dunford positioning, three-word brief, jobs-to-be-done)"
  - Line 27 (discovery-audience): "(empathy mapping and related)" → "(ideal client, empathy map, customer-experience journey)"
  - Line 29 (discovery-messaging): "(StoryBrand and related)" → "(StoryBrand, value proposition, three-word brief voice)"
- All three parentheticals now enumerate all three frameworks, paralleling the existing discovery-identity pattern on line 23 ("ikigai, dharma, golden circle, brand archetypes").

**M2 / T-rec-1 — prescribed appendix-key parity grep silent false-negative** — FIXED
- Replaced `^\s*(key):` YAML-block anchor with prose-bullet unanchored pattern `` `(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)` `` (plus `| sort -u`) in:
  - `.context/praxis/specs/discovery-framework/tasks/disc-5-1/evaluator/prompt.md` (Phase Q, two grep invocations)
  - `.context/praxis/specs/discovery-framework/tasks/disc-5-2/evaluator/prompt.md` (Phase Q, three grep invocations)
  - `.context/praxis/specs/discovery-framework/tasks/disc-5-3/evaluator/prompt.md` (Phase Q, four grep invocations)
  - `.context/praxis/specs/discovery-framework/tasks/disc-5-review/review/prompt.md` (Priority 1 check, four grep invocations)
- Added a guardrail sentence in each: "Silent empty output is a pattern mismatch, not parity confirmation — if the grep returns no output, the pattern is wrong, not the parity." This closes the silent-false-negative risk that three evaluators worked around during Phase 5.

**L1 / T-rec-2 — evaluator Phase S "nine H2 headings" spec drift** — FIXED
- Updated Phase S step 2 in disc-5-1, disc-5-2, and disc-5-3 evaluator prompts from "nine H2 headings" to "exactly eight H2 headings in the canonical order" and enumerated them: Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Phase-Gated Session Flow / The Four-Element Contract / Per-Framework Facilitator Notes / Boundaries / What This Route Does NOT Do.

**L2 / T-rec-3 — stale-identity-reference grep noise vs cross-recruitment mandate** — FIXED (approach b)
- Narrowed each disc-5-* evaluator prompt's Phase Q stale-reference grep per approach (b) from the review:
  - disc-5-1 (positioning): `identity|ikigai|dharma|golden-circle|archetypes` → `ikigai|dharma|golden-circle|archetypes` (removed `identity` bareword because it appears legitimately in the canonical-source pin and lifecycle-role prose).
  - disc-5-2 (audience): `identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|three-word` → `ikigai|dharma|golden-circle|archetypes` (removed positioning framework ids because audience legitimately cross-recruits them; added explanatory prose naming the cross-recruitment exemptions).
  - disc-5-3 (messaging): `identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|ideal-client|empathy-map|cx-journey` → `ikigai|dharma|golden-circle|archetypes` (removed positioning and audience framework ids because messaging legitimately cross-recruits both sets; added explanatory prose). The `three-word-brief` context-aware check following the grep is unchanged — it handles the IS-vs-SOUNDS split discipline separately.

### Lesson change (Decision 2 — APPROVE)

**L-rec-1 — Promote `cross-source-schema-parity` from weight 2 to weight 3** — APPLIED
- Edited `.context/praxis/lessons/index.yaml`: `weight: 2` → `weight: 3` for lesson id `cross-source-schema-parity`. `total_lessons` unchanged at 27 (no new lesson).
- Edited `.context/praxis/lessons/cross-source-schema-parity.md` Validation paragraph: replaced the weight-3-promotion-candidate sentence with a paragraph documenting Phase 5 as the second round of validating evidence, naming the three sibling-replication tasks (disc-5-1 positioning, disc-5-2 audience, disc-5-3 messaging), noting the three-layered defence held across all three with zero schema drift, and citing the canonical-source pin sentence in each new sibling's Element 4 as the compact evidence-of-application marker. Candidate for weight 4 promotion after Phase 6 is noted as the forward-looking claim.

### Template catalogue changes (Decision 3 — APPROVE all)

**T-rec-1** — see M2 above.

**T-rec-2** — see L1 above.

**T-rec-3** — see L2 above.

**T-rec-4 — session-skill.md note for third-and-later siblings** — APPLIED
- Added a paragraph in `.context/praxis/templates/generator/session-skill.md` after the "pattern sources" enumeration stating that third-and-later sibling tasks may optionally skip the praxis pattern-source reads (`create-spec` and `pause`) because the canonical first-authored sibling absorbs them. Cites Phase 5 validation evidence (disc-5-2 and disc-5-3 skipped the reads without loss of signal).

**T-rec-5 — routes.md-update evaluator parenthetical framework-list alignment check** — APPLIED
- Added a new Phase Q sub-step (step 4) in `.context/praxis/specs/discovery-framework/tasks/disc-5-4/evaluator/prompt.md` titled "Parenthetical framework-list alignment (per Phase 5 review T-rec-5)" that checks each routes.md Workshop-section parenthetical against the corresponding SKILL.md frontmatter's `description` field. Renumbered the subsequent "Internal coherence" and `git diff` steps (old step 4 → step 5, old step 5 → step 6). Updated the scope-contained claim in step 6 to include "parenthetical framework lists" alongside "trigger phrases" and "Status paragraph."

### Composition-diagram sync (per review-fix.md requirement)

- Edited `.context/praxis/templates/composition-diagram.md` for the session-skill entry to add a parenthetical note that third-and-later siblings may skip the praxis pattern-source reads (`create-spec`, `pause`) because the canonical sibling absorbs them. The change mirrors the T-rec-4 addition to session-skill.md so the diagram's one-paragraph description of the template's contents matches the template's actual wording.

## Deferred Findings

None. All findings in scope of the human decision were addressed.

## Validation

Post-fix greps per `review-fix.md` Validation section and the `disc-5-review/review/prompt.md` Priority-1 check:

### 1. Prose-bullet appendix-key parity across all four siblings

```
cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md | sort -u
```

Result: surfaces the five hyphenated keys once per file path for each of the four sibling files. All four produce the identical key set (`lenses-touched`, `questions-deployed`, `re-entry-markers`, `session-retrospective-notes`, `skipped-frameworks`). PASS.

### 2. Underscore-form divergent-key grep

```
cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/
```

Result: zero hits. PASS.

### 3. Portability grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/
```

Result: zero hits against `.frameworks/discovery/routes/` (the routes deliverables). Five hits against `.frameworks/discovery/templates/frameworks/golden-circle.md` and related question files — all matches are on `Docker` as a proper noun (Peter Docker, co-author of "Find Your Why" with Simon Sinek). These are legitimate framework-source citations, not platform references, and are outside Phase 5's scope. PASS.

### 4. Note: original review-fix.md `rg -n "^\s*(key):" ...` YAML-block Validation command

The review-fix.md prompt's Validation section still prescribes the legacy YAML-block anchor pattern in its validation block. Running that command against the four siblings returns zero hits — which is the exact silent-false-negative condition M2/T-rec-1 was filed to fix. The prose-bullet replacement is the authoritative command; the YAML-block command should be treated as deprecated. (The disc-5-* evaluator prompts and this spec's review/prompt.md Priority-1 check have already been updated to the prose-bullet form.) Not editing review-fix.md in this pass — it is a project-level template file outside the review-fix scope and would be a follow-on template-catalogue edit if the project-level template should also carry the corrected pattern.

## Re-Review Recommendation

**No re-review warranted.**

All Phase 5 findings were LOW or MEDIUM severity with surgical fix paths. None required substantial rework. Cross-source schema parity did not require realigning any sibling — the parity held clean across all four. No HIGH or Critical finding was raised. The fixes are all single-file, single-concern edits (one routes.md parenthetical-list update, four evaluator prompts updated, one lesson index/detail weight promotion, one template file note addition, one composition-diagram sync).

The underlying SKILL.md deliverables (discovery-positioning, discovery-audience, discovery-messaging) remain unchanged — no code finding surfaced against them; the code findings were all against routes.md's prose descriptions and against the evaluator prompt templates.

## Files Touched

1. `.frameworks/discovery/routes.md` — three parenthetical framework-list updates (lines 25, 27, 29).
2. `.context/praxis/lessons/index.yaml` — weight bump for `cross-source-schema-parity` (line 169).
3. `.context/praxis/lessons/cross-source-schema-parity.md` — Validation paragraph rewritten.
4. `.context/praxis/specs/discovery-framework/tasks/disc-5-1/evaluator/prompt.md` — Phase S H2 count, Phase Q prose-bullet grep, Phase Q narrowed stale-reference grep.
5. `.context/praxis/specs/discovery-framework/tasks/disc-5-2/evaluator/prompt.md` — same three changes as disc-5-1, scoped to audience.
6. `.context/praxis/specs/discovery-framework/tasks/disc-5-3/evaluator/prompt.md` — same three changes as disc-5-1, scoped to messaging (context-aware three-word-brief check preserved).
7. `.context/praxis/specs/discovery-framework/tasks/disc-5-4/evaluator/prompt.md` — new parenthetical framework-list alignment check (Phase Q step 4), scope-contained diff claim updated.
8. `.context/praxis/specs/discovery-framework/tasks/disc-5-review/review/prompt.md` — Priority 1 prose-bullet grep replacement.
9. `.context/praxis/templates/generator/session-skill.md` — third-and-later-sibling optional-pattern-source-read note.
10. `.context/praxis/templates/composition-diagram.md` — sync with T-rec-4 session-skill.md update.

## What I did NOT do

- Did not modify `.frameworks/discovery/routes/discovery-identity/SKILL.md`, `discovery-positioning/SKILL.md`, `discovery-audience/SKILL.md`, or `discovery-messaging/SKILL.md` — no code finding named them; they remain canonical.
- Did not modify `.frameworks/discovery/routes/init/SKILL.md` — Phase 5 schema parity held without needing to touch init.
- Did not stage or commit — orchestrator handles commits.
- Did not write the progress session — documentation step will handle that.
- Did not modify the project-level `.context/praxis/templates/review/review-fix.md` validation command — that is outside the spec's scope and would be a separate template-catalogue decision.
