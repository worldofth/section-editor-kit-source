# Review-Fix Result — skt-6.5-review (Phase 6.5, teaching-voice header comments)

Executed the recorded human decision (D1 REQUEST_CHANGES fix-all + approved D2 lesson sharpening
+ approved D3 both template recs) from `handoffs/human-decision-result-1.md`. Scope was already
decided; no findings dialogue was re-run. All code changes are comment/data-only with no
behavioural change. Orchestrator handles the commit (no git commit run here).

## Recorded scope (confirmation)

- **D1 (Code): REQUEST_CHANGES — fix all.** Remediate M1 (callout.yaml assumption-A8 clause) and
  L1 (build/asset-header `skt-*` archaeology).
- **D2 (Lessons): Approve** — sharpen existing lesson
  `discovery-first-scope-expansion-vs-phase-boundary-deferral` with the map-completeness
  precondition (no net-new lesson).
- **D3 (Templates): Approve both** — Rec 1 named comment-only/behaviour-preserving validation
  profile; Rec 2 whole-tree surface-map recon classification.

---

## D1-M1 — callout.yaml `description:` build narration (Medium) — FIXED

Stripped the `Block 12 reworked per assumption A8 (global-section dropped, stays premium).` clause
from the top-level `description:` YAML data field, keeping the functional editor-facing copy
(`Full-bleed dark closing-CTA band -- an embedded cta heading/body, a newsletter shortcode, and a
primary link button.`) in both themes.

Files changed:
- `site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml` (line 6)
- `site/web/app/themes/fieldwork-classic/blocks/callout.yaml` (line 6)

