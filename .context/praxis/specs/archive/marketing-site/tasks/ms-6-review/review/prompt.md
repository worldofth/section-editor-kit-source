# Review: ms-6-review — Phase 6 (Starter-kit ZIP subsystem)

You are conducting the single-phase code review of Phase 6 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `6`
- Phase title: Starter-kit ZIP subsystem
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-6-review.md` (or `phase-6-re-review.md` if a prior report exists)

Phase 6 builds the starter-kit download: a greenfield `git ls-files`-driven packaging script that bundles both themes into one lean ZIP (ms-6-1), and the kit README + Download CTA wiring that makes it usable (ms-6-2). The review centres on packaging-contract correctness, the four prescribed build-tooling disciplines, README brand/content conformance, and the end-to-end download path — plus the two-theme activation that validates assumption A1.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour verbatim:

- The **three-section spine** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` — in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here — it is loaded via this reference. The sections below ADD Phase-6-specific focus areas on top of that spine; they do not replace it.

## Phase 6 tasks under review

Two standard tasks plus this review:

- **ms-6-1** (packaging script) — `deviation` documentation variant; `requires_human_review: true`. Four prescribed lessons: `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `schema-generation-invariant`. Check its deviation records (likely: the Sage pre-build mechanism, the astro build-hook + standalone-extraction guard shape, the zip mechanism).
- **ms-6-2** (kit README + Download CTA) — `deviation` documentation variant. Lesson: `enumerate-then-reconcile-for-completeness-contracts`. Check its deviation records (likely: a `Button` `download`-attribute, a config export for the ZIP path, any proper-noun handling).

Load each task's task-creation-result, generator/evaluator/documentation handoffs, progress session, and manifest per the base template's Context Loading Procedure.

The authored surface: `marketing-site/scripts/build-kit-zip.mjs` (new), build-wiring edits to `marketing-site/astro.config.mjs` + `marketing-site/package.json`, `marketing-site/.gitignore` (ZIP ignore), `marketing-site/kit/README.md` (new), and the two Download-button wirings in `marketing-site/src/components/sections/{StarterKitHero,ConvertBand}.astro`. The content contract is research §5. The generated ZIP at `marketing-site/public/downloads/starterkit-kit.zip` is build output (gitignored).

## Phase-6-specific focus areas (fold into Section 1 findings + the appendix below)

Prioritise:

- **Packaging-contract correctness** — the include-set is driven off `git ls-files` per theme (not a hand-maintained list, per `schema-generation-invariant`); the exclude-set (`node_modules`/`vendor`/`.git`/`.env`/logs) holds on the unzipped tree; Sage's gitignored `public/build/` is pre-built and INJECTED (git cannot list it) so Sage renders on activation; classic ships its committed `public/` as-is. A Sage entry missing `public/build/` is a High finding (unstyled theme on activation — the exact §5 failure).
- **Subprocess discipline** (`subprocess-injection-via-args-array`, weight 3) — all git/zip/npm shell-outs in the script use `execFile`/args-array/no-shell/no-Sync; the four-pattern comment is present. Run the `rg -F` sweep (`exec(` / `execSync(` / `execFileSync(` / `shell: true` / `shell:true`) over the script as a single chained invocation; any executable hit is a finding.
- **Fixture isolation** (`fixture-isolation-for-round-trip-tests`, weight 5) — the Sage pre-build ran against a throwaway copy; `git status --porcelain -- site/web/app/themes/` is byte-clean after a build. A dirty theme tree is a High finding.
- **Generated-artefact discipline** (`schema-generation-invariant`, weight 3) — the ZIP is gitignored, not tracked, emitted only by the script, and a re-run is idempotent.
- **Build-wiring + standalone-extraction guard** — `marketing-build` regenerates the ZIP AND does not hard-fail; the astro build-hook skips gracefully when theme sources are unreachable (the mechanism Phase 8's isolated build depends on). Confirm the guard exists and is correct — this is a launch/extraction-gating design point the human-decision gate should see.
- **README brand + content conformance** (`enumerate-then-reconcile-for-completeness-contracts`, weight 3) — the README is NOT covered by the automated voice gate (the gate does not scan `kit/`), so do NOT assume `marketing-test` certifies it. Run your own inventory-independent per-stem distinct-token sweep over `marketing-site/kit/README.md` (see Appendix A). Confirm every research §5 item is present, MIT (kit) vs GPL (plugin) is kept distinct, the wp.org URL matches the `urls.ts` `wpOrgUrl` placeholder, and the demo-importer pointer is accurate against the real `DemoImporter.php`.
- **Download CTA wired** — both `StarterKitHero.astro` and `ConvertBand.astro` Download buttons carry the ZIP `href` (not `#`); the built `dist/downloads/` ZIP exists; the ms-3-3 "deferred" exemption comments are cleared.
- **Open coordination notes** — confirm the two carried notes are honoured and still correctly stated: (1) the kit does NOT auto-pull/bundle the SEK plugin (manual wp.org install — ms-4-1 carry-forward, directly exercised by the README); (2) the generated ZIP is gitignored in the monorepo and must be committed into / regenerated in the extracted repo at Phase 8 (ms-8-2) — this should remain OPEN, owned by Phase 8.
- **AVL — A1** — assumption A1 ("Pre-built Sage `public/build/` renders on activation with build optional") is Phase 6's to exercise. Confirm the terminal state is honest: `Confirmed` only if the two-theme activation actually rendered Sage from its pre-built assets; `Pending` (with the exclude/include-set asserted) if docker was unavailable and a grounded fallback was recorded. A1 flipped to Confirmed on the exclude-set assertion alone (no render evidence) is a finding.

## Phase 6-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add this appendix under a single `## Phase 6-Specific Analyses` header, per the base template's appendix pattern. Keep the three-section spine dominant; it does not compete with the spine.

### Appendix A — Kit-Packaging & Activation Audit

Independently verify and record:

- **Build green + regenerates + hook ordering**: `cd marketing-site && npm run build` passes and regenerates the ZIP without hard-failing; `cd marketing-site && npm run build:kit` runs standalone. Confirm the ZIP is present in BOTH `marketing-site/public/downloads/` AND `marketing-site/dist/downloads/` after `marketing-build` (the `dist/` copy proves the build hook ran before Astro's static copy; a `public/`-only ZIP is a High finding — the deployed download and the ms-6-2 CTA both resolve to `dist/downloads/`). Confirm the standalone-extraction guard (graceful skip when theme sources unreachable) is present in the astro-hook/script boundary, and that any freshness-skip still leaves a valid ZIP in both locations.
- **Subprocess sweep**: run the five `rg -F` checks over `marketing-site/scripts/build-kit-zip.mjs` as one chained invocation; confirm args-array invocation structurally. Any executable forbidden hit is a finding.
- **Fixture isolation + generated-artefact**: `git status --porcelain -- site/web/app/themes/` empty after a build; the ZIP gitignored (`rg -n 'downloads' marketing-site/.gitignore`) and not tracked.
- **Unzip-and-assert (exclude + include)**: unzip `marketing-site/public/downloads/starterkit-kit.zip` to a throwaway path; assert no `node_modules`/`vendor`/`.git`/`.env`/logs; assert ZIP-root `README.md`, Sage `public/build/` present + `composer.json`/`composer.lock`, classic committed `public/`, both `.sek.yml`/`theme.json`/`style.css`/source. Clean up.
- **Two-theme activation (A1)**: review ms-6-1's activation evidence (screenshots, classic-as-is + Sage-from-prebuilt). If docker is reachable, spot-confirm; if it was unavailable, confirm the fallback is grounded (not a bare "assuming pass"). Record the A1 terminal state.
- **README content + voice**: read `marketing-site/kit/README.md`; per-stem banned-term sweep + em-dash zero-sweep; confirm each §5 item present, MIT/GPL distinct, wp.org URL matches the `urls.ts` placeholder, demo-importer pointer accurate against `DemoImporter.php`.
- **CTA wired**: read both Download-button components; confirm the ZIP `href` and that `dist/downloads/` carries the ZIP.

Verdict: MET / UNMET for "the starter-kit ZIP builds lean (no `node_modules`/`vendor`), bundles both themes with Sage pre-built, carries the README with the manual wp.org prerequisite, and is wired to the Download CTA; both themes verified in a real WP install (or A1 pending with a grounded fallback)".

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. An UNMET on the appendix (a red or hard-failing build, a shell-string subprocess call, a dirty theme tree after build, a committed ZIP, a missing Sage `public/build/`, a banned term in the README, a missing §5 item, an MIT/GPL conflation, an unwired/unresolved Download CTA, or a dishonest A1 terminal state) is REQUEST_CHANGES-or-BLOCK material rather than a deferrable Low — the ZIP is the site's primary conversion and an acceptance criterion, and Phase 7/8 depend on the build staying green and extraction-tolerant. Note separately, as matters for the human-decision gate rather than code findings: ms-6-1's `requires_human_review: true` decision points (the maker-accepted plugin-distribution gap, the pre-built-Sage decision, the build-vs-extraction guard), and whether the Phase-8 ZIP-commit coordination note should stay open. Save the report to the output path above.
