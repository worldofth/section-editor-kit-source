## Session 15 - 2026-10-01T00:00:00Z DEVIATION SESSION

### Task: ms-3-3 - Build Article route + hide article surfaces (single flag) + thread all external URLs through config
**Status**: passed
**Complexity**: 3hr

### What was done

Three deliverables implemented together (the article-visibility flag gates destinations the URL-threading pass creates):

1. **Built the Article route** at `marketing-site/src/pages/article.astro`, composing `BaseLayout`, `SiteHeader`, `ArticleHero`, `ArticleReadingBody`, `CtaBand`, a page-owned "keep reading" `ContentCard` row, and `Footer`. Route is unlinked (nothing links to it) and indexability gated by `noindex={!SHOW_ARTICLES}` on `BaseLayout`.

2. **Authored single `SHOW_ARTICLES` flag** at `marketing-site/src/config/features.ts` and gated every article-referencing surface: Home `ArticlesTeaser` (at composition site `index.astro`), and five "Read the article" links inside `MechanismSpine.astro` (discovered during implementation, per spec-assumption correction below).

3. **Threaded every external URL and in-site CTA through config** via enumerate-then-reconcile discipline: swept for `https?://` outside config/ (zero hits, confirming existing SiteHeader `docsUrl` was already only external literal), swept for `href="#"` (12 hits), decided each destination, applied in one pass. Made `Button.astro` and `ContentCard.astro` accept optional `href` prop (default `'#'`, matching `ArrowLink.astro`) to thread previously-hardcoded anchors.

### Deviations from Plan

**Expected approach:**

The prompt's Deliverable 2 named "How-it-works article links" as a surface to verify, assuming the playground `how-it-works/variant-c` page *source* carries no direct article reference. It suggested that no links might exist to gate.

**Reality required:**

During live-tree composition verification (reading the landing `MechanismSpine.astro` component), five "Read the article" `ArrowLink`s surfaced — four per-mechanism plus one terminal payoff link. These are a genuine article-referencing surface reachable from `/how-it-works`, not present in the page-source file alone but baked into the composed component tree.

**Why the deviations:**

1. **Spec-assumption correction**: The prompt's assumption was true of the page source *file* alone but incomplete against the live *composed tree*. Per `spec-assumption-verification` lesson (weight 3), verified against the composed tree rather than the page source alone, found the surface is real, and gated it inside `MechanismSpine.astro` (where the links are baked) rather than fabricating a surface or incorrectly reporting "none exist." Recorded in `how-it-works.astro` header comment for future readers.

2. **Two additional deliberate `#` exemptions beyond the one the prompt named**: During the enumerate-then-reconcile sweep, discovered `StarterKitHero.astro` and `ConvertBand.astro` both carry "Download the starter kit" buttons. These are first-party, on-site downloads (per the sitemap) with no built endpoint yet (the two-theme ZIP packaging is its own downstream deliverable per the spec summary), not external hosts, so they sit outside Deliverable 3's external-host bar exactly like the pre-authorized exemption (the article page's "keep reading" row). Documented the exemption inline at both sites rather than silently leaving them unexplained.

3. **Updated stale comment**: `starter-kit.astro`'s header comment previously said full link-threading was "ms-3-3, not this task" (written from ms-3-2's perspective, before ms-3-3 existed as the current task). Updated to reflect that this task (ms-3-3) is exactly where that threading happens, now done.

4. **Voice-gate allowlist line-number maintenance**: Adding two frontmatter imports to `index.astro` shifted two pre-existing `block`-term allowlist line numbers (60→62, 70→72) in `no-emdash.test.ts`. Updated them in the same pass rather than leaving the gate to fail on an unrelated line-shift; this is necessary line-keeping for the voice gate's own line-keyed contract.

5. **One voice-gate self-trip reword**: My own `article.astro` header comment used the bare word "block" ("page-owned `<style>` block"), which the banned-term gate's `block` pattern legitimately catches. Reworded to "page-owned `<style>` tag" rather than adding an allowlist entry, since the collision was trivially avoidable and the sentence didn't need the word.

**What assumption was wrong:**

The prompt assumed article-links might not exist in the how-it-works surface, true at the page-source level but incomplete without checking the live composed tree. The gate's line numbers in `no-emdash.test.ts` were assumed to be stable; they were not (frontmatter additions shifted them). The comment prose was assumed safe; it wasn't (the word "block" is legitimately banned in a new Astro markup context).

**What this teaches us:**

