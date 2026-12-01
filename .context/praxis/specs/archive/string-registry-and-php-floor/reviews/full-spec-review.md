# Full-Spec Review: string-registry-and-php-floor

## Executive Summary

The spec is coherent, complete, and closure-ready. One transformation — method-per-value → keyed array behind a single variadic strict getter — was applied cleanly at three scales (`DocsLinks` 15, free `Strings` 108, pro `Strings` 28) with the parameterized/plural minority preserved as gettext-inline closures, and the independent compatibility-floor half (PHP 8.2 / WP 6.7 headers + net-new `readme.txt` + free `Version` reconciliation) held through every reshape. Every load-bearing gate was independently re-run at HEAD and passes: both PHPUnit suites green (606 free / 281 premium), msgid-set net-zero across both domains, aggregate-zero old-form sweeps (exit 1), a `check-pot` guard that genuinely guards, a loud-on-missing getter, and floor headers intact. There are no Critical, High, or Medium findings; the only open item is the AVL A5 durable row, which this review dispositions to `Confirmed` and hands to review-fix as a one-line `spec.md` edit.

## Changes Overview

`git diff 5bead519~1..HEAD --name-only` (first spec commit = `5bead519` [srf-1-1]). Praxis bookkeeping (task folders, handoffs, progress sessions, reviews) omitted from the table; the shipped-artefact surface:

| File | Changes | Assessment |
|------|---------|------------|
| `packages/sek-core/src/Support/ArrayRegistry.php` | +64 (new) | PASS — shared strict-getter trait; loud two-branch; no memoization |
| `site/web/app/plugins/section-editor-kit/includes/Strings.php` | full reshape | PASS — `use ArrayRegistry` + `entries()` + 17 group methods; 108 static methods removed |
| `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` | full reshape | PASS — keyed array + trait; 15 methods removed; `fieldTypeAnchor` closure |
| `.../section-editor-kit/includes/{AdminPages,ConfigLoader,ConfigFileManager,ConfigFormHandler,AssetLoader,MetaBox,Settings,DemoContentHandler,DocsHelpTabs}.php` | call sites | PASS — all `Strings::get(...)` / `DocsLinks::get(...)` |
| `.../section-editor-kit-pro/includes/Strings.php` | full reshape | PASS — 28 methods → 8 group arrays; `versionGuardNotice` closure; byte-symmetric mirror |
| `.../section-editor-kit-pro/includes/{AdminPages,DocsHelpTabs,Bootstrap}.php`, `section-editor-kit-pro.php` | call sites | PASS — incl. deactivation-guard caller `:95` |
| `.../section-editor-kit/section-editor-kit.php` | header | PASS — `Version 1.1.0`; `Requires PHP: 8.2`; `Requires at least: 6.7` |
| `.../section-editor-kit-pro/section-editor-kit-pro.php` | header | PASS — floor headers + core-vs-custom clarifying comment |
| `.../section-editor-kit/readme.txt`, `.../section-editor-kit-pro/readme.txt` | +new | PASS — `Stable tag` 1.1.0 / 1.0.0 |
| `.../section-editor-kit/languages/section-editor-kit.pot`, `.../section-editor-kit-pro/languages/section-editor-kit-pro.pot` | reshaped | PASS — `#:` location churn only; msgid SET invariant |
| `.../section-editor-kit/bin/generate-pot.sh` | +38 (new) | PASS — single shared extraction recipe |
| `Makefile` | +30/-8 | PASS — `make-pot` factored to script; new `check-pot` target |
| both `composer.json`, `package.json`, `.context/praxis/config/commands.json` | tooling wiring | PASS |
| `.../section-editor-kit/tests/*`, `.../section-editor-kit-pro/tests/DocsHelpTabsTest.php` | call-site + folded coverage | PASS — both suites green |
| `conventions/{string-key-naming-convention,rename-ledger-free,rename-ledger-pro}.md` | +new | PASS — global-uniqueness rule; 108 + 28 ledger rows |
| `.context/praxis/lessons/{index.yaml,schema-generation-invariant.md,sequential-single-file-reshape.md}` | lesson evolution | PASS — new lesson born at Phase 4 |
| `.context/praxis/templates/{composition-diagram,documentation/deviation,evaluator/prompt,generator/general,generator/refactor}.md` | catalogue edits | PASS — phase-review promotions |
| `spec.md`, `tasks/index.yaml` | AVL / deviation tracking | PASS (with L1 — A5 row still `Pending`) |

## What's Good

