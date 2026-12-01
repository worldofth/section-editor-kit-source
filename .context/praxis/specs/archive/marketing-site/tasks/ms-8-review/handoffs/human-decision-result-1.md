# Human Decision Result — ms-8-review (Phase 8)

Recorded by the orchestrator from the main-thread decision gate.

Human's words (verbatim):

> code: fix all
> lessons and templates approve

## Decision 1: Code Findings
**Verdict: REQUEST_CHANGES — fix all**

"Fix all" = every code finding at every severity is in scope for review-fix (full text in `.context/praxis/specs/marketing-site/reviews/phase-8-review.md` § Section 1):

- **H1** — root `npm run lint` red (6 errors in `marketing-site/src/lib/analytics/posthog-snippet.ts`); root ESLint + Vitest traverse both nested repos. Fix in monorepo: add `'docs-site/**'`, `'marketing-site/**'` to `eslint.config.js` `globalIgnores` and `vite.config.ts` `test.exclude`; re-run root `lint` + `test` green. Do NOT edit the vendored snippet.
- **M1** — nested repos lost root ignore-rule coverage (`.env.*`, `*.local`, `*.log`, `logs/`, `.vscode/`, `.idea/`, `*.sw?`, `test-results/`, `dist-ssr/`). Fix: add to both nested `.gitignore`s (one commit per nested repo); re-run the `check-ignore --no-index` probe list; correct session-028 Deviation 7 wording ("inherited") in `progress/session-028.md` and `tasks/index.yaml`.
- **M2** — A4 still Pending. Flip to the terminal state chosen below (Confirmed).
- **M3** — add an inbound coordination entry for the `[ms-6-2]` kit-README wp.org URL swap to `plugin-directory-submission/spec.md` (file, placeholder URL, three-step multi-repo regeneration procedure, origin tag); annotate session-028's note with the pointer (note stays `(open)`).
- **L1** — (a) flip `session-027.md:26` ZIP note to `(closed: ms-8-2)`; (b) restore verbatim bodies of re-carried `[ms-7-1]`/`[ms-7-2]`; (c) annotate/flip older `[ms-6-2, re-carried]` copies (`session-025.md:85`, `session-027.md:32`) as superseded by session-028; (d) reconcile Deviation 3 `budget_counted` (index `false`, +2 consistent pair).
- **L2** — make the starter-kit ZIP byte-deterministic (normalise staged mtimes, `zip -X`, optionally content-hash freshness) in nested marketing-site `scripts/build-kit-zip.mjs`; regenerate the ZIP from the monorepo working tree and commit it in the nested repo.
- **L3** — monorepo `README.md` "Nested repos" paragraph (topology, how to obtain, root `docs:*`/`commands.json` site-token dependency, token/schema/ZIP refresh procedures); add `.nvmrc` (`v24.9.0`) to each nested repo (or reword toml comment).
- **L4** — remotes: human action; deferral confirmed (see sign-offs). No code change.
- **L5** — docs-site `RECIPE.md` + `src/assets/screenshots/manifest.yaml`: one-line "repo root = monorepo working-tree root; recapture runs from the monorepo" note.
- **L6** — emit `COORDINATION-NOTE (open): [ms-8-review → live-wiring follow-up spec] docs-site astro.config has no site; sitemap skipped until the docs domain is set` in this review's documentation session.
- **L7** — marketing-site `src/styles/global.css:10-13`: drop the stale docs-site contrast, add the token refresh procedure line.

Appendix A (self-containment & extraction) verdict: **MET** (both criteria).

### Sign-offs (reviewer proposals accepted; human did not amend them)
- **A4 terminal state: Confirmed**, with silent copy drift accepted as a known limitation (no automatic drift detector; optional `check:site-copies` follow-up not required).
- **Tooling visibility: (1)+(2)+(3)** — Search-Tool Discipline bullet in review + evaluator templates; new lesson `nested-repo-extraction-inheritance-breaks`; tracked root `.ignore` with `!/docs-site/` and `!/marketing-site/` (verify root `rg -l check-field-reference` and `rg -l isThemeSourceReachable` now hit, and nested `node_modules`/`dist` stay excluded). Option (3) was the orchestrator's stated recommendation at the gate; the human's "fix all" with no amendment is recorded as accepting it.
- **Live deploy and remotes: stays deferred** to the live-wiring follow-up spec (L4 risk acknowledged: nested repos are the only copy of post-`062f57b8` site state until remotes exist).
- **Topology diagram: dropped**, replaced by the L3 README paragraph.

## Decision 2: Lessons
**Approve all** (Section 2 Suggested Actions), applied inline by review-fix:
1. New lesson `nested-repo-extraction-inheritance-breaks` (weight 2, `platform`) — ignore rules, root toolchain traversal, root search visibility.
2. Sharpen `agent-git-discipline` — fenced rehearsal exception counter-example (ms-8-2).
3. Sharpen `schema-generation-invariant` — cross-repo copy facet (ms-1-2, ms-8-1).
4. Update `netlify-root-toml-base-relative-publish` — extraction counter-case (or deprecate if no sub-directory Netlify deploy remains; reviewer's call recorded in review-fix result).

## Decision 3: Template Catalogue
**Approve all** (Section 3 Specific Recommendations 1–5), applied inline by review-fix:
1. (high) Isolated Sub-Package profile: replace "root suites do not traverse" premise with a verified exclusion precondition (evaluator `prompt.md` + generator `general.md`).
2. (medium) Record the "prepare → rehearse → gate → execute → verify" irreversible-operation pattern in `templates/composition-diagram.md`, including the ignore-rule-coverage parity check and pre-dispatch gate announcement (with auto-mode per-command-approval note).
3. (medium) Search-Tool Discipline bullet for gitignored nested repos (phase-review + evaluator templates) — paired with the root `.ignore` above.
4. (low) Shell (zsh) hazards subsection in `templates/generator/general.md`.
5. (low) `templates/documentation/deviation.md` Step 3b: flip every `(open)` copy on close; handoff copies are historical; narrow sweep to `progress/` + `spec.md`.

## Commit routing (three repos)
- Monorepo (review commit): H1, M2, M3, L1, L3 README, L6, root `.ignore`, lessons, templates, `.context/` bookkeeping.
- Nested marketing-site (`git -C marketing-site commit`): M1, L2 (+ regenerated ZIP), L3 `.nvmrc`/comment, L7.
- Nested docs-site (`git -C docs-site commit`): M1, L3 `.nvmrc`/comment, L5.
- Never `git add -f` a site path in the monorepo. Never push.

## Routing
- Decision 1 REQUEST_CHANGES → review-fix runs (fix all + sign-offs).
- Decisions 2 and 3 → review-fix applies all approved lesson and template edits inline.
- Documentation runs afterward to record the outcome and close the review task.
