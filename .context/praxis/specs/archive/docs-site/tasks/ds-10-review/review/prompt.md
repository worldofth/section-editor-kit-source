# Review — ds-10-review: Phase 10 (post-review remediation)

You are the reviewer for Phase 10 of the `docs-site` spec. This prompt **adapts
`.context/praxis/templates/review/phase-review.md`** — read that template and follow its full
methodology, its Context Loading Procedure, and its Output Format **verbatim**. This prompt
only adds the Phase-10-specific focus areas; it does not restate or override the report shape.

Spec: `docs-site`. Phase: `10`. Spec path: `.context/praxis/specs/docs-site/`.

## The report shape is the base template's — honour it verbatim

Produce the report exactly as `phase-review.md` prescribes:

- The **three-section spine**, in order and equally prominent: `## Section 1: Code Findings`
  (severity-categorised C/H/M/L), `## Section 2: Lesson Recommendations`,
  `## Section 3: Template Catalogue Recommendations`.
- The **four pre-spine headers**: `## Summary`, `## Changes Overview`, `## Validation
  Results`, `## What's Good`.
- Section 2's two sub-headers and Section 3's four sub-headers (including the Manifest
  Summary table) as the base template requires.
- Finding IDs use the `C1/H1/M1/L1` scheme.

Do NOT re-author the report scaffold in this prompt's terms — the base template is
authoritative for structure. The phase-specific material below is layered as a
**`## Phase 10-Specific Analyses` appendix placed after Section 3 and before the final
Recommendation** (the Phase-4-review appendix pattern), except where a finding is genuinely
code/content-level (then it is a Section 1 finding) or lesson-/template-flavoured (Section 2 /
Section 3).

## What Phase 10 is — and why it is MIXED

Phase 10 ("post-review remediation") discharges the gaps a human review of the deployed docs
site and the running plugin surfaced. Unlike the docs-only Phases 5–9.5, Phase 10 spans
**product code, docs, captures, an Astro integration, a CLI rename, and a page removal**, so
your validation review covers `php-test` (via `make test`, both free + premium suites),
`docs-build`, `cli-test`, and agent-browser capture/behaviour evidence — not `docs-build`
alone. Its tasks:

- **ds-10-1** (PHP product code) — gated the edit-screen takeover (`remove_post_type_support`,
  the `use_block_editor_for_post` filter, and the meta-box render wiring) on
  `MetaBox::hasConfig()` so an unconfigured post type keeps its native editor, while
  preserving `main.yaml` as a deliberate apply-to-all; paired positive/negative PHPUnit
  regression test + agent-browser reproduction.
- **ds-10-2** (docs) — made the per-post-type opt-in explicit and reconciled blanket/always-on
  takeover prose; depends on ds-10-1's shipped behaviour.
- **ds-10-3** (docs + captures) — documented the `global.yaml`-in-theme's-`config/post-types/`
  enablement (net-new prose) and added two seeded captures (global-section edit screen with
  ≥2 nested sections; the global-section field in a page edit).
- **ds-10-4** (Astro integration) — image lightbox/zoom, mechanism verified against installed
  Starlight/astro source, self-contained (no external asset).
- **ds-10-5** (captures) — tighter crops on the too-broad shots, the "content above the WP
  topbar" artifact fix (+ manifest `selector` discrepancy reconcile), a new add-section-modal
  clipboard shot, and a manifest two-way reconcile.
- **ds-10-6** (CLI rename) — `cli/bin.js` → `cli/sek-cli.js` with all references updated,
  built-artifact name (`sek.js`) and package-lock third-party hits untouched.
- **ds-10-7** (docs removal) — removed the app-internal REST reference page and reconciled
  sidebar/links; security hardening deferred to `plans/rest-security-hardening.md`.

## Phase 10-Specific Analyses (appendix content)

Add a `## Phase 10-Specific Analyses` appendix (after Section 3, before the Recommendation)
covering the following. Where any check surfaces a defect, ALSO raise it as a numbered
Section 1 finding at the right severity.

