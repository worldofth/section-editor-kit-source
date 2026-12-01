# Session 021 — ffr-7-review Review-Fix & Documentation

**Task:** ffr-7-review — Phase 7 review — init route rework

**Timestamp:** 2026-08-19T15:30:00Z

**Status:** passed (review-fix + documentation steps completed)

## Summary

Phase 7 review evaluated the ffr-7-1 implementation (the init route rework to the Astro/altitude substrate and drift-guard mirrors) with an independent APPROVE verdict. The review identified two Low findings (L1 genericisation policy inconsistency in mirror comments; L2 stale `tsconfig.node.json` include entry). The human decision gate invoked REQUEST_CHANGES / fix-all, authorizing both Low findings for remediation plus approval of two lesson/template recommendations. Review-fix executed the authorized changes in a single wave: L1 unified adopter-facing mirror comments across all mirrors via lockstep real-source edits, L2 removed the stale include entry, bumped the lesson weight (`inline-embedded-infra-copy-drifts-without-a-seed-directory` 2→3), and applied two template-catalogue recommendations to the phase-7 generator anchors. All validation gates re-passed (type-check exit 0, tests 68/68 green). The phase is now complete and ready for closure.

## Review Verdict & Findings Summary

**Review Verdict:** APPROVE (with REQUEST_CHANGES on two Low findings)

**Findings by Severity:**
- Critical: 0
- High: 0
- Medium: 0
- Low: 2 (both remediated)

**Appendix A Mirror-Parity Verdict:** All seven inline mirrors extracted and independently diffed against their real committed sources — every functional body byte-identical. Permitted divergences (drift-guard headers, nav coordination-note blocks, grandfathered CSS comment tokens-path genericisation) confirmed. No functional divergence exists. No High finding.

**Drift-Guard Reciprocity:** All three previously-guardless real files (`astro.config.mjs`, `PlaceholderCard.astro`, `.gitignore`) gained reciprocal guards. `PlaceholderCard.astro`'s guard sits inside the `---` frontmatter fence as a `//` comment (substrate-correct). Deletion of `playground/vite.config.ts` confirmed via `git rm`. All real-file touches are comment/deletion only — zero executable-logic hunks landed.

**Coordination-Note Closures:** Both `(open)` markers in `scripts/generate-playground-nav.mjs` now `(closed: ffr-7-1 …)` with faithful origin tags (`[ffr-1-2]`, `[ffr-7-1]`). Zero live open markers anywhere in real source. Carry-Forward Integrity Check passed.

**Assumption Validation Log Audit:** Spec's AVL carries six rows (A1–A6), all closed in earlier phases. A5 remains Pending (Phase 8). **Phase 7 disposition: No AVL row closes this phase.** The altitude collection-folder scaffold instantiates altitude vocabulary already validated at A4 (Phase 3 closure). No new evidence affects any A1–A6 validation pathway.

## Code Fixes (Review-Fix Wave 1)

### L1 — Uniform Adopter-Facing Mirror-Comment Genericisation Policy

**Policy:** Genericise all spec-internal provenance refs (`ffr-*` task IDs, `research §N`, spec name `frontend-flow-restructure`) out of every adopter-facing mirror comment, in lockstep across each SKILL inline mirror AND its real committed source, preserving mirror-parity byte contract.

**Files 1 & 2 (`.astro` placeholder, `PlaceholderCard.astro`):** Already genericised per initial mirror authoring — no change needed.

**File 3 — `playground/astro.config.mjs` + SKILL mirror (File 3 of 7):**
Five comment edits, identical both sides (byte-for-byte):
- Lines 11–16: Dropped `(frontend-flow-restructure Phase 1, ffr-1-1)` and `(playground/vite.config.ts, deleted in ffr-7-1)` provenance → "Astro build-then-serve config. Replaces the retired plain-Vite dev server with…"
- Line 29: `belongs to ffr-1-3/ffr-1-4, not this task.` → `belongs to the gate scripts themselves, not this config.`
- Line 37: `Static-subset fence (composition-format research §1):` → `Static-subset fence:`
- Line 52: `(that is ffr-1-3/ffr-1-4's concern).` → `(that concern belongs to the gate scripts).`
- Line 72: `regex-matchable (research §2 PRESERVE-list).` → `regex-matchable.`

