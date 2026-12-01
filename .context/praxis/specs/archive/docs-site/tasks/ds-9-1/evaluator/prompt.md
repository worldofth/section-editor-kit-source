# Evaluator — ds-9-1: Changelog + consistency sweep + deploy verification

You are the evaluator for the docs site's final content task. It has one mechanical gate —
`docs-build`, which you RE-RUN — plus content/structural verification, a whole-site consistency
check, the two unlinked-page dispositions, the deploy/`site` disposition, and the coordination-note
closure. There is a `browser` validation in the task's array, but it only has a live surface if a
real Netlify deploy exists (see Phase 5); otherwise it is a documented dry-run, not a skipped gate.
Adapted from `evaluator/prompt.md`, stripped to what this content + config deliverable needs.

Working directory: `/data/projects/wp-component-editor/`. All commands run from there unless a phase
says otherwise.

Read the generator handoff (`handoffs/generator-result.md`) first, then run the phases below in order.

## Phase 1 — Mechanical checks

Only ONE mechanical gate applies. Run it and capture the exit code cleanly (redirect to a logfile,
read `$?` directly — do not pipe to `tail` and read `PIPESTATUS`):

- **Dependency preflight**: if `docs-site/node_modules/` is absent (a clean checkout), run
  `cd docs-site && npm ci` (or `npm install` if there is no lockfile) first — `docs-build` fails on
  missing deps otherwise. This is the isolated-sub-package profile's standard preflight; skip it when
  `node_modules/` is already present (the normal case after prior phases).
- **docs-build**: `cd docs-site && npm run build > /tmp/ds-9-1-docs-build.log 2>&1; echo "exit=$?"`,
  then Read the logfile. Expect exit 0. The Changelog page, every swept page, and (if a page was
  promoted/relocated/deleted or `site` was set) the reconfigured `astro.config.mjs` all build here; a
  dangling cross-link to a deleted page, a broken promote wiring, bad frontmatter, or the
  `{/* */}`-in-a-comment hazard surface as a build failure. Capture verbatim output on failure — never
  summarize an error. Note whether the build log still emits the `[@astrojs/sitemap] … requires the
  site option` warning (present = `site` left unset; absent + `dist/sitemap.xml` present = `site` was
  set and L3 closed).

Mark **not-applicable** with a one-line rationale (do NOT silently drop, do NOT run): `type-check` /
`lint` / `test` / `build` / `php-test` / `docs-test` — the deliverable is Starlight MDX content + a
possible `astro.config.mjs` edit, with no `.ts`/`.tsx`/`.php`/`.mjs` source surface and no generator
unit surface added this phase. (If your reading finds the generator unexpectedly touched a source
file a root suite covers, or edited anything under `_generated/`, run that suite and treat a red
result as in-scope per `test-failures-never-out-of-scope`.)

A red `docs-build` is fixed in scope by the generator, never passed through — `iterate` (`fail` on
iteration 3).

## Phase 2 — Content / structural verification

- **Changelog**: `changelog.mdx` has real hand-curated content over the stub (no leftover
  placeholder line), keeps its `title`(quoted)+`description` frontmatter, grounds the current version
  in the plugin header (spot-check the version against
  `site/web/app/plugins/section-editor-kit/section-editor-kit.php`), and is NOT a generated-from-git
  history (out of scope for v1). A fabricated multi-version history not grounded in source is a
  Medium finding; a leftover stub body is High.
- **Scope containment** via `git diff --name-status`: expected changes are `changelog.mdx`; any page
  the sweep fixed; `astro.config.mjs` (only for a promote or a `site` set); the two unlinked pages
  (deleted/relocated/promoted); and this task folder's handoffs. Flag as **High** any edit to
  `docs-site/src/lib/field-reference/_generated/`, any source under `src/` (the React app) or the
  plugins, or a gratuitous rewrite of a prior page beyond a badging/cross-link/tier-label fix.
- **No embedded screenshots** (prose-only v1). Self-signalling sweep (rg exits 1 on NO matches = the
  SUCCESS case here; echo the code so a clean sweep is not read as an error):
  `rg -n '!\[|astro:assets|\.png' docs-site/src/content/docs/; echo "img-sweep-exit=$?"`. A clean track
  yields `img-sweep-exit=1`. Any embedded screenshot is a Medium finding. (The regex anchors on image
  syntax only — NOT the `<XOptions />` fragment imports in the catalogue, which are expected.)

## Phase 3 — Whole-site consistency (badging + cross-links + unlinked-page disposition)

This is the load-bearing dimension of the phase — verify it, don't trust the handoff's summary.

- **Premium tier-label discipline**: re-run the leak grep
  `rg -n -i 'global\.yaml|feature.?flag|SEK_PRO|isPremiumActive|licens|build flag' docs-site/src/content/docs/`
  and inspect every hit. A legitimate "ships in the premium download" mention is fine; any exposition
  of build flags / `global.yaml` gating / feature-flag groups / cross-plugin wiring / licensing is a
  **High** tier-label leak. Confirm Premium markers use the shared `Premium.astro` / `PremiumAside.astro`
  components (not ad-hoc bold text where a badge belongs) — an inconsistent ad-hoc marker is Low.
