# Session 033: Phase 9.5 review (post-review content completion)

**Task**: ds-9.5-review | **Date**: 2026-09-15 | **Status**: passed | **Type**: review-fix

## Review Verdict

**APPROVE** with one Low finding (L1) and two template recommendations (T1, T2), none blocking. Human directed **REQUEST_CHANGES: fix all** on the single code finding and **Approve** on both template recommendations.

## Finding Summary

| Severity | Count | Details |
|----------|-------|---------|
| Critical | 0 | None |
| High | 0 | None |
| Medium | 0 | None |
| Low | 1 | L1: `defining-sections/cli.mdx` `site/web/app/themes/` path inconsistency |

## Reviewer Findings & Dispositions

### Code Findings

**L1 — `defining-sections/cli.mdx` retains `site/web/app/themes/` Bedrock-layout path (lines 42, 47), inconsistent with phase-wide `wp-content/themes/` normalization.**

The CLI documentation page carried a path leak that contradicted the normalization applied by ds-9.5-2 and ds-9.5-8. The reviewer noted a nuance: the CLI worked example's `node ../../../../../cli/bin.js` invocation depth genuinely counts from `site/web/app/themes/starterkit-classic` in the monorepo, so a blind swap would both misstate the CLI's real layout and break the relative path depth. The resolution required a decision, not a mechanical fix: either (a) reframe the whole worked example to a layout-agnostic form (generic theme path + generic invocation), or (b) close-as-intentional with a one-line on-page rationale if the CLI cannot operate outside the monorepo layout.

### Template Recommendations

**T1 (priority medium) — `templates/documentation/deviation.md` completeness-audit prose-total derivation**

The template's enumerate-then-reconcile step should require the prose total to be derived from the reconcile table (`total = Σ table rows`) rather than re-counted in narrative. Evidence: ds-9.5-5 stated "19" vs. the enumerated truth of 18; ds-9.5-6 stated "15" vs. the manifest's count.

**T2 (priority low) — `templates/generator/general.md` phase-wide path-normalization anti-grep**

When a phase carries a repo-path normalization convention (e.g., `site/web/app/themes/` → `wp-content/themes/`), the residue anti-grep on **every** page-editing task in that phase must include the old path token, not only tasks whose scope names the normalization. Evidence: ds-9.5-1's residue sweep omitted the token and left the L1 leak, while ds-9.5-2 and ds-9.5-8 normalized it.

## Reviewer Observations

The phase discharged eight chartered tasks with truthfulness to shipped code, zero-deferral screenshot manifest, synced-tabs persistence verified, an orientation-focused landing page, product-tier discipline held, and a green build (33 pages, exit 0). Four of five coordination notes were closed (three resolved in-phase and re-carried by this review for flipping; one is legitimately re-carried). The single open finding L1 is Low and not a correctness bug — it is a framing decision shaped by the CLI's genuine monorepo coupling.

## Human Decision

**Decision 1 — Code findings: REQUEST_CHANGES (fix all)** — Remediate L1. Per the reviewer's nuance, prefer the reframe (option a): make the worked example layout-agnostic (generic theme path + generic invocation) so path and depth stay coherent, verifying against `cli/lib/config.js`. Only fall back to close-as-intentional (option b) if verification shows the CLI cannot operate outside the monorepo layout.

**Decision 2 — Lessons: No recommendations to action** — The phase's patterns (verify-against-source, enumerate-then-reconcile, fixture isolation, evidence-verified-not-re-run) are already captured as prescribed lessons and applied faithfully. Approved as-is with no weight adjustments.

**Decision 3 — Templates: T1 Approve, T2 Approve** — Both template recommendations approved for immediate application.

## Review-Fix Scope

Review-fix addressed all three decision categories:

### L1 (Code Finding) — `docs-site/src/content/docs/defining-sections/cli.mdx`