**File 6 — `scripts/generate-playground-nav.mjs` + SKILL mirror (File 6 of 7):**
Five comment/template-literal edits, identical both sides. Two of them (inside `renderIndexHtml` template literal) are emitted HTML comment — functional output, parity-checked:
- Line 34: `output tree (ffr-1-1's build-then-serve model — see` → `output tree (the Astro build-then-serve model — see`
- Line 45: `Altitude nesting: the frontend-flow-restructure promotes altitude` → `Altitude nesting: this playground model promotes altitude`
- Line 68: `See the ffr-1-1 handoff's built-output contract table:` → `The built-output contract:`
- Line 203 (emitted HTML comment): `(ffr-1-1's Astro build-then-serve output; NOT the .astro source).` → `(the Astro build-then-serve output; NOT the .astro source).`
- Line 205 (emitted HTML comment): `Deviation (see the ffr-1-2 generator handoff): no stylesheet is linked` → `Deviation: no stylesheet is linked`

Remaining `ffr-*` refs (lines 8–28, all inside `COORDINATION-NOTE` blocks) intentionally left verbatim per spec-internal register exception.

**Re-verified mirror-parity (extract-and-diff):**
```
File 3: diff <(sed -n '/^import { defineConfig }/,$p' astro.config.mjs) <(…SKILL File 3…) → IDENTICAL
File 6: diff <(sed -n '/^\/\/ Generates the playground/,$p' nav.mjs) <(…SKILL File 6…) → IDENTICAL
```

Both functional bodies now byte-identical between mirror and real source. L1 resolved to single uniform policy across all mirrors.

### L2 — Stale tsconfig Include Entry

**Change:** `tsconfig.node.json:26` — removed the `"playground/vite.config.ts"` element from the `include` array.

```diff
- "include": ["vite.config.ts", "scripts/*.test.ts", "scripts/impeccable.d.ts", "vite-plugins/**/*.ts", "playground/vite.config.ts"],
+ "include": ["vite.config.ts", "scripts/*.test.ts", "scripts/impeccable.d.ts", "vite-plugins/**/*.ts"],
```

## Validation Gates (Re-run post-fixes)

| Gate | Command | Result |
|---|---|---|
| Type-check | `npm run type-check` | **exit 0** |
| Scripts tests | `npm run test -- scripts/` | **exit 0 — 68/68 passing** |

The nav-generator test does not assert on the emitted HTML-comment text, so genericising the template-literal comment is regression-free — confirmed green.

## Metadata Edits (Review-Fix Authorizations)

### Decision 2 — Lesson Weight Bump (Approved)

`.context/praxis/lessons/index.yaml`:
- `inline-embedded-infra-copy-drifts-without-a-seed-directory`: `weight: 2` → `weight: 3`
- Rationale: Load-bearing spine of Phase 7; sole determinant of phase acceptance gate (mirror-parity audit); actively caught real would-be drift at post-hoc diff time.

`.context/praxis/lessons/inline-embedded-infra-copy-drifts-without-a-seed-directory.md`:
- Updated Validation section to record two instances (fr-3-review M1 origin + frontend-flow-restructure Phase 7 as second instance) and note promotion to weight 3 (ffr-7-review, human-approved).

### Decision 3 — Template Catalogue (Both Approved)

`.context/praxis/specs/frontend-flow-restructure/tasks/ffr-7-1/generator/mirror-parity-anchors.md`:

**Recommendation 1 Applied:** Added "Per-mirror comment policy — VERBATIM vs GENERICISE (adopter-facing)" subsection in § "Diff commands":
- 7-row mirror table with per-mirror body/comments/exempt-blocks policy column
- One-line rule: **generator-emitted template-literal text counts as functional output for parity** (naming the `renderIndexHtml` emitted `dist/index.html` HTML comment)
- Single uniform adopter-facing policy: **genericise spec-internal refs out of ALL mirrors, in lockstep both sides**
- Explicit note: COORDINATION-NOTE blocks are sole legitimate remaining `ffr-*` site

