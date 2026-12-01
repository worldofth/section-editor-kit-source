# Review-Fix Result — ms-3-review (Phase 3: Page assembly + routing)

Executed the human-decision scope (`human-decision-result-1.md`) in full: Decision 1 (fix all code findings), Decision 2 (approve new lesson), Decision 3 (approve all three template-catalogue recs). No `git commit`/`git add` run — orchestrator owns commits.

## Decision 1 — Code findings (REQUEST_CHANGES, fix all)

| Finding | File | Change |
|---------|------|--------|
| L1 | `marketing-site/src/config/features.ts:22` | Annotated the flag `export const SHOW_ARTICLES: boolean = false;` (was inferred literal `false`), with an inline comment explaining the annotation keeps a flip-intended flag robust against stricter tooling (e.g. `@typescript-eslint/no-unnecessary-condition`). Value unchanged — one-flip launch preserved. |
| L2 | `marketing-site/src/config/urls.ts:22` | Added an inline comment above the `siteUrl` export documenting it as a deliberately forward-facing export (expected Phase-7 sitemap/OG consumer, needs the base as a plain string outside Astro's render context), with an explicit "do NOT remove as dead code". Export NOT removed. |

Both are comment/type-annotation only — no runtime behaviour change. The `SHOW_ARTICLES` value stays `false` and `siteUrl` still resolves identically, so no page output changed (build reused the image cache and emitted the same 5 pages).

## Decision 2 — New lesson (approved)

- Wrote `.context/praxis/lessons/server-process-discovery-is-port-keyed.md` (weight 2, category `testing`): locate a backgrounded dev/preview server by the port it holds (`lsof -i :PORT` / `ss`) and confirm teardown by port-probe (`curl` → connection refused); never grep the command-line string — it false-positives (probe's own argv line) AND false-negatives (`node …/astro.mjs preview …` has no `astro preview` token). Generalises the pre-existing pgrep-false-positive memory to both directions.
- Registered it in `.context/praxis/lessons/index.yaml`: appended the index entry after `flip-avl-row-at-validating-phase-not-closure` and incremented `total_lessons` 84 → 85.

## Decision 3 — Template catalogue (all three approved)

**Rec 1 (medium) — BANNED_TERM_ALLOWLIST line-key brittleness.** Chose the PREFERRED fix (content-anchor re-key) over the stop-gap generator instruction, because it is a self-contained single-file refactor that removes the brittleness entirely rather than papering over it. In `marketing-site/src/lib/__checks__/no-emdash.test.ts`:
- Changed the allowlist entry shape from `{ file; line: number; term; reason }` to `{ file; context: string; term; reason }`, where `context` is a stable distinctive substring of the matched line.
- Re-keyed all six entries by content anchor (e.g. `class="block cursor-zoom-in`, `class="block h-auto w-full"`, `sek-in-slow sek-d3 block cursor-zoom-in`) and dropped the now-moot "Line shifted 60→62 / 70→72" maintenance notes from the two home-hero reasons.
- Rewrote `isAllowlisted(file, lineText, term)` to match `lineText.includes(entry.context)` and updated the one call site to pass the line text (kept `lineNumber` for failure reporting).
- Updated the `BANNED_TERM_ALLOWLIST` docstring and the scattered "per-line allowlist entry" comment references to describe content-anchor keying; anchors are matched per `file`, so each only needs within-file uniqueness, and each anchor structurally captures what makes the occurrence legitimate (a Tailwind `block` utility class string).
- Because the re-key fully resolves the brittleness, the stop-gap generator instruction (author allowlist entries LAST) was NOT added — it would be redundant.

**Rec 2 (low) — agent-browser command shapes + port-keyed server-discovery note.** Codified in `MEMORY.md` § Agent-Browser Patterns (the user's auto-memory, the named target), coordinated with the Decision-2 lesson to avoid duplication:
- Added an agent-browser command-shapes bullet: `screenshot --full <absolute-path>` (flag `--full`/`-f` BEFORE the positional absolute path; NOT `--full-page`) and `set viewport <w> <h>` (sub-option of `set`, not a top-level `resize`/`viewport` verb). NOTE: I aligned the screenshot ordering with the canonical `config/commands.json` → `browser-testing.screenshot` entry (which already documents `--full` before the path) rather than the review's `screenshot <path> [--full]` phrasing, to avoid contradicting the live config ground truth. The net-new shape here is `set viewport` (not in commands.json).
- Generalised the existing pgrep/port teardown bullet to cover both the false-positive (fr-6-1) and false-negative (ms-3-3) directions and cross-referenced the new lesson `server-process-discovery-is-port-keyed`.

**Rec 3 (low) — Mode-B self-contained-astro sub-profile promotion.** In `templates/generator/general.md`:
- Renamed the `### Mode-B: self-contained astro/config/test brief` heading to `### Mode-B sub-profile: `self-contained-astro-subpackage`` and established it as a named, citable sub-profile, with an explicit instruction that manifests cite `self-contained-astro-subpackage sub-profile (generator/general.md)` rather than re-stating the four legs verbatim.
- Fixed the pre-existing "three legs" miscount to "four legs" (the section lists four bullets).
- Updated the closing promotion note to describe the two-stage escalation (named in-place sub-profile now; standalone sibling variant file when a third sub-package adopts it) and added the ms-3-review Rec 3 reference.

## Validation (re-run from `marketing-site/`, commands per `config/commands.json`)

| Check | Token | Result |
|-------|-------|--------|
| Type-check | `marketing-type-check` (`astro check`) | PASS — 0 errors, 0 warnings, 0 hints (39 files) |
| Test | `marketing-test` (`vitest run`) | PASS — 50/50 (2 files); content-anchor re-key green, confirming each anchor resolves to its intended line |
| Build | `marketing-build` (`astro build`) | PASS — 5 pages (`/`, `/starter-kit`, `/how-it-works`, `/compare`, `/article`); 3 screenshots reused from cache (identical output) |

Invariant re-sweeps (Appendix B) after remediation:
- `rg 'export const SHOW_ARTICLES' src` → exactly one: `src/config/features.ts:22: export const SHOW_ARTICLES: boolean = false;` (single-flag, one-edit launch preserved).
- `rg 'https?://' src -g '!**/config/*'` → zero hits (no hardcoded hosts outside `config/`; the new `urls.ts` comment lives inside `config/` and contains no URL literal).

No browser road-test was re-run: the two code fixes are a type annotation on an unchanged constant and a comment, the test-file change is test-infra only, and the build emitted byte-identical pages (cache reuse) — no browser-validated surface (article-hide flag value, URL threading, lightbox, nav) changed behaviour.

## Scope decisions made

- **Rec 1 re-key vs stop-gap**: chose the content-anchor re-key (preferred, in-scope single-file refactor) and therefore omitted the stop-gap generator instruction as redundant.
- **Rec 2 screenshot ordering**: followed the canonical `config/commands.json` ordering (`--full` before path) over the review's recollected `screenshot <path> [--full]` phrasing to prevent a config/memory contradiction; both agree on the load-bearing facts (`--full` not `--full-page`, absolute path). Did not edit commands.json (screenshot shape already canonical there); added the net-new `set viewport` shape to MEMORY only.
- **Lesson category**: `testing` (the discipline arises in and serves the browser-road-test validation gate).

## Files changed

- `marketing-site/src/config/features.ts` — L1 boolean annotation + comment.
- `marketing-site/src/config/urls.ts` — L2 forward-facing-export comment.
- `marketing-site/src/lib/__checks__/no-emdash.test.ts` — Rec 1 content-anchor re-key.
- `.context/praxis/lessons/server-process-discovery-is-port-keyed.md` — new (Decision 2).
- `.context/praxis/lessons/index.yaml` — Decision 2 index entry + `total_lessons` 84→85.
- `.context/praxis/templates/generator/general.md` — Rec 3 sub-profile promotion.
- `MEMORY.md` (`/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md`) — Rec 2 agent-browser shapes + generalised port-keyed teardown bullet.

## Status: COMPLETE — all decisions executed, all three gates green.
