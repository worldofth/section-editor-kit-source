# Code Review: marketing-site - Phase 5: Legal / policy layer

## Summary

Phase 5 authors the legal / policy layer in a single implementation task (ms-5-1). Three surfaces changed:

- `src/pages/privacy.astro` (new) — a Privacy Notice covering research §4's privacy checklist: PostHog / Netlify / Cloudflare named as processors, a legitimate-interests legal basis, retention periods, UK data-subject rights + the ICO complaint route, the cookieless-analytics statement (server-side rotating hash, no on-device identifier), the Cloudflare `__cf_bm` strictly-necessary cookie, and a no-international-transfer posture (PostHog EU region, IP capture off).
- `src/pages/terms.astro` (new) — a Terms and legal notice covering research §4 + §5: the MIT download licence scoped to the starter-kit ZIP, the GPL plugin kept distinct ("not bundled into the kit, and the kit does not install it for you"), a no-warranty / limitation-of-liability clause, an external-link disclaimer, and maker identity + contact.
- `src/components/sections/Footer.astro` (edited) — a default (every-page) second row carrying the maker-identity + contact line and `/privacy` + `/terms` links, added without disturbing the existing wordmark / `links` slot / "Get the starter kit" button.

The task is `requires_human_review: true`; five items (MIT scope, GPL distinction, no-warranty clause, impressum identity, EU-region posture + retention) are flagged for human legal review and route to this review's human-decision gate. This is a first review (no prior `phase-5-review.md` exists). The phase landed in a single commit (`083c455f`) with two sanctioned deviations, all gates green, and a clean working tree.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `marketing-site/src/pages/privacy.astro` | +99 (new) | PASS — all 7 research §4 privacy items present in prose; voice-clean; public/indexable |
| `marketing-site/src/pages/terms.astro` | +81 (new) | PASS — MIT scoped to download, GPL kept distinct, no-warranty + link disclaimer + maker identity; `wpOrgUrl` via config, no hardcoded URL |
| `marketing-site/src/components/sections/Footer.astro` | +30/-5 | PASS — additive default row; top row preserved verbatim; static-subset idiom intact |

Scope confirmed exactly three files (`git diff --stat d992177d..083c455f`). No edits to `urls.ts`, `BaseLayout.astro`, `global.css`, `astro.config.mjs`, `features.ts`/`SHOW_ARTICLES`, the other four pages, or the component library.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `astro check` — 41 files, 0 errors / 0 warnings / 0 hints (re-run independently, exit 0) |
| Lint | N/A | not in this task's validations array (Isolated Sub-Package profile) |
| Tests | PASS | `npm run test` — 52/52 passing (baseline 50 + 2 new per-file em-dash checks for privacy.astro / terms.astro); re-run independently, exit 0 |
| Build | PASS | `astro build` — 7 pages including `/privacy/index.html` + `/terms/index.html`; re-run independently, exit 0 |
| External-URL zero-sweep | PASS | `rg 'https?://' marketing-site/src -g '!**/config/*'` → zero hits |
| Em-dash sweep (U+2014) | PASS | zero hits across `src/pages` + `src/components` + `src/layouts` |

All checks re-run by the reviewer from a clean tree, not taken from the handoff. Exit codes read directly off each command.

## What's Good