1. **Takeover gating correctness (ds-10-1).** Verify against the shipped diff and tests: all
   three takeover surfaces are gated on `hasConfig()`; the `use_block_editor_for_post`
   callback returns the incoming value UNCHANGED for an unconfigured post type (not a
   hardcoded `true`, not still `__return_false`); `main.yaml` still applies to ALL post types
   (the `ConfigLoader::getConfigForPostType` `main` fallback is intact, no per-type allowlist
   was introduced); the paired positive+negative PHPUnit test exists and both `make test`
   suites are green; the `PluginActivationTest.php` stale assertions were updated; and the
   agent-browser reproduction recorded both the positive takeover and the negative
   native-editor retention with fixture isolation clean.

2. **Opt-in prose truthfulness (ds-10-2).** Verify the docs now describe the gated reality (a
   post type is taken over only when a config resolves; unconfigured keeps its native editor;
   `main.yaml` = apply-to-all), no page still implies an always-on takeover, and the two
   opt-in levels (theme via `.sek.yml`; per-post-type via a resolving config) are distinguished
   — with no invented per-post-type `.sek.yml` key. Cross-check against ds-10-1's shipped
   behaviour.

3. **Global-sections enablement + product-tier discipline (ds-10-3).** Verify the
   `global.yaml` enablement prose is truthful against the premium plugin source and is framed
   as THEME-AUTHOR AUTHORING enablement, NOT premium build/feature-flag/gating mechanics
   (re-run the product-tier anti-grep; the ds-4-2/ds-6-1 leak must not recur). Verify the two
   new captures are present, non-zero, two-way-wired, with fixture isolation recorded.

4. **Image lightbox (ds-10-4).** Verify the mechanism is grounded in installed Starlight/astro
   source (not WebFetch/memory), no external runtime asset was added, and the recorded
   road-test shows click-to-open + Escape/click-outside-close + readable enlargement +
   reduced-motion respected, wired once (not per page).

5. **Recapture pass + manifest (ds-10-5).** Verify recrops landed (no un-recropped
   `selector: full` holdout), the topbar artifact is gone and its manifest `selector` field
   reconciled, the new add-section-modal clipboard shot is present + wired into
   `history-and-clipboard.mdx`, the manifest is a clean non-zero two-way index, and any
   deferred crop was logged (not silently omitted). Check the completeness total is derived
   from the reconcile-table sum, not re-counted in prose (ds-9.5-review T1).

6. **CLI rename completeness (ds-10-6).** Re-run the zero-residue sweep: zero `cli/bin.js`
   references remain; every reference reads `sek-cli.js`; the built artifact name `sek.js` and
   `package-lock.json` third-party hits are untouched; cli-test and docs-build green.

7. **REST page removal + deferral (ds-10-7).** Verify the page and its sidebar entry are gone,
   no `/reference/rest-endpoints/` link dangles (docs-build is the backstop), the manifest
   orphaned no shot, the product REST endpoints (code) were untouched, and
   `plans/rest-security-hardening.md` carries the deferred hardening rationale. Note any
   spec.md Reference-section inconsistency (the page was originally enumerated there) as a
   carry-forward for the full-spec review.

8. **Coordination-note closure (cross-cutting).** Grep the spec's progress sessions for
   `COORDINATION-NOTE (open)`. Confirm the domain-binding note (astro.config `site` unset /
   `@astrojs/sitemap` skipped — located by the grep, not a fixed line number) is still
   legitimately re-carried, disposition any note this phase opened (ds-10-5 crop deferrals,
   ds-10-7 hardening deferral, ds-10-3 caption/crop coordination with ds-10-5), and confirm no
   earlier note silently regressed.

## Re-review

If a prior `phase-10-review.md` report exists, this is a re-review: scope the diff to the
remediation commits and verify the previously-raised findings are resolved, per the base
template's re-review guidance (output to `phase-10-re-review.md`).

## Output

Write the review report per `phase-review.md`'s Output Format to the path that template
prescribes, and return it as your handoff (`handoffs/review-result.md`). Conclude with the
Recommendation (APPROVE / REQUEST_CHANGES / BLOCK) the base template defines.
