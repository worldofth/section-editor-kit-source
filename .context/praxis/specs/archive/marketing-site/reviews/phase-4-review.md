# Code Review: marketing-site - Phase 4: Copy conformance + editorial

## Summary

Phase 4 is a single-task copy-conformance phase (ms-4-1) whose job is to drive the brand-conformance Vitest gate (`marketing-test`) green honestly across every scanned file and run an editorial pass that brings all site copy into line with SEK's voice and messaging system. It is a copy-only phase — no layout, component API, href, or flag change was authorised.

The work landed as a minimal, surgical diff: **3 source lines across 2 files** (`src/pages/index.astro` ×2, `src/components/sections/ArticleReadingBody.astro` ×1), plus a one-line AVL corroboration in `spec.md`. The landed Phase-3 copy was already strongly in-voice (it was lifted from the same brand system), so the sweep surfaced only three genuine edits: the Home hero lead-message reshape (the sanctioned structural deviation), and two italics→weight conversions. No `BANNED_TERM_ALLOWLIST` entries were added; the em-dash gate is intact; the 19-term banned list is unchanged.

I independently re-ran the gate, re-enumerated every banned stem and the em-dash sweep against the live tree, re-verified all six allowlist anchors, read the brand sources against the edited copy, and confirmed scope discipline against the git diff. All Phase-4 acceptance checks are **MET**. The one open item is a correctly-deferred, out-of-scope factual-accuracy coordination note (the starter-kit "Composer/theme dependency" claim contradicts research §5), surfaced here as M1 and dispositioned below.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `marketing-site/src/pages/index.astro` | +2/-2 (hero subcopy reshape; `<em class="italic">` → `<strong>`) | PASS |
| `marketing-site/src/components/sections/ArticleReadingBody.astro` | +1/-1 (removed `italic` utility from pull-quote) | PASS |
| `.context/praxis/specs/marketing-site/spec.md` | +1/-1 (A3 Outcome corroboration appended; status + Validated When unchanged) | PASS |
| handoffs / index.yaml / session-017.md | task bookkeeping | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`marketing-type-check`) | PASS | Recorded by evaluator: 39 files, 0 errors/warnings/hints. Not re-run (copy-only diff, build re-run unnecessary). |
| Lint | N/A | Not in validations array. |
| Tests (`marketing-test`) | PASS | **Re-run by reviewer: exit 0.** The load-bearing voice gate (50 tests) is green. |
| Build (`marketing-build`) | PASS | Recorded by evaluator: 5 pages built. |

## What's Good

- **Minimal, auditable diff.** Three source lines is exactly what a copy-conformance pass over already-in-voice content should look like. The generator resisted the temptation to "improve" conformant copy — every surface the checklist marks "conformant, no change" was genuinely left alone.
- **Completeness contract honoured and independently reproducible.** The per-stem reconciliation table in the generator handoff is a durable, greppable artefact. My inventory-independent re-enumeration reproduced it exactly: 16 stems absent, `component` singular absent (plural import paths only), 6 bare `block` hits all Tailwind utilities, `custom` only in `custom propert*`, zero U+2014.
- **Lead-message reshape is faithful, not approximate.** The new hero subcopy is a near-verbatim match to the canonical lead line in `messaging-hierarchy-v1.md` and leads from concern-unification/co-location, with lost-values/reconciliation correctly demoted to the safety-net proof point — exactly the spec's flagged structural risk, handled correctly.
- **AVL A3 provenance preserved.** The Phase-4 corroboration was appended to the Outcome cell only; `Current Status: Confirmed` and `Validated When: Phase 3 (ms-3-2)` are untouched — the exact non-regression the task-creation authoring-review (finding A-1) was hardened to guarantee.
- **Out-of-scope discipline.** The factual-accuracy concern was correctly identified as outside voice-conformance scope and recorded as a greppable `COORDINATION-NOTE (open)` rather than silently fixed (scope creep) or silently dropped.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Starter-kit install copy asserts a Composer/theme-dependency model that research §5 says does not exist (out-of-scope for ms-4-1; carried coordination note).**

