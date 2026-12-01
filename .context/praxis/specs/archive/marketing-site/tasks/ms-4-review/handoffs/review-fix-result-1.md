# Review Fix: Phase 4 (Copy conformance + editorial)

Spec: `marketing-site` · Task: `ms-4-review` · Iteration: 1 · Type: review-fix (inline)
Review report: `.context/praxis/specs/marketing-site/reviews/phase-4-review.md`
Scope authority: `handoffs/human-decision-result-1.md` (Decision 1 = REQUEST_CHANGES, fix all; Decision 2 = no lessons; Decision 3 = apply R1+R2, defer R3)

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: Starter-kit install copy asserts a Composer/theme-dependency model research §5 says does not exist | Medium | Fixed | Copy-only reword at the 5 named lines so the copy reflects the manual wp.org plugin-install reality (the kit theme runs on SEK, a free separate install from wp.org). No structural/href/prop/flag/config change. Open COORDINATION-NOTE at `progress/session-017.md:96` flipped to `(closed: ms-4-review review-fix)`. |

### M1 edits (all copy-only; ASCII `-`, no em-dash)

- `src/components/sections/StarterKitHero.astro:36` — "Free - the plugin comes with it." → "Free - add the SEK plugin from wp.org."
- `StarterKitHero.astro:46` — "...a theme that requires the SEK plugin." → "...a theme that runs on the SEK plugin."
- `StarterKitHero.astro:47` — "Activate the theme. The plugin comes with it." → "Install SEK from wp.org, then activate the theme."
- `src/pages/starter-kit.astro:72-73` — title "The plugin, as a dependency" / body "Pulled in with the kit. ..." → title "The plugin, from wp.org" / body "A free, separate download the kit runs on. The theme and its sections are version-controlled and yours from the first commit."
- `starter-kit.astro:88` — "...so installing the kit pulls the plugin in with it." → "...a theme that runs on the SEK plugin - a free, separate install from wp.org."

Diff scope: 2 source files (`StarterKitHero.astro`, `starter-kit.astro`); no test file, no `src/config/*.ts`, `SHOW_ARTICLES`, or `href` touched.

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| (none) | — | All Phase-4 code findings (M1 only) were fixed per Decision 1 "fix all". |

## Lesson Changes Applied

- None. Decision 2 approved the reviewer's recommendation of no new lessons, no weight adjustments, no deprecations/merges. No `lessons/index.yaml` edits made.

## Template Catalogue Changes Applied

- **R1 (medium) — `templates/generator/general.md`** § after the `self-contained-astro-subpackage` Mode-B sub-profile (before "Prefer surgical edits"): added a new bold paragraph "Editorial/content-authoring passes: emphasis-markup edits are pre-authorised within their single element (carve-out to the 'do not alter class strings / markup structure' boundary)." It pre-authorises the italics→weight / emphasis / strong axes to modify the single emphasis element/token (convert the one `<em>`/`<strong>`, add/remove the one `italic`/weight utility), confined to that element with surrounding layout untouched, recorded as a deviation; framed explicitly alongside the "Keep it minimal / do not alter markup" boundary so the two do not read as contradictory; notes italics→weight is not a pure word-swap (markup + utility may both implement emphasis). Cites ms-4-1 and the session-017 teaching line.
- **R2 (low) — `templates/review/phase-review.md`** § `### Search-Tool Discipline`: added two bullets after the leading-dash `rg -F` bullet — (a) zsh does not word-split an unquoted `$VAR` into multiple `rg` path args (space-joined multi-root becomes one invalid path; `2>/dev/null` makes the empty output read as a clean pass; use inline paths or `${=VAR}`), with the ms-4-review evaluator origin; (b) the gate's look-around regexes (`(?<!-)\bblock\b(?!-)`, `(?!\s+propert)`) require `rg -P`/`--pcre2`.
- **R3 (low) — deferral, no file change.** Do not promote a named `generator/content-authoring.md` variant this phase; re-evaluate at the Phase 5/6 review after a third application. Recorded as a decision, not an action.
- **Composition diagram sync**: reviewed, no changes needed — R1 and R2 are modifications to existing templates' guidance; no template file was added, renamed, removed, or had its purpose/applicability materially changed, so `templates/composition-diagram.md` requires no update.

## Validation

Marketing-scoped gates (`config/commands.json` `marketing-*` tokens), run from repo root:

| Check | Command | Status |
|-------|---------|--------|
| Type-check | `cd marketing-site && npm run type-check` (`astro check`) | PASS — 39 files, 0 errors / 0 warnings / 0 hints |
| Test (voice gate) | `cd marketing-site && npm run test` | PASS — 2 files, 50/50 tests (exit 0) |
| Build | `cd marketing-site && npm run build` | PASS — 5 pages built |

### Appendix A re-verification (MET preserved — edit touched gate/reconciliation surfaces)

- **Em-dash zero-sweep** (U+2014 across `src/pages`/`src/components`/`src/layouts`): zero matches (exit 1).
- **Per-stem distinct-token sweep** (all 19 stems + `component`, `-niP`) on the two edited files: zero hits.
- **Bare `block`** (`(?<!-)\bblock\b(?!-)`, pcre2): 6 hits total, all pre-existing allowlisted Tailwind utilities (index.astro ×2, ProductShowcase ×2, LivePreview ×2); the edited files introduced zero new `block` hits.
- **Bare `custom`** (excl. `custom propert*`): zero (exit 1).
- **Allowlist-anchor integrity**: `src/lib/__checks__/no-emdash.test.ts` is untouched (not in the diff) — 19-term list, em-dash gate, and all 6 allowlist entries/anchors unchanged; zero entries added.

**Appendix A verdict remains MET.** Voice gate green and honest (no test-file change, no allowlist additions, no em-dash exemption).

## Progress / Git

- Progress session recorded: `progress/session-018.md` (type: review-fix), registered in `progress/index.yaml` (total/last = 18).
- No `git add`/`git commit` performed — the orchestrator owns commits (`agent-git-discipline`).

## Re-Review Recommendation

Remediation is complete and all gates are green. The single Medium finding is fixed, the coordination note is closed, and the two template-catalogue edits are applied. Recommend proceeding per the human-decision routing (mark ms-4-review passed / optional re-review) and advancing to Phase 5 (legal/policy layer).
