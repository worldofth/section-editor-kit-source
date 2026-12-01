## Session 5 - 2026-09-11T12:00:00Z

### Task: ds-1-review — Phase 1 review (scaffold + skin + deploy)

**Status**: passed  
**Complexity**: 1hr  
**Review Type**: phase-review  
**Review Path**: review → human-decision → review-fix → documentation

### Summary

Phase 1 review examined the scaffold, skin, and deploy tasks (ds-1-1, ds-1-2, ds-1-3); all passed their individual gates, and the phase review confirmed clean work. The review identified three Low findings and approved three lesson recommendations and two template-catalogue improvements. The human-decision step accepted all remediation, and the review-fix step applied all findings and metadata changes. Phase 1 is now complete and clean.

### Review Verdict and Findings

The initial review verdict was **APPROVE**, clearing the phase with three Low findings identified for optional remediation:

- **L1** — `docs-site/src/content.config.ts` omits the `i18n` collection that installed Starlight 0.42.0 documents. Every build emits a benign `[WARN] [content] The collection "i18n" does not exist or is empty.` The build exits 0, but the warning recurs.
- **L2** — `progress/session-002.md` narrative mislabels A5 as "Confirmed" when the authoritative Assumption Validation Log row and ds-1-1's records correctly say `Refined`. One-word slip, no code impact.
- **L3** — Sitemap `site` unset (correctly linked to the deferred custom domain binding). No `sitemap.xml` emitted. The review noted this is the correct consequence of deferring the domain binding to Phase 9; no action was suggested for Phase 1.

None of these findings gate the phase, but the review noted `requires_human_review: true` (the human decision gate).

### Human Decisions

**Decision 1 — Code Findings: REQUEST_CHANGES — fix all**

The human approved remediation of all three Low findings:
- **L1**: Add the `i18n` collection to `content.config.ts` to silence the recurring warning.
- **L2**: Correct "Confirmed" → "Refined" in the narrative (both `progress/session-002.md` and the ds-1-2 documentation handoff).
- **L3**: Record a carry-forward requirement for Phase 9. No meaningful code change is possible until the custom domain is bound; the decision explicitly forbade fabricating a URL.

Routing: **review-fix runs** for code remediation.

**Decision 2 — Lessons: Approve all**

Three new lessons were approved for inline application:
1. **`verify-framework-specifics-against-installed-source`** (platform, weight 3) — verify version-critical / exact-identifier facts against `npm view` / `node_modules` source / local build, not WebFetch prose or memory.
2. **`isolated-subpackage-when-peer-range-excludes-root`** (architecture, weight 2) — isolated sub-package is the only structural path when a dependency's peer range excludes the root's pinned version.
3. **`netlify-root-toml-base-relative-publish`** (platform, weight 1) — root-level `netlify.toml` with `base`; `publish` is base-relative (`dist`, never `<base>/dist`).

**Decision 3 — Template Catalogue: Approve all**

Two template improvements were approved:
1. (Medium) Add a "Verifying framework specifics (version & exact identifiers)" subsection to `templates/generator/general.md` under "How to Work".
2. (Low) Reconcile the `coding/general.md` vs `generator/general.md` naming drift and add a non-React usage note to `generator/general.md`.

### Remediation Applied

**L1 — i18n collection & build warning**

The review prescribed a "two-line" fix (add the `i18n` collection to `content.config.ts`). The review-fix step verified this empirically against the live build and discovered the prescribed fix does **not** silence the warning; in fact, it makes the build noisier by adding a second warning:

