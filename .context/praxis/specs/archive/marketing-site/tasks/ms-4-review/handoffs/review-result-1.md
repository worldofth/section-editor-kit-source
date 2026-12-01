# Review Result Handoff — ms-4-review (Phase 4: Copy conformance + editorial)

```yaml
task_id: ms-4-review
phase: 4
phase_title: Copy conformance + editorial
review_type: phase-review (single-task phase: ms-4-1)
iteration: 1
recommendation: APPROVE
report: .context/praxis/specs/marketing-site/reviews/phase-4-review.md
findings:
  critical: 0
  high: 0
  medium: 1   # M1 — out-of-scope factual-accuracy note, does NOT gate APPROVE
  low: 0
gate_status: green-and-honest   # marketing-test re-run by reviewer, exit 0, 50 tests
deviations_ratified:
  - hero lead-message reshape (concern-unification lead; near-verbatim messaging-hierarchy match)
  - italics->weight markup/token changes (<em class="italic"> -> <strong>; pull-quote italic utility removed)
coordination_note:
  token: "progress/session-017.md:96 COORDINATION-NOTE (open)"
  disposition: re-carried-open   # routed to a content-accuracy follow-up sequenced with ms-6-2; NOT flipped by this review
```

## Recommendation: APPROVE

Phase 4 (ms-4-1, the single implementation task) is sound and its acceptance criterion is MET.

### Why APPROVE (independently verified, not certified from ms-4-1's tables)

- **Gate green + honest.** `marketing-test` re-run by reviewer → exit 0 (50 tests). `git diff` touches no test file: the 19-term banned list and the absolute em-dash gate are unmodified, and **zero** `BANNED_TERM_ALLOWLIST` entries were added. All 6 pre-existing allowlist entries are genuine Tailwind `block`-utility collisions; I confirmed each `context` anchor is still a live substring (the index.astro:62/72 anchors were NOT orphaned by the adjacent hero edits).
- **Banned-term completeness re-enumeration (inventory-independent).** 16 stems absent; `component` singular absent (plural import paths only); exactly 6 bare `block` hits, all allowlisted utilities; `custom` only `custom propert*`; **zero U+2014**. Reconciliation holds under independent re-run.
- **Lead message.** Home hero now leads with concern-unification/co-location — a near-verbatim match to the canonical lead in `messaging-hierarchy-v1.md`; lost-values/reconciliation correctly demoted to safety-net proof. No data-loss-led framing on any page.
- **Parallel-doors CTAs** composite (CtaBand/ConvertBand framing + real accessible Button; read/compare/docs/wp.org doors). **No manufactured social proof** (targeted sweep clean). Mechanics conform (sentence-case, italics→weight, proper-noun casing, category noun "section editor for WordPress").
- **Scope copy-only.** 3 source lines across 2 files; no href/API/prop/flag/config change; `SHOW_ARTICLES` and the four `href="#"` exemptions intact; the one structural deviation is confined to prose inside the existing `<p>`.
- **AVL A3 non-regression.** `Current Status: Confirmed` and `Validated When: Phase 3 (ms-3-2)` unchanged; only the Outcome cell appended the Phase-4 corroboration. No re-closure, no provenance overwrite.

### The one finding (does NOT gate APPROVE)

**M1 — starter-kit install copy asserts a Composer/theme-dependency model that research §5 contradicts.** `StarterKitHero.astro:36,46,47` and `starter-kit.astro:72-73,88` tell the reader the SEK plugin "comes with" / is "pulled in with" the kit; `marketing-site-research.md` §5 (lines 133-141) states that model does NOT exist (manual wp.org plugin install required until a later spec adds `Requires Plugins:`), corroborated by AVL A6. This is a **factual-accuracy** defect, not a voice-conformance one (no banned term / em-dash / named editorial axis), so it is genuinely outside ms-4-1's scope and does not make the Phase-4 appendix UNMET.

**Coordination-note disposition:** re-carried **open** and routed to a dedicated content-accuracy follow-up, sequenced with/after ms-6-2 (so the marketing starter-kit page and the kit README tell one consistent install story) and needing a maker call on present-vs-future-tense framing. The `COORDINATION-NOTE (open)` token at `progress/session-017.md:96` is **left open deliberately** — this review does not flip it; it must be flipped to `(closed: ...)` only by the task that lands the copy correction, and must not be silently dropped in a future sweep.

### Section 2 (lessons) — summary

All four lessons ms-4-1 reported (`enumerate-then-reconcile-for-completeness-contracts` w3 prescribed; `test-failures-never-out-of-scope` w5; `handoff-runtime-read` w5; `agent-git-discipline` w3) are code-confirmed and effective. No new lessons, no weight changes, no deprecations/merges recommended.

### Section 3 (templates) — summary

- **Rec 1 (medium):** `templates/generator/general.md` content-authoring adaptation — pre-authorise emphasis-markup edits (italics→weight: `<em class="italic">`→`<strong>`, `italic` utility removal) confined to the single emphasis element, resolving the "do not alter markup" vs "italics→weight axis" tension that surfaced as ms-4-1's second deviation. Relevant to Phases 5-6 which reuse the shape.
- **Rec 2 (low):** `templates/review/phase-review.md` § Search-Tool Discipline — add the zsh word-split hazard note (unquoted `$VAR` is one path arg, not many; silently-empty sweep reads as a clean pass) + the `rg -P`/`--pcre2` look-around note. From the evaluator/generator reflections.
- **Rec 3 (low):** Defer promoting a named `generator/content-authoring.md` variant until its third application (Phase 5 or 6 review), per the task-creation catalogue observation.

### Next action

- Human decision gate: present APPROVE for Phase 4 (requires_human_review: true).
- On APPROVE: mark ms-4-review passed, record the review-fix/review session, and proceed to Phase 5 (legal/policy layer).
- Ensure the content-accuracy follow-up for M1 is created/sequenced so the open coordination note is eventually closed by the task that corrects the starter-kit install copy.
```
