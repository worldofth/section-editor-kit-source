# Review Fix: Phase 5 (Legal / policy layer) — ms-5-review

Scope taken verbatim from `handoffs/human-decision-result-1.md` (authoritative). Reviewer recommended APPROVE; human elected REQUEST_CHANGES — fix all (both Lows). No interactive re-scoping performed.

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: AVL A5 `Validated When` cell ("Phase 5 (ms-5-1)") misreadable as "validation completed in Phase 5" | Low | Fixed | One-cell edit in `spec.md` (line 103). `Validated When` now reads `Phase 5 (ms-5-1): intent authored; runtime validation Phase 7` — a partial-evidence marker. Row `Current Status` stays `Pending (follow-up spec)`; no other cell changed. |
| L2: analytics-posture ↔ live-PostHog-config forward dependency carried as prose + AVL A5 only, not as a greppable token | Low | Fixed | Appended a greppable `COORDINATION-NOTE (open)` token to the A5 `Outcome` cell in `spec.md` (line 103), anchored alongside A5 (the designated load-bearing anchor). Verified greppable: `rg "COORDINATION-NOTE \(open\)" spec.md` returns the A5 line. The Phase 7 review's `rg` sweep will independently surface it. |

### L2 anchor note
The decision allowed anchoring "alongside AVL A5 and/or in the ms-7-1 task context." ms-7-1 has no scaffolded folder yet (`tasks/index.yaml` entry has `folder:` empty, no task `.md`), so there is no ms-7-1 context file to anchor into. The A5 anchor in `spec.md` is both the designated load-bearing anchor and the greppable surface the Phase 7 review will sweep — sufficient on its own. The token names ms-7-1 explicitly so the forward dependency is discoverable from either direction.

## Items NOT changed (per human decision — accepted-as-adequate, not review-fix scope)
The five human-legal-review items were accepted as adequate for voice/presence/scope. No Terms/Privacy legal wording was touched:
- MIT download-license scope — accepted, unchanged.
- MIT/GPL distinction — accepted, unchanged.
- No-warranty / limitation-of-liability wording — accepted, unchanged.
- Impressum identity (`contact@sek.example.invalid`, no registered name/postal address) — left as a documented deliberate placeholder; standing pre-publish / launch-gating caveat, not a Phase-5 code fix.
- EU-region analytics posture + retention figures — left as authored intent; to be confirmed against live config in Phase 7 (ms-7-1), now tracked by both AVL A5 and L2's `COORDINATION-NOTE (open)` token.

## Deferred Findings
None. Both findings in scope were fixed.

## Lesson Changes Applied
None. Decision 2: reviewer recommended no new lessons / no weight changes / no rewrites; human approved — no `lessons/index.yaml` edits to apply.

## Template Catalogue Changes Applied
Decision 3 (Approve Recommendation 1): added the zsh array-subscript caveat (`$stem[a-z-]*` misparses as a zsh array subscript → `(eval): bad math expression`; brace-delimit as `${stem}[a-z-]*`) as a sibling to the existing `${=ROOTS}` word-split note.
- `.context/praxis/templates/review/phase-review.md` § Search-Tool Discipline — new bullet inserted directly after the `${=ROOTS}` word-split bullet (now line 74), with a marketing-site Phase 5 (ms-5-1) reference.
- `.context/praxis/templates/generator/general.md` — appended to the enumerate-then-reconcile step 4 ("Sweep the changed values by stable substring…", line 279); there was no literal `rg -oi` code block in that section, so the caveat was woven into the existing sweep prose with the brace-delimited correction and a cross-reference to the `${=ROOTS}` note.
- Composition diagram sync: reviewed, no changes needed. No template file was added, renamed, removed, or had its purpose/applicability materially changed — only an in-place caveat bullet was added to two existing templates. `composition-diagram.md` catalogues template existence/selection, which is unaffected.

## Validation
- Voice gate (`marketing-test` = `cd marketing-site && npm run test`): PASS — 2 test files, 52/52 tests, exit 0.
- `type-check` / `build` not run: all edits touch only `.md` files under `.context/praxis/` (`spec.md` + two template files); nothing under `marketing-site/src`, no interaction surface, no build input changed. Per the prompt, the voice gate is the confirmation bar and it is green. No browser re-test (no interaction surface introduced).

## Files Changed
- `.context/praxis/specs/marketing-site/spec.md` (AVL A5 row — L1 cell reword + L2 COORDINATION-NOTE token)
- `.context/praxis/templates/review/phase-review.md` (§ Search-Tool Discipline — zsh array-subscript caveat)
- `.context/praxis/templates/generator/general.md` (enumerate-then-reconcile step 4 — zsh array-subscript caveat)

No `git add`/`git commit` run — orchestrator owns commits.

## Recommend Re-Review
Changes are metadata/prose edits to spec + template markdown with the voice gate green. A full re-review is not warranted; the downstream documentation step can record the outcome and close the ms-5-review task.