`marketing-site/src/components/sections/StarterKitHero.astro:36,46,47` and `marketing-site/src/pages/starter-kit.astro:72-73,88` tell the reader the SEK plugin ships with / is pulled in by the kit:

- `StarterKitHero.astro:36` — "Free - the plugin comes with it."
- `StarterKitHero.astro:46` — "Download the kit - a theme that requires the SEK plugin."
- `StarterKitHero.astro:47` — "Activate the theme. The plugin comes with it."
- `starter-kit.astro:72-73` — "The plugin, as a dependency / Pulled in with the kit."
- `starter-kit.astro:88` — "The kit is a theme that requires the SEK plugin, so installing the kit pulls the plugin in with it."

`marketing-site-research.md` §5 (lines 133-141) records a headline correction: *"the 'download = install, pulls SEK in as a Composer dependency' model does NOT exist in the repo. Neither theme declares SEK anywhere — not in Composer, not in npm, not via a `Requires Plugins:` header... the kit READMEs document a manual 'download the SEK plugin from wp.org' prerequisite... A later spec adds a `Requires Plugins:` header once the plugin is published."* This is corroborated by AVL **A6** ("Kit is knowingly non-functional until wp.org is live (accepted)").

**Failure scenario:** a pre-launch visitor reads "the plugin comes with it / pulls the plugin in with it", downloads the kit, activates the theme, and finds SEK absent — because the actual install requires a manual wp.org plugin download that does not yet exist. The marketing copy promises an automatic dependency-resolution that the repo does not implement.

**Why this is Medium and not blocking Phase 4:** this is a *factual/content-accuracy* defect, not a *voice-conformance* defect. It does not involve a banned term, an em-dash, or any named editorial axis (lead-message / CTA / sentence-case / italics→weight / proper-noun / category-noun / social-proof). It is therefore genuinely outside ms-4-1's scope, and the generator correctly deferred it rather than editing factual claims under a voice-only mandate. The Phase-4 acceptance criterion ("copy passes the gates and the editorial pass; no manufactured social proof") is unaffected — it remains MET.

**Disposition of the coordination note (template Context-Loading step 9):** the note is unresolved and the surface is editable now, but the correct fix is a *content decision* coupled to the Phase 6 kit-README install narrative (ms-6-2 authors the "manual wp.org prerequisite" model) and needs a maker call on present-vs-future-tense framing. It is therefore **re-carried open and routed to a dedicated content-accuracy follow-up** (not a mechanical voice review-fix). The `COORDINATION-NOTE (open)` token at `progress/session-017.md:96` is **left open deliberately** — it must survive to the next sweep and be flipped to `(closed: ...)` only by the task that lands the copy correction. This review explicitly declines to drop it. Recommended owner: a content-accuracy task sequenced with or after ms-6-2 so the marketing page copy and the kit README tell one consistent install story.

### Low (L)

None.

### Process Observations

#### Common Friction Points

Two search-tool friction points recurred across the generator and evaluator reflections, both in the banned-term completeness sweep:

- **`rg` default engine rejects the gate's look-around regexes.** The gate uses `(?<!-)\bblock\b(?!-)` / `(?!\s+propert)`; mirroring them in an ad-hoc sweep requires `--pcre2` (generator reflection, count 2). I hit the same requirement and used `-P` throughout.
- **zsh does not word-split an unquoted `$VAR` into multiple path arguments.** The evaluator's per-stem loop passed a space-joined `$ROOTS` as a single (invalid) path, silently returning empty results that read as "all absent" — caught only because `component`/`block` were known to have hits (evaluator reflection, count 1).

Both are latent correctness traps for exactly this kind of multi-root completeness sweep: a silently-empty result reads identically to a clean pass.

#### Effective Patterns

- **Enumerate-then-reconcile with a before/after sweep and a durable table** (generator) made the evaluator's and this review's jobs verification rather than re-derivation. The "no new allowlist entries required" outcome is itself evidence the sweep was thorough.
- **Content-anchor-keyed allowlist (not line-keyed)** meant the hero edits at lines 57/92 did not orphan the index.astro:62/72 anchors — I confirmed both are still live substrings. This design choice (from ms-2-5) paid off precisely on the first edit-near-an-anchor case.
- **Deviation documentation variant** cleanly separated the two deviations (structural lead-reshape vs markup-level italics→weight) with pre-approval + budget-count + routed-to-review ratification, making the review's ratification a one-read confirmation.

