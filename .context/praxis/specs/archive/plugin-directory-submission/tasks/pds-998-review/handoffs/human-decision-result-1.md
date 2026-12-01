# Human Decision — pds-998-review (iteration 1)

Recorded by the orchestrator from the main-thread gate transcript, 2026-10-13. Review report: `handoffs/review-result-1.md` (= `reviews/phase-998-review.md`).

Appendix B was not `PENDING-MAIN-THREAD` (agent-browser ran in the review subagent; both screens PASS), so no main-thread browser runbook was run. All three decisions were presented together as Decision 1's surface plus the Section 2 and Section 3 summaries; the maker replied verbatim:

> code fix all
> lessons and templates approve

## Decision 1: REQUEST_CHANGES — fix all

"Fix all" = every numbered item in Section 1, including Low:

| Finding | Disposition |
|---|---|
| M1 root `.gitignore` and `.ignore` filter Tailwind's `@source` walk but are not in `SOURCE_STATUS_PATHS` | **Fix** per report M1: add both to `SOURCE_STATUS_PATHS` with a doc-comment reason; restate the list in the `package-free.mjs` header Isolation paragraph; one sentence in the `src/index.css` source comment; `notes.package-free` in `commands.json`; extend the path list in `scripts/package-free.test.ts`; update `release-pipeline.md` (`SNAPSTART`, "Fail closed" key point, residual sentence). |
| M2 pds-final prompts lack the phases-table every-row rule (planned) | **Fix** per report M2: generator prompt sets every row to `complete` or `superseded (<successor>)` (rows 1-5 `complete`, row 6 `superseded (go-live)`, row 998 `complete`); evaluator prompt checks no row reads `pending`; one line in `tasks/pds-final/handoffs/task-creation-result.md` recording the amendment and origin. `.context`-only; no re-review owed. |
| L1 discoverable-but-absent root config files can be watched via git pathspecs | **Fix** per report L1: add `vite.config.*` (replacing or alongside `vite.config.ts`), `postcss.config.*`, `.postcssrc*`; split the Vitest "names only paths that exist" case so glob pathspecs are exempt (e.g. a separate frozen `DISCOVERABLE_CONFIG_PATHSPECS` with its own lock); update doc comment, `notes.package-free` and the diagram residual sentence. Lands with M1 under the same re-proof. |

### Phase-998 sign-off points

The maker's reply did not address the sign-off points individually. Recorded as follows (the orchestrator flags this interpretation to the maker in its gate summary):

1. **Closing release baseline:** no objection raised. The reviewer's baseline (`2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552` at `3db284bf3a63a06e6676da56c6ba22fdeef0665b`) stands, superseded by review-fix's option-(a) re-run value, which is authoritative (expected identical; a moved sha with no shipped-byte change is itself a finding).
2. **`[pds-998-1 → pds-998-review]` residuals:** "fix all" → M1 and L1 are fixed. The module-graph half of residual (2) (a gitignored file imported by tracked code; none exists) is accepted as a documented residual per the reviewer's recommendation. Review-fix flips the token to `(closed: phase-998-review)`, body verbatim.
3. **Readiness for spec closure:** no further work named. `pds-final` may run once review-fix lands M2 and the option-(a) full closure re-proof is green.
4. **Environment (information):** free dev site TLS certificate expired 2026-10-13 07:47 UTC; maker to renew. No spec change.

### Gates review-fix must run

M1/L1 edit `scripts/package-free.mjs`, `scripts/package-free.test.ts` and the `src/index.css` comment, so review-fix runs the **option-(a) full closure re-proof** (Appendix A steps 1-12, strictly sequential, with in-container Plugin Check teardown checks) and restates the free ZIP sha256. Any red is in scope (lesson `test-failures-never-out-of-scope`).

## Decision 2: Lessons — approve all

1. Sharpen `build-input-set-is-what-the-toolchain-reads` (weight stays 4) with facets (a) environment (`VITE_*` process env + `envDir: false` + key-only fail-closed guard), (b) ignore files still filter a pinned `@source` walk, (c) absent paths are watchable via git pathspecs; record pds-998-1 under Validation as a successful application — Approve.
2. `verify-framework-specifics-against-installed-source`: no change — Approve.
3. No new lessons — Approve.

## Decision 3: Template catalogue — approve all four Specific Recommendations

1. `node-build-script.md` § Enumerate the Build's Real Input Set: (i) run-time random probe with `rg -uu -F -l` absence check and positive control; (ii) `VITE_*` process-env inputs with `envDir: false` + key-only guard; (iii) ignore files remain inputs after `source(none)`, and absent pathspecs are watchable; (iv) selector-diff mechanics — Approve.
2. `evaluator/prompt.md` § Build Invariants: "Negative control for determinism and input-set fixes (diagnostic swap)" — Approve.
3. `shared/shell-hazards.md`: hazard 8, every `rg` flag before `--` — Approve.
4. `create-next-tasks/SKILL.md` § Step R1: round-1 fact table includes every negative tool-behaviour claim with a probe command — Approve.
