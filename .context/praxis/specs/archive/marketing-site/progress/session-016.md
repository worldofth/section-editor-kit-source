## Session 16 - 2026-10-01T08:30:00Z

### Task: ms-3-review - Phase 3 review - page assembly + routing
**Status**: passed
**Complexity**: 1hr
**Review type**: phase-review
**Verdict**: APPROVE (REQUEST_CHANGES remediated)

### Summary

Phase 3 review examined the assembly of all five public routes (Home, Starter Kit, How it Works, Compare, Article) and verified core invariants around the article-hide flag, external URL threading, and lightbox architecture. The review surfaced two low-severity (L1, L2) findings with no Critical/High/Medium issues. The human approved code remediation for both findings, approved a new optional lesson on port-keyed server discovery, and approved all three template-catalogue recommendations. The review-fix step executed all remediation and passed full validation. Phase 3 is now complete.

### Review Findings

The review assessed Phase 3 tasks (ms-3-1 Home, ms-3-2 Starter Kit/How it Works/Compare, ms-3-3 Article + hide flag + URL threading) across three appendix verifications and found no blocking issues.

**Critical / High / Medium findings**: None.

**Low-severity findings** (both fixed by review-fix):

- **L1** (`marketing-site/src/config/features.ts:16`): `SHOW_ARTICLES` was typed as a literal `false` rather than explicitly annotated `: boolean`. While type-check remained green and the one-flip launch pattern was preserved, the annotation was added for forward-robustness against stricter tooling (e.g., `@typescript-eslint/no-unnecessary-condition`). Fixed by review-fix with an inline comment explaining the intent.

- **L2** (`marketing-site/src/config/urls.ts:22`): `siteUrl` export was currently unconsumed (canonical/OG derive from `Astro.site` instead). This is a pre-existing Phase-1 forward-facing surface (expected Phase-7 sitemap/OG consumer). Rather than removing it as dead code, review-fix added an inline comment documenting it as deliberately forward-facing and explicitly marking it "do NOT remove."

**Appendix verdicts**:
- **Appendix A (Assembled-Page Hardening)**: MET. Zero real Lightbox imports/mounts in pages; BaseLayout owns the single dialog; pages emit only trigger buttons. All four routes exist; `aria-current` confirmed server-rendered and browser-validated. Reduced-motion collapse verified. Zero static-subset residue.
- **Appendix B (Article-Hide & URL-Threading)**: MET. Single `SHOW_ARTICLES` definition gates Home teaser + 5 MechanismSpine links + article noindex. Article route built and unlinked (zero dist pages link `/article`). Zero hardcoded hosts outside config; dist external hosts are only the four `.example.invalid` placeholders.
- **Appendix C (Coordination/AVL)**: PASS. No open coordination notes. AVL row A3 (banned-word gate over-trigger risk) flipped to terminal **Confirmed** within ms-3-2 with substantive method/outcome (review-fix confirmed this remains Confirmed and did not prematurely revert).

### Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES — fix all. Human directed remediation of both L1 and L2.

**Decision 2 — Lessons**: Approve new optional lesson. Approved the port-keyed server-discovery lesson (weight 2, category `testing`): locate a backgrounded dev/preview server by the port it holds (`lsof -i :PORT` / `ss`) and confirm teardown by port-probe, never by grepping command-line strings. Generalises the pre-existing pgrep false-positive memory to cover both false-positive and false-negative directions.

**Decision 3 — Template Catalogue**: Approve all three recommendations.
  - **Rec 1 (medium)**: `BANNED_TERM_ALLOWLIST` line-key brittleness — re-key allowlist entries by stable content anchor rather than line ordinal.
  - **Rec 2 (low)**: Codify agent-browser command shapes and generalise port-keyed server-discovery note.
  - **Rec 3 (low)**: Promote the recurring "Mode-B self-contained-astro" generator shape to a named sub-profile.

### Remediation Applied

**Decision 1 — Code findings (REQUEST_CHANGES, fix all)**

Both findings were type-annotation or comment-only; no runtime behaviour changed.

- **L1 fix**: `marketing-site/src/config/features.ts:22` — Annotated `export const SHOW_ARTICLES: boolean = false;` with an inline comment explaining the annotation keeps a flip-intended flag robust against stricter tooling. Value unchanged (`false`); one-flip launch pattern preserved.

- **L2 fix**: `marketing-site/src/config/urls.ts:22` — Added an inline comment above the `siteUrl` export documenting it as a deliberately forward-facing export (expected Phase-7 sitemap/OG consumer) and explicitly stating "do NOT remove as dead code." Export NOT removed.

**Decision 2 — New lesson (approved)**

- Wrote `.context/praxis/lessons/server-process-discovery-is-port-keyed.md` (weight 2, category `testing`) — relocates the existing pgrep-false-positive memory to a port-keyed pattern generalization covering both false-positive (original ms-3-3 discovery) and false-negative (re-run preview server lacks script-name token in argv) directions.
- Registered in `.context/praxis/lessons/index.yaml`: appended entry after `flip-avl-row-at-validating-phase-not-closure` and incremented `total_lessons` 84 → 85.

**Decision 3 — Template catalogue (all three approved)**

