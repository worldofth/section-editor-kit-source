# Code Review: marketing-site - Phase 6: Starter-kit ZIP subsystem

## Summary

Phase 6 builds the starter-kit download — the site's primary conversion. Two tasks:

- **ms-6-1** (deviation; `requires_human_review: true`) — a greenfield `git ls-files`-driven Node packaging script (`marketing-site/scripts/build-kit-zip.mjs`) that bundles both themes into one lean ZIP: Sage (`starterkit`) with its gitignored `public/build/` pre-built in a throwaway-copy isolation and injected, classic (`starterkit-classic`) shipping its committed `public/` as-is; exclude-set (`node_modules`/`vendor`/`.git`/`.env`/logs) enforced; emitted to `public/downloads/starterkit-kit.zip`; regenerated on `marketing-build` via an `astro:build:start` hook with a standalone-extraction graceful-skip guard and a freshness guard; plus a `build:kit` CLI entry point. Validated A1 (pre-built Sage renders on activation) in docker WP.
- **ms-6-2** (standard) — authored the full ZIP-root `kit/README.md` (Sage-vs-classic choice, per-theme install steps, manual wp.org plugin prerequisite, demo-importer pointer, MIT-kit/GPL-plugin split) over ms-6-1's placeholder, and wired both Download CTA buttons (`StarterKitHero.astro`, `ConvertBand.astro`) to `/downloads/starterkit-kit.zip`, clearing ms-3-3's `#` exemptions.

I independently re-ran every appendix check (clean build, subprocess sweep, fixture-isolation `git status`, unzip-and-assert, type-check, tests, README voice sweep, demo-importer pointer verification against live plugin source, CTA href read, AVL terminal-state audit, coordination-note sweep). Everything holds. The acceptance criterion is MET. Recommendation: **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `marketing-site/scripts/build-kit-zip.mjs` | new (+357) | PASS — args-array subprocess discipline, throwaway-copy Sage build, byte-clean assertion, gitignored idempotent output, graceful extraction guard |
| `marketing-site/astro.config.mjs` | +~15 | PASS — `astro:build:start` hook (correct ordering vs `build:done`), no-throw on unreachable theme source |
| `marketing-site/package.json` | +1 | PASS — `build:kit` script |
| `marketing-site/.gitignore` | +~6 | PASS — `public/downloads/` ignored with inline Phase-8 forward note |
| `marketing-site/kit/README.md` | new (+102) | PASS — all five research §5 items present, voice-clean, live-source-accurate |
| `marketing-site/src/components/sections/StarterKitHero.astro` | ~2 lines | PASS — ZIP `href`; `#` exemption comment replaced with wiring note |
| `marketing-site/src/components/sections/ConvertBand.astro` | ~2 lines | PASS — ZIP `href`; wiring note |
| `marketing-site/spec.md` | A1 row | PASS — flipped Pending → Confirmed with substantive method + outcome cells |

## Validation Results

All run independently from `marketing-site/` at review time.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | 42 files, 0 errors / 0 warnings / 0 hints |
| Lint | N/A | no lint token in this sub-package |
| Tests (`npm run test`) | PASS | 2 files, 52/52 passing (voice gate green) |
| Build (`rm -rf dist public/downloads && npm run build`) | PASS | exit 0, 7 pages, kit hook regenerated ZIP |
| build:kit (standalone) | PASS | verified in ms-6-1 evaluator; re-exercised via clean build hook |
| ZIP in BOTH `public/downloads/` + `dist/downloads/` | PASS | both 247 KB, identical md5 `6c58740ace72ee1c18d57f7a0467b308` — proves hook fired before Astro's static copy |

## What's Good