#### Prompt Improvement Recommendations

- Add a one-line note to the review/evaluator search-tool-discipline guidance (and optionally CLAUDE.md's rg section) that **zsh does not word-split an unquoted `$VAR` into multiple path args** — author multi-root sweeps with explicit inline paths or `${=VAR}`. Supported by the evaluator reflection (count 1); this is the same class of silent-empty-result hazard the existing `grep`→`rp` alias note already guards against. (Routed in Section 3 as a template recommendation.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ms-4-1** prescribed `[enumerate-then-reconcile-for-completeness-contracts]` (weight 3) in the index; the progress session reports applying four lessons.

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3) — prescribed, self-reported, code-confirmed, EFFECTIVE.** The generator ran an inventory-independent per-stem distinct-token sweep across all three roots before and after editing and reconciled every distinct form to one disposition. I independently re-ran the sweep (the review-as-last-gate clause the prompt invokes) and reproduced the table exactly — 16 stems absent, `component` singular absent, 6 `block` hits all allowlisted Tailwind utilities, `custom` only `custom propert*`, zero U+2014, all 6 allowlist anchors live substrings. The completeness claim is not self-certifying and it survived independent re-certification. Textbook application.
- **`test-failures-never-out-of-scope` (weight 5) — embedded, confirmed.** The gate was green at entry and exit; I re-ran `marketing-test` (exit 0). No red/pass-with-caveat state.
- **`handoff-runtime-read` (weight 5) — self-reported, confirmed.** Edit sites were located by structural marker, not prompt line numbers; the generator read the three Phase-3 generator handoffs to confirm page-owned prose locations, the four `href="#"` exemptions, and the `SHOW_ARTICLES` sites. The diff confirms none of those were touched.
- **`agent-git-discipline` (weight 3) — self-reported, confirmed.** The orchestrator owns the commit (89f1273c); no agent-side git ops.

No discrepancies: nothing was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The phase is a clean application of existing lessons; nothing surfaced a pattern not already captured. The two search-tool friction points are tool-discipline notes better placed in templates/CLAUDE.md (Section 3) than minted as weighted lessons.
- **No weight adjustments.** `enumerate-then-reconcile-for-completeness-contracts` at weight 3 performed exactly as intended as a review-last-gate; its weight is well-calibrated. (It has recently been sharpened onto the e2e surface in a separate spec — no marketing-site-specific adjustment is warranted.)
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ms-4-1** (has `task-creation-result.md`):

