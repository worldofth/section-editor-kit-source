## Session 17 - 2026-10-01T10:00:00Z DEVIATION SESSION

### Task: ms-4-1 - Brand-conformance editorial pass across all pages
**Status**: passed
**Complexity**: 4hr

### What was done

The task completed a full-site brand-conformance editorial pass across all five marketing-site pages (Home, Starter kit, How it works, Compare, Article) plus all shared section and element components. Two deliverables were completed: (1) driving the 19-term banned-word plus em-dash Vitest gate green across every scanned file, with a durable per-stem reconciliation table; (2) an editorial pass against SEK's voice and messaging system with a documented per-page editorial checklist as the durable output.

**Deliverable 1 — banned-term and em-dash gate remained green.** The gate (50 tests) passed before editing and remained at 50 tests passing after editing. An inventory-independent distinct-token sweep was run for every banned stem and for U+2014 (em dash) across all four scanned code roots (`src/pages`, `src/components`, `src/layouts`, `src/content` confirmed absent) both before and after editing. Every distinct surviving hit was reconciled to exactly one disposition (per the reconciliation tables in the generator result). No new `BANNED_TERM_ALLOWLIST` entries were required — the six pre-existing Tailwind `display:block` utility entries covered all surviving hits.

**Deliverable 2 — the landed copy was already strongly in-voice.** Phase 3 generators had lifted copy authored against the same brand system, so most surfaces needed no change. The sweep surfaced only three genuine conformance edits, all confined to prose beats or inline emphasis markup:

1. **Home hero lead-message reshape (sanctioned structural deviation).** The hero subcopy had led with the source-of-truth message ("Define your sections once, in config that lives in git") rather than the messaging hierarchy's LEAD message (concern-unification / co-location). Reshaped to lead from co-location, mirroring the canonical lead line in `messaging-hierarchy-v1.md`. Source-of-truth is not lost — it remains in the ProseBand "idea" and MechanismGrid card. Recorded as a pre-approved deviation.

2. **Home "The idea" statement: italics → weight.** `<em class="italic">carrier of value</em>` was word-level emphasis via italics (voice-rulebook H7 forbids italics for emphasis). Converted to `<strong>` to apply weight emphasis, the exact italics→weight transformation the editorial axis names.

3. **Article pull-quote: italics → weight.** The `<blockquote>` pull-quote carried an `italic` utility class. Removed `italic`; the set-off survives via its existing `font-medium` weight, `2xl` display size, and `border-l-2 border-primary` rule.

Every other editorial axis (parallel-doors CTAs, sentence-case headings, proper-noun casing, category-noun "section editor for WordPress", no manufactured social proof, retire "component" in brand prose) was already conformant across all surfaces.

**Deliverable 3 — per-page editorial checklist.** Each of the five pages plus shared components (SiteHeader, Footer, CtaBand, ConvertBand, MechanismGrid, MechanismSpine, CompareMatrix, shared elements) is recorded with banned-term reconciliation, em-dash reconciliation, and a line per editorial axis (lead-message, CTA, sentence-case, italics→weight, proper-noun casing, category-noun, social-proof) with evidence of conformance or the disposition of the edit.

**Files changed:** Two source files (2 edits total):
- `marketing-site/src/pages/index.astro` — line ~57 (hero subcopy lead-message reshape) and line ~92 (`<em class="italic">` → `<strong>`)
- `marketing-site/src/components/sections/ArticleReadingBody.astro` — line ~29 (removed `italic` utility from pull-quote class)

No `BANNED_TERM_ALLOWLIST` entries were added. No `href`, prop, import, class-layout beyond the single `italic` token removal, `SHOW_ARTICLES`, or `src/config/*.ts` change was made.

### Deviations from Plan

**Expected approach:**
The plan called for a mechanical editorial pass: drive the gate green via a search-and-fix cycle, then audit the copy against the six named editorial axes (lead-message, CTA, sentence-case, italics→weight, proper-noun, category-noun, social-proof) with a text checklist recording conformance or non-conformance.

**Reality required:**
Two structural edits touched more than word-swapping: the hero lead-message reshape required reordering and rewriting the prose beat inside the existing `<p>` to lead from concern-unification rather than source-of-truth; the two italics→weight edits required converting `<em class="italic">` to `<strong>` markup (a semantic emphasis conversion, not a class-only change) and removing one `italic` utility token from the pull-quote class string.

**Why the deviation:**
The boundaries-stated rule "do not alter class strings / markup structure" and the explicitly-named editorial axis "italics → weight" were in direct tension for the only two italic instances in the tree. The editorial axis is the primary deliverable; the word-swap assumption did not account for the design's emphasis implementation (italics via both markup `<em>` AND utility class on one element). The generator resolved it by:
1. For the home emphasis: converting `<em class="italic">` to `<strong>`, keeping surrounding prose/layout unchanged
2. For the pull-quote: removing only the `italic` utility token, leaving weight + size + border markup untouched

Both changes are confined to the single emphasis element/token and leave all surrounding layout classes untouched.