1. Placeholder-threaded architecture surfaces real URLs through centralized config cleanly when the threaded locations are enumerated first (not point-fixed as discovered).
2. Gating features at the source (where they are baked, not at the composition site) is clearer and more durable than composition-site gating (confirms the MechanismSpine gate pattern).
3. Voice-gate collisions in comments are real (not just in body copy) and require active attention during edit.
4. Assumptions must be validated against the *live* tree (composed output), not the page-source file alone, when they involve component composition.

**Impact on remaining tasks:**

- Phase 3 implementation complete (all three standard tasks ms-3-1, ms-3-2, ms-3-3 now passed).
- No downstream task requires re-planning; all URL threading is now centralized and the article surface is gated by a single flag.
- The two additional exemptions (`StarterKitHero`, `ConvertBand`) documented as intentional; no further URL changes until the ZIP packaging deliverable (ms-6-1) wires the download destination.

### Disposition Shifts

**Reinforced patterns:**

- Enumerate-then-reconcile discipline (inventory-independent sweeps, then reconcile every row to explicit disposition) is load-bearing for completeness; the Sweep Table (24 candidate sites) caught all 12 `href="#"` occurrences and exposed the three exemptions naturally.
- Spec-assumption-verification against live code (not excerpts or file-list assumptions) prevented silent mismatch.
- Voice-gate collisions in comments are real; active reword-not-allowlist approach keeps the gate clean.
- Test-failures-never-out-of-scope discipline: fixed the line-number shift immediately rather than leaving it to fail on the next test run.

**Challenged patterns:**

- Pre-authored article links in composed components can be invisible to file-level analysis; composition patterns matter.
- Placeholder exemptions (first-party downloads, same-page anchors) form a natural category worth documenting explicitly rather than silently leaving unexplained.

**New patterns emerged:**

- When a page both *is* a destination and *links to* itself (e.g., `/starter-kit` page with download buttons), the buttons remain un-threaded anchors by design (the destination is the current page, not a separate surface). Worth naming for future phases.
- A single `SHOW_ARTICLES` flag that gates both the Home teaser AND the composed-in article links is simpler and more durable than two separate flags or composition-site gating.

### Validations

- **Marketing type-check**: PASS (0 errors, 0 warnings, 0 hints across 39 files)
- **Marketing test**: PASS (50/50 tests passed; voice gate + smoke green after the one "block" reword)
- **Marketing build**: PASS (clean static build, 5 routes generated including `/article/index.html`)
- **Browser road-test**: PASS
  - Home (`/`): `ArticlesTeaser` absent (text "Writing" not in body); footer hrefs correct (no article link rendered)
  - `/article`: reachable, `<meta name="robots" content="noindex">` present, hero + reading body + CtaBand + keep-reading row + footer render end-to-end
  - `/how-it-works`: "Read the article" text absent, zero `href="/article"` anchors in DOM (MechanismSpine's gated links correctly hidden)
  - `/compare`: threaded hrefs live (`https://wordpress-org.example.invalid`, `https://freemium.example.invalid`, `https://docs.example.invalid`)
  - `/starter-kit`: both "Download" buttons confirmed `href="#"` (intentional exemption)

### Lessons Applied

- **`handoff-runtime-read` (weight 5)** — Read the live landed `index.astro`, `starter-kit.astro`, `how-it-works.astro`, `compare.astro`, `urls.ts`, `Button.astro`, `ContentCard.astro`, `ArrowLink.astro`, and every composed section at session start, rather than trusting excerpts or file-list assumptions. This surfaced the MechanismSpine article-link discovery.

- **`spec-assumption-verification` (weight 3)** — Verified the prompt's "how-it-works may have no article links" assumption against the live composed tree (not just the named page source) and corrected it with evidence rather than accepting it at face value.

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — Ran inventory-independent sweeps (`rg -n 'https?://'`, `rg -n 'href="#"'`) before editing, built the complete destination list first, then reconciled every row to an explicit disposition (the Sweep Table), rather than point-fixing sites as discovered. Exposed all 12 original `#` anchors and the three intentional exemptions naturally.

- **`test-failures-never-out-of-scope` (weight 5)** — The voice gate failed once (my own "block" comment); fixed it in-scope by rewording rather than adding an allowlist entry. Also updated the `no-emdash.test.ts` line numbers immediately when frontmatter additions shifted them, keeping the gate green without deferring the fix. All four validation gates (`type-check`, `test`, `build`, browser road-test) are green.

- **`agent-git-discipline`** — No `git commit`/`git add` run; orchestrator owns commits.

### Next action

- Phase 3 implementation complete (ms-3-1, ms-3-2, ms-3-3 all passed).
- Next task is `ms-3-review` (Phase 3 review), which depends on all three standard implementation tasks.
- No plan/spec update needed; all URL threading is centralized and article feature is gated by a single flag per spec.
