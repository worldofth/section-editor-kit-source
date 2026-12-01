# Review Result — ffr-1-review (Phase 1: Astro Playground Foundation)

- **Spec:** frontend-flow-restructure
- **Phase:** 1 (Astro Playground Foundation) — the spec's explicit **go/no-go gate**
- **Tasks reviewed:** ffr-1-1, ffr-1-2, ffr-1-3, ffr-1-4
- **Report:** `.context/praxis/specs/frontend-flow-restructure/reviews/phase-1-review.md` (first review — no prior report; not a re-review)
- **Recommendation:** **APPROVE** (Appendix A verdict: **GO**)

## Go/No-Go Verdict (Appendix A)

**GO.** The visual gate survives Astro's build-then-serve model at low, mechanical rework cost. Evidence independently reproduced this review (fresh `npm run design:build` + `astro preview` + live `agent-browser`/gate-script runs):

- **Determinism byte-identity:** two fresh screenshots `md5 = 19daed96b31056bf1a933463ea338439`, byte-identical AND matching session-001's recorded hash cross-session.
- **Token layer at first paint:** button bg `rgb(72,100,85)` = `#486455` = `--sek-color-primary`; zero `<script>` tags in built HTML.
- **Live floor run:** 8-element findings array, no temp leaks.
- **Live motion runs:** placeholder → well-formed manifest, dot-siblings under `dist/` written+cleaned; animated probe → `longestDurationMs: 1000` (determinism-escape proven).
- **Four motion risk surfaces:** all resolved and live-evidenced (`urlToLocalPath`→`dist`; dot-siblings served; `?direct` removed / `text/css`; `rel`-anchored stylesheet match + `DETERMINISM_RULE_RE` match).
- **Residual risks:** `optimize:false` determinism dependency (GUARDED by `design-motion.test.ts` `beforeAll` build + freshly-BUILT drift proof); probabilistic finite-animation capture (disclosed); unstyled nav shell (L2); A1 not yet closed in spec.md (M1).

No stop-and-rethink signal. Phase 2 may begin on APPROVE.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests (scripts/) | PASS | 68/68 (nav 14, floor 3, motion 26, generators/lint-config 25) |
| Tests (full) | PASS | 135 files / 2123/2123 |
| Build (plugin) | PASS | `npm run build` exit 0 |
| Build (Astro) | PASS | `npm run design:build` exit 0; expected `dist/` tree emitted |

## Section 1 — Code Findings

- **Critical:** none
- **High:** none
- **Medium — M1:** `spec.md` AVL row A1 still reads `Pending`; the GO verdict is the aggregate evidence that closes it to **Confirmed**. Routed to the **documentation step** (APPROVE skips review-fix; the ffr-1-review documentation prompt already scopes the A1-closure edit). Small `spec.md` edit, not a code change.
- **Low — L1:** inline `COORDINATION-NOTE (open, ffr-1-2)` marker at `scripts/generate-playground-nav.mjs:8` uses a non-canonical form a `rg 'COORDINATION-NOTE \(open\)'` source sweep misses (register copies use the canonical form, so the note is not lost). Normalize to `COORDINATION-NOTE (open): [ffr-1-2] …`.
- **Low — L2:** generated nav shell `dist/index.html` is unstyled (deliberate, pre-approved deviation — Astro's hashed CSS has no stable path); functional; forward-routed to Phase 7/8 to decide on a styled shell.

## Section 2 — Lesson Recommendations

- **New lesson (emerging; suggested weight 2, or 1 for single-instance):** "migration-deletes-a-fixture creates an implicit ordering edge among sibling tasks sharing a full-suite validation gate." Evidence: ffr-1-1's migration deleted `playground/website/home/variant-a.html`, reddening `design-motion.test.ts` at HEAD; ffr-1-2 and ffr-1-4 both depend only on ffr-1-1 (parallel-eligible) but ffr-1-2's validations run the full `scripts/` suite, so ffr-1-4 (the test's owner) became an implicit predecessor of ffr-1-2's PASS. The human resequenced ffr-1-4 ahead to clear it. Preventive complement to `out-of-scope-validation` + `test-failures-never-out-of-scope` (both weight 5, both correctly applied here). This is the resequencing-event process finding the review prompt asked to assess — **yes, worth a lesson.**
- **Optional summary enrichment (low, skip-eligible):** `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) — note the discipline generalizes to any recursive-descent tree consumer (ffr-1-2's filesystem nav scanner), not only React/PHP section descents. No weight change.
- No deprecations or merges.

## Section 3 — Template Catalogue Recommendations

- **Rec 1 (medium):** add a "canonical-file rework against an emergent predecessor handoff" generator profile to `templates/generator/general.md` (or a sibling file) — codify the 4/4 recurring customisation cluster (empty `context[]`, runtime-read list, Predecessor-Output section, `documentation/deviation.md`, validations widened to `[type-check, lint, test]`).
- **Rec 2 (medium):** add a named "bespoke runtime-integration check" step to `templates/evaluator/prompt.md` with a documented Read-verify fallback — the load-bearing acceptance signal for served-output/browser tasks that the unit suite structurally cannot reach (ffr-1-1..1-4 all used it).

## Coordination-Note Disposition

- `COORDINATION-NOTE (open)` for `.frameworks/frontend/routes/init/SKILL.md` — **re-carried explicitly (option c)**, Phase 7 / ffr-7-1 owns the DRIFT-GUARD mirror lockstep. Two register copies (session-001 ffr-1-1 infra migration; session-003 ffr-1-2 nav rework), both correctly deferred, neither falsely closed. The inline-marker format nit is L1 (does not affect the deferral).

## Assumption Validation Log Disposition

- **A1** → should close to **Confirmed** (M1). This review's go/no-go GO is the authoritative closure moment; the aggregate ffr-1-1..1-4 evidence plus this review's independent live reproduction substantiate it. Action owned by the documentation step.
- **A2–A6** → unchanged (`Pending`); no Phase-1 evidence bears on them.

## Routing for the Human-Decision Gate

- **Decision 1 (Code + Astro Go/No-Go):** present GO + APPROVE; findings = 0 Critical, 0 High, 1 Medium (M1, review/documentation-owned), 2 Low (L1, L2). Recommended reply: `APPROVE` (GO), optionally deferring L1/L2.
- **Decision 2 (Lessons):** one new-lesson recommendation + one optional summary enrichment.
- **Decision 3 (Template Catalogue):** two medium recommendations (Rec 1, Rec 2).

## Re-Review

Not recommended on APPROVE. (Would only apply if the human chose REQUEST_CHANGES with non-trivial remediation.)