- **Cross-link integrity**: the build already fails on a broken internal link, so a green build means
  links resolve; additionally spot-check that the densest cross-links (dev-track ⇄ reference ⇄
  concept) point at the intended page and use absolute trailing-slash slugs. A link resolving to the
  wrong-but-existing page is Medium.
- **Unlinked-page disposition executed**: confirm BOTH `reference/field-types/select.mdx` and
  `premium-badge-demo.mdx` reached a terminal state — deleted (file absent AND no page cross-links its
  slug AND absent from `astro.config.mjs`), promoted (wired into `astro.config.mjs` with the
  "unlinked page" note removed and real framing), or relocated (content folded into a linked page,
  standalone removed). A page left present-but-still-unlinked-and-undecided is a **High** finding (the
  standing carry-forward this phase exists to close). If deleted, confirm no dangling reference:
  `rg -n 'field-types/select|premium-badge-demo' docs-site/src/content/docs docs-site/astro.config.mjs`
  should return only legitimate hits (e.g. the catalogue's own `select` fragment import is unrelated;
  a `/reference/field-types/select/` link to a deleted page is a High dangling-link finding — though
  the build would also have failed).

## Phase 4 — Deploy verification + `site`/sitemap disposition

- **Local production build**: covered by Phase 1 (`dist/` produced). Confirm the handoff records the
  build as the deploy artifact.
- **Deploy config**: confirm the repo-root `netlify.toml` still reads `base = "docs-site"` /
  `command = "npm run build"` / `publish = "dist"` / `NODE_VERSION = "24.9.0"`, and that NO
  `docs-site/netlify.toml` was added (the root placement is deliberate). A config regression is Medium.
- **`site` / sitemap (L3)**: two acceptable outcomes, one failure mode.
  - Acceptable A — a concrete real production/placeholder URL genuinely existed and the generator set
    `site: 'https://<url>/'`, rebuilt, and `dist/sitemap.xml` now emits (the sitemap warning is gone
    from the build log). Verify `dist/sitemap.xml` (or `sitemap-index.xml`) actually exists.
  - Acceptable B — no concrete URL exists, `site` left unset, L3 recorded as still-deferred to the
    domain-binding step with a carry-forward coordination note. This is the expected v1 outcome.
  - **Failure mode (Medium)** — a fabricated/guessed `site` URL (e.g. a made-up `.netlify.app` or the
    unpurchased custom domain) baked into `astro.config.mjs`. Confirm any `site` value corresponds to
    a URL the handoff evidences as real, not invented. An invented `site` poisons `sitemap.xml`.
- **Live deploy-render**: if the handoff claims a live render was verified, confirm it names a real
  reachable deploy URL; if it records a dry-run (no connected site), that is correct and complete for
  v1 — the `browser` validation had no live surface. A dry-run recorded honestly is a PASS, not a
  skipped gate; a claimed live render with no real URL is a Medium finding.

## Phase 5 — Coordination-note closure (completeness contract)

The full-spec review sweeps for surviving open notes, so this phase must leave a clean ledger. Run
`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/docs-site/` and confirm every open note is
either closed this phase (`COORDINATION-NOTE (closed: ds-9-1)` — the unlinked-page disposition; the
`site` close if applicable) or explicitly re-deferred with a fresh
`COORDINATION-NOTE (open): [ds-9-1 → capture-top-up | domain-binding] …` carrying its reason (the two
blocked shots, the usage-index empty-data gap, the deprecation-banner re-shoot, the deferred `site`
set). An open note that this phase neither closed nor consciously re-carried is a Medium finding (a
silently-surviving note the full-spec review will trip over). Note: the progress session is written by
the documentation step, so at evaluator time verify the generator handoff enumerates the closed/open
sets; the on-disk session notes are confirmed at ds-9-review.

## Verdict

Any unresolved **High** (a red `docs-build`; a leftover changelog stub; a Premium tier-label leak of
build/flag/gating/cross-plugin/licensing mechanics; a still-unlinked-and-undecided disposition page; an
edit to `_generated/` / `src/` / the plugins; a dangling link to a deleted page) → `iterate` (`fail`
on iteration 3). **Medium** (a fabricated changelog history; a fabricated `site` URL; a `netlify.toml`
regression; a mis-targeted cross-link; an embedded screenshot; a claimed-but-unreal live deploy-render;
a silently-surviving coordination note) → `iterate` unless already fixed. Only **Low** (an ad-hoc
Premium marker where a badge belongs; cosmetic prose) → `pass` with findings documented. All phases
(1–5) must pass for an overall `pass`.

## What you do NOT do

- Do NOT modify the content pages, `astro.config.mjs`, the manifest, or any source/project files.
- Do NOT edit `spec.md` — the documentation step owns any AVL/deviation writes.
- Do NOT write or edit coordination notes in the progress session — you verify the generator reported
  them; the documentation step writes them.
- Do NOT commit (`agent-git-discipline`).

## Process reflection

After writing the evaluator-result handoff (per
`.context/praxis/templates/handoff/evaluator-result.md`), write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