- **Subprocess discipline is textbook.** Every `git`/`npm`/`zip` shell-out uses `execFileAsync` with an explicit args array, no shell, `maxBuffer` bumped; the four-pattern discipline is documented in the file header co-located with the first call site. The `rg -F` sweep for `exec(`/`execSync(`/`execFileSync(`/`shell: true`/`shell:true` returns only two hits, both inside that documentation comment.
- **Fixture isolation is designed, not asserted.** The Sage pre-build runs in a `mkdtempSync` throwaway copy populated with exactly the tracked+kept file set, symlinks the committed theme's own `node_modules` (speed) rather than mutating the source, reads back only `public/build/`, and a post-build `git status --porcelain -- site/web/app/themes/` self-check throws loudly if the tree is dirty. I re-ran that `git status` after a clean build — empty.
- **Hook ordering is correct and guarded against the exact failure mode the task-creation flagged** (`astro:build:start`, not `build:done`), with a clear comment explaining why. The standalone-extraction guard (`isThemeSourceReachable()` → logs + returns `{skipped:true}`) is present and correct — Phase 8's isolated build depends on it.
- **README is accurate to live source, not invented.** The demo-importer pointer matches the plugin's actual strings (`Config Editor` / `Sections` / `Demo content` / `Import demo content`) and the `Fieldwork` page name + plugin-side images dir — all verified against `Strings.php`/`DemoImporter.php`. MIT-kit vs GPL-plugin is kept distinct with an explicit "does not bundle the plugin" statement, honouring the ms-4-1 carry-forward.
- **The ms-4-1 install-story contradiction is fully reconciled.** The marketing page copy (`StarterKitHero.astro`, `starter-kit.astro`) now tells the same manual-wp.org-install story as the README — the exact "one consistent install story" the ms-4-review routed to this phase.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. Two Low observations.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — ms-6-2 task title says "Author kit READMEs" (plural) but a single ZIP-root README is the correct deliverable.** `tasks/index.yaml` (ms-6-2 title) and the task-creation-result say "READMEs". Research §5 (line 159) actually specifies "The zip needs a **top-level** README" (singular, covering the Sage-vs-classic choice for both themes). The generator correctly authored one root `kit/README.md`; the plural in the title is a label imprecision, not a deliverable gap. No code change needed; noted only so a future reader does not mistake it for a missing per-theme README. (file: `.context/praxis/specs/marketing-site/tasks/index.yaml`, ms-6-2 title)

**L2 — Main-module detection is string-fragile.** `scripts/build-kit-zip.mjs:351` uses `import.meta.url === \`file://${process.argv[1]}\`` to decide whether it is the CLI entry point. This works for the `node scripts/build-kit-zip.mjs` invocation in `package.json` but would not survive a symlinked path, a path with spaces/special characters, or a Windows path. The project is Linux-only and the invocation is fixed, so this is cosmetic robustness, not a bug. `node:url`'s `pathToFileURL(process.argv[1]).href === import.meta.url` is the portable form if ever touched. (file: `marketing-site/scripts/build-kit-zip.mjs:351`)

### Process Observations

#### Common Friction Points

- **`make isAccessible` exits non-zero on a 404** (ms-6-1 generator + evaluator both noted it): this is the *expected* down-at-session-start / post-teardown state, but the Bash tool surfaces it as an alarming error block and each agent had to confirm it was the anticipated branch. Minor, recurs on every docker-gated browser task; not worth a template change but worth knowing.
- **A finally-cleanup-before-metric ordering bug** (ms-6-1 generator): the first draft computed `sagePublicBuildCount` after the `finally` that `rmSync`'d the throwaway dir, logging `+0` even though the ZIP was correct. Self-caught by eyeballing suspicious output and confirming via `unzip -l`; fixed by hoisting the count before cleanup. The generator explicitly judged this not worth a weight-1 lesson from a single immediately-caught occurrence — I agree (see Section 2).

#### Effective Patterns

- **Manually tracing the git-ls-files → execFile → symlink-node_modules → vite round-trip before writing it into the script** (ms-6-1) produced a first-try-clean Sage build.
- **Reading the full runtime-read list up front before authoring a line** (ms-6-2): install steps, admin-menu path, and wp.org-URL literal all matched on the first pass, no rework.
- **Port-keyed preview-server discovery/teardown** (`ss -ltnp` → kill → connection-refused probe) worked first try in both ms-6-2 agents, consistent with the `server-process-discovery-is-port-keyed` lesson.

#### Prompt Improvement Recommendations

None material. The ms-6-1 prompt's pre-approval of the freshness guard / zip mechanism / Sage-build-isolation latitude meant zero scope-surprise at documentation time — a pattern worth preserving (see Section 3).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ms-6-1** — prescribed `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `schema-generation-invariant` (all four listed in `lessons_applied`):