Deliberately NOT touched: the nested `embeddedCta` field `description:` ("…ConfigLoader only
discovers sections in the active theme…"). That is a separate, functional editor-facing field
help-text data field the M1 decision did not target (M1 was scoped precisely to the top-level
`description:` assumption-A8 clause; it was present at review time and not flagged). Left as-is to
honour the recorded scope.

## D1-L1 — build-tooling / asset source-header archaeology (Low) — FIXED

Swept `skt-*` task-ids and build archaeology from six source headers, rewriting to the convention
doc's teaching voice and preserving every load-bearing fact:

- `site/web/app/themes/fieldwork/bin/build-icons.mjs` — removed `skt-4-2` + the "mirror of the
  project's scripts/build-icons.mjs (playground icon pipeline)" precedent narration; kept the
  12-icon set list, Tabler source/licence, the fill/stroke re-stamp rationale, and regenerate
  instructions.
- `site/web/app/themes/fieldwork-classic/bin/build-icons.mjs` — removed `skt-4-2`, the
  mirror-chain precedent narration, and the `spec A5` clause; kept the build-optional /
  committed-sprite fact and all functional notes.
- `site/web/app/themes/fieldwork/resources/css/tokens.css` — removed the "Discovered missing
  during skt-5-2 (skt-5-1's scaffold…)" build-history sentence, the Phase-5 narration, the
  `.astro` design-source path, and the theme-local-copy precedent citation; kept the
  committed-mirror source-of-truth statement and the RESYNC block verbatim.
- `site/web/app/themes/fieldwork-classic/resources/css/app.css` — removed `spec A5`, the
  `skt-6-2…skt-6-5` task-ids, and the `playground.css` "mirrors/matches … exactly" precedent
  citations (in the top header, the `@theme` mapping comment, and the body-default-font comment);
  kept the build-optional-CLI-vs-Vite structural fact, the token/font/Relume layer description,
  the utility-mapping purpose, and the unset-means-Manrope rule. (The two extra `playground.css`
  precedent citations were caught applying the convention's teaching voice consistently across the
  swept file — they are the enumerated "cross-template precedent / design-source cross-reference"
  forbidden forms; comment-only, no behavioural change.)
- `site/web/app/themes/fieldwork/resources/js/app.js` — removed `skt-5-2 … skt-5-6` and the "per
  the fieldwork vocabulary doc" process cross-ref; kept the preview-hook contract and the
  statically-rendered fact.
- `site/web/app/themes/fieldwork-classic/public/js/app.js` — removed `skt-6-2 … skt-6-5` and the
  `spec A5` clause; kept the shipped-assets / no-build-step fact and the preview-hook contract.

## No behavioural change — verification

- **Residual-narration grep gate:** broadened archaeology-token sweep across all eight edited
  files → zero hits in the swept surfaces. (Only remaining `ConfigLoader` hits are the two
  out-of-scope nested `embeddedCta` functional field descriptions, deliberately untouched.)
- **Parse-safety:** `node --check` clean on both `build-icons.mjs` and both `app.js`; both
  `callout.yaml` parse clean; `standard-pipeline.yaml` and `lessons/index.yaml` parse clean. No
  PHP files edited → no `php -l` needed. No plugin/bundle/`make test` surface touched → the
  in-repo test gate was correctly not run (per the review-fix prompt).
- **Comment/data-only confirmation:** `git diff` filtered for non-comment content shows no
  added/removed source line in the `.mjs`/`.js`/`.css` files (all added lines are comments; no
  rule/declaration/`@theme`/`@import`/`body{}` line changed). The `callout.yaml` edits are a
  single authorized data-field value edit each. No markup, helper body, loop logic, or code value
  changed. No browser render-regression run was required: nothing runtime-executed was touched,
  and the M1 editor-picker description is a copy edit, not a render-path change.

## D2 — Lesson sharpening (applied inline)

Sharpened existing lesson `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3,
unchanged) with the **map-completeness precondition**: a sweep driven by a pre-computed surface
map must enumerate and classify every comment/narration-bearing file in the tree as in-scope or
explicitly out-of-scope (with an owner), so residue in an un-enumerated file is a recon-time
recorded deferral, not a downstream surprise.

- `.context/praxis/lessons/index.yaml` — appended the precondition to the entry `summary`.
- `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md` — added a
  "Map-completeness precondition (surface-map-driven sweeps)" section + a Validation addendum, both
  citing the Phase 6.5 origin (skt-6.5-6 map omitted `bin/*.mjs`, css/js headers, YAML data →
  M1/L1).

No net-new lesson; `total_lessons` stays 75. No weight change, deprecation, or merge.

## D3 — Template catalogue changes (applied inline)

- **Rec 1** — Codified the named **"Comment-Only / Behaviour-Preserving Phase Profile"**:
  - `.context/praxis/templates/evaluator/prompt.md` — new subsection under "Phase 1: Mechanical
    Checks" defining the triad: (a) deterministic anti-pattern grep gate over the edited files
    (self-signalling), (b) per-file parse check (`php -l` / `node --check` / YAML-JSON parse),
    (c) narrow render-regression `[browser]` guard (renders identically, no fatal/blank,
    byte-parity across engines — explicitly not a design A/B), plus a comment/data-only diff
    confirmation.
  - `.context/praxis/templates/base/standard-pipeline.yaml` — added a validation-scoping note to
    the header comment cross-referencing the evaluator profile.
- **Rec 2** — `.context/praxis/templates/generator/general.md` — added a "Surface-map recon must
  enumerate the whole tree" guidance block to the static-context section, requiring the recon to
  enumerate the entire target tree once and classify every comment/narration-bearing file as
  HEAVY / MILD / CLEAN / OUT-OF-SCOPE (owner: …), cross-linked to the sharpened lesson.
- **Composition-diagram sync:** reviewed `templates/composition-diagram.md`, **no change needed** —
  these edits add guidance *within* existing template files; no template file was added, renamed,
  removed, or had its purpose/applicability/selection-criteria changed, so the catalogue's
  template inventory and selection guidance are unaffected.

## Coordination notes closed

All six open session-040 coordination-note tokens are now **closed** — the deferred fixes have
landed under this review task's edit authority. `progress/session-040.md`'s six
`COORDINATION-NOTE (open)` markers were flipped to `(closed)` with a session-041 reference (verified
zero remaining `(open)` tokens in that file). The three older standing notes (session-021 ×2,
session-023 ×1) remain out of Phase 6.5 scope and are correctly re-carried to full-spec review,
untouched.

## Progress session

Recorded `progress/session-041.md` (`type: review-fix`); registered in `progress/index.yaml`
(`total_sessions` / `last_session` → 41).

## Recommendation

Recommend a re-review to confirm the remediation. The next spec-designated trigger is the
full-spec review (`skt-review-full`) at spec close; both Phase 6.5 findings (M1, L1) are now
resolved and their coordination-note tokens closed. No new Assumption Validation Log row closes;
A6 stays Confirmed (this remains a voice-quality change).
