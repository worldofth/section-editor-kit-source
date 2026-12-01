## Session 29 - 2026-10-02T00:00:00Z

### Task: ms-8-review - Phase 8 review - repo extraction
**Status**: passed
**Review Type**: phase-review

### Review Summary

Phase 8 extracted docs-site and marketing-site into standalone nested git repos with independent Netlify configs. The extraction itself is structurally sound — both sites build in isolation from fresh clones, all appended acceptance criteria are MET, and git discipline held completely across generator, evaluator, and verifier layers. The three-layer proof (rehearsal script validation, independent evaluator re-run, post-extraction verify) reproduced identically, and this review's independent fresh-clone suite confirmed every gate is green.

The review surfaced one High, three Mediums, and seven Lows outside the extraction's proof perimeter: a red root `lint` gate (root ESLint and Vitest still traverse both nested repos), lost ignore-rule inheritance in the nested repos (no `.env.*`, `*.local`, `*.log` coverage), A4 still Pending at its validating phase, an inbound coordination pointer missing from the kit-README owner spec, and several documentation/determinism/bookkeeping items. REQUEST_CHANGES was recommended to close these gaps before ms-review-full.

### Human Decisions

The human approved REQUEST_CHANGES with "fix all", endorsing every finding at every severity, plus three sign-off decisions:

1. **Code findings**: All H1, M1–M3, and L1–L7 approved for remediation.
2. **Lessons**: Approved all four lesson actions (new `nested-repo-extraction-inheritance-breaks`, sharpen `agent-git-discipline` and `schema-generation-invariant`, update `netlify-root-toml-base-relative-publish`).
3. **Template catalogue**: Approved all five recommendations (Isolated Sub-Package profile fix, irreversible-operation pattern note, Search-Tool Discipline bullet, shell hazards subsection, coordination-note register rule).
4. **Sign-off decisions**:
   - A4 terminal state: **Confirmed**, with silent copy drift accepted as a known limitation (no automatic drift detector; optional `check:site-copies` follow-up deferred).
   - Tooling visibility: **(1)+(2)+(3)** — Search-Tool Discipline bullet, new lesson, and tracked root `.ignore` with `!/docs-site/` and `!/marketing-site/`.
   - Live deploy and remotes: Stay deferred to the live-wiring follow-up spec (L4 risk acknowledged).
   - Topology diagram: Dropped, replaced by the L3 README section.

### Remediation Applied

Review-fix applied all code findings inline; no git commands were run (orchestrator will commit all changes after this documentation closes). The per-repo changed-files list from the review-fix result is:

**Monorepo** (review commit):
- `eslint.config.js`, `vite.config.ts` (H1): Added `'docs-site/**'` and `'marketing-site/**'` to `globalIgnores` and `test.exclude`, with explanatory comments. Root `lint` and `test` now exit 0.
- `spec.md` (M2): A4 flipped to **Confirmed**; Validated When updated to "Phase 8 (ms-8-1, ms-8-2)" with method detailing the `cp`/`diff` evidence and re-verification.
- `plugin-directory-submission/spec.md` (M3): New `## Inbound Coordination Notes` section documenting the kit-README swap procedure (three-step multi-repo regeneration), placeholder URL, and origin tag.
- `progress/session-028.md`, `tasks/index.yaml` (M1, L1): Deviation 7 wording corrected ("inherited" → "lost"; actual behaviour verified with `check-ignore --no-index`), L1a–d coordination notes flipped/annotated, M3 pointer added to session-028's note.
- `.gitignore` (new, L3/tooling): Root `.ignore` with `!/docs-site/` and `!/marketing-site/` to restore root `rg`/Grep visibility while keeping nested `node_modules`/`dist` excluded.
- `README.md` (L3): New `## Nested Repos` section covering topology, obtaining the repos, root `docs:*`/`commands.json` dependencies, token/schema/ZIP refresh procedures.
- `.context/praxis/lessons/nested-repo-extraction-inheritance-breaks.md` (new, L2 lesson), updated `index.yaml` (total_lessons: 85→86), plus sharpened `agent-git-discipline`, `schema-generation-invariant`, and `netlify-root-toml-base-relative-publish`.
- `.context/praxis/templates/evaluator/prompt.md`, `generator/general.md`, `review/phase-review.md`, `review/content-phase-review.md`, `documentation/deviation.md`, `composition-diagram.md` (Rec 1–5): Isolated Sub-Package profile now verifies exclusions before marking N/A; new irreversible-operation pattern note added; Search-Tool Discipline bullet for gitignored nested repos; shell (zsh) hazards subsection; coordination-note register rule narrowed to `progress/` + `spec.md`.
- `progress/session-027.md`, `session-025.md` (L1): ZIP note flipped to `(closed: ms-8-2)` at re-carry; older `[ms-6-2, re-carried]` copies flipped to `(closed: superseded by session-028)`.

