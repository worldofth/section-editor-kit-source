## Session 4 - 2026-09-11T12:00:00Z

### Task: ds-1-review (review-fix) — Remediate Phase 1 review findings L1/L2/L3, apply approved lesson + template-catalogue edits

**Status**: review-fix
**Type**: review-fix

### Scope (from the human-decision handoff, not re-litigated)

- **Decision 1 (Code Findings): REQUEST_CHANGES — fix all Low findings (L1, L2, L3).** For L3, `site` cannot be set to a real production URL until the custom domain is bound (deferred ~Phase 9); apply what is applicable now and record the carry-forward explicitly rather than fabricating a URL.
- **Decision 2 (Lessons): Approve all three** — apply lesson-index edits inline.
- **Decision 3 (Template Catalogue): Approve both** — apply template edits inline.

### Findings addressed

**L1 — `i18n` collection / recurring benign build warning.**
The review prescribed a "two-line" fix: add the `i18n` collection to `docs-site/src/content.config.ts`. **Empirically that fix does not silence the warning and makes the build noisier**, so I verified against the live build and Starlight/Astro source rather than trusting the prescription:

- Baseline (docs-only config) emits exactly one target warning at "generating static routes": `[content] The collection "i18n" does not exist or is empty.` It originates in `node_modules/astro/dist/content/runtime.js` `getCollection()` — Starlight calls `getCollection('i18n')` internally for UI-string overrides, and Astro warns when `store.hasCollection('i18n')` is false (the collection has **no entries**).
- Adding only the `i18n` collection (with `i18nLoader()`, which globs `src/content/i18n/`) leaves the target warning firing (the collection is still empty → `hasCollection` false) **and adds a second** warning: `[starlight-i18n-loader] The base directory ".../src/content/i18n/" does not exist.`
- The warning only quiets when the `i18n` collection actually has ≥1 entry. Fix applied: define the `i18n` collection **and** add a minimal, translation-free data file `docs-site/src/content/i18n/en.json` = `{}`. This satisfies Starlight's collection contract (`i18nSchema` is all-optional, so `{}` validates), the base dir now exists, and both i18n warnings disappear.
- Verified no side effects: `dist/` still contains only root `index.html` + `404.html` (no `/en/` locale prefix — the `i18n` **data** collection does not configure `locales`/routing, which is a separate Starlight option). Build exits 0.

Deviation from the literal review prescription: the fix required `content.config.ts` **plus** the empty `en.json`, not `content.config.ts` alone. This is not i18n functionality (zero translation content) — it is the minimal build-hygiene stub that genuinely achieves the finding's stated goal (silence the recurring warning). The spec's "i18n out of scope for v1" concerns translations; an empty UI-override stub adds none.

**L2 — "Confirmed" → "Refined" narrative slip for A5.**
Corrected the one-word A5 mislabel in both places it drifted (the authoritative spec.md AVL was already correct):
- `progress/session-002.md` — "Already Confirmed in Phase 1" → "Already Refined in Phase 1 (ds-1-1, isolated version)".
- `tasks/ds-1-2/handoffs/documentation-result-1.md` — "Already Confirmed ... left as `Confirmed`" → "Already Refined ... left as `Refined`".

**L3 — sitemap `site` unset (deferral-linked).**
No meaningful code change is possible this phase: `site` cannot be set until the custom domain is bound (deferred ~Phase 9), and the review confirmed the unset-`site` + no-`sitemap.xml` state is the correct consequence of that deferral — fabricating a URL was explicitly forbidden. Recorded the carry-forward requirement in a durable spec-level record instead: `spec.md` Phase 9 row now carries "**Carry-forward (ds-1-review L3):** the custom-domain binding step here must also set `astro.config.mjs` `site` to the bound production URL, so `@astrojs/sitemap` stops skipping and `sitemap.xml` emits for SEO." No `astro.config.mjs` edit made.

### Lesson changes applied (Decision 2 — all approved)