- **The reshape is one pattern, applied identically three times.** `DocsLinks` set the shape (array-in-a-method, trait-shared getter, closure for the one parameterized entry); free and pro `Strings` mirror it exactly. The pro class reads as a structural twin of the free canonical class (trait import, flat `array_merge()` of grouped `protected static function …(): array`, `/** @return array<string, string|\Closure> */` per group, constant-vs-closure discipline) — the two registries genuinely present as one system.
- **The getter contract is written once and consumed identically.** `ArrayRegistry::get(string $key, mixed ...$args): string` uses late static binding, `array_key_exists` (not `isset`), spreads `$args` into closure entries, returns constants verbatim, and is loud-on-missing (throws `\OutOfBoundsException` under `WP_DEBUG`, else `error_log` + returns the key as a visible sentinel). No memoization anywhere — `entries()` rebuilds fresh so a mid-request `switch_to_locale()` is honoured.
- **Translation correctness is preserved byte-for-byte.** The msgid + msgid_plural SET is net-zero against the Phase 2 baseline for both domains; the `_n()` plural pairs (free) and every `sprintf(__())` keep their gettext literal and `/* translators */` comment inline. The reshape relocated literals (churning `#:` lines, legitimately committed) but changed, dropped, or un-`__()`'d none.
- **The freshness guard is architecturally sound.** `check-pot` and `make-pot` share one recipe (`bin/generate-pot.sh`) — it is impossible for the guard to drift from the artefact it guards. It regenerates to a temp dir and never writes the committed baseline.
- **The compatibility floor held through the reshapes.** Both plugin headers declare the floor; the free three-way `Version`/`SEK_VERSION`/`Stable tag` agreement at 1.1.0 is intact; the pro-header core-vs-custom clarifying comment forecloses a future "consolidate these headers" mistake.
- **Clean cross-phase discipline.** Every phase passed (Phases 1/2/6 with a single Low remediated; 3/4/5 zero-finding). Deviations stayed within budget and were rationalised as discoveries, not drift. The one deferred item (the srf-2-2 i18n-polish note) was faithfully re-carried `(open)` at every phase and consolidated into one canonical marker at closure.

---

## Section 1: Code Findings

All mechanical certifications in Appendices A–D were re-run independently at HEAD, not trusted from the phase reviews. No Critical, High, or Medium findings survived verification.

### Critical (C)

None.

### High (H)

None. Specifically disproven at HEAD: no surviving non-`get` static call on either registry (Appendix C.2, both sweeps exit 1); no `.pot` msgid-set drift (Appendix B, all four SET diffs empty); both suites run unconditionally under default `SITE=premium` and pass (Appendix A); the `check-pot` guard fails on drift and passes clean (Appendix C.1); the getter cannot return silent-empty (Appendix C.3).

### Medium (M)

None.

### Low (L)

**L1 — AVL row A5 still reads `Pending` in `spec.md`; this review dispositions it `Confirmed` and the durable edit is owed to review-fix.** Every prior phase deliberately deferred A5's final disposition to this full-spec review (srf-4-review left it Pending "for the Phase 6 coverage build + full-spec review"; srf-6-review reinforced but explicitly declined to flip it). This review performs the proportionate-coverage audit (Assumption Validation Log section below) and closes A5 as `Confirmed`. The `spec.md` A5 row edit is a one-line bookkeeping change, review-fix-scale, not a blocker — but it must land before `srf-final` migrates the spec so the durable record matches the review's disposition. Precedent: `ar-review-full` handled the identical "AVL row still Pending in spec.md at closure" shape as a review-fix item.

**L2 — The getter's `WP_DEBUG`-false non-throwing branch is verified by inspection only, never executed under the test bootstrap.** All suite runs define `WP_DEBUG` true, so the `error_log` + `return $key` sentinel arm (the branch that actually protects the 93 escaped-echo production call sites, where `WP_DEBUG` is typically false) has never run under test. `ArrayRegistryTest` documents this honestly with a 17-line comment explaining PHP cannot redefine the constant mid-run without runkit. This is a genuine residual coverage gap, not a defect — the branch is trivially correct by inspection and the throwing branch exercises the same key-absence lookup — but it is a real Section 2 candidate (see below). Non-blocking.

**L3 — The composer-script `make-pot` path still emits a live `POT-Creation-Date` (no timestamp normalisation).** `composer make-pot` in both plugins is a bare `wp i18n make-pot … --skip-audit` with no `sed` normalisation; only the Makefile path (and now `bin/generate-pot.sh`, which `check-pot` uses) pins the `1970-01-01` sentinel. This was flagged as Phase 2 L1 and is now effectively neutralised for the guard (the guard runs through the shared script, not the composer alias), but the composer alias remains a latent foot-gun for a contributor who regenerates via `composer make-pot` and sees spurious timestamp churn. Cosmetic; safe to leave or fold into a future touch. Not routed to review-fix.

### End-to-End Data Flow Analysis

The spec's primary data object is a string/value retrieved through one strict getter; I traced it across every phase touchpoint.

- **Producer (Phase 2):** `SEK\Core\Support\ArrayRegistry` — one `abstract protected static function entries(): array` supplier + one concrete `public static function get(string $key, mixed ...$args): string`. Verified at HEAD: variadic signature, constant-vs-closure resolution (`$value instanceof \Closure ? $value(...$args) : $value`), loud-on-missing two-branch. This is the single contract all three registries consume.
- **Consumer 1 (Phase 3):** `DocsLinks` `use ArrayRegistry;` + `entries()` returning 15 keyed slugs, `fieldTypeAnchor` a `fn (string $type): string`. Every call site is `DocsLinks::get('key', …)`; the pro plugin consumes the free `\SEK\DocsLinks` registry via FQN (does not duplicate it — confirmed: no `class DocsLinks` under the pro tree, only the free plugin defines it).
- **Consumer 2 (Phase 4):** free `SEK\Strings` — `entries()` is a flat `array_merge()` of 17 per-domain group methods; constants stored `'roleKey' => __('literal', self::DOMAIN)`, the parameterized/plural minority as closures keeping `sprintf(__())` / `_n()` inline.
- **Consumer 3 (Phase 5):** pro `SEKPro\Strings` — same shape at 28 entries / 8 groups, reaching the trait via `use` across the namespace boundary; `versionGuardNotice` the sole closure (`fn (string $required): string => sprintf(__('…%s…', self::DOMAIN), $required)`, confirmed at `Strings.php:76`).
- **Protector (Phase 6):** `check-pot` regenerates both domains' `.pot` through the same `bin/generate-pot.sh` recipe and byte-diffs against the committed baseline, keeping the extracted literals honest going forward.

