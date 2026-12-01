# Review Fix Result — ds-1-review (Phase 1: Scaffold + skin + deploy)

**Path chosen:** Inline execution (all findings small and contained; 3 Low findings + 3 metadata categories, well within the inline thresholds).

**Scope confirmed from the human-decision handoff (not re-litigated):**
- Decision 1 (Code): REQUEST_CHANGES — fix all three Low findings (L1, L2, L3).
- Decision 2 (Lessons): Approve all three → applied inline.
- Decision 3 (Template Catalogue): Approve both → applied inline.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: `content.config.ts` omits `i18n` collection; recurring benign build warning | Low | Fixed | Added the `i18n` collection **and** a minimal `src/content/i18n/en.json` = `{}`. The prescribed collection-only "two-line" fix does NOT silence the warning (see below); this fix genuinely silences it and builds exit-0. |
| L2: session narrative mislabels A5 as "Confirmed" | Low | Fixed | "Confirmed" → "Refined" in `progress/session-002.md` and `tasks/ds-1-2/handoffs/documentation-result-1.md` (authoritative spec.md AVL was already correct). |
| L3: sitemap `site` unset; no `sitemap.xml` | Low | Fixed (recorded, no code change) | No meaningful code change possible this phase (domain deferred; fabricating a URL forbidden). Carry-forward requirement recorded durably in `spec.md` Phase 9 row. |

### L1 detail — the prescribed fix was empirically wrong; corrected against live build + source

The review and human-decision prescribed a "two-line" change: add the `i18n` collection to `content.config.ts`. I verified this against the live build rather than trusting it, and it fails the finding's stated goal:

- **Baseline** (docs-only config) emits one target warning: `[content] The collection "i18n" does not exist or is empty.` Source: `node_modules/astro/dist/content/runtime.js` `getCollection()` — Starlight calls `getCollection('i18n')` internally, and Astro warns when `store.hasCollection('i18n')` is false (collection has **no entries**).
- **Collection-only fix** (add `i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() })`): the target warning STILL fires (collection still empty), **plus** a new `[starlight-i18n-loader] The base directory ".../src/content/i18n/" does not exist.` warning appears (the `i18nLoader` globs a non-existent `src/content/i18n/`). Strictly noisier than baseline.
- **Applied fix**: define the `i18n` collection AND add `docs-site/src/content/i18n/en.json` = `{}`. The collection now has one entry (`hasCollection` true) and the base dir exists → **both** i18n warnings gone; build exit 0. `i18nSchema` is all-optional, so `{}` validates. Verified no routing side effect: `dist/` still has only root `index.html` + `404.html` (no `/en/` prefix — the i18n **data** collection is unrelated to Starlight `locales`/routing config).

Deviation from the literal prescription: the fix is `content.config.ts` **plus** an empty `en.json`, not `content.config.ts` alone. This adds zero translation content (the spec's "i18n out of scope for v1" is about translations); it is the minimal build-hygiene stub that reaches the finding's actual goal. Flagged here for the re-review.

## Deferred Findings

None. All three Low findings were in scope and addressed (L3 addressed by durable carry-forward record, per the human-decision instruction, since no code change is applicable this phase).

## Lesson Changes Applied (Decision 2 — all approved)

Detail file written first, then index entry appended; `lessons/index.yaml` `total_lessons` 76 → 79:

- **`verify-framework-specifics-against-installed-source`** (platform, weight 3) — verify version-critical / exact-identifier facts against `npm view` / `node_modules` source / local build, not WebFetch prose or memory.
- **`isolated-subpackage-when-peer-range-excludes-root`** (architecture, weight 2) — isolated sub-package is the only structural path when a dependency's peer range excludes the root's pinned version.
- **`netlify-root-toml-base-relative-publish`** (platform, weight 1) — root-level `netlify.toml` with `base`; `publish` is base-relative (`dist`, never `<base>/dist`). Recorded at weight 1 per the review's "catalogue note lighter than a lesson" framing.

## Template Catalogue Changes Applied (Decision 3 — both approved)

- **`templates/generator/general.md`**:
  - Rec 1 (medium): new **"Verifying framework specifics (version & exact identifiers)"** subsection under "How to Work" — prefer `npm view` / `node_modules` source-read / local-build over WebFetch prose for peer ranges, CSS custom-property names, config-key syntax, engine requirements, exported symbols; names the new weight-3 lesson.
  - Rec 2 (low): two Selection-Guidance notes — (a) catalogue-path reconciliation: `generator/general.md` is canonical; `coding/general.md` is a stale alias (cited by this spec's `project-plan.md` and others), read it as this template; (b) non-React usage: correct backbone for scaffold / config / CSS / deploy briefs, not just TS/backend/React work.
- **Composition diagram sync**: `templates/composition-diagram.md` updated — appended the ds-1-review updates to the `### generator/general.md` "What it contains" paragraph and to its Template Reference list entry, and added a "Suited for" bullet for non-React scaffold/config/CSS/deploy briefs. No template file was added/renamed/removed and no template's fundamental category changed, so no new subsection/reference entry was created — only the existing `generator/general.md` entry needed the applicability/guidance refresh. Verification: every `templates/` file still maps to a composition-diagram subsection; the change is a content update to an existing entry, not a structural add/remove.

## Validation

- `cd docs-site && npm run build` → **exit 0**. L1 target warning (`collection "i18n" does not exist or is empty`) and the transient `starlight-i18n-loader` base-dir warning both silenced. Remaining warnings unrelated/expected: `[content] Entry docs → 404 was not found.` (pre-existing in baseline; benign Starlight 404-route lookup; outside L1 scope) and `[@astrojs/sitemap] ... requires the site astro.config option. Skipping.` (L3, correctly deferred).
- `docs-test`/vitest not re-run — the vitest harness was untouched (only `content.config.ts`, a new content data file, docs/lessons/templates, and metadata changed). Per the post-closure-audit gate note: no runtime `src/` product surface beyond the docs build was touched, so `docs-build` is the relevant gate and it was re-run green. No residual gate is delegated.

## Progress Session

Recorded `type: review-fix` session at `.context/praxis/specs/docs-site/progress/session-004.md`; registered in `progress/index.yaml` (`total_sessions` 3 → 4, `last_session` 4).

## No index/status mutations

This review-fix did not flip `tasks/index.yaml` status (no BLOCK; the documentation step marks ds-1-review `passed` after re-review), did not close any coordination note (none open), and made no git commits (orchestrator owns commits).

## Recommendation: RE-REVIEW

Recommend a phase re-review of ds-1-review to confirm: L1 build is exit-0 with the i18n warnings silenced (note the corrected fix required an added `en.json`, not the prescribed collection-only change), L2 narrative corrected, L3 carry-forward recorded in spec.md, and the three lessons + two template-catalogue edits landed. On a clean re-review, the documentation step marks ds-1-review `passed` and Phase 2 (IA + navigation shell) may proceed.