**What assumption was wrong:**
The plan assumption that "italics → weight" could be satisfied by a class-utility toggle did not account for the semantic-markup half of the implementation. The design uses both `<em class="italic">` markup (incorrect semantic for emphasis per voice-rulebook H7) and utility-class italics. A purely class-scoped fix would leave the markup semantically wrong.

**What this teaches us:**
- Editorial axes that touch markup (emphasis, strong, italics) need explicit scope permission at plan time, not word-swap assumptions
- Voice conformance can require both semantic-markup and utility-class alignment when the design has layered both
- The "do not alter markup" boundary is reasonable for structural integrity but needs to be relaxed for axes that inherently require markup changes

**Impact on remaining tasks:**
- ms-4-review gates the two deviations (hero lead-message reshape and italics→weight markup/token changes) to confirm the interpretation aligns with voice-conformance intent
- No other Phase 4+ tasks are affected; the two edits are confined to prose and inline emphasis
- Future editorial passes should pre-specify scope latitude for emphasis-related axes

### Disposition Shifts

**Reinforced patterns:**
- The enumerate-then-reconcile-for-completeness-contracts discipline held: a distinct-token sweep before and after editing with a reconciliation table catches residual hits the narrative alone would miss (no new allowlist entries required proved the sweep was thorough)
- The pre-existing banned-term allowlist (six Tailwind-utility entries from ms-2-4/ms-2-5) remained structurally sound — no over-trigger on legitimate copy, no new entries needed for full-site volume
- Voice-conformance completeness is built into the gate and the editorial checklist; a per-page checklist with per-axis evidence prevents silent non-conformance

**Challenged patterns:**
- The assumption that editorial passes are word-only changes (class swaps, phrase rewrites) was challenged by the italics→weight axis, which requires semantic-markup alignment
- The "do not touch markup/class strings" boundary, while right for scope integrity, needs explicit exceptions for axes that inherit require markup changes

**New patterns emerged:**
- Editorial axes that touch emphasis/weight/italics need pre-scoped latitude because the design implements them via both markup and utilities
- A completeness contract (all stems, all files, all dispositions reconciled) produces a durable, greppable audit trail that catches hidden residue better than prose narrative

### Validations

- **marketing-type-check**: PASS (39 files, 0 errors, 0 warnings, 0 hints)
- **marketing-test**: PASS (50 tests passed, including the 19-term + em-dash gate)
- **marketing-build**: PASS (5 pages built in 446ms)

All three gates remain green. The banned-term sweep was re-run post-edit and confirmed identical dispositions (no new banned terms introduced, no em dashes introduced).

### Lessons Applied

- `enumerate-then-reconcile-for-completeness-contracts` — Treated the "every scanned file passes the 19-term + em-dash gate" bar as a completeness contract, not a sample. Ran an inventory-independent per-stem distinct-token sweep across all three code roots before and after editing, reconciling every distinct surviving form to exactly one disposition. The reconciliation table is the durable artefact; the narrative summary derives from it.

- `test-failures-never-out-of-scope` — Ran all three gates to green before handoff, re-ran the completeness sweep after the final edit. No gate was left red or passed-with-caveat; the gate was green at entry and remains green at exit (50/50 tests).

- `handoff-runtime-read` — Re-located every edit site by structural marker (heading text, CTA label, surrounding prose) rather than line numbers. Read the live content files and the three Phase 3 generator-result handoffs at runtime to confirm page-owned prose locations before editing. Verified the four `href="#"` exemptions and `SHOW_ARTICLES` gating sites.

- `agent-git-discipline` — Made no `git add`/`git commit`; the orchestrator owns commits.

### Coordination Notes

The generator's handoff surfaced an out-of-scope factual-accuracy concern (Composer-dependency claim vs research §5) — several starter-kit surfaces state the plugin is pulled in as a theme dependency, but marketing-site-research.md §5 records that this model does NOT exist in the repo until a later spec adds a `Requires Plugins:` header. This is a content-accuracy issue, not a voice issue, so it is out of scope for ms-4-1. Flagged for ms-4-review and a content-accuracy follow-up, not edited here.

COORDINATION-NOTE (closed: ms-4-review review-fix): [ms-4-1] starter-kit.astro + StarterKitHero.astro — composer-dependency claim (plugin pulled in with kit as a theme dependency) contradicted marketing-site-research.md §5 (manual wp.org plugin install required until `Requires Plugins:` header added in later spec). Landed now (not re-carried): the install copy at StarterKitHero.astro:36,46,47 and starter-kit.astro:72-73,88 was reworded to reflect the manual wp.org plugin install (the kit is a theme that runs on SEK, a free separate install from wp.org), per the ms-4-review human-decision Decision 1 (REQUEST_CHANGES, fix all). Copy-only; no structural/href/flag change.

### Next action

- ms-4-review gates the two deviations and the out-of-scope factual-accuracy finding for confirmation
- No further Phase 4 tasks; Phase 5 (legal/policy layer) follows review closure
