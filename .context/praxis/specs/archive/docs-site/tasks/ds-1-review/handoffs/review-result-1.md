# Review Result — ds-1-review (Phase 1: Scaffold + skin + deploy)

## Verdict: APPROVE

Full report: `.context/praxis/specs/docs-site/reviews/phase-1-review.md`

Phase 1 scope: ds-1-1 (isolated Astro + Starlight scaffold + root delegates + commands.json
tokens), ds-1-2 (brand skin `--sl-*`→`--sek-*`), ds-1-3 (Netlify deploy config). All three
tasks `passed`; this review confirms the phase and clears it to close.

## Findings

- **Critical / High / Medium:** none.
- **Low (3):**
  - **L1** — `docs-site/src/content.config.ts` omits the `i18n` collection the installed
    Starlight 0.42.0 documents (it exports `i18nLoader`/`i18nSchema`), so every build emits
    a benign `[WARN] [content] The collection "i18n" does not exist or is empty.` Build still
    exits 0. Two-line fix; suggest folding into Phase 2's content-config work or a quick
    review-fix. Only Low worth actioning soon.
  - **L2** — `progress/session-002.md` narrative mislabels A5 as "Confirmed"; the
    authoritative AVL row (and ds-1-1's records) correctly say `Refined`. One-word slip, no
    code impact.
  - **L3** — Sitemap `site` unset (correctly linked to the deferred custom domain); no
    `sitemap.xml` emitted. No action now; ensure the future domain-binding step also sets
    `astro.config` `site`.

None gate the phase. `requires_human_review: true` — this is the human decision gate;
present the APPROVE verdict and L1's optional review-fix to the user before advancing.

## Focus-area disposition (all PASS)

1. **Isolation mirrors `cli/`** — PASS. Own `package.json` (`private`, `type: module`),
   own lockfile + `node_modules` (NOT committed), own `vitest`; root gained only
   `docs:build`/`docs:test` delegates; `commands.json` gained `docs-build`/`docs-test`
   (valid JSON); zero root dependency / `workspaces` change.
2. **A5 recorded** — PASS. Generator handoff records the live peer-range check + resolved
   `astro@7.3.2` / `starlight@0.42.0`; AVL row A5 = `Refined` (isolated); deviation logged
   `pre_approved: true, budget_counted: false`.
3. **Builds clean** — PASS. Reviewer re-ran `docs-build` (exit 0) and `docs-test` (exit 0,
   1/1).
4. **Skin reuses canonical token source** — PASS. `@import` of committed
   `../../../src/styles/tokens.generated.css`; no committed mirror (`src/styles/` = only
   `skin.css`); zero `playground.css`/`determinism` reuse; all 15 referenced `--sek-*`
   tokens exist in the source; light-scheme-only handled honestly (no fabricated dark ramp).
5. **Netlify topology + A3** — PASS. `base = "docs-site"`, `command = "npm run build"`,
   base-relative `publish = "dist"` (no double-nest); no hardcoded domain; A3 left `Refined`
   / "pending live Netlify build", not overclaimed.
6. **Underscore-routing guardrail** — PASS. No `src/pages/` tree; content root
   `src/content/docs/`; only `_`-path is `src/lib/__smoke__/` (a test dir, not a route).
   Prescribed-vs-self-reported-vs-code three-step alignment matches; lesson applied in
   preventive mode.
7. **Live-docs, not memory** — PASS. Version facts via `npm view`; `--sl-*` names via
   byte-diffed installed Starlight source; Netlify keys via live docs. Reviewer confirmed
   the resolved integration + `docsLoader()`/`docsSchema()` API against installed 0.42.0
   exports.

## Independent verification run

- `docs-build` (`cd docs-site && npm run build`) → exit 0; `docs-test` → exit 0 (1/1).
- Installed: `astro@7.3.2`, `@astrojs/starlight@0.42.0`, `vitest@4.1.11`.
- Starlight peer range read back `{"astro":"^7.2.10", ...}` — root `astro@6.4.8` genuinely
  excluded; isolated pin required, not elective.
- `git ls-files docs-site/node_modules/` empty (not committed); token source
  `src/styles/tokens.generated.css` is git-tracked (relative `@import` resolves in
  whole-repo Netlify checkout).

## Coordination-note sweep

`rg 'COORDINATION-NOTE \(open\)'` over the spec's progress + tasks → only two hits, both in
`ds-1-review` prompt files describing the sweep itself. **No real open markers.** Register
clean entering Phase 2; nothing to disposition.

## Section 2 / 3 highlights (for downstream)

- **Lessons (Section 2):** recommend a new `platform` lesson — "verify framework specifics
  against installed source / `npm view`, not prose docs or memory" (all three generators
  independently hit WebFetch summarization loss and independently wrote the same fallback);
  plus lighter notes on isolated-sub-package-as-only-fallback (A5) and the Netlify
  root-toml / base-relative-publish nuance.
- **Templates (Section 3):** all three tasks adapt `generator/general.md` (React-framed) for
  non-React scaffold/config/CSS/deploy work, and all three manifests carry the identical
  `coding/general.md` vs `generator/general.md` naming-drift note. Two recommendations:
  (1) add a "verify framework specifics via registry/source, not WebFetch prose" subsection
  to `generator/general.md` (medium); (2) reconcile the `coding/`vs`generator/` general.md
  naming + add a non-React-brief usage note (low).

## No index mutations performed

This review authored only the review report and this handoff. It did not flip any
`tasks/index.yaml` status (no BLOCK), did not close any coordination note (none open), and
made no source edits. Awaiting the human APPROVE gate; L1 optionally routes to review-fix.
