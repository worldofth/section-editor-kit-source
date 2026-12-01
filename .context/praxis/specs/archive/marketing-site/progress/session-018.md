## Session 18 - 2026-10-01T11:30:00Z REVIEW-FIX SESSION

### Task: ms-4-review - Phase 4 review-fix (Copy conformance + editorial)
**Status**: passed
**Complexity**: 1hr
**Type**: review-fix

### Scope (from human-decision handoff)

Phase 4 review (`reviews/phase-4-review.md`) recommended APPROVE with a single Medium
finding (M1). The human-decision gate recorded:

- **Decision 1 — REQUEST_CHANGES, fix all** → fix M1 now (copy-only reword of the
  starter-kit install copy to reflect the manual wp.org plugin-install reality per
  `marketing-site-research.md` §5), and close the open COORDINATION-NOTE re-carried at
  `progress/session-017.md:96`.
- **Decision 2 — no lesson-index edits.**
- **Decision 3 — apply template-catalogue R1 + R2 inline; R3 is a recorded deferral.**

### What was done

**M1 — starter-kit install copy corrected (copy-only, no structural/href/flag change).**
The copy had asserted a Composer/theme-dependency model (the SEK plugin "comes with" / is
"pulled in with" the kit) that `marketing-site-research.md` §5 and AVL A6 contradict: SEK is
a separately-installed WordPress plugin; the kit theme runs on it, and until a later spec
adds a `Requires Plugins:` header the install is a manual "download SEK from wp.org"
prerequisite. Reworded in place at exactly the named lines:

- `src/components/sections/StarterKitHero.astro:36` — "Free - the plugin comes with it."
  → "Free - add the SEK plugin from wp.org."
- `StarterKitHero.astro:46` — "Download the kit - a theme that requires the SEK plugin."
  → "Download the kit - a theme that runs on the SEK plugin."
- `StarterKitHero.astro:47` — "Activate the theme. The plugin comes with it."
  → "Install SEK from wp.org, then activate the theme."
- `src/pages/starter-kit.astro:72-73` — card title "The plugin, as a dependency" / body
  "Pulled in with the kit. ..." → title "The plugin, from wp.org" / body "A free, separate
  download the kit runs on. The theme and its sections are version-controlled and yours from
  the first commit."
- `starter-kit.astro:88` — "The kit is a theme that requires the SEK plugin, so installing
  the kit pulls the plugin in with it." → "The kit is a theme that runs on the SEK plugin -
  a free, separate install from wp.org."

No `href`, component API/prop, `SHOW_ARTICLES`, `src/config/*.ts`, layout class, or test
file was changed. ASCII `-` separators used (no em-dash). Diff scope: 2 source files only.

**Coordination note closed.** The `COORDINATION-NOTE (open)` at `session-017.md:96` was
flipped to `(closed: ms-4-review review-fix)` with origin tag + body preserved and the
disposition recorded (landed now, not re-carried).

**Template catalogue R1 applied** — `templates/generator/general.md`: added an
editorial/content-authoring carve-out stating that editorial axes which inherently touch
markup/class tokens (italics→weight `<em class="italic">`→`<strong>` / removing an `italic`
utility; emphasis; strong) are pre-authorised to modify the single emphasis element/token,
confined to that element with surrounding layout untouched, recorded as a deviation — framed
alongside (not contradicting) the "do not alter class strings / markup structure" boundary.

**Template catalogue R2 applied** — `templates/review/phase-review.md` § Search-Tool
Discipline: added (a) the zsh-no-word-split-`$VAR` note (space-joined multi-root string
becomes one invalid path; `2>/dev/null` makes the empty output read as a clean pass; use
inline paths or `${=VAR}`) and (b) the look-around-needs-`rg -P`/`--pcre2` note.

**R3** — no action this phase (recorded deferral: do not promote a named
`generator/content-authoring.md` variant until a third application at the Phase 5/6 review).

**Composition diagram**: reviewed, no change needed — R1 and R2 modify existing templates'
guidance; no template file was added, renamed, or removed.

### Validations

- **marketing-type-check**: PASS (astro check — 39 files, 0 errors / 0 warnings / 0 hints)
- **marketing-test** (voice gate): PASS (2 files, 50/50 tests)
- **marketing-build**: PASS (5 pages built)

### Appendix A re-verification (edit touched gate/reconciliation surfaces)

- **Em-dash zero-sweep** (U+2014 across `src/pages`, `src/components`, `src/layouts`): zero
  matches (exit 1).
- **Per-stem distinct-token sweep** on the two edited files: zero banned-stem hits
  (`-niP`, incl. `component`).
- **Bare `block`** (`(?<!-)\bblock\b(?!-)`, pcre2): 6 hits total, all pre-existing
  allowlisted Tailwind utilities (index.astro ×2, ProductShowcase ×2, LivePreview ×2) — my
  edited files introduced zero new `block` hits.
- **Bare `custom`** (excl. `custom propert*`): zero (exit 1).
- **Allowlist-anchor integrity**: `no-emdash.test.ts` is untouched (not in the diff) — the
  19-term list, em-dash gate, and all 6 allowlist entries/anchors are unchanged; zero
  entries added. Appendix A remains MET.

### Lessons Applied

- `test-failures-never-out-of-scope` — all three marketing gates driven/kept green; voice
  gate re-run to 50/50 before handoff.
- `enumerate-then-reconcile-for-completeness-contracts` — re-ran the per-stem +
  em-dash sweeps on the edited surfaces and reconciled every surviving hit to an allowlist
  entry or structural non-match after the reword.
- `handoff-runtime-read` — re-located each edit site by its surrounding prose/label marker
  and verified against the live files, not the prompt's line numbers.
- `agent-git-discipline` — no `git add`/`git commit`; the orchestrator owns commits.

### Next action

- Phase 4 remediation complete; recommend a re-review (or proceed to mark ms-4-review passed
  per the human-decision routing) and then Phase 5 (legal/policy layer).
