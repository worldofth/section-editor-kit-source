# Code Review: docs-site - Phase 9: Changelog + consistency sweep + deploy verification

## Summary

Phase 9 is the last content phase before the full-spec review (ds-review-full). It has one
implementation task (ds-9-1) plus this review. ds-9-1 authored `changelog.mdx` over its stub
(hand-curated, version grounded in the live plugin header), ran a whole-site badging + cross-link
consistency sweep across all pages, dispositioned the two intentionally-unlinked pages
(`reference/field-types/select.mdx`, `premium-badge-demo.mdx` — both **deleted**, with a real inbound
cross-link fixed in place before deleting `select.mdx`), verified the production build (exit 0), and
re-deferred the `site`/sitemap carry-forward (ds-1-review L3) with `site` left unset.

The shipped docs site is in good shape: build is green and independently reproduced, the tier-label
leak grep is clean, both unlinked pages reached a terminal state with no dangling references, scope is
tightly contained to four content files, `netlify.toml` topology is intact, and A3 correctly stays
`Refined` (no live deploy occurred, so no overclaim to `Confirmed`).

The one real problem is the **coordination-note ledger** — Phase 9's distinctive closure burden. The
documentation step recorded every closure and re-carry as *narrative* in `session-023.md`, but did NOT
emit them in the canonical greppable token form the documentation prompt's Step 6 mandates
(`COORDINATION-NOTE (open): [ds-9-1 → …]` / `COORDINATION-NOTE (closed: ds-9-1)`). Consequently the
ledger the full-spec review will sweep is *dirtier* than the narrative implies: three genuinely-closed
`[→ ds-9-1]` notes still grep as `(open)` (false positives), and the four freshly re-carried notes are
invisible to the sweep entirely (the `[ds-9-1 → domain-binding]` one has no backing token anywhere and
silently vanishes). This is exactly the drift the load-bearing Phase-9 sweep existed to prevent, so
this review recommends a tightly-scoped review-fix before ds-review-full.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/src/content/docs/changelog.mdx` | +55/-3 | PASS — hand-curated, grounded, no tier-mechanism leak |
| `docs-site/src/content/docs/defining-sections/field-types.mdx` | +2/-5 | PASS — dropped the sentence pointing at the now-deleted `select.mdx`; prose reads clean |
| `docs-site/src/content/docs/premium-badge-demo.mdx` | deleted (-31) | PASS — zero inbound links; component-exercise rationale satisfied by 6 shipped pages |
| `docs-site/src/content/docs/reference/field-types/select.mdx` | deleted (-91) | PASS — meta-authoring content unsuitable for public docs; product content duplicated in the catalogue |
| `.context/praxis/specs/docs-site/progress/session-023.md` | +180 | WARN — coordination-note section written as prose, not canonical greppable tokens (M1) |

Scope containment verified via `git diff 129477d0..88be57d7 --name-status`: only the four content
files above (2 modified, 2 deleted). No edit to `astro.config.mjs`, `netlify.toml`, `_generated/`, any
`src/` React source, or any plugin file. No `docs-site/netlify.toml` was added (`find -iname
netlify.toml` → only `./netlify.toml`).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| docs-build | PASS | `cd docs-site && npm run build` → exit 0 (independently re-run). 43 field-type fragments emitted, 33 HTML pages built, Pagefind index built. Build log still emits `[WARN] [@astrojs/sitemap] … requires the site option. Skipping.` — expected, `site` unset. |
| Consistency sweep (tier-label leak grep) | PASS | `rg -n -i 'global\.yaml\|feature.?flag\|SEK_PRO\|isPremiumActive\|licens\|build flag' docs-site/src/content/docs/` → one hit (`schema-evolution/changing-config-safely.mdx:86`, "an unwired `global.yaml`, a YAML typo"). Read in context (a `sections`/`children`-resolve-to-nothing troubleshooting note, no Premium marker), this is a generic YAML-misconfiguration example, not a tier-gating exposition. Benign. |
| Unlinked-page disposition | PASS | Both pages absent from disk; `rg 'field-types/select\|premium-badge-demo' docs-site/src/content/docs docs-site/astro.config.mjs` → 0 hits. Terminal state, no dangling reference. |
| Prose-only / no embedded screenshots | PASS | `rg -n '!\[\|astro:assets\|\.png' docs-site/src/content/docs/` → img-sweep-exit=1 (no matches). |
| Deploy / `site` | PASS | `netlify.toml` intact (`base=docs-site`, `command="npm run build"`, `publish="dist"`, `NODE_VERSION=24.9.0`). No `site:` key in `astro.config.mjs` (grep exit 1). No `sitemap*.xml` in `dist/`. No fabricated URL (`netlify.app`/`sectioneditorkit.com` → 0 concrete hits). |
| Coordination-note ledger (closure gate) | **FAIL** | Fresh re-carries and closures written as narrative in session-023, not as canonical greppable tokens; the `rg 'COORDINATION-NOTE (open)'` sweep of session-023 returns exit 1 (M1/L1 below). |
| Type-check / Lint / Tests / Build (root) / docs-test | N/A | No `.ts`/`.tsx`/`.php`/`.mjs` source touched this phase (content MDX + a content-page edit only). Confirmed via name-status. |

## What's Good

- **Changelog is exactly what the spec asked for.** One hand-curated `## 1.0.0 — current` entry, version
  grounded by re-reading `section-editor-kit.php` (`Version: 1.0.0`), no fabricated multi-version
  history, no git-log parsing, frontmatter preserved verbatim (`title: "Changelog"` quoted +
  `description`). Crucially it is disciplined about tier labels: it explicitly states the Premium badge
  "answers only whether a capability ships in the free or the premium download, nothing about how that
  split is implemented" — the exact leak class ds-6-1 review caught, actively guarded against here.