- **Prompt effectiveness — high.** The generator produced exactly what the task-creation reasoning intended: gate driven/kept green via a completeness sweep, three genuine editorial edits, a durable per-page checklist. The task author's three pre-emptive concerns (editorial judgment is the real work; lead-message may ripple structure; allowlist anchor orphaning) each materialised in exactly the anticipated shape and were each handled by the anticipated safeguard (two-pass evaluator audit; recorded structural deviation; content-anchor keying).
- **Prompt issues — minor.** The one genuine instruction tension (the "do not alter class strings / markup" boundary vs the explicitly-named "italics → weight" editorial axis) was foreseen and partly pre-addressed by authoring-review fix P-1, but still surfaced as the second deviation because P-1 covered the lead-message reshape, not the emphasis-markup case. The generator resolved it correctly in favour of the named axis and routed it to review. This is a real template-prompt gap for editorial passes (below).
- **Template catalogue usage — good fit.** `general.md` via the `self-contained-astro-subpackage` sub-profile reshaped as a content-authoring brief, with the enumerate-then-reconcile discipline folded in for the banned-word sweep, matched the task shape well. The deviation documentation variant was the right choice (latitude was real; two deviations landed).
- **Validations accuracy — correct and complete.** `[marketing-type-check, marketing-test, marketing-build]` with no `browser` was right: the voice gate is the hard automated bar, build confirms `.astro` compilation, type-check is cheap insurance, and there is no interaction surface to road-test (the visual check is this review's job). The evaluator caught exactly what it should (completeness re-enumeration, allowlist integrity, scope-only-copy) and raised no spurious findings.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-4-1 | `templates/base/standard-pipeline.yaml` | 8 (content-authoring reshape of general.md via self-contained-astro-subpackage sub-profile; enumerate-then-reconcile banned-word discipline; sweep-target = section components; hidden-article-in-scope; allowlist-anchor discipline; opus generator+evaluator; marketing-scoped validations; deviation.md documentation) | None structural — generator/evaluator/documentation handoffs all matched expected format; two in-scope sanctioned deviations recorded, both ratified by this review |

### Pattern Observations

- **Customisation candidates:** The **content-authoring editorial-pass shape** — empty `context[]` + brand-system runtime-read list + per-page editorial checklist as the documented deliverable + enumerate-then-reconcile banned-word sweep — is the standout recurring candidate. The task-creation handoff explicitly flags it as recurring in Phase 5 (legal pages) and Phase 6 (kit READMEs), both plan-tagged "general.md (Content-Authoring Adaptation)". This is the first of three planned applications.
- **Context removal candidates:** None — the generator ran with empty `context[]` by design (runtime-read list instead); nothing unused to remove.
- **Optional step candidates:** None — all pipeline steps ran and produced used output.
- **Handoff format candidates:** None — every handoff parsed cleanly downstream (the documentation reflection explicitly notes the checklist + reconciliation table made its step "mechanical").

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/general.md` § the editorial/content-authoring adaptation guidance (the section the `self-contained-astro-subpackage` content-authoring brief is built from).
- **Change**: Add an explicit scope carve-out stating that editorial axes which inherently touch markup or class tokens — italics→weight (`<em class="italic">` → `<strong>`, or removing an `italic` utility), emphasis, strong — are **pre-authorised to modify the single emphasis element/token**, confined to that element with surrounding layout classes untouched, recorded as a deviation. Frame it alongside the existing "do not alter class strings / markup structure" boundary so the two are not read as contradictory.
- **Evidence**: ms-4-1 hit exactly this tension on the only two italic instances in the tree; authoring-review fix P-1 pre-addressed the lead-message reshape but not the emphasis-markup case, so it still surfaced as the second recorded deviation. Session-017 "What this teaches us": *"Editorial axes that touch markup (emphasis, strong, italics) need explicit scope permission at plan time, not word-swap assumptions."*
- **Rationale**: Phase 5 and Phase 6 reuse this content-authoring shape; pre-authorising emphasis-markup edits removes a predictable recurring deviation and the per-task tension-resolution overhead.

**Recommendation 2** (priority: low)
- **Template**: `templates/review/phase-review.md` § `### Search-Tool Discipline` (and optionally the project `CLAUDE.md` rg section).
- **Change**: Add a bullet: *"zsh does not word-split an unquoted `$VAR` into multiple path arguments — a space-joined multi-root string passed to `rg` becomes one (invalid) path, and `2>/dev/null` makes the resulting empty output read identically to a clean pass. Author multi-root sweeps with explicit inline paths or `${=VAR}`."* Pair it with the existing look-around note: *"the gate's `(?<!-)\b…\b(?!-)` / `(?!\s+propert)` regexes require `rg -P`/`--pcre2`."*
- **Evidence**: evaluator reflection (zsh word-split, count 1 — a silently-empty per-stem sweep that falsely read as "all absent", caught only by known-hit cross-check) and generator reflection (pcre2 look-around, count 2).
- **Rationale**: This exact completeness-sweep shape recurs in every phase review and content-authoring task; a silently-empty sweep is a correctness hazard in a completeness contract, where "zero hits" is the success signal.

**Recommendation 3** (priority: low)
- **Template**: Defer the promotion of a named `generator/content-authoring.md` variant (and a `composition-diagram.md` entry) until the shape has its **third** application, per the task-creation handoff's own catalogue observation.
- **Change**: No action this phase; re-evaluate at the Phase 5 or Phase 6 review. If the shape lands cleanly a third time, promote it from an ad-hoc general.md reshape to a first-class variant.
- **Evidence**: task-creation-result "Catalogue observation": the shape "will recur in Phase 5 (legal pages) and Phase 6 (kit READMEs)... If a third application confirms the shape, ms-4-review (or a later phase review) should consider promoting it."
- **Rationale**: Two data points (ms-4-1 + the planned Phase 5/6 tags) is not yet enough to freeze a variant; promoting prematurely risks baking in a shape that the legal/README content surfaces may bend.

---

## Phase 4-Specific Analyses

### Appendix A — Copy-Conformance & Editorial Audit

Independently verified against the live tree (not certified from ms-4-1's tables).

**Gate green + honest.** `cd marketing-site && npm run test` → **exit 0** (50 tests). `git diff` touches **no test file** — the 19-term banned list and the absolute em-dash gate are unmodified, and **zero** `BANNED_TERM_ALLOWLIST` entries were added. The gate carries 6 allowlist entries (all pre-existing, all for the Tailwind `block` display utility). For each I confirmed the `context` anchor is still a live substring of its matched line:
- `pages/index.astro` / `sek-in-slow sek-d3 block cursor-zoom-in` → live on line 62 ✓ (hero lightbox trigger `<button>`; NOT orphaned by the adjacent hero edits at lines 57/92)
- `pages/index.astro` / `class="block h-auto w-full"` → live on line 72 ✓
- `ProductShowcase.astro` / `class="block cursor-zoom-in` (27), `class="block h-auto w-full"` (32) ✓
- `LivePreview.astro` / `class="relative block cursor-zoom-in` (37), `class="block h-auto w-full"` (42) ✓

All 6 name a genuine `display:block` utility collision with an inline reason; none excuses prose. No em-dash allowlist exists. **Honest-green: confirmed.**

**Banned-term completeness re-enumeration (inventory-independent).** Per-stem distinct-token sweep across `src/pages`, `src/components`, `src/layouts` (`src/content` absent):
- 16 stems (`solution`, `page builder`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`) → **ABSENT**.
- `component` → `rg -niP '\bcomponent\b'` → **zero** (all raw hits are plural `components` import paths; gate is `\b`-bounded singular → structural non-match).
- `block` → `rg -niP '(?<!-)\bblock\b(?!-)'` → exactly **6 bare hits** (index.astro:62,72; ProductShowcase:27,32; LivePreview:37,42), each 1:1 with a live allowlist entry. Hyphenated `-block`, `blockquote`, `blocking` are structural non-matches.
- `custom` → `rg -niP '(?<!-)\bcustom\b(?!-)(?!\s+propert)'` → **zero** (all hits are `custom propert*`, gate-excluded).
- **Em-dash:** `rg $'—'` (U+2014) across all three roots → **exit 1, zero matches**. `EMDASH_SWEEP_DONE`. (CompareMatrix `&ndash;` is U+2013, not gated.)

Every surviving hit dispositions to an allowlist entry or a gate-excluded structural non-match. No banned term in rendered or comment prose. **Reconciliation holds under independent re-run.**

**Lead message (per page).** Home hero (`index.astro:57`) now reads *"Build a section in one place, with the whole thing in view, so your focus stays on the work and its meaning carries through to the editor."* — a near-verbatim match to the canonical lead in `messaging-hierarchy-v1.md:13` (*"one place to build a section, with the whole thing in view, so focus stays on the work and meaning carries through to the editor"*). Leads from concern-unification/co-location, **not** data-loss; lost-values/reconciliation sit only as the safety-net proof in MechanismGrid/MechanismSpine, exactly as the hierarchy prescribes. Other leads conformant (how-it-works → co-location; compare → "complete, usable product. Not a trial."; starter-kit → install, the highest-conviction door; article → co-location/meaning-survival). **No data-loss-led framing anywhere.**

**Parallel-doors CTAs.** CtaBand is composite (framing + support slots + real `<Button href="/starter-kit">Get the starter kit</Button>`); ConvertBand is composite (Bitter framing + `<Button>Download the starter kit</Button>`); footers/off-ramp rows carry the read/compare/docs/wp.org doors. Install is the conviction door, never a forced-first single funnel. No bare slogan, no bare button.

**No manufactured social proof.** Targeted sweep (trusted-by / join N / used-by / N developers|users|downloads|stars|customers|installs / testimonial / case-study / star-rating / loved-by) → **zero prose matches** (the one hit is an Icon.astro code comment "used by the default", a glyph-rendering note). The article byline is a real author, not adoption proof. Proofs are architectural/feature-evidenced throughout.

**Mechanics spot-check.** Headings sentence-case (h1 "A section editor for WordPress", "How SEK works"). Both italics-for-emphasis instances converted to weight — `<em class="italic">` → `<strong>` (index.astro:92, confirmed in diff) and `italic` utility removed from the pull-quote (ArticleReadingBody.astro:29, confirmed in diff; set-off preserved by `font-medium`+`2xl`+`border-l-2`). A tree sweep for `\bitalic\b|<em[ >]` returns one hit — a BaseLayout comment about the self-hosted italic font *face*, not emphasis markup. Proper-noun casing exact (WordPress, SEK, git, YAML, Blade). Category noun "a section editor for WordPress" present.

**Scope-only-copy.** `git show --stat` confirms the commit touches only 2 source files (3 lines) + spec.md (1 AVL line) + handoff bookkeeping. No `href` changed, no component API/prop changed, no `src/config/*.ts` touched, `SHOW_ARTICLES` untouched, the four `href="#"` exemptions intact, no class-layout change beyond the single `italic` token removal. The one structural deviation (hero lead reshape) is confined to prose inside the existing `<p>`.

**AVL A3 non-regression.** `spec.md` diff confirms A3's `Current Status: Confirmed` and `Validated When: Phase 3 (ms-3-2)` are **unchanged**; only the Outcome cell appended the Phase-4 full-site corroboration sentence. No re-closure, no provenance overwrite. The full-site sweep is recorded as corroborating evidence, exactly as required. No legitimate-copy over-trigger surfaced (zero new allowlist entries), consistent with A3.

**Verdict: MET.** Copy passes the em-dash and banned-word gates and the editorial pass; leads with concern-unification; parallel-doors CTAs; no manufactured social proof; category noun "section editor for WordPress" present. The sole open item (M1) is an out-of-scope factual-accuracy note, correctly deferred and re-carried, not part of this criterion.

---

## Recommendation: APPROVE

Phase 4's deliverable is sound and its acceptance criterion is MET. The voice gate is green **honestly** (no test-file change, no allowlist additions, no em-dash exemption), the completeness contract holds under fully independent re-enumeration, the Home hero leads with concern-unification as a near-verbatim match to the messaging hierarchy, CTAs are composite parallel-doors, there is no manufactured social proof, the diff is strictly copy-only (3 source lines), and AVL A3's Phase-3 provenance was preserved while honouring the corroborating full-site sweep. The two recorded deviations (hero lead-message reshape; italics→weight markup/token changes) are both pre-sanctioned, correctly scoped, and are **ratified by this review**.

The single finding (M1) is a factual-accuracy defect that is genuinely **outside** this phase's voice-conformance scope — it involves no banned term, em-dash, or named editorial axis — so it does not make the appendix UNMET and does not gate APPROVE. It is surfaced, dispositioned, and the `COORDINATION-NOTE (open)` token at `progress/session-017.md:96` is **left open deliberately**, re-carried and routed to a dedicated content-accuracy follow-up sequenced with ms-6-2 (so the marketing starter-kit page and the kit README tell one consistent install story). It must be flipped to `(closed: ...)` only by the task that lands that copy correction, and must not be silently dropped in a future sweep.

Template recommendations 1–3 (pre-authorise emphasis-markup edits in the content-authoring shape; add the zsh word-split sweep note; defer the content-authoring variant promotion to its third application) are improvements for Phases 5–6, not Phase-4 blockers.