Three new lessons written (detail file first, then index entry) and `lessons/index.yaml` `total_lessons` bumped 76 → 79:
- **`verify-framework-specifics-against-installed-source`** (platform, weight 3) — verify version-critical / exact-identifier facts against `npm view` / `node_modules` source / local build, not WebFetch prose or memory. (This lesson also directly governed the L1 investigation above.)
- **`isolated-subpackage-when-peer-range-excludes-root`** (architecture, weight 2) — isolated sub-package is the only structural path when a dependency's peer range excludes the root's pinned version.
- **`netlify-root-toml-base-relative-publish`** (platform, weight 1) — root-level `netlify.toml` with `base`; `publish` is base-relative (`dist`, never `<base>/dist`). (The review framed this as a "catalogue note lighter than a lesson"; recorded at weight 1 per that framing.)

### Template catalogue changes applied (Decision 3 — both approved)

- **`templates/generator/general.md`** — Rec 1: added a **"Verifying framework specifics (version & exact identifiers)"** subsection under "How to Work" (prefer `npm view` / source-read / local build over WebFetch prose; names the new weight-3 lesson). Rec 2: added two Selection-Guidance notes — a catalogue-path reconciliation (`generator/general.md` is canonical; `coding/general.md` is a stale alias cited by project plans, including this spec's `project-plan.md`) and a non-React usage note (correct backbone for scaffold / config / CSS / deploy briefs, not just TS/backend/React work).
- **`templates/composition-diagram.md`** (catalogue sync) — appended the ds-1-review updates to the `### generator/general.md` "What it contains" paragraph and its Template Reference entry, and added a "Suited for" bullet for non-React scaffold/config/CSS/deploy briefs. No template files were added/renamed/removed, so no new subsection or reference entry was required — only the existing `generator/general.md` entry needed the applicability/guidance update.

### Validation

- `cd docs-site && npm run build` → **exit 0**. The L1 target warning (`collection "i18n" does not exist or is empty`) and the transient `starlight-i18n-loader` base-dir warning are both gone. Remaining warnings are unrelated and expected: `[content] Entry docs → 404 was not found.` (pre-existing in baseline, a benign Starlight 404-route lookup, outside L1's scope) and `[@astrojs/sitemap] ... requires the site astro.config option. Skipping.` (L3, correctly deferred).
- No `docs-test`/vitest change (the vitest harness was not touched).

### Files changed

- `docs-site/src/content.config.ts` — added `i18nLoader`/`i18nSchema` imports and the `i18n` collection (L1).
- `docs-site/src/content/i18n/en.json` — new; `{}` (minimal translation-free stub so the `i18n` collection is non-empty; L1).
- `.context/praxis/specs/docs-site/progress/session-002.md` — A5 "Confirmed" → "Refined" (L2).
- `.context/praxis/specs/docs-site/tasks/ds-1-2/handoffs/documentation-result-1.md` — A5 "Confirmed" → "Refined" (L2).
- `.context/praxis/specs/docs-site/spec.md` — Phase 9 row carry-forward note for the `site` requirement (L3).
- `.context/praxis/lessons/verify-framework-specifics-against-installed-source.md` — new lesson detail.
- `.context/praxis/lessons/isolated-subpackage-when-peer-range-excludes-root.md` — new lesson detail.
- `.context/praxis/lessons/netlify-root-toml-base-relative-publish.md` — new lesson detail.
- `.context/praxis/lessons/index.yaml` — three new entries; `total_lessons` 76 → 79.
- `.context/praxis/templates/generator/general.md` — framework-specifics subsection + Selection-Guidance reconciliation/non-React notes.
- `.context/praxis/templates/composition-diagram.md` — catalogue sync for the `generator/general.md` updates.

### Lessons Applied

- **`test-failures-never-out-of-scope`** (weight 5): the prescribed L1 fix left the build noisier than baseline; rather than passing that through as "close enough", I diagnosed and applied the fix that genuinely reaches exit-0 with the warning silenced.
- **`verify-framework-specifics-against-installed-source`** (weight 3, authored this session): applied to the L1 diagnosis — I read the actual Astro `runtime.js` `getCollection` warning site and the Starlight `loaders.js` `i18nLoader` implementation from `node_modules`, and confirmed exports via `node -e "import(...)"`, rather than trusting the review's prose prescription that the collection alone would silence the warning.

### Next action

Recommend a re-review (phase re-review) of ds-1-review to confirm the remediation: L1 build is now exit-0 with the i18n warnings silenced, L2 narrative corrected, L3 carry-forward recorded, and the lesson + template-catalogue edits landed. The documentation step can then mark ds-1-review `passed` and advance Phase 2.

---