- `subprocess-injection-via-args-array` (w3) — **applied, code-confirmed.** `rg -F` sweep clean (only header-comment hits); every call site uses `execFileAsync` + args array + no shell. Effective.
- `fixture-isolation-for-round-trip-tests` (w5) — **applied, code-confirmed.** Throwaway-copy build + post-run `git status --porcelain` assertion in the script itself; I re-ran it, tree byte-clean. Effective — arguably the load-bearing lesson of the phase.
- `host-vs-container-path-discipline` (w3) — **applied, evidence-confirmed.** The activation check unzipped into the bind-mounted host themes dir and verified in-container visibility via `docker exec ls` before `wp theme activate`, per the lesson. Evaluator re-ran the full cycle independently.
- `schema-generation-invariant` (w3) — **applied, code-confirmed.** ZIP gitignored (`!!` in `git status --ignored`), produced only by this script, idempotent (identical 77/50 contract across runs). Effective.

**ms-6-2** — prescribed `enumerate-then-reconcile-for-completeness-contracts`, `handoff-runtime-read`, `test-failures-never-out-of-scope`, `live-user-reproductions-belong-to-agent-browser-not-playwright` (all in `lessons_applied`):

- `enumerate-then-reconcile-for-completeness-contracts` (w3) — **applied, re-confirmed.** 20 independent sweeps (19 banned stems + em-dash) over `kit/README.md`, all zero. I re-ran the em-dash sweep (`rg -nP '\x{2014}'` → no match) and a 14-stem spot sweep → all zero. This lesson was an authoring-judgement addition (create-plan named Phase-6 lessons for ms-6-1 only); the ms-6-2 task-creation flagged it for the phase review to ratify. **Ratify** — the manual README sweep is exactly the completeness-contract shape the lesson exists for, and it is the phase's thinnest automated coverage (the gate does not reach `kit/`), so the lesson is load-bearing here.
- `handoff-runtime-read` (w5) — **applied.** The README's paths/counts/admin strings all trace to live reads (ms-6-1 handoff, theme trees, `DemoImporter.php`/`Strings.php`). No invented content.
- `test-failures-never-out-of-scope` (w5) — **applied.** All gates green and run to completion.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — **applied.** CTA-resolves check run via `agent-browser` + `curl`, not a Playwright spec.

No lesson was claimed-but-contradicted; no non-prescribed lesson was violated.

### Suggested Actions

- **Ratify** the ms-6-2 addition of `enumerate-then-reconcile-for-completeness-contracts` (rationale above). No weight change.
- **No new lesson** for the finally-cleanup-before-metric ordering bug. A single, immediately-self-caught occurrence does not clear the bar; the generator's own suggestion ("flag if it recurs") is the right disposition. If a second build-script generator hits the same shape, promote then.
- **No weight adjustments, deprecations, or merges.** All four ms-6-1 lessons applied cleanly at current weights; `fixture-isolation-for-round-trip-tests` (w5) earned its weight this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ms-6-1** — Prompt effectiveness: high. The generator produced exactly what the task-creation reasoning intended (the four lessons embedded as cannot-happen design requirements; the `public/build/` injection called out as the one explicit add-on-top-of-tracked step; the hook-ordering `dist/downloads/` assertion folded into both the generator Verify and the evaluator Phase 1). The three Phase-6-review-anticipated fixes recorded in the task-creation-result (freshness guard L1, build-in-committed-theme prohibition L2, hook-ordering M1) all landed correctly. Validations (`[marketing-build, browser]`, corrected from the index default `[build, browser]`) were accurate and complete — the browser gate was the real A1 validation. No prompt friction.

**ms-6-2** — Prompt effectiveness: high. The generator used the simplest authorized shape (relative ZIP path inlined, no config export, no `Button.astro` `download`-attribute) as the prompt directed, authored every §5 item against live source, and ran the manual voice sweep the automated gate cannot cover. Validations (`[marketing-test, marketing-build, browser]`) correctly included `marketing-test` for the two gated component edits while acknowledging it does NOT cover the README. No friction.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-6-1 | `templates/base/standard-pipeline.yaml` (gen `general.md`, eval `prompt.md`, doc `deviation.md`) | 10 | `general.md` adapted as a **Node build-script brief** (departs from the astro-subpackage content shape); evaluator adapted to a 4-phase packaging audit (sweep → isolation → unzip-assert → activation) |
| ms-6-2 | `templates/base/standard-pipeline.yaml` (gen `general.md`, eval `prompt.md`, doc `deviation.md`) | 10 | `general.md` via the `self-contained-astro-subpackage` content-authoring sub-profile (3rd use after ms-4-1/ms-5-1); evaluator adapted to README re-enumeration + §5 two-pass audit + CTA browser check |

