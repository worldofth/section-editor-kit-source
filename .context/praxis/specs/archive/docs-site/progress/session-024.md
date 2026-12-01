# Session 024: Phase 9 review (Changelog + consistency + deploy)

**Task**: ds-9-review | **Date**: 2026-09-14 | **Status**: passed | **Type**: review-fix

## Review Verdict

**REQUEST_CHANGES** with three findings (one Medium, two Low), all remediated by review-fix.

## Finding Summary

| Severity | Count | Details |
|----------|-------|---------|
| Critical | 0 | None |
| High | 0 | None |
| Medium | 1 | Coordination-note ledger greppability (M1) |
| Low | 2 | Register hygiene (L1), Handoff numeric slips (L2) |

## Reviewer Decisions

### Decision 1: Code Findings — REQUEST_CHANGES (fix all)

The human directed remediation of all three findings:

- **M1 (coordination-note ledger greppability)**: The four freshly re-carried coordination notes for ds-9-1 were written as narrative in `progress/session-023.md` lines 169–180, NOT as canonical greppable tokens. Review-fix re-emitted each as a line-start `COORDINATION-NOTE (open): [ds-9-1 → <owner>]` token: three `[ds-9-1 → capture-top-up]` for deferred shots (manifest.yaml, UsageIndexer, deprecation banner) and one `[ds-9-1 → domain-binding]` for astro.config.mjs site-unset. `rg -c 'COORDINATION-NOTE \(open\)' progress/session-023.md` now returns 4 (was exit 1).

- **L1 (register hygiene)**: Three genuinely-closed notes from ds-7-1 and ds-8-1 still carried `COORDINATION-NOTE (open)` tokens (`progress/session-019.md:60`, `progress/session-021.md:79,80`). Review-fix flipped each to `(closed: phase-9-review)` with one-line CLOSED-at-ds-9-1 rationale. Also reconciled three superseded `[ds-4-2]` tokens (`progress/session-013.md:56,62,68`) to `(superseded: ds-9-1)` (the same three still-deferred capture items now re-carried by live ds-9-1 tokens), yielding exactly one live token per still-deferred item in the ledger.

- **L2 (handoff numeric slips)**: Reviewer flagged two wrong figures in the ds-9-1 self-report handoff ("four" premium sidebar badges, actual three; "five" pages importing Premium, actual six incl. changelog.mdx). Per decision, no source change required — the figures are not echoed forward anywhere in review-fix.

### Decision 2: Lessons — APPROVE (summary rewrite)

Human approved a summary rewrite of `enumerate-then-reconcile-for-completeness-contracts` (w3) to make explicit that a completeness contract is satisfied only when the reconciliation lands in the **durable greppable artefact the downstream consumer scans** (canonical per-item token / register line), NOT merely in prose narrative. Review-fix applied the rewrite, added a Sharpening (docs-site ds-9-review M1) paragraph to the lesson detail file, and re-validated YAML syntax.

### Decision 3: Template Catalogue — APPROVE (both recommendations)

Human approved both template recommendations; review-fix applied both:

1. **`templates/documentation/deviation.md` + `templates/documentation/standard.md`** (Coordination-Note Carry-Forward Register step): Added requirement that every open/closed/re-carried note be a literal per-item token beginning its own line (explicitly NOT a section header or paraphrase), plus mandatory post-write self-grep verification (`rg -n 'COORDINATION-NOTE \(open\)' <session>` count == carried set). Includes ds-9-review M1 origin.

2. **`templates/evaluator/prompt.md`** (Phase 3 Coordination-Note Closure Greppability Check): Added audit subsection requiring evaluator to re-run `rg -n 'COORDINATION-NOTE \(open\)'` against the durable greppable artefact (generator handoff + on-disk progress session) and reconcile the count, rather than trusting prose enumeration only. Includes ds-9-review M1 origin.

## Review-Fix Scope

Review-fix addressed all three decision categories:

- **Content pages**: No source or content changes (ds-9-1 remained untouched).
- **Progress tracking**: M1 token emission (4 new lines), L1 token flips (3 files) + reconciliation (3 tokens superseded).
- **Lessons**: Summary rewrite + Sharpening section in lesson detail + YAML validation.
- **Templates**: Two additive requirement clauses to existing templates (deviation.md + standard.md, evaluator/prompt.md); Composition diagram sync updated the Coordination-Note register entry with the ds-9-review M1 origin.