- **Baseline** emits: `[content] The collection "i18n" does not exist or is empty.` (from Astro's `getCollection()` when Starlight internally calls it for UI overrides).
- **Collection-only fix** still emits the target warning plus a new `[starlight-i18n-loader] The base directory does not exist.` warning.
- **Applied fix** defines the `i18n` collection AND adds a minimal `docs-site/src/content/i18n/en.json` = `{}`. This satisfies Starlight's collection contract (the schema is all-optional), the base directory now exists, both warnings are gone, and the build exits 0.

The deviation from the literal prescription (collection only → collection + data file) reaches the finding's actual goal (silence the recurring warning) while leaving "i18n out of scope for v1" (translations) untouched. The empty JSON adds zero translation content. Files changed:
- `docs-site/src/content.config.ts` — imported `i18nLoader` and `i18nSchema` from Starlight, added the `i18n` collection definition.
- `docs-site/src/content/i18n/en.json` — new file, content = `{}`.

**L2 — Narrative correction**

Corrected the one-word A5 mislabel in both locations:
- `progress/session-002.md` — "Already Confirmed in Phase 1" → "Already Refined in Phase 1 (ds-1-1, isolated version)".
- `tasks/ds-1-2/handoffs/documentation-result-1.md` — "Already Confirmed ... left as `Confirmed`" → "Already Refined ... left as `Refined`".

The authoritative `spec.md` Assumption Validation Log was already correct (A5 = `Refined`); only the narrative sessions drifted.

**L3 — Sitemap `site` unset & deferral carry-forward**

No code change was applied (deferral is correct and no URL can be fabricated). Instead, a durable carry-forward requirement was recorded in `spec.md` Phase 9 row:

> **Carry-forward (ds-1-review L3):** the custom-domain binding step here must also set `astro.config.mjs` `site` to the bound production URL, so `@astrojs/sitemap` stops skipping and `sitemap.xml` emits for SEO.

This ensures the Phase 9 domain-binding task explicitly handles the `site` configuration when the real domain is bound.

**Lessons Applied (Decision 2)**

Three new lesson detail files were written, then entries appended to `lessons/index.yaml` (total_lessons 76 → 79):
- `lessons/verify-framework-specifics-against-installed-source.md` (platform, weight 3)
- `lessons/isolated-subpackage-when-peer-range-excludes-root.md` (architecture, weight 2)
- `lessons/netlify-root-toml-base-relative-publish.md` (platform, weight 1)

These lessons reinforced the review-fix step's L1 diagnosis: rather than trusting the review's prose prescription, the fix was verified empirically against the live Starlight source and the actual build output.

**Template Catalogue Applied (Decision 3)**

- **`templates/generator/general.md`**:
  - Rec 1: Added "**Verifying framework specifics (version & exact identifiers)**" subsection under "How to Work". Instructs preferring `npm view` / `node_modules` source-read / local build over WebFetch prose for peer ranges, CSS custom-property names, config-key syntax, engine requirements, exported symbols; names the new weight-3 lesson.
  - Rec 2: Added two Selection-Guidance notes: (a) canonical path reconciliation (`generator/general.md` is canonical; `coding/general.md` is a stale alias cited by project plans), (b) non-React usage note (correct backbone for scaffold/config/CSS/deploy briefs, not just TS/backend/React work).

- **`templates/composition-diagram.md`** (catalogue sync):
  - Updated the `### generator/general.md` "What it contains" paragraph to reflect the new framework-specifics subsection.
  - Updated the Template Reference entry for `generator/general.md`.
  - Added a "Suited for" bullet for non-React scaffold/config/CSS/deploy briefs.
  - No new template files were added/renamed/removed; only the existing `generator/general.md` entry was refreshed.

### Assumption Validation Log Audit

**A5** (`@astrojs/starlight` peer range covers `astro@6.4.8`): Remains **Refined** (ds-1-1 resolved to isolated Astro 7.3.2; the peer-incompatibility is acceptable because docs-site is structurally isolated with its own `package.json` and `node_modules`). The review confirmed the isolation and carried forward the decision. No change to status.

**A3** (Relative import resolves in Netlify build context): Remains **Refined** (ds-1-3 authored the topology: base directory `docs-site`, build command `npm run build`, publish directory `dist` relative to base). The topology supports the whole-repo checkout + base-relative-publish model that A3 depends on. The review read-verified the config. Pending live Netlify build execution for final confirmation (site-connection and build-image verification out-of-scope for Phase 1). No change to status; correctly left "pending live Netlify build" for Phase 3+ validation.

No coordination notes were open; the sweep of `progress/` and `tasks/` for `COORDINATION-NOTE (open)` markers yielded no real hits (only the sweep instructions themselves in the review prompt).

### Validation

- **`cd docs-site && npm run build`** → **exit 0**. L1 target warning (`collection "i18n" does not exist or is empty`) and the transient `starlight-i18n-loader` base-dir warning are both gone. Remaining warnings are unrelated and expected: `[content] Entry docs → 404 was not found.` (pre-existing, benign Starlight 404-route lookup) and `[@astrojs/sitemap] ... requires the site astro.config option. Skipping.` (L3, correctly deferred). **Build passes; exit code 0.**
- **`docs-test` (vitest)**: Not re-run. The vitest harness itself was untouched. Only `content.config.ts`, a new content data file, metadata/lesson/template records, and spec prose changed. Per the evaluation gate: no runtime product code beyond the docs build was touched, so the build gate is the relevant validation and it passed.

### Lessons Applied

- **`test-failures-never-out-of-scope`** (weight 5): The prescribed L1 fix left the build noisier than baseline (new warning added). Rather than accepting the "close enough" outcome, the review-fix step diagnosed and applied the fix that genuinely reaches the finding's goal (build exit-0 with both i18n warnings silenced).
- **`verify-framework-specifics-against-installed-source`** (weight 3, authored this session): Applied to L1 diagnosis — the fix was verified empirically against the live Astro `runtime.js` and Starlight `loaders.js` source from `node_modules`, and the i18n loader's exports were confirmed via `node -e "import(...)"`, rather than trusting the review's prose prescription alone.

### Deferred Items

None. All three Low findings were remediated (L3 via durable spec-level record). No findings were deferred to future phases. L3's carry-forward requirement is recorded in `spec.md` Phase 9 row and will be picked up when the custom domain is bound.

### Files Modified During Remediation

**Code changes (L1):**
- `docs-site/src/content.config.ts` — added i18n collection imports and definition.
- `docs-site/src/content/i18n/en.json` — new minimal data file (empty translation stub).

**Narrative corrections (L2):**
- `progress/session-002.md` — corrected A5 mislabel.
- `tasks/ds-1-2/handoffs/documentation-result-1.md` — corrected A5 mislabel.

**Spec prose & carry-forward (L3):**
- `spec.md` Phase 9 row — recorded carry-forward requirement for domain-binding + site config.

**Lessons (Decision 2):**
- `lessons/verify-framework-specifics-against-installed-source.md` — new detail file.
- `lessons/isolated-subpackage-when-peer-range-excludes-root.md` — new detail file.
- `lessons/netlify-root-toml-base-relative-publish.md` — new detail file.
- `lessons/index.yaml` — three new entries appended; `total_lessons` 76 → 79.

**Templates (Decision 3):**
- `templates/generator/general.md` — added framework-specifics subsection + Selection-Guidance notes.
- `templates/composition-diagram.md` — synced generator/general.md entry description and added "Suited for" guidance.

### Next Action

Phase 1 is complete and passes; Phase 2 (IA + navigation shell) may proceed. The first pending Phase 2 task with satisfied dependencies is `ds-2-1` (Starlight sidebar + stub pages).

---