- **The `select.mdx` deletion was done correctly, not naively.** The generator ran the "confirm no other
  page cross-links to it" check the ledger prescribed, found a real live inbound link from
  `defining-sections/field-types.mdx`, and fixed it in place *before* deleting — a textbook
  `spec-assumption-verification` + `test-failures-never-out-of-scope` application that avoided shipping a
  build-breaking dangling link.
- **Deploy honesty.** No fabricated `site` URL was baked in to avoid the sitemap warning; the warning is
  left standing as the honest consequence of an unset `site`. A dry-run deploy-render recorded honestly,
  not a claimed live render.
- **Enumeration rigour.** The sweep enumerated the full content tree at runtime and reconciled every page
  to an explicit disposition, and the evaluator independently traced the `config-editor.mdx` "premium
  plugin's own directory" claim to the live PHP (`is_plugin_active` — no license/feature-flag machinery)
  rather than accepting a plausibility judgment.

---

## Section 1: Code Findings

Findings are numbered within each severity. There are no Critical or High findings; the shipped docs
site is sound. The two findings both concern the coordination-note register — Phase 9's load-bearing
closure artefact.

### Critical (C)

None.

### High (H)

None.

- **Changelog quality**: confirmed good (see What's Good). Not a finding.
- **Premium tier-label discipline**: leak grep clean across all pages; the one grep hit and the
  `config-editor.mdx` cross-plugin mention are both legitimate (verified against live PHP by the
  evaluator). No mechanism/build-flag/licensing exposition anywhere. Not a finding.
- **Unlinked-page disposition executed**: both pages deleted, terminal, no dangling reference. Not a
  finding.
- **Cross-link integrity**: build green (Starlight's link checker would fail on a broken link); the one
  real dangling link (`select.mdx`) was fixed in place before deletion. Not a finding.
- **Scope containment**: contained to four content files. Not a finding.
- **MDX-comment hazard**: no live `{/* */}` comments introduced. Not a finding.

### Medium (M)

**M1 — The four freshly re-carried coordination notes were not emitted in the canonical greppable token
form; the `[ds-9-1 → domain-binding]` re-carry silently vanishes from the closure sweep.**

The ds-9-1 documentation prompt Step 6 explicitly instructs the documentation step to write
`COORDINATION-NOTE (open): [ds-9-1 → capture-top-up] …` (or `[ds-9-1 → domain-binding]`) for each
deferred item. Instead, `progress/session-023.md` (lines 169–180) records them as prose bullets under a
`### Opened (COORDINATION-NOTE open — carried forward)` header, e.g. ``**`[ds-9-1 → capture-top-up]`**:
…`` — WITHOUT the literal `COORDINATION-NOTE (open):` token on each item. Verified: `rg -n
'COORDINATION-NOTE \(open\)' progress/session-023.md` → exit 1 (no matches).

Consequence: ds-review-full's mandatory closure sweep (`rg -n 'COORDINATION-NOTE (open)'` across
`progress/` and `tasks/`) will NOT surface the four items ds-9-1 consciously deferred:
(1) the `editor-inactive-fields-panel` + `premium-global-sections-list` shots, (2) the `UsageIndexer.php`
empty-data gap, (3) the ~17-admin-PNG `WP_DEBUG_DISPLAY` re-shoot, and (4) the `site`/domain-binding
deferral. Items (1)–(3) happen to still be *backed* by the original `[ds-4-2]` tokens in session-013
(which grep as open, though under the stale ds-4-2 owner rather than the ds-9-1 re-carry), so their
substance survives by accident. But item (4), `[ds-9-1 → domain-binding]`, has **no backing token
anywhere** — the `site` deferral was previously tracked as ds-1-review L3 (a coordination-note-less
carry), so after Phase 9 it exists only as session-023 prose and will silently vanish from the sweep.
This is precisely the "silently-surviving note is a Medium finding" case the review prompt pre-declares.

*Failure scenario*: ds-review-full runs its closure sweep, finds the three stale `[ds-4-2]` tokens
(wrong owner) plus three false-open `[→ ds-9-1]` tokens (see L1), and finds zero `[ds-9-1 → …]`
re-carries — reaching the wrong conclusion about which items are genuinely still deferred and losing the
domain-binding carry entirely.

*Fix (review-fix, no source change)*: in `session-023.md`, re-emit each of the four re-carries as a
canonical line, e.g. `COORDINATION-NOTE (open): [ds-9-1 → capture-top-up] editor-inactive-fields-panel …`
and `COORDINATION-NOTE (open): [ds-9-1 → domain-binding] astro.config.mjs site unset …`, so
`rg 'COORDINATION-NOTE (open)'` returns them.

### Low (L)

**L1 — The three genuinely-closed `[→ ds-9-1]` coordination notes still carry `COORDINATION-NOTE (open)`
on disk; the three superseded `[ds-4-2]` tokens are not reconciled.**

Three notes are genuinely closed by this phase's work but their source tokens were never flipped:
- `progress/session-019.md:60` — `[ds-7-1 → ds-9-1]` editor-track prose-only (reconciled; the shot
  itself re-carried under M1).
- `progress/session-021.md:79` — `[ds-8-1 → ds-9-1]` screenshot wiring deferred (reconciled prose-only).
- `progress/session-021.md:80` — `[ds-8-1 → ds-9-1]` unlinked pages (both deleted this phase).

These will grep as `(open)` in ds-review-full's sweep — false positives that misrepresent the ledger.
Additionally the three `[ds-4-2]` tokens (`session-013.md:56,62,68`) are superseded by the M1 ds-9-1
re-carries and should be reconciled (flip to `(closed: phase-9-review)` with the ds-9-1 tokens now
owning the substance) so the ledger has exactly one live token per still-deferred item.

This is register hygiene — the shipped docs are unaffected — and mirrors the ds-8-review L1 finding
(flipping the `[ds-6-1 → ds-8-1]` token, dispositioned Low and routed to review-fix). Recommended fix:
flip the three closed `[→ ds-9-1]` tokens to `(closed: phase-9-review)` and reconcile the three
`[ds-4-2]` tokens, in the same review-fix that lands M1.

**L2 — Handoff self-report numeric slips (no site defect).** The generator handoff states the sidebar
carries "four wholly-premium entries" (actual: **three** — `core-concepts/global-sections`,
`defining-sections/global-sections-authoring`, `schema-evolution/mass-migration`, confirmed by grep and
consistent with every prior phase) and that "five pages" import the Premium components (actual: **six**,
including `changelog.mdx` authored this same phase). Both are cosmetic narrative slips in the handoff's
own prose, already flagged by the evaluator; the shipped state is correct. Worth not echoing the "four"
figure forward into ds-review-full.

### Process Observations

#### Common Friction Points
Both the generator and evaluator reflections independently report the same `rg -h` short-flag collision
(intended "no filename", but `-h` is `--help` in ripgrep, unlike GNU grep). Each lost one round to it.
This is the same GNU-grep-muscle-memory-vs-rg family the project CLAUDE.md already documents for `-r`.

#### Effective Patterns
- Dispatching a background Explore agent to trace the `config-editor.mdx` cross-plugin claim to the live
  PHP (rather than trusting the generator's plausibility judgment) resolved cleanly in one round — a good
  independent-verification pattern for tier-label leak assessment.
- `npm run build` passed first try both before and after edits; the read-before-edit discipline caused no
  friction because every edited file was already read during the sweep.

#### Prompt Improvement Recommendations
The one systemic gap is that neither the documentation step nor the evaluator caught that the canonical
coordination-note tokens were never emitted (see Section 3, Recommendation 1). The evaluator's Phase 5
verified the generator's *enumeration* of the closed/open sets but explicitly treated the on-disk token
form as out of scope ("the documentation step … owns the on-disk edit"), so the format miss slipped past
both gates. A self-grep verification step would have caught it.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

ds-9-review has no prescribed lessons of its own. ds-9-1's three prescribed lessons
(`tasks/index.yaml` + `session-023.md`):

- **`spec-assumption-verification` (weight 3)** — **Confirmed applied, code-evidenced.** The plugin
  version was re-read from the live header (`Version: 1.0.0`) before writing the changelog, and the
  "no other page cross-links to `select.mdx`" grep was actually run (surfacing the real
  `field-types.mdx` link) rather than trusting the ledger's "recommended default: delete" framing. The
  `git diff` confirms the cross-link was dropped before deletion. No spec.md A3 overclaim (diff empty;
  A3 stays `Refined`, correct for a dry-run). Genuinely effective.
- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — **Applied for the two content
  contracts, but under-applied on the third (the coordination-note ledger).** The whole-site sweep and
  the 28-target cross-link check were genuinely enumerate-then-reconcile. The coordination-note ledger,
  however, was enumerated and reconciled *in narrative* but NOT reconciled into the canonical greppable
  register the contract actually requires (M1/L1). The lesson's spirit — "reconcile item-by-item against
  the durable artefact" — was not fully honoured for the register whose entire purpose is to be swept.
- **`test-failures-never-out-of-scope` (weight 5)** — **Confirmed applied.** Build re-run after every
  edit, exit 0 both times; the dangling-link dependency was fixed in scope before the final build. No
  red gate passed through.

### Suggested Actions

- No new lessons. No weight changes. The three prescribed lessons remain well-targeted.
- Consider sharpening the *summary* of `enumerate-then-reconcile-for-completeness-contracts` to make
  explicit that a completeness contract is satisfied only when the reconciliation lands in the **durable
  greppable artefact** the downstream consumer scans, not merely in prose narrative — this phase's M1 is a
  textbook case of narrative-reconciliation passing while artefact-reconciliation silently failed. This
  is a candidate summary rewrite, not a weight change; defer to the human at the decision gate.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-9-1** (`task-creation` via `standard-pipeline.yaml`, generator=`general.md`,
evaluator=`prompt.md`, documentation=`deviation.md`; 13 customisations recorded).

- **Prompt effectiveness**: High. The generator prompt correctly framed the three deliverables, the
  honesty-gated `site` disposition, and the prose-only screenshot decision; the generator delivered all
  three cleanly on a first-try build. The static context file (`ds-9-1-sources.md`) that consolidated the
  35-page tree + grounding sources + the open-note ledger paid off — the generator did not have to
  reassemble that from four predecessor handoffs.
- **Prompt issues**: One real gap. The documentation prompt Step 6 named the token strings
  (`COORDINATION-NOTE (closed: ds-9-1)`, `COORDINATION-NOTE (open): [ds-9-1 → …]`) but did not require
  them to be emitted as literal per-item tokens (vs. a section header) NOR require a self-grep
  verification. The haiku documentation model rendered them as prose headers/bullets, defeating the
  greppability the whole ledger depends on (M1/L1).
- **Template catalogue usage**: `documentation/deviation.md` was the right pick (real design latitude +
  a real AVL touchpoint). The A3-stays-Refined handling worked exactly as intended.
- **Validations accuracy**: The evaluator's coordination-note check verified the generator's *enumeration*
  but not the *on-disk token form* of the written session — so it passed a session whose canonical tokens
  were absent. The validation was one step too shallow for a load-bearing closure gate.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-9-1 | `templates/base/standard-pipeline.yaml` | 13 customisations | Generator/evaluator adapted as content+config brief (consistent with ds-5-1..ds-8-1); no structural deviation. Documentation step emitted coordination notes as prose rather than canonical tokens (the M1 defect). |

### Pattern Observations

- **Customisation candidates**: The content-authoring adaptation of `generator/general.md` has now
  recurred across ds-5-1/6-1/7-1/8-1/9-1 (5 tasks) with the same shape. This is a strong candidate for a
  dedicated `generator/content-authoring.md` variant so each content phase stops re-deriving the same
  brief. (Cross-phase pattern; flag for the full-spec review's retrospective, not urgent this phase.)
- **Context removal candidates**: None — the staged `ds-9-1-sources.md` was used.
- **Optional step candidates**: None.
- **Handoff format candidates**: The coordination-note section of the documentation handoff/session is
  the one format that failed a downstream consumer (the closure sweep). See Recommendation 1.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/documentation/deviation.md` § the Coordination-Note Carry-Forward Register
  step (Step 3b), and mirror into `templates/documentation/standard.md` if it carries the same step.
- **Change**: Require each closed/open note to be written as a **literal per-item token on its own line**
  — `COORDINATION-NOTE (closed: <task-id>): …` / `COORDINATION-NOTE (open): [<task-id> → <owner>] …` —
  explicitly NOT as a section header or a bulleted paraphrase. Add a mandatory self-verification: after
  writing the session, run `rg -n 'COORDINATION-NOTE \(open\)' <this-session-file>` and confirm the count
  equals the number of items in the "opened/carried-forward" set; if it returns fewer, the tokens were
  not emitted correctly.
- **Evidence**: ds-9-1 — `session-023.md` recorded all four re-carries and three closures as prose under
  `### Opened (…)` / `### Closed (…)` headers; `rg 'COORDINATION-NOTE (open)' session-023.md` → exit 1,
  so the load-bearing closure sweep sees none of them (M1). The `[ds-9-1 → domain-binding]` note has no
  backing token anywhere and silently vanishes.
- **Rationale**: The register's only value is that a later phase can `rg` it. A narrative that reads
  correctly to a human but returns zero grep hits defeats the entire mechanism at the worst possible
  moment — the last phase before full-spec closure.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` § the coordination-note-closure check (the phase-specific
  ledger verification).
- **Change**: The evaluator's coordination-note check should re-run `rg -n 'COORDINATION-NOTE \(open\)'`
  against the just-written progress session (not only cross-check the generator's *enumeration*), and
  confirm the greppable count matches the re-carried set. Verifying enumeration-in-narrative without
  verifying token-emission-on-disk is what let the M1 format defect pass this gate.
- **Evidence**: ds-9-1 evaluator Phase 5 verified the generator handoff's closed/open enumeration and
  explicitly deferred the on-disk token state ("the documentation step … owns the on-disk edit"), so the
  missing canonical tokens were never caught.
- **Rationale**: A closure gate that checks the narrative but not the artefact the next phase scans is a
  gate with a blind spot exactly where it matters most.

---

## Phase 9-Specific Analyses

### Appendix A — Closure Readiness Verification

| Contract | Present/Resolved? | Evidence — file/citation | Verdict |
|----------|-------------------|--------------------------|---------|
| **Changelog** present, hand-curated, version grounded, not generated-from-git | Yes | `changelog.mdx` — one `## 1.0.0 — current` entry; `section-editor-kit.php:6` → `Version: 1.0.0`; frontmatter quoted title + description; explicit "not generated-from-git" statement | PASS |
| **Whole-site tier-label discipline** — leak grep clean | Yes | `rg -i 'global\.yaml\|feature.?flag\|SEK_PRO\|isPremiumActive\|licens\|build flag'` → 1 benign hit (`changing-config-safely.mdx:86`); `config-editor.mdx` cross-plugin claim traced to `is_plugin_active` in live PHP by evaluator (no gating machinery). Changelog explicitly disclaims "how that split is implemented". | PASS |
| **Unlinked-page dispositions** — terminal, no dangling reference | Yes | `premium-badge-demo.mdx` = **deleted**; `reference/field-types/select.mdx` = **deleted** (inbound link from `field-types.mdx` fixed in place first). `rg 'field-types/select\|premium-badge-demo' docs-site/src/content/docs docs-site/astro.config.mjs` → 0 hits. Empty `reference/field-types/` dir removed. | PASS |
| **Cross-link integrity** — dev ⇄ reference ⇄ concept links resolve | Yes | Build green (Starlight link checker); 28 distinct targets reconciled against sidebar slugs; the one real dangling link fixed pre-deletion. | PASS |
| **Deploy / `site`-sitemap** — topology intact, no fabricated URL | Yes (Acceptable-B) | `netlify.toml` root-only, `base/command/publish/NODE_VERSION` unchanged; no `docs-site/netlify.toml`; `site:` absent from `astro.config.mjs`; no `dist/sitemap*.xml`; no `netlify.app`/custom-domain URL baked in. Dry-run recorded honestly. | PASS |
| **Coordination-note ledger** — every pre-phase open note closed or consciously re-carried, none silent | **No — greppable ledger not clean** | 6 pre-phase on-disk `(open)` tokens (session-013 ×3 `[ds-4-2]`; session-019 ×1, session-021 ×2 `[→ ds-9-1]`). The 3 `[→ ds-9-1]` are substantively closed but still grep `(open)` (L1). The 4 fresh re-carries live only as session-023 prose; `rg 'COORDINATION-NOTE (open)' session-023.md` → exit 1 (M1). `[ds-9-1 → domain-binding]` has no backing token and silently vanishes. | **FAIL (M1/L1)** |
| **AVL disposition (A3)** — advances to Confirmed only on a live deploy | Correct | spec.md:114 A3 = `Refined`, Phase 1 (ds-1-3); `git diff -- spec.md` empty this phase. Dry-run recorded, local-build re-verification noted, no overclaim to Confirmed. ds-1-review L3 correctly tracked via coordination note, not an AVL row. | PASS |
| **Scope containment** — `_generated/`, `src/`, plugins, other pages untouched | Yes | `git diff 129477d0..88be57d7 --name-status` → only `changelog.mdx` (M), `field-types.mdx` (M), `premium-badge-demo.mdx` (D), `select.mdx` (D). | PASS |

**Closure verdict**: Seven of eight contracts PASS. The eighth — the coordination-note ledger, which is
the *reason Phase 9 exists as a distinct closure phase* — FAILS on greppability: the narrative is
complete and correct, but the canonical tokens the full-spec review will sweep are absent (M1) and three
closed notes still show open (L1). Because the very next step (ds-review-full) opens with this sweep,
the ledger must be made grep-clean before that step, not deferred.

---

## Recommendation: REQUEST_CHANGES

The shipped docs site is sound — changelog grounded and leak-free, both unlinked pages cleanly deleted
with the one real dependency fixed in place, build green and independently reproduced, deploy topology
intact with no fabricated URL, A3 correctly held at `Refined`, and scope tightly contained. There are no
Critical or High findings.

However, Phase 9's distinctive and load-bearing burden is *closure*: leaving a clean coordination-note
ledger for the full-spec review's opening sweep. That contract is not met. The re-carried notes were
written as narrative rather than the canonical `COORDINATION-NOTE (open): [ds-9-1 → …]` tokens the
documentation prompt's Step 6 required, so `rg 'COORDINATION-NOTE (open)' session-023.md` returns
nothing (M1) — and the `[ds-9-1 → domain-binding]` re-carry, which has no backing token anywhere, will
silently vanish from the sweep. Compounding it, three genuinely-closed `[→ ds-9-1]` tokens still grep as
open (L1). Since ds-review-full begins with exactly this sweep, a dirty ledger here directly poisons the
closure it is meant to enable — and the review prompt pre-declares a silently-surviving note a Medium
finding.

The fix is small and touches no source: a review-fix that (1) re-emits the four re-carries as canonical
`COORDINATION-NOTE (open):` tokens in `session-023.md`, and (2) flips the three closed `[→ ds-9-1]`
tokens to `(closed: phase-9-review)` and reconciles the three superseded `[ds-4-2]` tokens so the ledger
has exactly one live token per still-deferred item. Recommend running that review-fix, then re-running
`rg 'COORDINATION-NOTE (open)'` across `progress/` + `tasks/` to confirm the ledger greps clean before
ds-review-full. L2 (handoff numeric slips) needs no action beyond not echoing the "four badges" figure
forward.