## Key Validations (Review-Fix Verified)

**Coordination-note ledger greppability (M1 gate):**
- Self-grep on re-authored session: `rg -c 'COORDINATION-NOTE \(open\)' progress/session-023.md` → 4 (equal to re-carried set).
- All four ds-9-1 re-carries present as line-start canonical tokens, exactly one per still-deferred item. ✔
- Flipped tokens confirmed no longer `(open)`: session-019.md:60, session-021.md:79,80 now `(closed: phase-9-review)`. ✔
- Superseded tokens confirmed: session-013.md:56,62,68 now `(superseded: ds-9-1)`, backing the three still-deferred items. ✔

**Whole-site sweep post-fix:**
- No content page or `astro.config.mjs` changed (all edits are progress-session markdown, `lessons/` markdown+YAML, `templates/` markdown).
- No `docs-site` build re-run, tier-label leak grep, or cross-link re-check warranted (Phase 9's site deliverable byte-unchanged).
- `lessons/index.yaml` re-parsed as valid YAML after summary edit.
- No runtime source under `src/`, `_generated/`, or plugins touched; Phase 9 "green at HEAD" statement unaffected.

**Remaining open tokens (non-ledger, expected):**
- Progress historical prose narrative mentions (session-005/008/011/022, session-014) — string appears only inside backticks, not as line-start canonical tokens.
- Prompt instructions and immutable handoff records (*/documentation/prompt.md, */review/prompt.md, handoffs/*-result*.md).
- One line-start token survives in `tasks/ds-7-1/handoffs/documentation-result-1.md:48` (`[ds-7-1 → ds-9-1]`) — immutable handoff provenance record, deliberately NOT flipped per established spec convention (mirrors ds-6-1/ds-8-1 precedent).

## Appendix A Closure Contracts

| Contract | Verdict |
|----------|---------|
| Changelog present / hand-curated / version grounded / not generated-from-git | PASS |
| Whole-site tier-label discipline (leak grep clean) | PASS |
| Unlinked-page dispositions terminal, no dangling reference | PASS |
| Cross-link integrity | PASS |
| Deploy / `site`-sitemap topology (no fabricated URL) | PASS (Acceptable-B: `site` unset, L3 re-deferred) |
| Coordination-note ledger clean/greppable | **PASS** (M1 + L1 remediated; all ds-9-1 re-carries now canonical + verified) |
| AVL A3 disposition (stays Refined, no overclaim) | PASS |
| Scope containment | PASS |

## Coordination-Note Dispositions

- `[ds-6-1 → ds-8-1]` — resolved in phase; token flipped to closed in ds-8-review (L1).
- `[ds-7-1 → ds-9-1]` — closed at phase-9-review (L1). Wiring deferred to ds-9-1 re-carry now complete.
- `[ds-8-1 → ds-9-1]` — closed at phase-9-review (L1). Screenshot wiring deferred to ds-9-1 re-carry now complete.
- `[ds-4-2 → ds-9-1]` (three items: deferred shots, usage-data, deprecation-banner) — now re-carried from ds-9-1 as four canonical tokens (three capture-top-up, one domain-binding), exactly one per item. All four remain open, owned by ds-9-1. ✔
- `[ds-9-1 → capture-top-up]` ×3 — editor-inactive-fields-panel shot deferred; premium-global-sections-list shot deferred; admin PNGs deprecation-banner re-shoot deferred. All registered as canonical ledger tokens. Disposition: open.
- `[ds-9-1 → domain-binding]` — astro.config.mjs site unset; set once real URL exists, rebuild, confirm sitemap.xml. Registered as canonical ledger token. Disposition: open.

## Outcome

Phase 9 review closes with REQUEST_CHANGES + successful remediation (M1 + L1 + L2 all fixed). Coordination-note ledger now clean and greppable, with all four ds-9-1 re-carries present as canonical per-item tokens verified by self-grep (count = 4). Lessons (enumerate-then-reconcile) and templates (two catalogue updates) improved for downstream consumers. No unresolved issues. Current phase remains 9; next eligible task is ds-review-full (full-spec review; all nine phase reviews now passed).