The getter contract is described and consumed identically at every touchpoint. No data is produced but never consumed, or consumed but never produced. The closure-entry convention reads consistently between the free and pro reshapes.

### Cross-Phase Consistency

`DocsLinks` (Phase 3) was the declared pattern-setter and both `Strings` reshapes followed it: array-in-a-method (never a `const`/static default — verified no `static $`/`const` caches in any of the three registries), the strict getter shared via the trait rather than re-implemented (neither `Strings` nor `DocsLinks` defines its own `get()`), closures for the parameterized/plural minority only. Phase 5 mirrors Phase 4 rather than diverging (the Phase 5 review's cross-source parity table records the match down to the docblock convention and banner grouping; the sole divergence — `declare(strict_types=1)` present in pro, absent in free — is pre-existing and out of scope). The role-key naming convention is applied at global (not group-local) uniqueness: the srf-4-review review-fix rewrote convention rule 2 from group-local to global before Phase 5 mirrored the pattern, and both ledgers plus both `Strings.php` files honour it — `uniq -d` empty at 108 free and 28 pro keys per the phase-4/5 reviews, re-confirmed here by the clean aggregate sweeps.

### Completeness Check

All seven Acceptance Criteria spot-verified against the shipped artefact:

1. **Floor headers + readme + Version reconciliation** — PASS (Appendix D.1): both plugins declare `Requires PHP: 8.2` + `Requires at least: 6.7`; both `readme.txt` carry coherent `Stable tag` (1.1.0 / 1.0.0); free `Version` = `SEK_VERSION` = readme = 1.1.0.
2. **Every entry through the single getter; no per-value static method; class names retained** — PASS (Appendix C.2): both non-`get` sweeps exit 1; `class Strings` / `class DocsLinks` retained.
3. **Loud-on-missing getter** — PASS (Appendix C.3): throws under `WP_DEBUG`, logs + returns key otherwise; no silent-empty path.
4. **Role-based keys + rename ledger + DocsLinks keys retained** — PASS: 108 + 28 ledger rows, global uniqueness; DocsLinks keys retained (container swap, no rename).
5. **`.pot` msgid-set identical to Phase 2 baseline** — PASS (Appendix B): all four SET diffs empty.
6. **Forbidden bare-literal-wrapped-in-a-loop pattern absent** — PASS: no `foreach` in any registry file; every gettext literal sits directly inside its `__`/`_n`/`esc_*__` call.
7. **Both suites under default gate + message-family coverage + `.pot` freshness check** — PASS (Appendices A, C.1): both suites unconditional and green; `check-pot` guards; message-family composed-output coverage in place (A5 audit below).

No planned capability dropped; the one unplanned addition (`AdminPagesTest.php` in srf-4-3) was forced by the aggregate-zero completeness contract and recorded as an intentional deviation.

### Component Boundary Analysis

Clean boundaries between the three registries and the shared trait. No overlapping responsibility (the trait owns lookup/resolution/loudness; each registry owns only its `entries()` map). No gap (the pro plugin consumes the free `DocsLinks` rather than a duplicate; the deactivation-guard caller at `section-editor-kit-pro.php:95` — which escapes normal testing — was correctly rewritten to the getter form). No stale reference: the 11 `Strings.php` docblock mentions of `DocsLinks::` were mechanically reconciled to the getter form in Phase 3, so the completeness sweep genuinely reaches zero rather than being narrated around.

### Previous Review Integration

All six phase reviews read. Phase 2 was the only REQUEST_CHANGES (M1 — the srf-2-2 audit warnings were recorded in prose but not as a greppable `COORDINATION-NOTE (open):` token); the review-fix landed the token in `session-005.md` and sharpened `templates/documentation/deviation.md`. Phases 1/6 each had one remediated Low; Phases 3/4/5 were zero-finding APPROVEs. The single item deliberately carried across every phase — the srf-2-2 make-pot i18n-polish note — survived to closure `(open)`, consolidated by the srf-6-review review-fix into one canonical line-initial marker at `progress/session-020.md:108` restating the full 23-warning inventory (15 free missing-translators-comment, 7 free unordered-placeholder `%s`→`%1$s`, 1 pro `versionGuardNotice` missing-translators-comment at `section-editor-kit-pro/includes/Strings.php:77`). This note is legitimately open: its fix changes `.pot` bytes and is owned by a future out-of-spec i18n-polish task, so resolving it here would desync the guarded baseline. The closing coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)'` across `progress` + `tasks`) surfaces only this one note (its origin marker at `session-005.md:70`, the historical re-carries in sessions 012/013/016/017/018/019 as the audit trail, and the consolidated closure marker at session-020) — nothing else fell through the cracks, and it was not spuriously flipped closed.

### Spec Fidelity

`tasks/index.yaml` `meta.deviation_tracking` records 3 counted deviations across 2 tasks (`current_count: 3`, budget `expected_per_10_tasks: 3` over 18 tasks), each a rationalised discovery:

- **srf-2-2** (two counted): `--ignore-domain` (the `self::DOMAIN` class constant defeats WP-CLI's literal `--domain=` filter — a bare run extracted 8 of ~136 msgids) and `--exclude=dist` (a gitignored content-hashed Vite `dist/` would churn the baseline on every unrelated rebuild). Both were pre-approved (the plan named the real-codebase make-pot audit as the anticipated A6 deviation source) and stay inside the "fix the invocation, never the source" boundary. A third srf-2-2 entry (23 audit warnings) is correctly recorded `budget_counted: false` — a descriptive audit-trail finding, no remediation in scope.
- **srf-4-3** (one counted): adding `AdminPagesTest.php` beyond the prompt's named test list, forced by the repo-wide aggregate-zero sweep surfacing 8 name-coupled references the named files did not cover. Recorded honestly as a runtime scope-expansion under `enumerate-then-reconcile-for-completeness-contracts`.

No silent drift. No deviation introduced scope the spec did not intend.

### Process Observations

#### Systemic Friction Points

Aggregating the `process-reflection-*.md` files across all phases, friction was low and mostly non-recurring. Two shapes touched ≥2 phases:

- **Real-codebase make-pot surfacing constraints the synthetic probes could not** (Phase 2): the silent zero-extraction (`self::DOMAIN` vs `--domain=`) and the gitignored `dist/` churn were both discovered only by running make-pot against real source. This is expected consequence of the spec's own "learn at the earliest cheapest point" design (Phase 2 exists to surface exactly this), not a prompt defect.
- **Predecessor-handoff lookup** (Phases 4/5): `handoff-runtime-read` / `sequential-single-file-reshape` were load-bearing as each slice re-read the predecessor's generator handoff for the live file shape; srf-5-1 additionally hit a stale literal handoff *path* citation (`generator-result.md` vs `generator-result-1.md`), recovered via `find`. The Phase 5 review already routed a template fix (cite by `index.yaml` lookup, not literal path).

The getter-form call-site counting caveat (raw `Strings::get(` counts run ahead of call sites because the class docblock demonstrates its own getter) recurred in Phases 4/5 and is a benign reconciliation note, addressed in the Phase 5 review's evaluator-guidance recommendation.

#### Phase-over-Phase Improvement

Friction decreased across the spec. Phase 2 carried the only REQUEST_CHANGES and the densest friction (make-pot audit); Phases 3–5 ran essentially clean (each generator reported first-invocation success on the sweep/`.pot`/test gates once the stack was up), and Phase 6 reported zero tool friction. The `sequential-single-file-reshape` lesson born at Phase 4 was re-exercised successfully at Phase 5 — evidence the captured pattern transferred.

#### Step-Specific Patterns

Generator reflections skewed toward environment/CLI lookups (container mount topology, PHPUnit positional-arg gotcha, make-pot domain resolution); evaluator/reviewer reflections skewed toward reconciliation of raw-grep counts against call-site counts. Both are step-appropriate and neither indicates a prompt defect; the two recurring ones already have routed template notes.

#### Prompt Improvement Recommendations

The highest-value cross-phase prompt changes were already identified and landed by the phase-review review-fixes: (1) the mandatory `COORDINATION-NOTE (open):` token discipline in `templates/documentation/deviation.md` (from Phase 2 M1); (2) the global-uniqueness rewrite of convention rule 2 before Phase 5 (from Phase 4). No further full-spec-level prompt change is warranted — the pipeline self-corrected at each boundary.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Lessons prescribed across the spec (from `tasks/index.yaml`) and their cross-phase disposition:

- **`refactors-replace` (w4)** — prescribed to srf-3-1/4-1/4-2/4-3/5-1; code-confirmed at every reshape (all old methods removed in the same pass, no shim/dual-path; aggregate sweeps exit 1 at HEAD). The spec's cleanest repeated application.
- **`enumerate-then-reconcile-for-completeness-contracts` (w3)** — prescribed across the reshapes; the load-bearing part (reconciliation lands in the greppable artefact, not prose) held: the 11 `Strings.php` docblocks (Phase 3) and the un-named `AdminPagesTest.php` references (Phase 4) were both surfaced and rewritten.
- **`handoff-runtime-read` (w5)** + **`sequential-single-file-reshape` (w2)** — the single-file-reshape specialisation was born at Phase 4 from this exact spec and re-exercised at Phase 5; both confirmed by the clean slice-by-slice extension of `entries()` with no half-migrated group.
- **`sweep-table-in-handoff` (w3)** — the 49/11/48/28-row sweep tables served as the successor's runtime-read anchor each time.
- **`cross-source-schema-parity` (w5)** — first at-scale exercise at Phase 5 (pro mirrors free); confirmed by the parity table.
- **`schema-generation-invariant` (w3)** — prescribed to srf-2-2 (the `.pot` baseline) and srf-6-1 (the `check-pot` guard); the Phase 6 implementation *exceeds* the lesson's minimum bar (a genuine single shared script rather than lockstep-duplicated flag strings).
- **`premium-suite-default-test` (w2)** — applied as confirmation at srf-6-1; kept the generator from "fixing" already-correct both-suite wiring.
- **`test-failures-never-out-of-scope` (w5)** — every phase ran both suites to green; no red passed through.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated, across the whole spec.

### Suggested Actions

- **New lesson candidate (weak, one instance) — a strict-getter's non-throwing production branch escapes the test bootstrap.** L2 is a generalisable shape: a two-branch loud-on-missing utility whose throwing arm is exercised under `WP_DEBUG`-true tests while its `error_log`+sentinel arm (the one that actually runs in production) never executes, because the test harness pins `WP_DEBUG` true and PHP cannot redefine the constant mid-run. Not yet worth indexing on a single instance, but if a second registry/utility repeats it, capture "assert the production-config branch via a seam (injected debug flag or extracted predicate), not the test-config branch." Flag, do not author now.
- **`schema-generation-invariant` (w3) — optional summary broadening.** srf-6-1 is a fourth, structurally distinct instance: a *shell* generator (`bin/generate-pot.sh`) whose committed artefact (`.pot`) is guarded by a Makefile freshness target rather than an npm `check:*` script. The Phase 6 review already recommends appending this instance so the lesson's generator-agnostic scope reads across the Node/Make boundary. Endorsed; no weight change (3 is right).
- **No weight adjustments.** `refactors-replace` (w4) applied cleanly across four reshape tasks but a bump to 5 is not warranted on a single spec's evidence; `cross-source-schema-parity` (w5) and the w5 lessons all sit correctly.
- **No deprecations or merges.** `sequential-single-file-reshape` (w2, one prior instance) earned a second successful application here and should stay live.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis

Every implementation task carries a `task-creation-result.md`. Cross-checked against execution outcomes, prompt effectiveness was high throughout:

- **srf-1-1** — surgical header/readme edit; produced exactly the intended two version-agreement invariants with no scope creep into Phase 2's `.pot` surface. One low-value friction (a literal-whitespace example block as the acceptance bar) → routed template note.
- **srf-2-1/2-2/2-3** — the getter trait, `.pot` tooling, and convention doc; Mode-B (empty `context[]` + annotated runtime-read) was the right backbone for canonical-file work. srf-2-2's `deviation.md` selection was correct (the plan flagged A6 as the likely deviation), and the added `.pot` structural-verification evaluator phase was well-designed. The one gap (missing greppable token) was caught by the Phase 2 review.
- **srf-3-1** — the pattern-setter; `refactor.md` retuned for a retain-keys container swap; the completeness sweep correctly extended to non-executable docblock references.
- **srf-4-1/4-2/4-3** — the three-slice free reshape; `refactor.md` + runtime-read of the predecessor handoff + aggregate-zero contract; the `_n()` plural special case landed correctly.
- **srf-5-1** — single-pass pro reshape; the Registry-Reshape Sub-Variant (promoted into `refactor.md` by srf-4-review) scaled down cleanly from three slices to one; cross-source parity was made the defining constraint.
- **srf-6-1** — guard wiring; `documentation/standard.md` (not `deviation.md`) correctly chosen for well-specified work with no anticipated surprise, and none occurred.

Validations were accurate and complete at every task — TypeScript checks stripped to N/A for this PHP-layer spec, the PHP gate retained, and the first-class `.pot` msgid-set-integrity / `check-pot` behavioural phases placed as evaluator phases (no canonical command exists for them).

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution:** improving. Later task-creation handoffs incorporated earlier learnings (Phase 5 pre-empted the pro-suite container-path and getter-count-inflation gotchas the Phase 3 review surfaced; the global-uniqueness rule was hardened before Phase 5 consumed it).
- **Task-creation handoff usefulness:** high — the `sweep-table-in-handoff` generator-result format served as the successor slice's authoritative runtime-read anchor, exactly as designed.
- **create-next-tasks review-loop effectiveness:** the loop caught real pre-execution issues (the srf-2-1 named-test-discovery hardening; the srf-3-1 `.pot` self-check `git stash --keep-index`-with-no-pop defect) before they reached execution.
- **Systemic task design:** no template was consistently misselected; the one recurring customisation (the retain-keys / registry-reshape retune of `refactor.md`) was correctly promoted into the template after its second occurrence.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| srf-1-1 | 1 | templates/base/standard-pipeline.yaml | 3 (Mode-B generator; evaluator → PHP gate + Docker preflight; documentation standard.md) | None structural |
| srf-2-1 | 2 | standard-pipeline.yaml | 3 (Mode-B; evaluator + named-test-discovery; standard.md) | None structural |
| srf-2-2 | 2 | standard-pipeline.yaml | 4 (Mode-B; schema-generation-invariant; `.pot` structural evaluator phase; deviation.md) | 3 runtime deviations recorded per template |
| srf-2-3 | 2 | standard-pipeline.yaml | 3 (Mode-B; markdown-only evaluator, Phase Po skipped; standard.md) | 1 iteration (archaeology-token remediation) |
| srf-3-1 | 3 | standard-pipeline.yaml | 5 (retain-keys refactor.md retune; Mode-B; docblock-inclusive sweep; evaluator → PHP + `.pot` byte-identity; standard.md) | None structural |
| srf-4-1 | 4 | standard-pipeline.yaml | 6 (first-slice refactor retune; runtime-read; per-method sweep; A5 folded coverage; PHP + msgid-set evaluator; deviation.md) | None structural |
| srf-4-2 | 4 | standard-pipeline.yaml | 6 (second-slice; runtime-read of srf-4-1; per-method sweep; error/notice folded coverage; msgid-set evaluator; deviation.md) | None structural |
| srf-4-3 | 4 | standard-pipeline.yaml | 6 (final-slice; runtime-read of srf-4-2; `_n()` plural case; aggregate-zero; msgid-set + plural-count evaluator; deviation.md) | AdminPagesTest.php scope expansion (documented deviation) |
| srf-5-1 | 5 | standard-pipeline.yaml | 6 (Registry-Reshape Sub-Variant → single-task; cross-source-parity headline; pro-scoped sweep; global-uniqueness rule 2; PHP + flipped `.pot` evaluator; deviation.md) | None structural |
| srf-6-1 | 6 | standard-pipeline.yaml | 5 (Mode-B; schema-generation-invariant load-bearing; premium-suite-default-test confirmation; evaluator behavioural-verification phase; standard.md) | None structural |

### Cross-Phase Template Usage

**Template: templates/generator/refactor.md** (used in 5 tasks across Phases 3–5)
- Phase 3: srf-3-1 — retuned for retain-keys container swap + docblock-inclusive sweep.
- Phase 4: srf-4-1/4-2/4-3 — three green-throughout vertical slices of one file behind the shared trait; near-identical customisation prose each slice.
- Phase 5: srf-5-1 — the Registry-Reshape Sub-Variant (promoted by srf-4-review) retuned from three slices to a single whole-class pass.
- Evolution assessment: **well-evolved.** The recurring customisation was formalised into a `refactor.md` sub-variant after its second occurrence and scaled cleanly both up (three slices) and down (one pass). The promotion decision was validated by Phase 5's clean fit.

**Template: generator/general.md (Mode-B)** (used in srf-1-1, srf-2-1/2/3, srf-6-1)
- Empty `context[]` + annotated runtime-read list, chosen for net-new-file / canonical-file work over frozen snapshots. Worked cleanly every time; no unused staged context to prune.
- Evolution assessment: no change needed; Phase 2 review's "consider first-class selection guidance" nudge is optional.

**Template: documentation/{standard,deviation}.md** — correctly selected per task shape (deviation.md only where a plan-anticipated discovery was likely); the Phase 2 review's mandatory-`COORDINATION-NOTE`-token sharpening of `deviation.md` is the one substantive catalogue improvement this spec drove.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Registry-reshape / retain-keys retune of refactor.md | 5 | srf-3-1, srf-4-1/2/3, srf-5-1 | Already promoted into refactor.md as the Registry-Reshape Sub-Variant — correct; no further action |
| Mode-B empty-context + runtime-read | 5 | srf-1-1, srf-2-1/2/3, srf-6-1 | Keep as documented selection; optional first-class nudge |
| PHP-only evaluator (TS checks → N/A) + first-class `.pot`/guard phase | 8 | all implementation tasks | Keep as customisation — PHP-layer-spec-specific, not a general default |
| Mandatory greppable `COORDINATION-NOTE (open):` token | (template edit) | srf-2-review | Landed in deviation.md; done |

### Composition Diagram Accuracy

Template selections were consistently correct — no systematic misselection surfaced. `refactor.md` for the reshapes, `general.md` (Mode-B) for the net-new/canonical-file tasks, and the review/phase-review backbone for the gates all matched their task shapes. The `composition-diagram.md` edit in the spec diff is a phase-review-driven catalogue improvement, not a correction of a misselection.

### Specific Recommendations

The phase reviews already routed the actionable catalogue changes; they are endorsed, not re-derived, here:

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: `templates/generator/refactor.md` § Registry-Reshape Sub-Variant predecessor-handoff guidance
- **Change**: cite a predecessor task's handoff by an `handoffs/index.yaml` lookup ("the latest `generator-result` for srf-4-3") rather than a literal path with an iteration suffix.
- **Evidence**: srf-5-1 generator hit a stale literal path (`generator-result.md` vs `-1.md`), recovered via `find`.
- **Rationale**: removes a recurring wrong-path Read independent of iteration count.

**Recommendation 2** (priority: low, scope: single-template)
- **Template**: `templates/evaluator/prompt.md` § reshape completeness-sweep / positive-confirmation step
- **Change**: note that a registry class documenting its own `get()` in its docblock inflates the raw `Strings::get(` count above the call-site count by the number of docblock examples.
- **Evidence**: the 48-vs-46 reconciliation recurred in Phases 4/5 (reproduced in this review).
- **Rationale**: saves a per-task reconciliation.

**Recommendation 3** (priority: low, scope: single-template)
- **Template**: `templates/evaluator/prompt.md` § scope-containment allow-list
- **Change**: when a prescribed lesson mandates *factoring* shared logic (e.g. `schema-generation-invariant`), name the new factored artefact as an allowed deliverable, not scope creep.
- **Evidence**: srf-6-1's evaluator had to write a reconciliation paragraph for the new `bin/generate-pot.sh` the scope clause omitted.
- **Rationale**: forecloses a false scope-creep finding on any future factoring task.

---

## Spec-Specific Analyses

### Appendix A — Full Both-Suite PHPUnit Gate at HEAD

Stack brought up with `make up SITE=premium` (exit 0), then:

```
cd /data/projects/wp-component-editor/ && make test > /tmp/srffull-test.log 2>&1; echo "exit=$?"   # exit=0
```

Both suites ran and passed, unconditionally under default `SITE ?= premium` (no user opt-in), the premium suite via the free binary + `tests/bootstrap.php` with `WP_TESTS_LOAD_SEK_PRO=1` set by the recipe itself (no pro `phpunit.xml` exists):

| Suite | Result |
|-------|--------|
| Free (`section-editor-kit`) | `OK, but incomplete, skipped, or risky tests! Tests: 606, Assertions: 3188, Skipped: 1` |
| Premium (`section-editor-kit-pro`, `WP_TESTS_LOAD_SEK_PRO=1 … ../section-editor-kit-pro/tests`) | `OK (281 tests, 1538 assertions)` |

Matches the Phase 6 recorded green baseline (free ~606 / premium ~281). **The one free-suite skip is pre-existing and unrelated** (surfaced, not silently passed, per `test-failures-never-out-of-scope`). Log noise (`wp_is_block_theme` called-incorrectly notices; WP-core `strpos`/`str_replace` null-deprecations) is WP-core-level, not spec-introduced, and does not affect the aggregate exit 0. **TypeScript `type-check`/`lint`/`build` and browser testing are not-applicable** — this is a PHP-layer refactor with no TypeScript surface and no new user-facing UI flow (server-side render surfaces are covered by the PHPUnit render assertions). Verdict: **PASS.**

### Appendix B — Closing `.pot` msgid-SET Net-Zero (both domains)

Baseline = commit `94cec64a` (srf-2-2, the first committed `.pot` for each domain). Reproduced independently (not trusted from srf-6-review):

```
FREE=site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot
PRO=site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot
diff <(git show 94cec64a:$FREE | rg '^msgid' | sort)        <(rg '^msgid' $FREE | sort)          # empty, exit 0
diff <(git show 94cec64a:$FREE | rg '^msgid_plural' | sort) <(rg '^msgid_plural' $FREE | sort)   # empty, exit 0
diff <(git show 94cec64a:$PRO  | rg '^msgid' | sort)        <(rg '^msgid' $PRO | sort)           # empty, exit 0
diff <(git show 94cec64a:$PRO  | rg '^msgid_plural' | sort) <(rg '^msgid_plural' $PRO | sort)    # empty, exit 0
```

| Domain | msgid SET diff | msgid_plural SET diff | Verdict |
|--------|----------------|-----------------------|---------|
| `section-editor-kit` (free) | empty (exit 0) | empty (exit 0) | NET-ZERO |
| `section-editor-kit-pro` (pro) | empty (exit 0) | empty (exit 0) | NET-ZERO |

`rg -c '^msgid'` returns 117 free (115 msgid + 2 msgid_plural lines, matching the advisory ~115) / 33 pro — advisory only; the pass signal is the empty SET diff, which holds for both `msgid` and `msgid_plural` across both domains. Across the entire Phases 3–5 reshape no literal was changed, dropped, mangled, or pulled out of a gettext call. Verdict: **PASS.**

### Appendix C — Guard Integrity, Aggregate-Zero, and the Strict Getter

**1. `check-pot` passes clean AND fails on drift** — PASS. On the clean committed tree `make check-pot` → **exit 0** (both plugins "is up to date"). Introduced a throwaway `__('srf-review-full drift probe', 'section-editor-kit')` in a scratch PHP file under the free plugin; `make check-pot` → **exit 2**, output `STALE: section-editor-kit/languages/section-editor-kit.pot does not match a fresh regeneration. Run "make make-pot" and commit…`, with the pro report left intact (no first-failure short-circuit). Deleted the probe → `make check-pot` **exit 0** again; `git diff --quiet -- '*.pot'` exit 0 (committed `.pot` byte-unchanged throughout — the guard regenerates to a temp dir). `check-pot` and `make-pot` share the `bin/generate-pot.sh` recipe, so the freshness check cannot drift from the artefact it guards.

**2. Aggregate-zero: no public-static-function-per-string survives** — PASS.

```
rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro   # zero matches, exit 1
rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro  # zero matches, exit 1
```

Both directory args resolve (checked `echo "exit=$?"` = 1, not the errored 2). No surviving non-`get` static call in shipping code across either plugin tree, including the pro deactivation-guard caller. Class names `Strings` and `DocsLinks` retained (`class Strings` at free `Strings.php:44` / pro `:38`; `class DocsLinks` at `:19`). The forbidden bare-literal-in-a-loop pattern is absent — no `foreach` in any registry file; every gettext literal sits directly inside its call.

**3. Strict getter loud-on-missing** — PASS. `packages/sek-core/src/Support/ArrayRegistry.php::get()` reads: `if (!array_key_exists($key, $entries)) { if (defined('WP_DEBUG') && WP_DEBUG) throw new \OutOfBoundsException(...); error_log(...); return $key; }` then `$value instanceof \Closure ? $value(...$args) : $value`. It throws under `WP_DEBUG` and logs + returns the key as a visible sentinel otherwise — never silent-empty into the 93 escaped-echo call sites. Holistic note carried as **L2**: the `WP_DEBUG`-false non-throwing arm is verified by inspection only and never executed under the test bootstrap (all suite runs pin `WP_DEBUG` true) — a genuine residual coverage gap, not a blocker.

### Appendix D — Compatibility Floor, Dual-Write Sweep, and the Closure Boundary

**1. Floor headers + readme + Version reconciliation** — PASS. Both plugin main files declare `Requires PHP: 8.2` (line 12) and `Requires at least: 6.7` (line 13). Free `Version: 1.1.0` (line 6) = `define('SEK_VERSION', '1.1.0')` (line 25) = free `readme.txt` `Stable tag: 1.1.0`. Pro `Version: 1.0.0` = pro `readme.txt` `Stable tag: 1.0.0`. Both `readme.txt` carry `Requires at least: 6.7` + `Requires PHP: 8.2`; the pro header retains the core-vs-custom clarifying comment (line 16). None drifted through Phases 3–5.

**2. Dual-Write retroactive sweep** — PASS.

```
for p in 1 2 3 4 5 6; do test -f ".../reviews/phase-${p}-review.md" && echo "phase-${p}: OK" || echo "phase-${p}: MISSING"; done
```

All six canonical `reviews/phase-{1..6}-review.md` present; none surviving only in a per-task `handoffs/review-result-1.md`.

**3. Closure boundary — spec still active** — PASS. `string-registry-and-php-floor` is present in `.context/praxis/specs/active.yaml` (line 20) and absent from `.context/praxis/specs/completed.yaml` (`rg` exit 1). The `active → completed` migration is `srf-final`'s job, to run after this review. No premature migration. `active.yaml` legitimately also carries `rest-security-hardening` (draft) — correct and out of scope here.

### Assumption Validation Log — Closure Dispositions

| ID | Assumption | Status at HEAD | This review's disposition |
|---|---|---|---|
| A1 | Array+closure make-pot extraction-safe incl. `_n()` plurals | Confirmed | Reinforced by the continuous `check-pot` guard + Appendix B net-zero (both free plural pairs still extract). No change. |
| A2 | Lazy eval required; file-load `__()` array constant is the trap | Confirmed | Upheld — every `entries()` builds at call time; no `const`/static-default array. No change. |
| A3 | New `Requires PHP` header does not double-gate the pro version guard | Confirmed | Upheld — activation-time core header + runtime `plugins_loaded` guard remain orthogonal. No change. |
| A4 | Per-domain grouping resolves role-name collisions | Confirmed (srf-4-review) | Upheld at both scales — global key uniqueness holds at 108 free + 28 pro. No change. |
| **A5** | **Targeted render coverage (message family) is proportionate** | **Pending → this review owns closure** | **Confirmed** (see audit below). Recommend the `spec.md` A5 row edit as a review-fix action (L1). |
| A6 | Real-codebase make-pot run is clean | Refined (srf-2-2) | Reinforced — `check-pot` now makes extraction integrity continuously testable. Disposition stands (Refined: 23 non-blocking audit warnings documented, extraction correct). No change. |

**A5 proportionate-coverage audit (this review's owned closure).** The message-family surfaces are the permission/capability/security/error/notice strings — the family the spec identified (Epistemic Humility) as the *only* surface family with zero output-text coverage and the blank-UI hazard (93 escaped-echo call sites). The spec added targeted composed-output coverage across Phases 4/6: srf-4-1's permission/capability suite (`permissionDeniedForPageAccess`, nonce/privilege exceptions via `expectExceptionMessage()`) and srf-4-2's six new composed-output assertions (`invalidJsonData`, `missingConfigData`, `configFileAlreadyExists`, `configSavedSuccessfully`, `yoastVersionNotice`, `duplicateSectionHandle`) — ~11 message-family surfaces with literal-text regression coverage asserted through `Strings::get()` call sites (23 `Strings::get(` references across the four message-family test files at HEAD, spanning composed-output and name-coupled assertions). This is proportionate protection for the family: (a) the targeted 11 cover the message family the spec named as the coverage gap, not an arbitrary subset; (b) the strict getter's loud-on-missing behaviour is the runtime backstop for the remaining ~125 surfaces (a mis-keyed lookup throws under `WP_DEBUG` / logs+sentinels otherwise, never blank); (c) the `.pot` msgid-set net-zero is the byte-level backstop that no literal was mangled. Broader per-call-site output-text coverage would be disproportionate given these two backstops. **A5 → Confirmed** (not Refined — the targeted approach held as assumed, no exception forced). The one residual (L2, the `WP_DEBUG`-false getter branch never executed under test) is a getter-internal coverage note, not a message-family-coverage refinement, and does not reopen A5.

---

## Recommendation: APPROVE

The spec is coherent and complete. One transformation was applied identically at three scales behind a single shared strict getter; translation correctness is preserved byte-for-byte (msgid-set net-zero, both domains, independently reproduced); the aggregate-zero old-form sweeps are clean (exit 1, both plugins); the `check-pot` guard genuinely guards (clean exit 0, drift exit 2 naming the stale plugin, committed `.pot` never written); the getter is loud-on-missing with no silent-empty path; both PHPUnit suites run unconditionally under the default gate and pass (606 free / 281 premium, the one skip pre-existing and surfaced); and the independent compatibility-floor half held through the reshapes. All six phase reviews are present as canonical dual-write copies, the spec is still correctly in `active.yaml`, and the single deliberately-deferred item (the srf-2-2 i18n-polish note) survived to closure `(open)` with no other coordination note lost. Deviations stayed within budget as rationalised discoveries.

No Critical, High, or Medium findings. The remaining items are review-fix-scale and deferrable:

- **L1 (owed to review-fix)** — write the A5 row to `Confirmed` in `spec.md` (this review dispositions A5 via the proportionate-coverage audit; the durable edit must land before `srf-final` migrates the spec).
- **L2** — the getter's `WP_DEBUG`-false branch is a residual inspection-only coverage note (Section 2 candidate; no action required this spec).
- **L3** — the composer-alias `make-pot` timestamp non-normalisation is a latent cosmetic foot-gun (safe to leave).
- **Section 3 Recs 1–3** — low/medium template sharpenings already routed by the phase reviews, applied at catalogue-owner discretion.

Recommend **APPROVE**, with the L1 A5 `spec.md` edit landed by review-fix, then proceed to `srf-final` for the `active → completed` migration.