**Recommendation 2 Applied:** Extended § "Drift-guard reciprocity" `playground/vite.config.ts` DELETE bullet with **grep-before-delete preflight** rule:
- Do not frame grep as expected-clean
- Name known live reference (`tsconfig.node.json` `include` entry) with pre-decided disposition: **surface-and-stop, do not co-remove**
- Records this as the iteration-1 slip later authorized under ffr-7-review fix-all

## Coordination Notes — Verification

Both closed notes from ffr-7-1 verified:

```
COORDINATION-NOTE (closed: ffr-7-1): [ffr-1-2] — init/SKILL.md mirror described the retired plain-Vite model (resolved: Phase 7 lockstep update reworked mirror to Astro build-then-serve model) ✓
```

```
COORDINATION-NOTE (closed: ffr-7-1): [ffr-7-1] — unstyled dist/index.html styled-shell decision (resolved: accepted unstyled index as standing deviation; styled shell deferred to Phase 8 if reframed) ✓
```

**Carry-Forward Integrity Check:** Full-repo sweep `rg 'COORDINATION-NOTE \(open\)'` over `.frameworks scripts playground src` → **zero hits** (exit 1). No open coordination note left un-dispositioned by this phase.

## Phase Completion

ffr-7-1 (implementation) + ffr-7-review (review + review-fix + documentation) complete Phase 7. Two subsequent phases now have satisfied dependencies:

- **ffr-8-1** (Make library route graph-aware) depends on ffr-3-review + ffr-6-review — both now passed. Ready to proceed.
- **ffr-9-1** (Update diagrams) depends on ffr-6-review + ffr-7-review + ffr-8-review — ffr-7-review now complete; ffr-8-review blocks.

**Next pending task:** ffr-8-1 (Phase 8, depends ffr-3-review ✓ + ffr-6-review ✓).

## Bookkeeping Completed

- **Task status:** ffr-7-review marked `passed` in tasks/index.yaml
- **Current phase:** Advanced to 8 (Phase 7 complete; Phase 8 (Support Routes: library + sitemap) now active)
- **Next task:** Set to ffr-8-1 (first pending task with satisfied dependencies after Phase 7 completion)
- **Lesson weight:** One lesson bumped (inline-embedded-infra-copy-drifts-without-a-seed-directory 2→3)
- **Template catalogue:** Two recommendations applied to mirror-parity-anchors.md

## Derivation Notes

**Review Type:** Phase review with REQUEST_CHANGES remediation (review-fix step required)

**Re-Review Recommendation:** Not warranted. Remediation was low-complexity and mechanically verified (extract-and-diff IDENTICAL both mirrors; both gates green; real-file touches comment-only). Light confirmation of parity diff and gate results sufficient before documentation closes the phase.

**Lessons Reinforced:**

1. **`inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2→3):** This phase proved the lesson's load-bearing role — mirror-parity audit was the sole determinant of phase acceptance, and the byte-symmetric discipline directly caught a would-be genericisation drift across files.

2. **`fix-all-errors` (weight 5):** All two Low findings fixed without deferral; gates re-run green; no red gates passed through.

3. **`cross-source-schema-parity` (weight 5):** Seven-mirror set maintains byte-symmetric parity; every edit to real shared-infra reciprocally reflected in SKILL mirror.

4. **`out-of-scope-validation` (weight 5):** L2 remediation correctly classified the stale tsconfig entry as out-of-declared-scope (iteration-1 miss, iteration-2 correction). Boundary crossing caught, reverted, and surfaced as a standing item.

5. **`handoff-runtime-read` (weight 5):** Review independently re-ran all parity audits without trusting the ffr-7-1 evaluator's recorded passes.

**Session Series:** Sessions 020 (ffr-7-1 documentation) → 021 (ffr-7-review review-fix + documentation) close Phase 7. Session 022 will open Phase 8 with ffr-8-1.
