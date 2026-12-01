# Review Fix: Phase 4 (sitemap route)

Scope was pre-decided by the human-decision step (`handoffs/human-decision-result-1.md`): Decision 1 APPROVE (zero code findings — no SKILL / validation-evidence edits), Decision 2 no lesson changes, Decision 3 both template-catalogue recommendations approved (apply as written). This review-fix applied **only** the two template-catalogue edits (T1, T2). No re-scoping was performed.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| — | — | N/A | Decision 1 APPROVE: Critical/High/Medium/Low all None. No code or content fix to the SKILL or validation-evidence record. `.frameworks/frontend/routes/sitemap/SKILL.md` and `tasks/fr-4-1/generator/validation-evidence.md` were NOT edited. |

## Deferred Findings

None. There were no code findings to defer.

## Lesson Changes Applied

None. Decision 2 recorded no lesson recommendations (no new lessons, no weight adjustments, no summary rewrites, no deprecations, no merges). `lessons/index.yaml` untouched.

## Template Catalogue Changes Applied

Both Decision-3 recommendations applied inline as surgical Edit-tool additions to the two existing template files named verbatim in the review report's Section 3:

- **T1 — `.context/praxis/templates/generator/session-skill.md`** (Recommendation 1, priority low). In the Required Structural Elements section, added a paragraph to `### 6. The Four-Element Contract` (immediately after the "The four elements generalise to any sibling session skill…" paragraph). The addition states that the four-element contract is a **discipline** — four independently spot-checkable elements — not a literal element set; a route whose domain has no question corpus / coverage lenses (a whole-site IA / sitemap route) should re-derive task-appropriate element names while preserving the count (four) and independent-checkability, and that re-derivation is the expected resolution, not a deviation. Names both realised instances as worked examples: `brand/routes/brand-framework/SKILL.md` (first conversational route to re-derive its contract) and `frontend/routes/sitemap/SKILL.md` (second — Re-entry Detection / Sibling-Context Ingestion and Runtime Re-read / Whole-Site Map Ownership / Sitemap-Artefact Format).

- **T2 — `.context/praxis/templates/generator/general.md`** (Recommendation 2, priority low). In the Conversational-vs-Autonomous Validation section, appended an `rg -F` verbatim-verification tip to discipline **#2 (Verbatim-recording-from-SKILL-prose)**. The tip instructs: when verifying an excerpt emphasised in the source (`**bold**`, `_italic_`), `rg -F` the *inner* text of the phrase and treat the surrounding emphasis punctuation (and any trailing period inside the `**…**` span) separately — the markdown emphasis punctuation is an `rg -F` tripwire that breaks a match including the markers. Cites the fr-4-1 recorded friction (the marketing primary-conversion-door line matched only on retry after the bold markers + trailing period were dropped from the query) and notes the emphasis markers should be recorded separately ("bold markup stripped in the recording, as declared") rather than folded into the search string.

Both changes replace nothing (pure additions of new guidance); no prior prose was removed. Applied per the base template's "Pattern modifications / additions" handling — the note/tip is added to the existing pattern description without preserving a stale alternate version (there was no prior version to supersede).

- **Composition diagram sync**: reviewed, no changes needed. Both edits modify *existing* generator template files that are already catalogued in `templates/composition-diagram.md`; no template file was created, renamed, or removed, and neither edit materially changes either template's purpose or applicability (session-skill.md still authors conversational category-session skills; general.md is still the default implementation backbone). The additions are intra-template clarifications (four-element-contract-as-discipline; an `rg -F` verification tip), so `create-next-tasks`'s selection logic is unaffected and the catalogue's subsections/Template Reference remain accurate.

## Validation

N/A — both edited files are markdown prompt templates with no runtime surface (no type-check / lint / test / build gate applies to `templates/generator/*.md`). No code, no `src/`, no plugin `includes/`, no schema, no browser surface was touched, so the post-closure-audit gate-rerun clause does not apply. The Phase 4 deliverables (`sitemap/SKILL.md`, `validation-evidence.md`) were left byte-unchanged, so their behavioural-evidence record remains current and no scenario re-run was required.

## Git

No `git add` / `git commit` run — the orchestrator commits after the documentation step. Only `git diff --stat` / `git status --short` were used to confirm the change surface: exactly the two template files (`general.md` +2 lines net at the diff-stat granularity, `session-skill.md` +2 lines) plus orchestrator handoff bookkeeping (`handoffs/index.yaml`) which this step did not author.

## Recommend Re-Review

Not warranted. The two edits are additive prompt-template clarifications approved verbatim by the human-decision step; there is no code remediation to re-review. The template changes take effect for the upcoming conversational routes (fr-5-1 wireframe, fr-6-1 design) at their next authoring.