**Rec 1 (medium) — BANNED_TERM_ALLOWLIST line-key brittleness.** Applied the PREFERRED fix (content-anchor re-key) over the stop-gap generator instruction. In `marketing-site/src/lib/__checks__/no-emdash.test.ts`:
  - Changed allowlist entry shape from `{ file; line: number; term; reason }` to `{ file; context: string; term; reason }`, where `context` is a stable distinctive substring of the matched line.
  - Re-keyed all six entries by content anchor (e.g., `class="block cursor-zoom-in"`, `sek-in-slow sek-d3 block cursor-zoom-in`) and dropped the "Line shifted 60→62 / 70→72" maintenance notes.
  - Rewrote `isAllowlisted(file, lineText, term)` to match `lineText.includes(entry.context)` and updated the call site to pass line text.
  - Updated docstring and comment references to describe content-anchor keying; anchors require within-file uniqueness only.
  - Because the re-key fully resolves brittleness, the stop-gap generator instruction was NOT added (would be redundant).

**Rec 2 (low) — agent-browser command shapes + port-keyed server-discovery note.** Codified in `MEMORY.md` § Agent-Browser Patterns:
  - Added agent-browser command-shapes bullet: `screenshot --full <absolute-path>` (flag `--full` BEFORE path) and `set viewport <w> <h>`. Aligned screenshot ordering with canonical `config/commands.json` (already documents `--full` before path) to avoid config/memory contradictions. Net-new shape: `set viewport` (not in commands.json).
  - Generalised existing pgrep/port teardown bullet to cover both false-positive and false-negative directions and cross-referenced the new lesson `server-process-discovery-is-port-keyed`.

**Rec 3 (low) — Mode-B self-contained-astro sub-profile promotion.** In `templates/generator/general.md`:
  - Renamed `### Mode-B: self-contained astro/config/test brief` heading to `### Mode-B sub-profile: `self-contained-astro-subpackage`` and established it as a named, citable sub-profile.
  - Fixed pre-existing "three legs" miscount to "four legs".
  - Updated closing promotion note to describe the two-stage escalation (named in-place sub-profile now; standalone sibling variant file when a third sub-package adopts it) and added the ms-3-review Rec 3 reference.

### Validation (re-run by review-fix from `marketing-site/`, commands per `config/commands.json`)

| Check | Result |
|-------|--------|
| marketing-type-check (astro check) | PASS — 0 errors, 0 warnings, 0 hints (39 files) |
| marketing-test (vitest run) | PASS — 50/50 (2 files); content-anchor re-key confirmed each anchor resolves to its intended line |
| marketing-build (astro build) | PASS — 5 pages (`/`, `/starter-kit`, `/how-it-works`, `/compare`, `/article`); 3 screenshots reused from cache (identical output) |

Invariant re-sweeps after remediation:
- `rg 'export const SHOW_ARTICLES' src` → exactly one: `src/config/features.ts:22: export const SHOW_ARTICLES: boolean = false;` (single-flag, one-edit launch preserved).
- `rg 'https?://' src -g '!**/config/*'` → zero hits (no hardcoded hosts outside `config/`).

No browser road-test re-run: both code fixes are a type annotation on an unchanged constant and a comment, the test-file change is test-infra only, and the build emitted byte-identical pages (cache reuse) — no browser-validated surface changed behaviour.

### Files Changed Summary

- `marketing-site/src/config/features.ts` — L1 boolean annotation + comment
- `marketing-site/src/config/urls.ts` — L2 forward-facing-export comment
- `marketing-site/src/lib/__checks__/no-emdash.test.ts` — Rec 1 content-anchor re-key
- `.context/praxis/lessons/server-process-discovery-is-port-keyed.md` — new (Decision 2)
- `.context/praxis/lessons/index.yaml` — Decision 2 index entry + `total_lessons` 84→85
- `.context/praxis/templates/generator/general.md` — Rec 3 sub-profile promotion
- `MEMORY.md` — Rec 2 agent-browser shapes + generalised port-keyed teardown bullet

### Phase Transition

Phase 3 is complete. All phase-dependent invariants hold:
- Lightbox architecture: single BaseLayout-owned dialog, pages emit only trigger buttons (confirmed Appendix A)
- Article hide: single `SHOW_ARTICLES` flag controls visibility across all surfaces (confirmed Appendix B)
- URL threading: zero hardcoded external hosts outside config (confirmed Appendix B)
- Static-subset residue: zero absolute path/playground-scoped utility collisions (confirmed Appendix A)

Current phase advances from 3 to 4. Next task is ms-4-1 (Brand-conformance editorial pass), whose dependencies (ms-3-1, ms-3-2, ms-3-3) are all `passed`.

### Lessons Applied

None prescribed as mandatory for this review task. The new lesson (Decision 2) created during review-fix phases ports the existing pattern from CLAUDE.md/MEMORY.md into a formalised lesson entry for broader discovery and reuse across other specs/phases.

### Next Action

Phase 3 review complete. Advance to Phase 4 (ms-4-1, editorial pass). The phase-4 gate will audit AVL row A3 (banned-word over-trigger risk) and confirm it remains Confirmed rather than regressing; Phase 4's documentation step will record closure disposition.
