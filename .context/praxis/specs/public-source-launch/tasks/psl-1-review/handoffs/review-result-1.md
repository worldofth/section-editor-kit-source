# Review result 1: psl-1-review (Phase 1: Source split)

**Report:** `.context/praxis/specs/public-source-launch/reviews/phase-1-review.md` (first review; no prior report).

**Recommendation: REQUEST_CHANGES (review-fix: 7 items, ~small).** There are no Critical or High findings. The code side of Phase 1 is sound: every gate is green with matching counts and hashes, the free-only proof passes, and the browser round trips hold on both sites. The numbered items are decisions and records.

## Gates re-run (all exit 0, sequential)

| Gate | Result |
|---|---|
| type-check, lint | exit 0 |
| `npm run test -- --run` | 133 files, 2396 tests |
| type-check:pro | exit 0 |
| `test:pro -- --run` | 17 files, 163 tests |
| check:free-source | 277 files, 0 hits |
| lint:config:field-types | 38 + 1 files |
| check:docs-links | up to date |
| build:free | `main-DlaXrt3o.js` |
| build:premium | `main-8zTo6zdq.js`, one `vendor-react` chunk |
| make test | free 872 tests / 8280 assertions / 1 skip; Pro 342 / 1736 |
| make check-pot | both `.pot` files up to date |
| release:free | sha256 `fb363857…`, no BYPASSED |
| release:pro | sha256 `f118f6a3…`, no BYPASSED |
| Playwright premium | 33 passed |
| Playwright free | 25 passed, 2 designed skips |

Every count and hash equals the evaluators' records, and `git status` was unchanged across the run.

## Spec ACs

- **AC 1 MET.** The scratch proof passed 8/8 commands. A 99-token sweep of the scratch free dist found 0 hits; the positive control hit 10 Pro dist files.
- **AC 2 MET.** Pro suites green. In the browser on premium:
  - the "Add a section" flow and insertion at position 2 both saved, read back and reloaded identical;
  - the Global Sections tab is absent on the config editor and on Pro's global edit page, and absent without `global.yaml`;
  - all four islands mount and fetch;
  - live preview renders the sections in saved order.

  On free: no Global Sections tab, a Hero round-trips, and a seeded `__global_wrapper__` stays a preserved `lostValues` stub through save, reload and a second byte-identical save.

## Findings

- **M1.** psl-1-5 D1's schema consequence is undecided, and the docs-site schema copy breaks its "byte-identical" contract.
  - Default fix: accept the free-schema loss.
  - Add the docs-site copy refresh to psl-5-1 in the plan.
  - Flip `session-006:114` (and the older copy `session-005:126`) and emit a note to psl-5-1.
- **M2.** P3 is incomplete. `test:pro`, `type-check:pro` and `build:premium` (and the Pro package/release scripts) fail with raw errors in a free-only checkout. `notes.free-only-checkout` claims every Pro-dependent step logs one skip line.
  - Fix: a free-side `scripts/if-pro.mjs` guard (skip with exit 0 for test and type-check, exit 2 for build and release), with tests, and a note correction.
- **M3.** A1's Outcome overstates its evidence: psl-1-5 D1 was caught by free's freshness test, not by a Pro suite. Name it in the `spec.md:92` cell; the reviewer recommends `Refined`.
- **L1.** Mermaid renders for the four edited diagrams were never run. The main thread runs them, then flips notes `session-006:112` and `:113` and the older copies.
- **L2.** `overall-architecture.md` still draws the ComponentCard Usage button gated on `isPremiumActive` (`:97-98`, `:228`, `:262`) and keeps a FeatureFlagsProvider TODO (`:45`). `field-type-addition-surface.md` still says the `vite.config.ts` define block (`:47`, `:150`).
- **L3.** Stale "premium" wording in free comments: `AdminPages.php:918-922`, `Strings.php:255`, `useRegisteredShortcodes.ts:4-5`, `src/main.tsx:4-6`.
- **L4.** `session-003.md:84` and `:96` say `_sekeditor_data` (the key is `_sek_data`), and `:100` overclaims A1.

## Notes dispositioned (newest copies in session-006)

| Note | Disposition |
|---|---|
| `:111` → psl-4-2 (free-only-stack e2e) | re-carry; owner sign-off |
| `:112`, `:113` (diagram renders) | routed as L1 |
| `:114` (schema D1) | routed as M1 |
| `:115` (evaluator template) | routed through Section 3 Rec 1 |
| `:116` → psl-4-1 | re-carry |

Older copies: `session-004:146`, `session-005:123`, `:124`, `:126`, `:127`. The deviation budget reconciles: current 3, sanctioned 2.

## Sign-off points

- **A1:** the reviewer recommends `Refined`.
- **Free-only-stack e2e:** confirm psl-4-2 as the owner. Its task creation must add the run.
- **Phase 2 readiness:** no Phase 1.5 is needed. Land review-fix before psl-2-1 is dispatched.

## Section 2 (lessons)

- Amend `wp-cross-plugin-hook-contract` to 4/5/10/20, add the hand-fired-action facet and the editor-data filter facet. The exact summary text is in the report.
- Add a behaviour-premise sub-pattern to `spec-assumption-verification`.
- Add an evidence-backed exclusion facet to `detector-must-not-contain-its-own-token`.
- Add a type-move facet to `schema-generation-invariant`.
- Raise `one-mutant-per-asserted-attribute` from 4 to 5.
- No new module-load-registration lesson.

## Section 3 (templates), 8 recommendations

| Rec | Priority | Target | Change |
|---|---|---|---|
| 1 | high | `evaluator/prompt.md` | fix the Bundle Freshness note and the Build Invariants paths (`grep` → `rg`) |
| 2 | medium | create-next-tasks Step R1 item 7 | add behaviour premises as a fact-table class |
| 3 | medium | `documentation/standard.md` | ranged-read hint for `deviation.md` |
| 4 | medium | `generator/refactor.md` | schema consumers of a moved type |
| 5 | medium | documentation Step 4 | sweep diagrams for deleted identifiers |
| 6 | medium | `commands.json` | agent-browser hang recipe |
| 7 | low | `commands.json` | global-section seed recipe |
| 8 | low | composition-diagram | three-outcome example with a `react-component` backbone |

## Side effects and evidence

- **Premium site:** the theme was switched to `sage` and restored to `starterkit` (`isAccessible` 200, themes clean). Test pages 783 and 785 were created and deleted.
- **Free site:** test pages 442 and 444 were created and deleted.
- **Not committed (the orchestrator commits):**
  - the report;
  - screenshots `tasks/psl-1-review/handoffs/screenshots/review-01…11*.png`;
  - readbacks `tasks/psl-1-review/handoffs/review-readback-*.json`.
- **Scratch:** `/tmp/tmp.ugeZEtzeUu` (logs). The scratch repo copy inside it was removed.