### Pattern Observations

- **Customisation candidates**: `templates/generator/general.md` was adapted two different ways this phase — a build-script brief (ms-6-1, a genuinely new shape) and the content-authoring sub-profile (ms-6-2, now the third application). Neither required a *retry* — the adaptations were clean — so these are efficiency/clarity candidates, not correctness gaps.
- **Context removal candidates**: none — both tasks ran empty `context[]` (Mode-B runtime-read lists) by design, and every runtime-read file was used.
- **Optional step candidates**: none skipped.
- **Handoff format candidates**: none — the deviation-doc format carried the freshness-guard and no-deviation records cleanly; downstream (ms-6-2 reading ms-6-1's handoff) parsed without friction.

### Specific Recommendations

**Recommendation 1** (priority: medium) — **Resolve ms-4-review's deferred R3: promote a named content-authoring generator sub-profile.**
- **Template**: `templates/generator/general.md` § the `self-contained-astro-subpackage` Mode-B sub-profile (extract/name the content-authoring shape — empty `context[]` + annotated runtime-read list + per-item content checklist as the documented deliverable + manual enumerate-then-reconcile banned-word sweep).
- **Change**: The ms-4-review explicitly deferred promoting a `generator/content-authoring.md` variant, saying "re-evaluate at the Phase 5/6 review after a third application." ms-6-2 is that third application (after ms-4-1 and ms-5-1). The shape is now stable and proven across three tasks. Promote it to a named sub-profile (or a standalone variant) so future content-authoring tasks select it directly rather than re-deriving the shape from `general.md` each time.
- **Evidence**: ms-4-1, ms-5-1, ms-6-2 all used the identical shape with no structural deviation; ms-6-2's manifest customisation names it verbatim as "the same shape ms-4-1 and ms-5-1 used."
- **Rationale**: Three clean applications clears the threshold the ms-4-review itself set. A named profile removes the per-task re-derivation and makes the "manual sweep when the gate can't reach the file" discipline a first-class selectable element.

**Recommendation 2** (priority: low) — **Capture the build-script brief + four-phase packaging-audit evaluator shape as a reusable pair.**
- **Template**: `templates/generator/general.md` § build-script guidance, and `templates/evaluator/prompt.md` (packaging/tooling-audit note).
- **Change**: ms-6-1 adapted `general.md` into a Node build-script brief ad hoc (the first build-script task in this spec family) and `evaluator/prompt.md` into a four-phase audit (mechanical gates → subprocess/isolation/generated-artefact sweep → unzip-and-assert → activation re-verification). Add a short named cross-reference so the next build-tooling task can mirror rather than re-invent the shape.
- **Evidence**: ms-6-1 manifest customisation #1 and #7 describe both adaptations; both executed first-try-clean.
- **Rationale**: Build-tooling tasks will recur (Phase 7 OG-image generation, Phase 8 extraction scripting). A named precedent is cheaper than re-deriving the subprocess-discipline + fixture-isolation + unzip-assert audit each time. Lower priority than R1 because it is one application so far.

---

## Phase 6-Specific Analyses

### Appendix A — Kit-Packaging & Activation Audit

All sub-audits run independently by the reviewer (not certified from handoff tables).

- **Build green + regenerates + hook ordering — PASS.** `rm -rf dist public/downloads && npm run build` → exit 0, 7 pages, kit hook regenerated the ZIP. `starterkit-kit.zip` present in BOTH `public/downloads/` and `dist/downloads/`, identical md5 (`6c58740ace72ee1c18d57f7a0467b308`) — proves `astro:build:start` fired before Astro's `public/`→`dist/` copy. `build:kit` standalone path verified (ms-6-1 evaluator; re-confirmed via the hook path). Standalone-extraction guard present and correct (`isThemeSourceReachable()` at `build-kit-zip.mjs:90`, called first in `buildKitZip()`; logs + returns `{skipped:true}` on unreachable source, never throws). The astro-hook comment explains the ordering choice explicitly.
- **Subprocess sweep — PASS.** `rg -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true'` over the script → 2 hits, both in the file-header discipline comment (lines 17, 22). Zero executable forbidden calls. Structural read confirms `gitLsFiles`, `buildSagePublicBuild` (`npm ci`/`npm run build`), `zipStagingDir` (`zip`), and the post-build `git status` all use `execFileAsync` + args array + `maxBuffer`.
- **Fixture isolation + generated-artefact — PASS.** `git status --porcelain -- site/web/app/themes/` empty after my clean build. `rg -n 'downloads' marketing-site/.gitignore` → `28:public/downloads/`. `git status --porcelain --ignored -- marketing-site/public/downloads/` → `!! marketing-site/public/downloads/` (ignored, not tracked). Idempotent across runs.
- **Unzip-and-assert (exclude + include) — PASS.** Unzipped `public/downloads/starterkit-kit.zip` to a throwaway path. Exclude-set: `find` for `node_modules`/`vendor`/`.git`/`.env`/`*-debug.log`/`npm-debug.log*` → no matches. Include-set: ZIP-root `README.md` present (authored content, title `# Section Editor Kit - starter kit`); `starterkit/public/build/` present (`assets/` + `manifest.json`) with `composer.json`/`composer.lock`/`.sek.yml`/`style.css`; `starterkit-classic/public/` present (`css/app.css`, `js/app.js`, `icons/sprite.svg`) with `.sek.yml`/`style.css`. No Sage-missing-`public/build/` failure. Classic's absent `theme.json` independently confirmed (ms-6-1 evaluator) as a source-tree fact, not a packaging gap. Cleaned up.
- **Two-theme activation (A1) — PASS (grounded, docker-exercised).** ms-6-1 generator AND evaluator both independently ran a full docker-WP unzip→activate→verify→cleanup cycle (evaluator brought the stack up, ran it, brought it down). Classic rendered fully styled from committed assets; Sage rendered after a throwaway-copy `composer install` with asset URLs resolving to the exact pre-built `public/build/` filenames (`app-CxKT2VwT.css`) returning HTTP 200 and CSS content confirmed as real Tailwind v4 output. Screenshots in `ms-6-1/handoffs/screenshots/`. Docker was not re-exercised at review time (the two independent prior cycles with screenshots + asset-200 + CSS-payload evidence are the load-bearing proof), so A1's terminal state rests on render evidence, not the exclude-set assertion alone — honest.
- **README content + voice — PASS.** Em-dash sweep (`rg -nP '\x{2014}'`) → no match. 14-stem spot banned-term sweep → all zero (reconciles with the generator's and evaluator's full 19-stem passes). All five §5 items present (Sage-vs-classic choice; per-theme install steps; manual wp.org prerequisite; demo-importer pointer; MIT/GPL split). wp.org URL `https://wordpress-org.example.invalid` is byte-identical to `src/config/urls.ts`'s `wpOrgUrl` fallback. Demo-importer pointer verified against live `Strings.php` (`menuTitle`='Config Editor', `sectionsLabel`='Sections', `demoContentSectionHeading`='Demo content', `demoImportButtonLabel`='Import demo content') and `DemoImporter.php` (`SHOWCASE_PAGE_TITLE`='Fieldwork', `IMAGES_DIR`=plugin `demo-content/images/`) — accurate, not invented. MIT/GPL kept distinct with explicit "does not bundle the plugin."
- **CTA wired — PASS.** `StarterKitHero.astro:33` and `ConvertBand.astro:30` both `<Button href="/downloads/starterkit-kit.zip">`; ms-3-3's "deferred to ms-6-1" exemption comments replaced with "DOWNLOAD HREF (ms-6-2)" wiring notes (no stale "deferred" language). Built ZIP present in `dist/downloads/`.

**Appendix A Verdict: MET.** The starter-kit ZIP builds lean (no `node_modules`/`vendor`), bundles both themes with Sage pre-built, carries the README with the manual wp.org prerequisite, and is wired to the Download CTA; both themes were verified in a real docker WP install (A1 Confirmed on render evidence from two independent cycles).

### Appendix B — Coordination-Note & AVL Disposition

- **`COORDINATION-NOTE (open)` sweep** over `progress/` + `tasks/` surfaced three tokens touching this phase's scope:
  1. **`session-021.md:116` [ms-6-1 → ms-8-2]** — the gitignored ZIP must be committed into / regenerated in the extracted repo at Phase 8. **Re-carried OPEN (disposition c).** Correct: the surface that must change (repo extraction) belongs to not-yet-run Phase 8 (ms-8-2). ms-6-2's session re-confirmed it still relevant (ZIP carries the full README, bitwise reproducible). Owned by Phase 8; must survive the Phase 7/8 sweeps.
  2. **`session-017.md:96` [ms-4-1 Composer-dependency claim]** — routed by the ms-4-review "with/after ms-6-2 so the marketing page and README tell one install story." **Already CLOSED** — the token reads `(closed: ms-4-review review-fix)`; the ms-4-review review-fix (session-018) reworded `StarterKitHero.astro`/`starter-kit.astro` to the manual-wp.org-install story. I confirmed the live marketing copy ("Free - add the SEK plugin from wp.org", "a theme that runs on the SEK plugin") matches the README. No residual drift; no action.
  3. **`session-020.md` [A5 analytics-posture → ms-7-1]** — **Re-carried OPEN**, owned by Phase 7 (PostHog config). Not Phase 6's to close.
- **AVL terminal-state checkpoint — PASS.** Phase 6 is A1's `Validated When` target. The `spec.md` A1 row is terminal **Confirmed** (not Pending) with substantive `Validation Method` (both themes activated in docker WP; Sage from pre-built `public/build/` post-Composer; asset URLs HTTP 200; CSS confirmed real Tailwind v4) and `Outcome` cells. Flip landed within the phase (ms-6-1), not deferred to closure. No non-terminal-row finding.

### Appendix C — Human-Decision Gate Notes (ms-6-1 `requires_human_review: true`)

Surfaced for the human-decision gate, not as code findings:

- **Maker-accepted plugin-distribution gap** — research §5 records the kit is knowingly non-functional until the SEK plugin is published to wp.org (the wp.org URL is a `.invalid` placeholder in both the README and `urls.ts`). The README documents this honestly as a manual prerequisite. No defect; this is the accepted posture.
- **Pre-built-Sage decision** — Sage's gitignored `public/build/` is pre-built in a throwaway copy and injected so the theme renders on activation with the build step optional (A1, now Confirmed). The build requires a manual `composer install` (vendor/ deliberately excluded) — documented in the README.
- **Build-vs-extraction guard** — the `astro:build:start` hook regenerates on `marketing-build` but skips gracefully when theme sources are unreachable; the freshness guard keeps repeat Phase 7/8 builds cheap. Both are the sanctioned latitude points.
- **Phase-8 ZIP-commit coordination note** — should remain OPEN, owned by Phase 8 (confirmed in Appendix B).

---

## Recommendation: APPROVE

Phase 6 is sound. The packaging script implements the research §5 contract exactly — lean exclude-set, both themes bundled, Sage `public/build/` pre-built-and-injected, classic committed assets as-is — with the four prescribed build-tooling disciplines all code-confirmed (args-array subprocess, throwaway-copy fixture isolation with a byte-clean self-check, host-vs-container activation paths, gitignored idempotent generated artefact). The build is green and regenerates the ZIP into BOTH `public/downloads/` and `dist/downloads/` with correct hook ordering and a graceful standalone-extraction guard. The README carries all five §5 items, is voice-clean, matches the live plugin's demo-importer strings and the `urls.ts` wp.org placeholder, and keeps MIT/GPL distinct. Both Download CTAs are wired to the real ZIP path with the ms-3-3 exemptions cleared, and the ms-4-1 install-story contradiction is fully reconciled across the page and README. A1 is honestly Confirmed on two independent docker-WP render cycles. All coordination notes are correctly dispositioned (the Phase-8 ZIP-commit note stays open by design).

Appendix A is **MET**; no Critical/High/Medium findings; the two Low observations (plural "READMEs" title; string-fragile main-module check) are non-blocking and need no code change. Section 2 ratifies the ms-6-2 lesson addition with no weight changes. Section 3 raises two template recommendations (promote the content-authoring sub-profile per the ms-4-review's deferred R3; capture the build-script + packaging-audit shape) for the human/template gate.

Route the Appendix C human-decision items to the gate. Recommend marking ms-6-review passed and advancing to Phase 7.