**Resolution: layout-agnostic reframe** (preferred option a from the reviewer's decision). The fix verified the real coupling before editing: `cli/lib/config.js` `findConfigFile()` searches upward from `process.cwd()` for `.sek.yml`, meaning the *theme path* is layout-agnostic. The only monorepo-coupled facts are (a) `cli/lib/config.js` line 59 resolving the non-bundled plugin at `../../site/web/app/plugins/section-editor-kit`, and (b) the worked example's five `../` segments counting up from `site/web/app/themes/starterkit-classic`.

The fix kept path and invocation coherent by making *both* generic:

- Prose: "every theme under `site/web/app/themes/`" → "a theme under `wp-content/themes/`"
- Worked example reframed from a monorepo-specific form to a generic install form:
  - `cd site/web/app/themes/starterkit-classic` → `cd wp-content/themes/your-theme`
  - `node ../../../../../cli/bin.js add-section promo` → `node /path/to/sek/cli/bin.js add-section promo`
  - Prose clarified: "pointing it at the `cli/bin.js` in your SEK checkout" (removes the misleading fixed-relative-depth claim)

This eliminated both `site/web/app/themes/` hits and resolved the depth-vs-path contradiction. Per-command examples later in the page (already layout-agnostic) were left untouched. Option b was not needed — the CLI's theme resolution genuinely operates outside the monorepo layout, so the reframe is truthful.

Residue verification post-fix: `rg 'site/web/app/themes' docs-site/src/content/docs/` → **0 hits** (clean).

### T1 (Template, medium) — `.context/praxis/templates/documentation/deviation.md`

Added a one-paragraph instruction in Step 3b (enumerate-then-reconcile recording), immediately after the "Mandatory self-grep verification" block: **"Derive any completeness-contract prose total from the reconcile table — never re-count it in narrative."** It requires any headline total in a completeness-audit / enumerate-then-reconcile artefact (session file or documentation-result handoff) to be copied from the reconcile table's row sum (`total = Σ table rows`), not counted independently. Cites ds-9.5-5 ("19" vs. 18) and ds-9.5-6 ("15" vs. manifest) as evidence.

### T2 (Template, low) — `.context/praxis/templates/generator/general.md`

Added a one-paragraph instruction ("Phase-wide path-normalization convention → phase-wide residue anti-grep") directly after the existing "Portability sweep before handoff" residue-guidance paragraph. Requires that when a phase carries a repo-path normalization convention, the residue anti-grep on **every** page-editing task include the old path token, not only tasks whose scope names the normalization. Cites ds-9.5-1 omitting the token (leaving L1) while ds-9.5-2/ds-9.5-8 normalized it.

## Validation Results (Review-Fix Wave)

| Check | Result |
|-------|--------|
| `cd docs-site && npm run build` | **PASS** — exit 0, 33 pages built, "[build] Complete!" |
| Residue sweep `rg 'site/web/app/themes' docs-site/src/content/docs/` | **0 hits** (exit 1) — clean per layout-agnostic reframe |

The only build warning remains `[@astrojs/sitemap] … requires the site astro.config option. Skipping.` — the known, still-deferred domain-binding coordination note (session-023 line 179), pre-existing and not a phase-9.5 regression. The T1/T2 edits touch only `.context/praxis/templates/**` and do not affect the docs build.

## Coordination-Note Disposition

Four of the five open coordination notes carried from ds-9-1 in session-023 were resolved by ds-9.5-4/review-fix. The session-032 open token for the cli.mdx `site/web/app/themes/` leak (now routed and remediated as L1) should be flipped to `(closed: ds-9.5-review)` — the token is eliminated from the page (0 residue hits), and the fix is verified truthful against source.

| Token Location | Status | Resolution |
|---|---|---|
| session-023 line 173 (editor-inactive-fields-panel + premium-global-sections-list shots) | **RESOLVED** | Both captured ds-9.5-4; manifest now 0 deferred, 23/23 records. Flipped to `(closed: phase-9.5-review)`. |
| session-023 line 175 (UsageIndexer usage-detection mismatch) | **RESOLVED** | Re-captured ds-9.5-4 with 3 ranked rows. Flipped to `(closed: phase-9.5-review)`. |
| session-023 line 177 (~17 admin PNGs carry WP_DEBUG_DISPLAY banner) | **RESOLVED** | Re-shot ds-9.5-4 + env-var suppression; spot-checked six embedded PNGs, none bannered. Flipped to `(closed: phase-9.5-review)`. |
| session-023 line 179 (astro.config `site` unset / domain-binding) | **RE-CARRIED** | Legitimately deferred (no concrete URL exists). Left `(open)`. |
| session-032 (cli.mdx `site/web/app/themes/` leak) | **ROUTED → L1 → REMEDIATED** | Remediated by layout-agnostic reframe; token to be flipped `(closed: ds-9.5-review)`. |

## Assumption Validation Log

Per the task prompt's Phase 9.5 directive: "Phase 9.5 is content completion; record the per-row disposition (which rows this phase's evidence touches, if any — likely 'no row closes this phase' since A1–A5 were closed in earlier phases)."

Read `.context/praxis/specs/docs-site/spec.md` to check AVL presence — no Assumption Validation Log section found. This phase's evidence closes no assumption rows. Phase 9.5 is pure content, hygiene, and documentation audit; it exercises no new assumptions about the docs site's semantics, correctness, or user-facing API surface. All assumption validation for REST routes, `.sek.yml` keys, CLI invocation models, and product-tier discipline was discharged by earlier phases (ds-3-1 field-types generator, ds-6-1 defining-sections, ds-8-1 schema-evolution + reference).

## Phase Advance

With ds-9.5-review passed, Phase 9.5 is closed. Current phase remains 9.5 (already at correct value in tasks/index.yaml). The next task is `ds-review-full` (full-spec review), now that all phase reviews (ds-1-review through ds-9.5-review) are passed.

## Outcome

Phase 9.5 review closes with REQUEST_CHANGES + successful remediation. The single L1 finding (cli.mdx path inconsistency) was remediated via a layout-agnostic reframe verified against `cli/lib/config.js`; the two template recommendations (T1 completeness-audit prose derivation, T2 phase-wide residue anti-grep) were applied; the build remains green; and four of five coordination notes were closed (one is legitimately re-carried). No unresolved issues; the phase is clean and ready for full-spec review.