- **The legal-content contract is met in substance, not just claimed.** Every research §4/§5 item maps to a named prose section I read directly in the live files (not merely trusted from the generator's table): the cookieless statement reads as plain prose ("instead of storing an identifier on your device, it derives a rotating hash on the server"), `__cf_bm` is disclosed twice and rendered in the mono face per voice-rulebook H4, and the MIT/GPL split is unambiguous.
- **No MIT/GPL conflation, and the open coordination note is honoured.** terms.astro states the plugin "is not bundled into the kit, and the kit does not install it for you: the kit is a theme, the plugin is a plugin, and the two are obtained and licensed separately" — a direct, explicit contradiction of any auto-bundle claim, exactly what research §5 and the carry-forward factual-accuracy note require.
- **The voice gate stayed structurally untouched.** No em-dash allowlist exists; `BANNED_TERM_ALLOWLIST` carries only its 6 pre-existing `block` Tailwind-utility entries (from ms-2-5 / ms-3-1) and was not edited by this task. Legal boilerplate (prone to "simple" / "easy" / "custom") was authored to pass the gate by wording, not by excusing prose through the allowlist — the correct discipline.
- **The Footer edit is genuinely minimal and reversible.** The original single-row `div` is preserved verbatim, now nested one level inside a new flex-column wrapper; the top row's `md:flex-row md:items-center md:justify-between` contract is byte-identical. The new content is default markup (outside the `links` slot), so it renders on every page.
- **The config-vs-inline contact decision is defensible and well-recorded.** The `mailto:` is correctly reasoned as out of the `https?://` zero-sweep's scope and incompatible with the Footer's hard static-subset (no `{expr}`), so inlining the same literal in both surfaces is the right call over an asymmetric config export only one consumer could read.

---

## Section 1: Code Findings

Issues found in the code changes, categorised by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None. No pattern inconsistency, missing acceptance item, license conflation, out-of-scope edit, or hardcoded external URL survived the audit.

### Low (L)

**L1 — AVL A5 `Validated When` cell reads "Phase 5 (ms-5-1)" while the row is intentionally still `Pending` (deferred to Phase 7).** `spec.md:103` records A5 (`Cookieless PostHog config truly stores/reads nothing on-device`) with `Current Status = Pending (follow-up spec)`, `Validated When = Phase 5 (ms-5-1)`, `Validation Method = Privacy Notice authored`, and an `Outcome` that explicitly says "Runtime validation deferred to Phase 7 implementation." The cells are substantive (not empty), and the deferral is correct — Phase 5 authored proof-of-intent, not the runtime confirming evidence — so this is **not** the "landed-evidence but empty-Pending" Medium finding the template guards against. The only nit: `Validated When = Phase 5 (ms-5-1)` reads, on its own, as though validation completed in Phase 5. The `Outcome` cell disambiguates, but a future reader skimming the column could misread it. Suggested (optional) fix: reword the cell to a partial-evidence marker, e.g. `Phase 5 (ms-5-1): intent authored; runtime validation Phase 7`. Fix is a one-cell `spec.md` edit, not a code change.

**L2 — The analytics-posture ↔ live-config coordination is carried as prose + AVL A5, not as a greppable `COORDINATION-NOTE (open)` token.** session-019.md's "Coordination Notes" section and the generator/documentation handoffs record that before the Privacy Notice is published live, Phase 7 (ms-7-1) must land PostHog with `cookieless_mode: 'always'` + `person_profiles: 'never'`, EU region, IP capture off — or the notice must be amended to match. This is a legitimate forward dependency (disposition (c) re-carry: the surface that must change belongs to a not-yet-run phase), and it **is** durably tracked by AVL row A5 (`Pending`, Phase-7 target), which the Phase 7 review's AVL checkpoint will mechanically pick up. So there is no real evaporation risk. The minor gap is only that the Phase 7 review's `rg 'COORDINATION-NOTE (open)'` sweep will not independently surface it (it is prose). Belt-and-suspenders suggestion: ms-7-1 / the analytics spec could additionally carry a greppable token. Not blocking — A5 is the load-bearing anchor and it is in place.

### Process Observations

#### Common Friction Points

Only one task in the phase, so "across tasks" patterns are necessarily single-source. The generator's process reflection recorded two zsh-shell friction points in the enumerate-then-reconcile sweep:
1. `rg -oi "$stem[a-z-]*"` failed with `(eval): bad math expression` because zsh parsed `$stem[a-z-]` as an **array subscript**; fixed by brace-delimiting (`${stem}[a-z-]*`).
2. An unquoted `$FILES` holding three space-separated paths was passed to `rg` as a single argument (zsh does not word-split unquoted expansions); fixed by separate quoted path variables.

Both were self-caught and corrected before handoff; neither affected the deliverable. The evaluator pre-empted both by passing literal double-quoted stems in a for-loop and listing the three roots as separate quoted arguments.

#### Effective Patterns

- The generator ran the voice gate as a completeness contract (inventory-independent per-stem distinct-token sweep + reconcile-to-disposition), reproduced the full table as a durable greppable artefact, and re-verified the two real-looking hits (`ease-out`/`measured`, plural `components`) against the gate's exact `\beasy\b` / `\bcomponent\b` regexes. I reproduced this sweep independently and reached the same conclusion: zero banned matches in the three authored files.
- The evaluator read `no-emdash.test.ts` directly rather than trusting the handoff's prose description of the regexes, so every surviving broad-regex hit was reconciled against the gate's actual lookbehind/lookahead patterns with a second grep rather than inference. This is the correct independence discipline for a last-gate review.

#### Prompt Improvement Recommendations

The two zsh friction points are already partly covered by the review template's Search-Tool Discipline section (the `${=ROOTS}` word-split note) and by project CLAUDE.md, but the **`$stem[a-z-]` array-subscript parse** is not yet captured there or in the generator prompt's sweep example. See Section 3, Recommendation 1 for the concrete template edit (add the zsh array-subscript caveat to the enumerate-then-reconcile sweep example).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

ms-5-1's `lessons` array: `[enumerate-then-reconcile-for-completeness-contracts, test-failures-never-out-of-scope]`.

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — Prescribed; self-reported applied with a full per-stem reconcile table in the generator handoff; **code-confirmed**. My independent per-stem sweep over the three authored files reproduced the generator's and evaluator's result: only structural non-matches (`ease-*`/`easured` under `eas`, plural `components` under `compon`), and a gate-exact PCRE2 re-run of `\beasy\b` / `\bcomponent\b` / `(?<!-)\bblock\b(?!-)` / `(?<!-)\bcustom\b(?!-)(?!\s+propert)` / `\bsimple\b` / `\bsolution\b` returned zero across all three files. The contract was honoured at the policy-copy scale with zero allowlist expansion. This is the review-as-last-gate clause working exactly as intended.
- **`test-failures-never-out-of-scope` (weight 5)** — Prescribed; self-reported applied; **code-confirmed**. All three gates plus the zero-sweep were run to green before handoff, and the voice gate (`npm run test`) was run explicitly rather than relying on `astro check`/`astro build` (which do not execute it). I re-ran all three gates from a clean tree; all green. Nothing passed through red or caveated.
- **`handoff-runtime-read` (weight 5)** — Not in the prescribed array, but self-reported as implicitly prescribed by the self-contained-astro brief and clearly applied (edit sites relocated by structural marker against live source; the Footer's original single-row shape, the voice gate's live allowlist/regex mechanics, and `urls.ts`'s export shape were all taken from the tree, not the prompt). The diff corroborates: the Footer top row is preserved byte-for-byte, consistent with a live re-read rather than a prompt-excerpt reconstruction. No discrepancy.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The phase exercised established lessons cleanly; nothing novel surfaced that is not already captured. The two zsh shell-friction points are tooling caveats best codified in the template's Search-Tool Discipline section (Section 3), not as a standalone lesson.
- **No weight adjustments.** `enumerate-then-reconcile-for-completeness-contracts` (weight 3) continues to earn its keep — it has governed the voice-gate contract across all Phase-1/2/3/4/5 content tasks — but a single additional clean application this phase is not grounds for a +1 bump on its own; leave at 3.
- **No summary rewrites, deprecations, or merges.** All three lessons' one-liners guided implementation effectively.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

ms-5-1 has a `task-creation-result.md` handoff.

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning intended — two authored pages to the research §4/§5 checklist, a default-content Footer edit, voice-gate-clean prose, the open coordination note respected, and the human-legal-review flag raised. The task author's prediction of the chief risk (voice-gate self-trip on legal boilerplate reaching for "simple"/"easy"/"custom") was pre-warned in the prompt and did not materialise — the gate held with zero allowlist expansion.
- **Prompt issues**: One minor, non-correctness friction. The prompt's enumerate-then-reconcile sweep example (`rg -oi '\bsimpl[a-z]*' <files>`) is bash-shaped; in this project's zsh it triggered the array-subscript parse error the generator had to work around. This did not affect the deliverable (self-caught), only cost a retry.
- **Template catalogue usage**: The `generator/general.md` self-contained-astro-subpackage sub-profile fit the task well. The task author correctly adapted it from the Phase-4 in-place-editing shape to a content-AUTHORING shape (house page-composition pattern as the structural template rather than a sweep instruction), and reconciled the generator model up to opus to match the authoring judgement and `requires_human_review: true`.
- **Validations accuracy**: Correct and complete. `[marketing-type-check, marketing-test, marketing-build]` named the marketing-scoped tokens (correcting the `create-tasks` index default `[test, build]`), with `marketing-test` as the hard voice-gate bar run explicitly. The decision to carry no `browser` validation is right — legal pages are static prose with no interaction surface, and the visual reality-test is this review's job. The evaluator caught (and independently re-verified) everything it should; nothing was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-5-1 | `templates/base/standard-pipeline.yaml` | 9 customisations | generator = general.md via self-contained-astro-subpackage sub-profile (empty `context[]` + annotated runtime-read list); evaluator = prompt.md Isolated Sub-Package profile with browser phase removed; documentation = deviation.md (legal authoring latitude); step models generator=opus / evaluator=sonnet / documentation=haiku |

### Pattern Observations

Single-task phase, so the 2+-task thresholds for customisation / context-removal / optional-step / handoff-format candidates cannot be met within Phase 5 alone. Cross-phase, the self-contained-astro-subpackage sub-profile (empty `context[]` + annotated runtime-read list) has now been used cleanly across every Phase 1–5 authoring/editing task — a stable, well-fitting pattern, no customisation pressure. The deviation.md documentation template again produced clean, well-framed deviation records (both ms-5-1 deviations carried explicit `pre_approved`/`budget_counted` flags and rationale), matching its Phase-3/4 performance.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/review/phase-review.md` § `### Search-Tool Discipline` (and, for the generator-facing mirror, `templates/generator/general.md` wherever the enumerate-then-reconcile sweep example is given).
- **Change**: Add a zsh caveat next to the existing `${=ROOTS}` word-split note: "In zsh, `rg -oi \"$stem[a-z-]*\"` parses `$stem[a-z-]` as an **array subscript** (`(eval): bad math expression`) — brace-delimit the variable (`${stem}[a-z-]*`) so the `[...]` is read as regex, not a subscript." The section already warns about zsh not word-splitting unquoted `$VAR`; this is the sibling zsh-specific gotcha in the same sweep idiom.
- **Evidence**: ms-5-1 generator process reflection recorded both frictions (`$stem[a-z-]` array-subscript parse; unquoted `$FILES` not word-split). The word-split one is already covered; the array-subscript one is not. The evaluator avoided both by passing literal double-quoted stems, confirming the fix shape.
- **Rationale**: The enumerate-then-reconcile sweep is run by the generator, evaluator, and reviewer on every content-bearing marketing-site task; this project's shell is zsh; the example as written is bash-shaped and costs a retry each time an agent copies it verbatim. A one-line caveat removes the recurring friction.

No high- or medium-priority template changes. The templates fit this phase well.

---

## Phase 5-Specific Analyses

### Appendix A — Legal-Layer Content & Conformance Audit

Each item independently verified by the reviewer against the live files and re-run commands (not taken from the handoffs).

**Gate green + honest.** `cd marketing-site && npm run test` → 52/52 pass (re-run, exit 0). `BANNED_TERM_ALLOWLIST` inspected directly in `src/lib/__checks__/no-emdash.test.ts`: 6 entries, all pre-existing `block` Tailwind-utility collisions (`ProductShowcase.astro` ×2, `LivePreview.astro` ×2, `pages/index.astro` ×2), each with a reason and a `context` anchor that is a substring of its target class string. Zero entries reference privacy.astro / terms.astro / Footer.astro; the file is absent from the phase diff. **No em-dash allowlist exists** — the em-dash gate matches `/—/` with no exemption mechanism. Gate structure is unmodified. **Honest-green: confirmed.**

**Banned-term completeness re-enumeration.** Independent per-stem distinct-token sweep (`rg -oiP '<stem>[a-z-]*' | sort -u`) over the three authored files for all 19 stems: every stem returned NONE except `eas` (→ `ease-`, `ease-out`, `easured`) and `compon` (→ `components`). Gate-exact PCRE2 re-run on the three files for `\beasy\b`, `\bcomponent\b`, `(?<!-)\bblock\b(?!-)`, `(?<!-)\bcustom\b(?!-)(?!\s+propert)`, `\bsimple\b`, `\bsolution\b` → **zero matches each**. The `eas`/`compon` hits reconcile to the `--sek-ease-out` motion token / `ease-[var(...)]` utility, the `eas` substring of "measured", and the plural `components` import paths — all structural non-matches the gate's own boundaries already exclude. Em-dash sweep (`rg $'—'` over `src/pages` + `src/components` + `src/layouts`) → zero (exit 1, self-signalled `SWEEP_DONE`). **No banned term in legal/footer prose: confirmed.**

**Privacy checklist (per item, read from `src/pages/privacy.astro`):**
- Processors PostHog / Netlify / Cloudflare named — PRESENT ("Who processes your data" bulleted list, each with role).
- Legitimate-interests basis — PRESENT ("Why this processing is lawful").
- Retention period — PRESENT ("How long data is kept": logs ~30 days; PostHog analytics 12 months).
- ICO complaint rights — PRESENT ("Your rights, and the ICO": access/correction/erasure/objection + ico.org.uk route, named in plain text, no scheme/link).
- Cookieless statement — PRESENT ("Analytics, without cookies": server-side rotating hash, no on-device identifier, plain prose).
- Cloudflare `__cf_bm` cookie — PRESENT ("The one cookie this site sets" + processors list; mono face via `<code>`).
- Transfer posture — PRESENT ("Who processes your data": PostHog EU region, IP capture off, data stays within EU/UK, not transferred). Stated as operating intent, consistent with the coordination note.
- **All 7 items present. No absent item.**

**Terms checklist + license (read from `src/pages/terms.astro`):**
- MIT, scoped to the download — PRESENT ("The starter-kit download is MIT-licensed": "That download is licensed under MIT… as long as the copyright and licence notice stays with it").
- GPL named and kept distinct — PRESENT ("The SEK plugin is separate, and GPL": "licensed under the GPL… It is not bundled into the kit, and the kit does not install it for you"). **No MIT/GPL conflation; no ships-with/auto-install claim.**
- No-warranty / limitation-of-liability — PRESENT ("No warranty": "as is", "to the fullest extent the law allows").
- External-link disclaimer — PRESENT ("Links to other sites": no control/responsibility, link is not an endorsement).
- Maker identity + contact — PRESENT ("Who runs this site": UK-based maker + `mailto:contact@sek.example.invalid`).
- WordPress.org linked via `wpOrgUrl` config export (not hardcoded); ICO named in plain text.
- **All items present. No conflation.**

**Footer (read from `src/components/sections/Footer.astro` + diff).** Identity+contact line and both legal links render as **default** content in the component's second row, outside the `links` named slot — present on every page. `git diff` confirms the original single-row `div` (wordmark, `links` slot, `Button`) is preserved verbatim, now nested inside a new flex-column wrapper. No `className` / `class:list` / `{expr}` / `client:*` introduced (the only grep match for those tokens is the comment prose describing the static-subset rule). Static subset preserved.

**Scope-only + external-URL zero-sweep.** `git diff --stat d992177d..083c455f -- marketing-site/` → exactly `Footer.astro` (+30/-5), `privacy.astro` (+99), `terms.astro` (+81). No `urls.ts` / `BaseLayout` / `global.css` / `astro.config.mjs` / `features.ts` edit; other four pages and the component library untouched. Neither new page sets `noindex` (the only "noindex" strings are in code comments: "Public and indexable (no noindex)"); `BaseLayout`'s `noindex` prop defaults false and neither page passes it. `rg 'https?://' marketing-site/src -g '!**/config/*'` → zero hits.

**Coordination-note sweep + AVL checkpoint.** The prior ms-4-1 composer-dependency note at `session-017.md:96` now reads `COORDINATION-NOTE (closed: ms-4-review review-fix)` — closed, not re-surfaced. No live `COORDINATION-NOTE (open)` token exists in any session file (the sole session-file grep hit, `session-018.md:46`, is prose describing that closure). The new ms-5-1 analytics-posture note is re-carried (disposition (c)) via prose + AVL A5; see L2. AVL A5 is the only row whose `Validated When` names Phase 5; it is intentionally still `Pending (follow-up spec)` with substantive (non-empty) cells documenting the Phase-7 runtime-validation deferral — the correct re-carry for a proof-of-intent phase, not the empty-cell Medium finding; see L1.

**Verdict: MET.** The Privacy Notice and Terms/Legal notice pages exist, the footer carries maker identity + contact (as every-page default content), the cookieless statement is present, and the kit download license reads MIT kept distinct from the GPL plugin.

---

## Recommendation: APPROVE

Phase 5 is sound. The legal layer landed its full acceptance contract: both pages exist and are public/indexable, every research §4/§5 item is present in substance (independently re-read, not trusted from the handoff), the MIT download licence is kept cleanly distinct from the separately-distributed GPL plugin with no auto-bundle claim, the footer carries maker identity + contact + both legal links as default every-page content with the existing slot/button intact, and the voice gate is honestly green with its structure unmodified (no em-dash allowlist, no prose excused through `BANNED_TERM_ALLOWLIST`). Scope is exactly the two new pages plus the additive Footer edit; the external-URL zero-sweep is clean; all four gates re-run green. The two deviations (no `urls.ts` contact export; Footer restructured to a two-row flex column) are both sanctioned and well-reasoned.

The only findings are two Lows (L1: an AVL A5 `Validated When` wording nit that the `Outcome` cell already disambiguates; L2: the analytics-config forward dependency is carried as prose + AVL A5 rather than a greppable token, with A5 as the durable anchor). Neither gates the phase; both can be addressed opportunistically (L1 in any later `spec.md` touch, L2 by ms-7-1). Neither is an appendix UNMET.

**For the human-decision gate (not a code finding):** ms-5-1 is `requires_human_review: true` and the flag was correctly raised and carried forward. Five items authored from the research checklist still await human legal review before launch and should be acted on at this gate: (1) the MIT download-licence scope, (2) the MIT/GPL distinction, (3) the no-warranty / limitation-of-liability clause, (4) the impressum identity (the UK Electronic Commerce Regulations 2002 impressum legally wants the maker's registered name and a geographic address; the page currently gives a UK-based descriptor + a placeholder contact email), and (5) the EU-region analytics posture + retention figures (stated as operating intent; must be confirmed against the live PostHog/Netlify/Cloudflare config before the notice goes live — the Phase 7 coordination tracked by AVL A5). This review verifies presence, voice, and scope; it does not certify the clauses' legal adequacy — that is the human's call at this gate.
