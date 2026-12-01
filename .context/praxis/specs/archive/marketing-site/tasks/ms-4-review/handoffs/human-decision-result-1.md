# Human-Decision Result — ms-4-review (Phase 4: Copy conformance + editorial)

Recorded from the main-thread decision gate. Review report: `.context/praxis/specs/marketing-site/reviews/phase-4-review.md`. Review recommendation was APPROVE; the human elected to remediate the one finding now.

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

The human chose **REQUEST_CHANGES — fix all** (every severity, including the single Medium). There are no Critical/High/Low findings; "fix all" therefore scopes to:

- **M1 (medium) — fix now.** Starter-kit install copy asserts the plugin "comes with" / is "pulled in with" the kit (`StarterKitHero.astro:36,46,47`; `starter-kit.astro:72-73,88`), contradicting `marketing-site-research.md` §5 (manual wp.org install required; corroborated by AVL A6). Correct the copy to reflect the manual-install reality rather than deferring to the ms-6-2 content-accuracy follow-up. This is a factual-accuracy copy edit — reword in place, copy-only, no structural/href/flag change. The generator had deliberately left this for a maker decision; the maker has now decided to fix it now.
  - On completion, the open `COORDINATION-NOTE` at `progress/session-017.md:96` that re-carried this finding should be closed by this remediation (it is being landed, not re-carried).

Appendix A verdict was MET and must remain MET after the fix (re-run the Appendix A sweeps if the edit touches gate/reconciliation surfaces).

## Decision 2 — Lessons: Approve (no changes)

The human **approved** the reviewer's recommendation of no new lessons, no weight adjustments, no deprecations/merges. No lesson-index edits to apply.

## Decision 3 — Template Catalogue: Approve all

The human **approved all three** template-catalogue recommendations:

1. **(medium) Apply** — `templates/generator/general.md` content-authoring guidance: add an explicit scope carve-out that editorial axes inherently touching markup/class tokens (italics→weight: `<em class="italic">` → `<strong>`, or removing an `italic` utility; emphasis; strong) are pre-authorised to modify the single emphasis element/token, confined to that element with surrounding layout classes untouched, recorded as a deviation — framed alongside the existing "do not alter class strings / markup structure" boundary so the two do not read as contradictory.
2. **(low) Apply** — `templates/review/phase-review.md` § Search-Tool Discipline: add (a) zsh does not word-split an unquoted `$VAR` into multiple `rg` path args — a space-joined multi-root string becomes one invalid path, and `2>/dev/null` makes the empty output read as a clean pass; author multi-root sweeps with explicit inline paths or `${=VAR}`; and (b) the gate's `(?<!-)\b…\b(?!-)` / `(?!\s+propert)` look-around regexes require `rg -P`/`--pcre2`.
3. **(low) Apply = defer-as-recommended** — Do NOT promote a named `generator/content-authoring.md` variant this phase; re-evaluate at the Phase 5 or Phase 6 review after a third application. No file change this phase; this is a recorded deferral decision, not an action.

## Routing

Decision 1 REQUEST_CHANGES → run the review-fix step. Review-fix applies the M1 code fix, applies the Decision-3 template-catalogue edits (R1, R2) inline, and records R3 as a deferral. No lesson-index edits (Decision 2). Documentation step runs afterward to close the review task.