**Nested docs-site** (`git -C docs-site commit`):
- `.gitignore` (M1): Added `*.log`, `logs/`, `.env.*` (with `!.env.example`), `*.local`, `dist-ssr/`, `test-results/`, `.vscode/`, `.idea/`, `*.sw?`. All 12 ignore probes now verified via `check-ignore --no-index`.
- `.nvmrc` (L3, new): `v24.9.0` (copied from root), and `netlify.toml` comment reworded to point at repo root.
- `RECIPE.md`, `src/assets/screenshots/manifest.yaml` (L5): One-line note added — "Repo root = monorepo working-tree root; recapture runs from the monorepo (WP Docker stack, commands.json)."

**Nested marketing-site** (`git -C marketing-site commit`):
- `.gitignore` (M1): Same ignore rules as docs-site, all 12 probes verified.
- `.nvmrc` (L3, new): `v24.9.0`, `netlify.toml` comment updated.
- `scripts/build-kit-zip.mjs` (L2): Rewrote `zipStagingDir` for deterministic output: staged files stamped with fixed epoch `2026-01-01T00:00:00Z`, permissions normalised (dirs 0755, files 0755 or 0644), entries byte-sorted, `zip -X` to drop extra fields, subprocess runs with `TZ=UTC`. Three regenerations verified byte-identical (`df02a50c…`). L2 scenario (theme mtime touch, no content change) now regenerates with unchanged bytes and leaves `git status` clean.
- `public/downloads/starterkit-kit.zip` (L2, regenerated): New sha256 `df02a50c99920ea5c67be6714f596e68e13ab2aba2d83a55b6ca882dd6debfb7`; content verified identical to pre-fix ZIP (163 entries, README byte-equal to `kit/README.md`).
- `src/styles/global.css` (L7): Dropped stale docs-site contrast; added token refresh procedure line ("re-run `npm run generate:tokens` in the monorepo and re-copy").

### Validation

All gates are green after remediation:

| Gate | Result |
|---|---|
| Root `type-check` | exit 0 |
| Root `lint` | **exit 0** (was exit 1 with H1; now clean) |
| Root `test` | exit 0: 135 files, 2123/2123 (5 nested test files removed from count) |
| Root `build` | exit 0 |
| `docs-type-check` / `docs-build` / `docs-test` / `docs-check-field-reference` | 0 / 0 / 0 / 0 |
| `marketing-type-check` / `marketing-build` / `marketing-test` | 0 / 0 / 0 |
| Root `.ignore` visibility | `rg -l check-field-reference .` and `rg -l isThemeSourceReachable .` both hit (were 0 files before) |
| Isolated docs-site (`mktemp -d`, `npm ci`) | type-check 0, build 0, test 0, check:field-reference 0 |
| Isolated marketing-site (`mktemp -d`, `npm ci`) | type-check 0, build 0, test 0; ZIP `df02a50c…` matches committed |
| L2 mtime-touch scenario | Marketing-build regenerated ZIP byte-identically; `git status` clean |
| Copy fidelity (A4) | All three `diff`s empty: docs-site token, docs-site schema, marketing-site token |
| Secrets sweep | None found |

### Deferrals

Only one finding deferred (human-approved):

- **L4** (nested repos only copy of post-`062f57b8` state): Create remotes and push is human action, deferred to the live-wiring follow-up spec. No code change. Risk acknowledged: nested repos are the only backup of post-extraction site state until remotes exist. README now documents this.

### Coordination Notes

All coordination notes swept from `progress/` and `spec.md` with current disposition:

- `[ms-6-1 → ms-8-2]` ZIP note: `(closed: ms-8-2)` at origin and re-carry (L1a fixed).
- `[ms-8-1 → ms-8-2]` root netlify: `(closed: ms-8-2)` at origin.
- `[ms-8-2 → live-wiring follow-up spec]`: `(open)` in session-028, overlaps `[ms-7-2]`, will merge at closure.
- `[ms-7-1]` A5 live key: `(open)` in session-028, body restored to verbatim (L1b fixed).
- `[ms-7-2]` live Netlify and domain: `(open)` in session-028, body restored to verbatim (L1b fixed).
- `[ms-6-2, re-carried → plugin-directory-submission]` kit README URL: `(open)` in session-028 (owner corrected to `plugin-directory-submission`); inbound pointer recorded in that spec (M3 fixed); older copies in session-025/027 flipped to `(closed: superseded by session-028)` (L1c fixed).

**L6 coordination note** (per review prescription, emitted here):

COORDINATION-NOTE (closed: go-live phase-4-review, from ms-8-review): [ms-8-review → live-wiring follow-up spec] docs-site astro.config has no site; sitemap skipped until the docs domain is set (closed by go-live gl-3-3 and confirmed at go-live phase-4-review L5: `docs-site/astro.config.mjs` sets `site: 'https://docs.sectioneditorkit.com'`, and the docs build emits `sitemap-index.xml`)

### Lessons Applied

Review-fix applied and documented the following lessons:

- **New lesson `nested-repo-extraction-inheritance-breaks`** (weight 2, `platform`): Extracting a directory into a nested git repo breaks three inheritance kinds: ignore rules (checked via `check-ignore --no-index` probe list), root toolchain traversal (ESLint/Vitest do not read `.gitignore`), and root search visibility (explicit path, from inside site, or root `.ignore` negation).
- **`agent-git-discipline`** (sharpened): Added fenced-rehearsal-exception counter-example — write-capable git allowed only inside `mktemp -d` with `realpath` assertion, `git -C` on every call, `--show-toplevel` before commit. Cites ms-8-2 (three agents, zero breaches).
- **`schema-generation-invariant`** (sharpened): Added cross-repo copy facet — bring in by `cp`, prove by `diff`, keep provenance label on canonical source, document refresh procedure. Cites ms-1-2 and ms-8-1.
- **`netlify-root-toml-base-relative-publish`** (updated): Added extraction counter-case — toml moves to extracted repo root with no `base`; ms-8-2 retired the origin case. Kept at weight 1.

### Template Catalogue Updates

Five recommendations were applied:

1. **Isolated Sub-Package profile** (`evaluator/prompt.md`, `generator/general.md`): Replaced "root suites do not traverse" premise with verified precondition — mark root `lint`/`test` N/A only after `rg -n '<sub-package>' eslint.config.* vite.config.*` confirms both exclusions; otherwise run and treat red as FAIL. Trap noted: ESLint flat config and Vitest include globs do not read `.gitignore`.
2. **Irreversible-operation pattern** (`composition-diagram.md`): Recorded prepare → rehearse → gate → execute → verify shape with single-call rehearsal script, lettered runbook, independent evaluator re-run, `type: human` `execute|abort` gate, read-only verifier. Mandatory checks: ignore-rule-coverage via `check-ignore --no-index` probe list, pre-dispatch gate announcement with auto-mode per-command-approval note.
3. **Search-Tool Discipline** (`review/phase-review.md`, `evaluator/prompt.md`): Added bullet for gitignored nested repos — invisible to root `rg`/Grep unless root `.ignore` re-includes them; search with explicit path, from inside site, or `git -C <site> ls-files`, with positive control; `rg` with no path hangs on non-TTY stdin (pass `.`).
4. **Shell (zsh) hazards** (`generator/general.md` under How to Work): Logfile-redirect plus `$?` exit-code capture (mirrors evaluator); no bare `=====` separators in `;` chains (use `echo '--- label'`); scratch paths do not survive across calls (keep in one call or persist to scratchpad file).
5. **Coordination-note register** (`documentation/deviation.md` Step 3b): Flip **every** `(open)` copy on close across `progress/`, origin and re-carries; use `(closed: superseded by session-NNN)` for superseded; authoritative register is `progress/` + `spec.md`, handoff copies excluded. Phase-review sweep narrowed to `progress/` + `spec.md`.

### Diagrams

None associated with this phase (`diagrams: []` in task index). The topology diagram was dropped per human decision; the L3 README section replaces it.

### Next Action

All remediation applied; phase 8 is now clean. No re-review is needed — fixes are small, individually verified, and monorepo + nested gates are all green. Next task is `ms-review-full` (full-spec review), which will gate the remaining phases and coordinate any cross-phase findings.

---
