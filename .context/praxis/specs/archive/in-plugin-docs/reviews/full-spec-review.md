# Full-Spec Review: in-plugin-docs

## Executive Summary

The `in-plugin-docs` spec is a coherent, cleanly-bounded whole. A single doc-link substrate (one domain constant, one filtered URL-joining helper, one static path registry) was built in Phase 1 and consumed identically by all five orientation surfaces added in Phases 2-5, with premium reaching the free substrate fully-qualified behind the existing version gate and no new guard. Every acceptance criterion is MET at HEAD, both PHPUnit suites are green, `dist/` is byte-identical, and the hardcoded-URL and voice sweeps resolve exactly as the spec predicted. No new code findings; the review recommends **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| section-editor-kit/section-editor-kit.php | +`SEK_DOCS_BASE_URL`, `SEK_VERSION`→1.1.0, registrar wiring (l.47,87) | PASS |
| section-editor-kit/includes/helpers.php | +`sek_docs_url()` (function_exists + in-body filter) | PASS |
| section-editor-kit/includes/DocsLinks.php (new) | 14 path-only methods + `fieldTypeAnchor()` | PASS |
| section-editor-kit/includes/DocsHelpTabs.php (new) | 4 admin tabs + editor-tips tab + shared `editorTips()`/`renderTipParagraph()` | PASS |
| section-editor-kit/includes/AdminPages.php | +hub submenu + `renderHelpResourcesPage()` + empty-state inline link (l.865) | PASS |
| section-editor-kit/includes/Settings.php | +Google Maps inline link (l.108) | PASS |
| section-editor-kit/includes/Strings.php | +docs/tip/hub strings, free domain | PASS |
| section-editor-kit-pro/section-editor-kit-pro.php | `SEK_PRO_REQUIRES_SEK_VERSION`→1.1.0 + header lines; duplicate gate preserved | PASS |
| section-editor-kit-pro/includes/DocsHelpTabs.php (new) | 4 premium tabs, gated Global Sections, `\sek_docs_url()`/`\SEK\DocsLinks`, no new guard | PASS |
| section-editor-kit-pro/includes/Bootstrap.php | registrar wiring on `admin_menu` with `$globalConfig` | PASS |
| section-editor-kit-pro/includes/Strings.php | +premium docs strings, premium domain | PASS |
| tests/* (free: DocsLinksTest, DocsHelpTabsTest, AdminPagesTest, SettingsTest; premium: DocsHelpTabsTest, VersionGateTest) | new + extended suites | PASS |

Non-production churn (spec/plan/reviews, lessons, praxis templates, commands.json) is task-pipeline bookkeeping and is out of code scope.

## What's Good

- **True single-source substrate.** The domain literal exists in exactly one production location (`section-editor-kit.php:29`); every one of the five surfaces reaches its URL through `sek_docs_url(DocsLinks::x())`. No surface inlines a slug or a domain.
- **Clean cross-plugin boundary.** Premium consumes the free helper and registry fully-qualified (`\sek_docs_url()`, `\SEK\DocsLinks::x()`) behind the existing `plugins_loaded` priority-10/20 gate, with a docblock explicitly naming why no new existence guard is added. The duplicate-by-design `version_compare` predicate was mirrored, never consolidated.
- **Disciplined shared factoring.** The five editor tips live in one place (`DocsHelpTabs::editorTips()`), and their per-tip markup in one place (`renderTipParagraph()`), consumed byte-identically by both the MetaBox tips tab and the hub. The N=2 borderline was resolved toward factoring precisely because the shared content must not drift.
- **Consistent conventions across phases.** Free and premium registrars share the same `addTab()` shape; strings follow the `Strings.php` static-method + `__()` convention in each plugin's own domain; help tabs use the grounded `load-{suffix}` attach pattern uniformly.
- **Verification-driven discipline.** Slugs re-verified against live `astro.config.mjs` at every content phase; the `fieldTypeAnchor` scheme empirically confirmed against a real docs-site build (all 43 field types).

---

## Section 1: Code Findings

No Critical, High, Medium, or Low code findings. Every prior-phase finding was an Assumption-Validation-Log annotation gap (documentation, not code) and each was resolved via its phase review-fix before this review (see Previous Review Integration).

### Critical (C)
None.

### High (H)
None.

### Medium (M)
None.

### Low (L)
None.

### End-to-End Data Flow Analysis

The one primary data path — a docs URL — is traced end to end and is intact at every touchpoint:

`SEK_DOCS_BASE_URL` (`section-editor-kit.php:29`, the sole domain literal, trailing slash load-bearing) → `sek_docs_url($path)` (`helpers.php:106-110`: `SEK_DOCS_BASE_URL . ltrim($path,'/')` then `apply_filters('sek_docs_url', …)`) → `\SEK\DocsLinks::x()` (path strings only, no domain) → the five consuming surfaces:

1. **Free admin Help tabs** — `DocsHelpTabs::addTab()` (`esc_url(sek_docs_url($docsPath))`), four tabs: Sections→`configAndYaml`, Content Types→`configuration`, Config Edit→`configEditor`, Google Maps→`fieldTypeAnchor('map')`.
2. **Two inline links** — empty-state `AdminPages.php:865` (`sekYml`), Settings `Settings.php:108` (`fieldTypeAnchor('map')`).
3. **Editor MetaBox tips tab** — `buildEditorTipsContent()` → `renderTipParagraph()` → `sek_docs_url`, gated on `$screen->base==='post' && hasConfig()`.
4. **Four premium Help tabs** — `SEKPro\DocsHelpTabs::addTab()` (`\sek_docs_url(...)`), Section Usage/Mass Migration→`massMigration`, Global Sections list→`globalSections`, edit→`globalSectionsAuthoring`.
5. **Help & Resources hub** — `renderHelpResourcesPage()`: 11 `renderDocsLinkParagraph(DocsLinks::x(), …)` link-outs + the shared `editorTips()` list via `renderTipParagraph()`.

No data is produced-but-unconsumed (all 15 `DocsLinks` methods have a live caller across free surfaces + premium; `livePreview`/`composingPages`/`fieldTypes`/`fieldTypesCatalogue` are hub-only consumers) and none is consumed-but-unproduced. Field/registry shapes are identical at every callsite (a `[tip, docsPath]` pair, a path string, an escaped anchor).

### Cross-Phase Consistency

Naming, escaping, and attach conventions are uniform across all five phases. Both registrars capture `load-{suffix}` for fixed-suffix screens and use `current_screen` only where no fixed suffix exists (the MetaBox). Escaping is identical everywhere (`esc_html()` on text, `esc_url()` on href, surrounding `<p>`/`<a>` markup never wrapped in a single `esc_html()`). The premium registrar is a faithful twin of the free one (same `addTab()` body, own text domain). The Phase-5 shared-tips factoring did not regress the Phase-3 MetaBox tab — both now render through the same `renderTipParagraph()`, confirmed by the still-green `DocsHelpTabsTest`. No drift where a later phase re-implements an earlier concept differently.

### Completeness Check

Every planned capability shipped and nothing unplanned was added. All nine admin surfaces from the phase table carry a Help tab; the editor tips tab is present only on SEK-configured post-edit screens; both inline links and the hub exist. The one recorded deviation (`ipd-4-1`: Section Usage reuses `DocsLinks::massMigration()` rather than inventing a `sectionUsage()` method) is a verification-driven, prompt-anticipated choice grounded against the live sidebar — not a dropped capability. The optional `doc-link-substrate.md` diagram was deliberately left uncreated (plan flagged it as likely over-documentation for a feature this size); acceptable.

### Component Boundary Analysis

Free and premium boundaries are clean: the free plugin owns the substrate (constant, helper, registry) and its own help copy in `section-editor-kit`; premium owns only its own help copy in `section-editor-kit-pro` and consumes the substrate read-only. No overlapping responsibility (each plugin registers only its own tabs), no gap (the version gate is the existence guard), no stale reference (premium fully-qualifies every free symbol). The two Global Sections tabs are registered inside the `$globalConfig !== null` gate, mirroring the submenu registration, so their `load-{suffix}` hooks never attach when `global.yaml` is absent.

### Previous Review Integration

Phase verdicts: P1 APPROVE, P2 APPROVE, P3 REQUEST_CHANGES, P4 REQUEST_CHANGES, P5 APPROVE. Every REQUEST_CHANGES (and the P1/P5 non-blocking M1s) was the *same* finding class — the documentation step not annotating the spec.md AVL with the partial evidence that phase produced (P1 M1: A1/A4; P3 M1: A5/A3; P4 M1: A1/A4; P5 M1: A3). Each was routed to a phase review-fix (progress sessions 002, 009, 012, 015) and landed. Confirmed at HEAD: spec.md rows A1, A3, A4, A5 now each carry per-phase partial-evidence annotations naming the exact tasks and verification methods. Nothing fell through the cracks. The low-priority notes (P5 L1 shared-markup duplication) were addressed by the `renderTipParagraph()` factoring visible in the current source.

### Spec Fidelity

The implementation matches the specification with no silent drift. The single budgeted deviation (`ipd-4-1`, 1 of an expected 1-2) is recorded with rationale in the task index and progress. The two version constants were bumped in lockstep as the spec's load-bearing gotcha demanded, and `VersionGateTest` asserts both. `dist/` is untouched, honouring the PHP-only boundary. The base URL remains the documented `http://localhost:4321/` placeholder — an intentional deferral (a pre-publish review trigger), not drift.

### Process Observations

#### Systemic Friction Points
- **Docker preflight recurrence.** `ipd-1-1`'s generator hit `service "php-cli" is not running` before `make test` would run. This was the earliest friction and was addressed structurally at `ipd-1-review` (Docker-preflight note into `commands.json` + a `coding/general.md` alias), after which later phases ran the preflight cleanly.
- **`phpunit --testdox` multi-path silent-drop.** Passing two test-file arguments runs only the first (surfaced sharply in `ipd-5-1`'s evaluator: an AdminPagesTest-only 75/628 masqueraded as covering both files). The phase reviews had already been iterating the premium `--testdox` invocation shape (P4/P5 recommendations); this is the same friction reaching its clearest statement.
- **AVL annotation gap.** The documentation step under-annotated the spec.md AVL in four of five phases — the dominant systemic friction of the spec, though caught every time by the review gate and cheap to fix.

#### Phase-over-Phase Improvement
Friction fell over the arc: the Docker-preflight issue was designed out after Phase 1; generators increasingly read live source over stale handoffs (`ipd-4-1` batched all eight runtime-reads in one call, no re-reads). The AVL gap persisted structurally until the template changes made in the P3/P4/P5 review-fixes (AVL prescribed-row enumeration into `deviation.md`/`standard.md`) — a genuine phase-over-phase fix, not just repeated patching.

#### Step-Specific Patterns
The AVL gap is a **documentation-step** pattern specifically (generator and evaluator reflections are clean of it); generator reflections cluster on environment/tooling (Docker, docs build), evaluator reflections on validation-command idioms (`--testdox`, agent-browser ref lifecycle). The split is consistent and points at step-specific prompt targets, not a whole-pipeline problem.

#### Prompt Improvement Recommendations
1. **`documentation/deviation.md` + `documentation/standard.md`**: the AVL prescribed-row enumeration added mid-spec should be treated as the baseline going forward — evidence: P1/P3/P4/P5 all raised the identical M1. (Already applied in the review-fixes; flagged here for durability.)
2. **`evaluator/prompt.md`**: state the `phpunit --testdox` single-positional-argument limitation up front (prefer a directory/testsuite filter) — evidence: `ipd-5-1` evaluator rediscovered it, and P4/P5 both iterated the invocation shape.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
The prescribed lessons were applied and the code confirms the self-reports:
- `wp-cross-plugin-hook-contract` (ipd-1-1, ipd-4-1): the duplicate `version_compare` is preserved at both priority sites and premium adds no new guard — confirmed in source.
- `premium-suite-default-test` (throughout): `make test` runs BOTH suites unconditionally; the premium suite (281 tests) executed at HEAD — confirmed.
- `negative-enqueue-assertion-discipline` (ipd-2-1, ipd-3-1, ipd-4-1): paired present-on-target / absent-on-non-target tests exist for each screen-gated tab — confirmed in the test files.
- `detector-must-not-contain-its-own-token` (Phase 2-5): the voice-ban sweeps encode the em dash by codepoint; re-run here the same way, clean.
- `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` + `handoff-runtime-read` (ipd-5-1): the tips were factored once and the reuse target read from live source — confirmed by `editorTips()`/`renderTipParagraph()`.
- `spec-assumption-verification` / `verify-framework-specifics-against-installed-source` (ipd-1-1): slugs and anchors verified against live docs source and a real build — confirmed in the `fieldTypeAnchor` docblock.

### Suggested Actions
No new lessons recommended, and no weight adjustments, rewrites, deprecations, or merges. The lesson set as prescribed covered the spec's real risks (cross-plugin gate, both-suite discipline, screen-gated assertions, detector self-poisoning, cross-callsite factoring, assumption verification) with no observed gap and no lesson left un-prescribed-but-needed. The new lesson `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (added during this spec) proved its worth at ipd-5-1 and needs no revision.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis
All six implementation tasks used `generator/general.md` + `evaluator/prompt.md` on the `standard-pipeline.yaml` base, and the selection matched the task shape every time (PHP utility/registry/class + hook wiring + strings; no JSX; no refactor). Prompt effectiveness was high: generators produced what the task-creation reasoning intended, with the only deviations being the explicitly prompt-offered choices (fieldTypeAnchor verification in ipd-1-1; Section Usage slug reuse in ipd-4-1; shared-tips placement + link labels in ipd-5-1) — each pre-approved and budget-exempt. Validations arrays were accurate and complete: the evaluator caught the AVL annotation gaps and the substrate-routing/voice/domain/slug/dist checks all fired as designed; no validation was too strict or too loose enough to let a defect through.

#### Cross-Phase Task Design Patterns
- **Prompt quality evolution**: improved. Later task briefs (ipd-4-1, ipd-5-1) carried richer runtime-read lists and pre-stated the config-enablement reachability fact (the carry-forward from ipd-2-review), sparing later evaluators a navigate-and-fail cycle.
- **Handoff usefulness**: earlier handoffs were useful but often superseded by live source — generators repeatedly (and correctly) read live files over stale handoffs, which the briefs increasingly encouraged.
- **create-next-tasks review loop effectiveness**: the loop caught the recurring AVL gap every phase and drove the template fixes; effective, if repetitive until the template change landed.
- **Systemic patterns**: the only cross-phase design pattern needing catalogue action was the documentation-step AVL enumeration (now applied) and the evaluator `--testdox` idiom (Section 1 Prompt Improvement Rec 2).

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| ipd-1-1 | 1 | standard-pipeline.yaml | PHP substrate (constant/helper/registry) + version bump; verify-at-authoring anchor gate | none (structural) |
| ipd-2-1 | 2 | standard-pipeline.yaml | free registrar + 4 tabs; paired screen assertions; voice grep | none |
| ipd-2-2 | 2 | standard-pipeline.yaml | 2 inline echo edits; unconfigured-theme browser gate | none |
| ipd-3-1 | 3 | standard-pipeline.yaml | current_screen + hasConfig gate; onboarding register; PHPUnit-render fallback | none |
| ipd-4-1 | 4 | standard-pipeline.yaml | premium registrar; gated Global Sections; both-suite --testdox | none |
| ipd-5-1 | 5 | standard-pipeline.yaml (documentation: deviation.md) | hub submenu + shared-tips factoring; free one-hit URL sweep | none |

### Cross-Phase Template Usage

**Template: generator/general.md** (used in all 6 implementation tasks across 5 phases)
- Consistently correct selection (PHP, no JSX, not a refactor). Followed closely throughout; deviations were only the prompt-offered verification choices. Evolution assessment: well-suited, no change needed.

**Template: evaluator/prompt.md** (used in all 6 implementation tasks)
- The `--testdox` invocation shape needed iterating across P4/P5 and still tripped ipd-5-1. Evolution assessment: needs the single-argument-limitation note (Rec 2 below).

**Template: documentation/deviation.md vs standard.md** (used across the spec)
- The AVL prescribed-row enumeration customisation recurred and was folded into both during the spec's review-fixes. Evolution assessment: well-evolved (the improvement was formalized mid-spec).

### Customisation Frequency
| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Docker preflight before make test | 6 | all | already incorporated (commands.json + general.md alias, ipd-1-review) |
| Both-suite `--testdox` confirmation | 3+ | ipd-4-1, ipd-5-1, reviews | incorporate the single-arg caveat into evaluator/prompt.md |
| AVL partial-evidence annotation | 5 | all phases | already incorporated into deviation.md/standard.md |
| config-enablement reachability pre-statement | 3 | ipd-3-1, ipd-5-1 (carry-forward) | keep as phase carry-forward (appropriate) |

### Composition Diagram Accuracy
Template selection was correct in every case; the composition diagram's criteria led to `general.md` + `evaluator/prompt.md` for all six PHP tasks with no misselection. No diagram change needed.

### Specific Recommendations

**Recommendation 1** (priority: low, scope: single-template)
- **Template**: `.context/praxis/templates/evaluator/prompt.md`
- **Change**: note that `phpunit --testdox` honours only the first positional test-path; prefer a directory/testsuite filter when confirming multiple test files.
- **Evidence**: ipd-5-1 (phase 5) evaluator lost a cycle to an AdminPagesTest-only 75/628 masquerading as both-file coverage; P4/P5 reviews iterated the invocation shape.
- **Rationale**: prevents a silently-incomplete test confirmation on any task shipping more than one test file.

**Recommendation 2** (priority: low, scope: single-template — already applied, flagged for durability)
- **Template**: `.context/praxis/templates/documentation/deviation.md` and `standard.md`
- **Change**: keep the AVL prescribed-row enumeration as baseline (annotate every AVL row the phase produced partial evidence for).
- **Evidence**: P1/P3/P4/P5 each raised the identical AVL-annotation M1.
- **Rationale**: the documentation step's dominant recurring miss; the mid-spec fix should not regress.

---

## Appendix A — Spec Closure & Deferred Review-Trigger Disposition

### Deferred review triggers (deferrals, NOT findings)

- **(a) Base URL placeholder — OPEN and DEFERRED.** `SEK_DOCS_BASE_URL` is still `http://localhost:4321/` (`section-editor-kit.php:29`), the local Astro dev server. This is the spec's explicit pre-publish review trigger ("swap to the real purchased domain before publish") and the domain is not yet purchased (spec "What We Don't Know"). Correctly NOT a hardcoded-URL/wrong-domain finding — it is the single source of truth by design, with an in-code comment forbidding an undirected swap. Disposition: remains open for the pre-publish trigger.
- **(b) Slug re-verification against `astro.config.mjs` — EXERCISED and CLOSED.** The docs-voice-remediation spec closed at commit `15b98c3e`, which is the parent of this spec's first commit, so all `DocsLinks` slugs were authored and re-verified against the *post-rewrite* docs source. Evidence: the `DocsLinks` class docblock and `fieldTypeAnchor` docblock record byte-for-byte verification at ipd-1-1; AVL A1 records per-phase re-verification at ipd-2-2, ipd-4-1, and ipd-5-1 (all 11 hub slugs verified at Phase 5). Disposition: exercised across all five consuming surfaces and closed before the content phases were marked done.

### Assumption Validation Log disposition (A1-A5)

All five rows close **Pending-by-design**: the mechanisms are architected and proven operational across the surfaces, but no lived event has yet exercised them.

- **A1 (registry centralisation absorbs renames)** — Pending. Five surfaces now consume the registry through one file; the centralisation is proven multi-surface, but no post-rewrite *rename* has tested the absorb-in-one-place path. Do not flip to Confirmed on mechanism alone.
- **A2 (docs-voice rewrite reorganises voice, not the page set / IA stays stable)** — Pending. Untouched by implementation (no lived IA-change event); correctly carries no partial evidence.
- **A3 (help prose describing behaviours won't drift)** — Pending. Prose across four admin tabs, five editor tips, and the hub tracks concepts/behaviours not exact labels, verified rendered; but no post-React-UI-change drift event has occurred.
- **A4 (version bump suffices; no new premium guard)** — Pending. Matched-version happy path proven live (premium tabs render with resolving substrate links); the self-deactivation half (new premium against pre-helper free) is not yet exercised live — see AVL-A4 below.
- **A5 (MetaBox tab is acceptable editor discoverability)** — Pending. Two discovery surfaces (MetaBox tab + hub) now surface the same tips via one shared source; mechanism proven multi-surface, but no direct editor-user acceptability feedback yet.

**AVL-A4 self-deactivation disposition.** The enabling code is correct and present: `SEK_VERSION === '1.1.0'` and `SEK_PRO_REQUIRES_SEK_VERSION === '1.1.0'`, the duplicate-by-design `version_compare` gate untouched at both priority sites (`section-editor-kit-pro.php:66,83`), and `VersionGateTest` asserts both constants (executed in the premium suite at HEAD). The live self-deactivation of new-premium-against-pre-helper-free was NOT exercised (the one acceptance criterion the spec Testing Strategy assigns to manual reality-testing rather than an automated gate). Recorded as a deferred disposition item, not a finding — the review is not failed on the absence of a live run.

### Acceptance-criteria closure re-affirmation (all MET at HEAD)

1. Every listed admin screen shows an orienting Help tab — **MET** (4 free + 4 premium tabs registered on grounded suffixes).
2. Editor tips tab only on SEK-configured post-edit screens — **MET** (`base==='post' && hasConfig()`; paired positive/negative tests).
3. Every doc link routes through `sek_docs_url()`; free ONE-hit / premium ZERO-hit — **MET**. Sweep `rg -n "localhost:4321" site/web/app/plugins/` → one production hit, the `SEK_DOCS_BASE_URL` definition (classified legitimate — the single source of truth); premium has zero docs-domain literals.
4. Base URL changeable in one place; each slug in one `DocsLinks` method — **MET** (no second domain literal; no duplicated/inlined slug).
5. Empty-state + Settings inline links and the hub present and resolving — **MET** (`AdminPages.php:865`, `Settings.php:108`, hub `renderHelpResourcesPage()`).
6. New strings pass voice bans + correct per-plugin domain — **MET** (no banned claim word or em dash in any new `__()` literal; free strings `section-editor-kit`, premium `section-editor-kit-pro`).
7. Both PHPUnit suites green — **MET** (free 594 tests/1905 assertions/1 skipped; premium 281 tests/1382 assertions; `make test` exit 0).
8. `dist/` unchanged — **MET** (`git diff --stat bf9b1ac9~1..HEAD -- '**/dist'` empty; no dist path in the changed-file set).
9. Version-guard self-deactivation code present — **MET** (constants + duplicate gate + `VersionGateTest`); live exercise deferred (AVL-A4).

### Dual-Write Retroactive Sweep (§5a)
PASS. All five canonical phase reviews present: `reviews/phase-1-review.md` … `reviews/phase-5-review.md`. Phase 999 has no phase review (closure phase). No missing-canonical finding.

---

## Recommendation: APPROVE

The spec is coherent and complete as a whole. The doc-link substrate is a genuine single source of truth consumed identically by all five surfaces; the cross-plugin boundary is clean and guard-free-by-design; the shared editor-tips factoring holds; and every acceptance criterion is MET at HEAD with both suites green, `dist/` byte-identical, and the URL and voice sweeps resolving exactly as specified. No Critical, High, Medium, or Low code findings. Every prior-phase finding (all AVL-annotation gaps) was resolved via its review-fix, and the two deferred review triggers (base-URL swap; live self-deactivation) are legitimate pre-publish/manual-test deferrals recorded in Appendix A, not blockers. The two low-priority template recommendations are future-work refinements. Recommend **APPROVE** and proceed to `ipd-final` for spec closure.
