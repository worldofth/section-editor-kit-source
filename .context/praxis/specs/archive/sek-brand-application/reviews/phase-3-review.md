# Code Review: sek-brand-application - Phase 3: Strings extraction

## Summary

Phase 3 extracts every user-facing string in the product onto centralised store modules, one phase before the Phase 7 voice pass rewrites them. Three tasks delivered it:

- **sba-3-1** (React editor): `src/strings/{editor,fields,validation}.ts` — flat `as const` modules; interpolated entries as byte-identical template functions; the `validateRule()` defaults and `SaveValidator` aggregates refactored onto `validation.ts`.
- **sba-3-2** (admin islands): four per-bundle `src/admin/*/strings.ts` modules mirroring sba-3-1's shape, per-bundle placement by design.
- **sba-3-3** (PHP + CLI): two per-plugin `Strings` classes (gettext-literal static methods, domain co-located, escaping left at call sites) and `cli/lib/strings.js` (ESM flat const), plus text-domain consistency for the free plugin.

The contract is **extraction with zero copy changes** — every string moved byte-identically, tests updated in lockstep (in fact zero test files changed because the rendered bytes did not move). The store architecture is clean, consistent, and well-documented; cross-language parity holds; the full phase-exit gate set is green including the Playwright byte-identity tripwire. Two genuine defects surfaced: one in-scope file (`ConfigFormHandler.php`) retains two inline `wp_die()` literals that duplicate existing store entries (extraction incomplete + Phase-7 drift risk), and one editor string (`MenuField` menu-locations suffix) acquired an extra leading space during extraction (a real byte deviation, functionally/visually inert). Both are trivially fixable.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/strings/editor.ts (new) | +155 | PASS — flat const, meaning-based keys, verbatim installProCta guard-commented |
| src/strings/fields.ts (new) | +186 | WARN — `menuLocationsSuffix` adds a leading space vs original (M1) |
| src/strings/validation.ts (new) | +25 | PASS — byte-identical to `validateRule()` + SaveValidator originals |
| src/admin/mass-migration/strings.ts (new) | +135 | PASS — JSX fragments esbuild-verified; em dashes preserved |
| src/admin/{global-sections-list,section-usage-list,sections-list}/strings.ts (new) | +97 | PASS — per-bundle placement; cross-bundle ownership handled |
| src/components/**, src/admin/** (call sites) | ~edits | PASS — pure moves; inline literals removed (sweeps clean) |
| src/contexts/ValidationContext.tsx, src/components/SaveValidator.tsx | +9/+15 | PASS — only literal payloads moved, logic byte-unchanged |
| site/.../section-editor-kit/includes/Strings.php (new) | +419 | PASS — gettext-literal, domain inline, no escaping baked in |
| site/.../section-editor-kit-pro/includes/Strings.php (new) | +176 | PASS — same discipline; version-guard + global.yaml notices |
| site/.../section-editor-kit/includes/ConfigFormHandler.php | +10/-x | WARN — two `wp_die()` literals not extracted (H1) |
| site/.../{AdminPages,ConfigLoader,ConfigFileManager,AssetLoader,MetaBox,Bootstrap}.php, pro root file | ~edits | PASS — every i18n call routed through `Strings::` |
| cli/lib/strings.js (new) + bin.js, commands/*, lib/* | +107/~edits | PASS — USAGE blocks + prompts + Blade content extracted verbatim |

## Validation Results

Full phase-exit gate set (the spec's Testing Strategy requires all of it at every phase exit, broader than any single task's `validations`). Exit codes captured by redirect-and-`$?`.

| Check | Status | Notes |
|-------|--------|-------|
| type-check (`npm run type-check`) | PASS | exit 0 |
| lint (`npm run lint`) | PASS | exit 0 |
| test — Vitest (`npm run test -- --run`) | PASS | 130 files / 2048 tests, 0 failures, ~21s; zero test files modified |
| build:free | PASS | exit 0, 3.0s; bundles freshly emitted (Playwright precondition) |
| build:premium | PASS | exit 0, 3.0s; all four island chunks emitted |
| php-test — free (`make test`) | PASS | 462 tests / 1401 assertions / 1 skipped (matches sba-2-2 baseline) |
| php-test — pro | PASS | 255 tests / 1358 assertions / 0 failures (matches baseline) |
| CLI suite (`cd cli && npm test`) | PASS | 51/51 across 6 files |
| lint:config | PASS | exit 0 |
| lint:config:field-types | PASS | exit 0 |
| check:schema | PASS | exit 0 (key present in package.json) |
| Playwright spot-check-free | PASS | 25 passed / 2 skipped, 24.8s — `test-results/sba-3-review-spot-check-free` |
| Playwright spot-check-premium | PASS | 33 passed / 0 failed, 44.5s — `test-results/sba-3-review-spot-check-premium` |

Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible` [both sites HTTP 200]) ran green before php-test and Playwright. The Playwright green is the external byte-identity tripwire: the editor-string verbatim assertions still match with zero spec edits, corroborating that no exercised string moved bytes. (Note: neither the `MenuField` menu-locations path nor the `ConfigFormHandler` nonce/capability `wp_die` path is exercised by the spot-check suites, and `getByText` normalises whitespace — so the green does not contradict H1/M1; it bounds their blast radius to unexercised or whitespace-insensitive surfaces.)

## What's Good

- **Store architecture is genuinely clean.** Flat `as const` (TS) / static gettext-literal methods (PHP) / flat ESM const (CLI), meaning-based keys throughout (`sectionCopiedToClipboard`, not `componentCardToast1`), interpolation as minimal-argument functions reproducing the original template byte-for-byte. No barrels anywhere (`src/strings/index.ts` and `src/admin/strings.ts` both absent; icon registry remains the only sanctioned barrel).
- **Cross-language parity held with the designed divergences intact.** TS→TS admin modules structurally mirror the editor modules; PHP diverges in shape by design (gettext-literals inside `__()` with the plugin's canonical domain, escaping at call sites) and the invariants are provably held: `rg '__(\$|__(self::|__(static::'` and `rg 'esc_html(|esc_attr('` over both `Strings.php` return only doc-comment mentions, never live calls.
- **Phase-boundary discipline is well kept.** The old-name `installProCta: 'Install WP Component Editor Pro'` is preserved verbatim with an inline "routed to sba-7-1, do not rename" guard; every em dash (ComponentCard tooltip, ScopeHandleSelect, MassMigration dialog, PHP notices, the CLI Blade content) survives byte-for-byte; the "Content Types"/"Content type" family is untouched. The deferrals are recorded in sweep tables so sba-7-1 inherits a worklist.
- **JSX-whitespace rigour where it was applied.** sba-3-2 used throwaway esbuild `loader:'jsx'` transforms to compute exact rendered text for multi-line bare-text fragments rather than eyeballing (`MassMigrationPage` failures `<li>`, pending-count `<p>`) — the correct tool for a byte-identity contract.
- **Text-domain consistency closed for the free plugin.** Every previously-domainless `__()`/`esc_html__()` call now carries `'section-editor-kit'`; the future-i18n seam is established without wiring translation.
- **Self-signalling sweep discipline caught a real miss in-band** (sba-3-1's EmailField required-marker omission, re-caught by re-running the same `rg` sweep).

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1 — Two user-facing `wp_die()` strings in `ConfigFormHandler.php` were not extracted; they duplicate existing store entries (extraction incomplete + Phase-7 drift).**
`site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php:27,32`

```php
wp_die('Security check failed.');        // line 27
wp_die('Insufficient permissions.');     // line 32
```

Both strings already exist in the store — `Strings::securityCheckFailed()` returns `'Security check failed.'` and `Strings::insufficientPermissionsBare()` returns `'Insufficient permissions.'` — and `AdminPages.php` routes the *identical* strings through them at six call sites (e.g. `wp_die(esc_html(Strings::securityCheckFailed()))` at lines 830/962, `wp_die(esc_html(Strings::insufficientPermissionsBare()))` at 835). `ConfigFormHandler.php` was *in scope and was modified this phase* (its save-flow notices — `missingConfigData`, `invalidJsonData`, `configFileAlreadyExists`, `configSavedSuccessfully`, the `anErrorOccurred` fallback — were extracted), so these two are a within-file miss, not a whole-file omission.

Why it matters: (1) the spec Requirement "All user-facing strings resolve through the stores" is not fully met for the free plugin; (2) it re-creates exactly the dual-copy the store exists to eliminate — when sba-7-1 (or any voice pass) edits `Strings::securityCheckFailed()`, these two `wp_die` sites silently keep the old wording, and the store is supposed to be the *single review surface* for voice work. Root cause: the generator's completeness sweep for bare literals (`wp_die(`/`echo '<`/notice families) was scoped to "every *non-named* includes file" (sba-3-3 generator handoff, Lessons Applied), and the named-file extraction targeted the i18n-shaped and notice surfaces — a bare `wp_die('…')` in a named file falls in the gap between both sweeps.

Failure scenario: sba-7-1 rewrites `securityCheckFailed()` to a voice-compliant phrasing; a user tripping the config-editor nonce failure still sees the old `'Security check failed.'` because `ConfigFormHandler.php:27` never read from the store.

Fix (mechanical, pattern already established in the same plugin): `wp_die(esc_html(Strings::securityCheckFailed()));` and `wp_die(esc_html(Strings::insufficientPermissionsBare()));`.

### Medium (M)

**M1 — `fieldsStrings.menuLocationsSuffix` adds a leading space; the extracted value is not byte-identical to the original JSX.**
`src/strings/fields.ts:126` (consumed by `src/components/fields/MenuField.tsx:117`)

The store entry is `menuLocationsSuffix: (locations: string) => \` — ${locations}\`` (leading space, em dash, space). The pre-phase-3 original (`git show f3adc853:src/components/fields/MenuField.tsx:116`) was bare JSX text `— {menu.locations.join(', ')}` inside a `<span className="…ml-2">`. Compiling both with esbuild `loader:'jsx'`:

```
OLD  React.createElement("span", null, "— ", x.join(", "))        // "— " + locs   (no leading space)
NEW  React.createElement("span", null, " — " + x.join(", "))       // " — " + locs  (leading space)
```

So the rendered text content gained a leading space (`"…menu— Primary"` → `"…menu — Primary"`). This is a real byte deviation from the zero-copy-change contract and contradicts the module's own "byte-identical to the template literal they replaced" header claim. Root cause: the em-dash suffix in sba-3-1 was extracted by pattern-matching the `' — '` *separator* convention (correct for `MassMigrationPreviewDialog`, whose original was an explicit `{' — '}` JS expression *with* a leading space) and applying it to a *bare-JSX-text* original that had no leading space — the esbuild whitespace-verification reflex that sba-3-2 later adopted was not yet applied to this sba-3-1 case.

Severity note: the prompt sets CHANGED verdicts as High-by-default. Downgraded to Medium because impact is functionally, visually, and test-wise nil — the span carries `ml-2` (the visible gap is CSS, not the text space), HTML collapses the leading whitespace in inline context, `getByText` normalises it (hence green tests), and sba-7-1 rewrites this string to remove the em dash entirely. It is nonetheless a genuine breach of the phase's load-bearing contract and should be corrected so the Phase-7 baseline is honestly byte-identical: drop the leading space (`\`— ${locations}\``) or, if the space is deliberate, re-baseline it as a routed sba-7-1 change with a note.

### Low (L)

**L1 — Free-plugin text-domain consolidation silently drops the WP-core `'default'` translation fallback for common admin strings on localised installs.**
`site/web/app/plugins/section-editor-kit/includes/Strings.php` (`self::DOMAIN = 'section-editor-kit'`)

Pre-phase-3, the free plugin *mostly omitted* the text domain, so calls like `__('Add New')`, `__('Edit')`, `__('Delete')`, `__('Category')`, `__('Actions')`, `__('Handle')`, `__('Label')` resolved against WP core's `'default'` domain and rendered translated on localised admins. They now carry `'section-editor-kit'`, which has no `.pot`/`.mo` (research confirms no translation infrastructure), so on a non-English admin these strings render in English where they previously borrowed core translations. This is **byte-identical in English** (the phase's stated contract and the basis of every gate) and is the spec's explicit "consistent text domains" decision, so it is accepted-by-design and not a blocker — but it is a real behaviour change for localised installs that deserves one recorded line so (a) whoever ships the eventual `.pot` knows these common strings now need their own entries and (b) a future "admin shows English strings on a translated site" report has a traceable decision. (The task-creation-result for sba-3-3 itself flagged this "worth one line in the phase review.") No code change required.

**Non-findings verified (recorded so the reconciliation is auditable):**
- `AdminPages.php:796,803` `esc_attr('resources/views/blocks')` / `esc_attr('config/post-types')` are default directory-path *input values*, not prose copy — defensibly out of scope (configuration defaults, analogous to the design-system primitive-default exclusion). Left in place; accepted.
- `ConfigFileManager.php` `\RuntimeException`/`\InvalidArgumentException` messages left inline per the prompt's explicit judgement clause (deep filesystem-boundary exceptions, never gettext-wrapped, outside the "menu titles/notices/list headers" scope). Accepted — recorded in the sba-3-3 sweep table.

### Process Observations

#### Common Friction Points
- **JSX-whitespace-collapse ambiguity for bare multi-line text** recurred across sba-3-1 and sba-3-2. sba-3-2 solved it correctly (esbuild transform, used 3×) and reflected that the technique should be pre-named in the prompt; sba-3-1 did *not* apply it to the `MenuField` bare-text em-dash case, which is the direct root cause of M1. The friction is real and cross-task.
- **No host PHP binary** (sba-3-3): first `php -l` failed; the generator discovered `docker exec sek_{free,premium}_php_cli php -l …` as a one-time cost and reflected that a CLAUDE.md/prompt one-liner would save it.

#### Effective Patterns
- **Predecessor-output runtime-read as a schema-parity contract** (sba-3-2 read sba-3-1's handoff + `editor.ts`; sba-3-3 read sba-3-2's handoff + `editor.ts`) produced consistent shapes across four surfaces with zero re-litigation.
- **Self-signalling `rg` sweeps re-run immediately before/after the mechanical pass** caught the EmailField miss in-band (sba-3-1).
- **`make test` running both PHPUnit suites unconditionally** (premium-suite-default-test already encoded in the Makefile) gave first-run baseline-matching counts.

#### Prompt Improvement Recommendations
- The extraction-form generator prompt should pre-name the **esbuild `loader:'jsx'` whitespace-verification technique** as the standard tool for *any* bare multi-line/adjacent-to-expression JSX text (supported by sba-3-1 M1 and sba-3-2's reflection). See Section 3 Recommendation 1.
- The completeness sweep in the PHP extraction prompt should sweep **bare `wp_die('…')`/`echo '…'` literals inside named/in-scope files too**, not only non-named files (supported by H1). See Section 3 Recommendation 1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **sba-3-1 — prescribed `refactors-replace` (w4).** Self-reported as pure moves with post-sweep confirmation. Code confirms: inline literals removed, aria/placeholder/title/USAGE sweeps clean. *Effective, with one asterisk:* M1 shows the "replace" was applied but the replacement value was not byte-verified for the `MenuField` bare-text case — a whitespace slip, not a dual-copy. The lesson held on the removal discipline; the miss is a byte-fidelity gap, addressed by the Section 3 template recommendation.
- **sba-3-2 — prescribed `refactors-replace` (w4) + `cross-category-schema-parity-via-predecessor-read` (w3).** Both confirmed: ScopeHandleSelect's six local helper functions deleted outright once relocated; sba-3-1's handoff + `editor.ts` read in full before drafting, shaping the flat-object/meaning-based-naming/collapse rules (cited with concrete examples). Effective.
- **sba-3-3 — prescribed `refactors-replace` (w4) + `cross-category-schema-parity-via-predecessor-read` (w3).** Schema-parity lesson applied cleanly (read sba-3-2 handoff + `editor.ts`, latest-predecessor-wins; designed PHP shape divergence documented). `refactors-replace` applied but **imperfectly** — H1 is a `refactors-replace` miss in the classic shape: the old inline copy (`ConfigFormHandler.php:27,32`) survived alongside the new store entry. This is the most concrete lesson-vs-evidence discrepancy of the phase: the lesson was self-reported as fully applied ("every extraction is a pure move — the inline literal is gone the instant its store entry exists") but two inline literals demonstrably survived.

### Suggested Actions

- **Weight bump: `cross-category-schema-parity-via-predecessor-read` 3 → 4.** Two clean, load-bearing applications this phase (sba-3-2 and sba-3-3 both runtime-read the immediate predecessor's handoff + one deliverable file and produced provably parallel schemas), on top of the prior brand/ftc history in the lesson body. The "latest-predecessor-wins" sub-rule was exercised correctly by sba-3-3 (read sba-3-2, not sba-3-1). Evidence is sufficient for the +1 step. Rationale: the discipline is now the default backbone of any multi-task cross-artefact-schema phase.
- **No weight change to `refactors-replace` (stays w4).** Applied 3× this phase but with the H1 miss; the miss argues for *sharper application*, not more weight. Consider a one-line addition to its detail file: *"Extraction-form: the removal sweep must include bare-literal forms (wp_die/echo/JSX-text), not only the dominant gettext-call / attribute forms — a survivor in the dominant form's blind spot is still a surviving dual-copy."* (see H1).
- **New lesson candidate — considered, recommended as a template pattern instead (Section 3), not a standalone lesson.** The byte-identity-extraction discipline (esbuild whitespace verification for bare JSX text; bare-literal sweeps inside in-scope files) is real and cross-task, but it is tightly coupled to the extraction-form generator variant and is better carried there as concrete prompt content than as a free-floating lesson. If a *second* spec later runs a strings-extraction phase and hits the same two blind spots, promote it to a lesson then.
- No deprecations or merges indicated this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **sba-3-1.** Task-creation adapted `generator/refactor.md` into an "extraction form" (removal-discipline spine retained; rename/git-mv/docker/deletion machinery stripped; a task-specific Byte-Identity Contract section added). The generator produced exactly the intended shape. *Prompt gap traceable to an outcome:* the prompt's Byte-Identity Contract did not name the esbuild whitespace-verification technique, and the "chrome and fields" shorthand under-described the `src/components/**` scope (generator nearly skipped `maps/`). Both surfaced as generator reflections; the first is the M1 root cause. Validations (`type-check/lint/test`) were correct and sufficient for a pure-TS task; the byte-identity external tripwire was deliberately deferred to this review, which is the right place for it.
- **sba-3-2.** Same extraction-form adaptation, plus the predecessor-read elevated to a schema-parity contract and the four-island "Reality Correction" baked in (the fourth island `sections-list/` from pa-9.5). Generator followed faithfully; the esbuild technique was self-discovered and applied. `build:premium` correctly added to validations (island bundling proof). No prompt friction beyond the re-derivation cost of the esbuild technique.
- **sba-3-3.** Extraction-form adaptation with a **pre-pinned PHP store architecture** (gettext-in-store, escaping-at-callsite) settled at authoring time to avoid iter-1 burn — this worked; zero architecture re-litigation. The evaluator grafted php-evaluator WordPress dimensions (escaping, text-domain, namespaces) onto the general template and mirrored the Docker preflight. *Two prompt-design signals:* (a) the CLI suite has **no `commands.json` key** and was carried as a documented task-specific check (flagged by the author for this review); (b) the completeness sweep was scoped to non-named files, which is the H1 blind spot.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| sba-3-1 | templates/base/standard-pipeline.yaml | 4 | `generator/refactor.md` → extraction form (rename/git-mv/docker/deletion machinery stripped; Byte-Identity Contract added); evaluator scoped to type-check+lint+test, browser phase removed; documentation `deviation.md` with cross-language/write-strategy appendices stripped; empty context arrays (runtime-read lists) |
| sba-3-2 | templates/base/standard-pipeline.yaml | 5 | Same extraction form + predecessor-read-as-schema-parity-contract; four-island reality correction; evaluator adds build:premium; diagram step vacuous |
| sba-3-3 | templates/base/standard-pipeline.yaml | 5 | Same extraction form + pre-pinned PHP store architecture; php-evaluator dimensions grafted onto general evaluator + Docker preflight; CLI suite documented as task-specific check (no commands.json key); shape-divergence axis |

### Pattern Observations

- **Customisation candidate (strong, 3/3 tasks):** all three tasks adapted `generator/refactor.md` into the *same* "extraction form" — same spine retained (removal discipline), same machinery stripped (ledger-rename sub-variant, git-mv mechanics, docker audits, deletion lists), same task-specific additions (Byte-Identity Contract, sweep table). A three-task identical customisation is precisely the "template did not fully fit" signal the review is meant to catch.
- **Context removal candidate:** none — context arrays were empty by design (Self-Contained Prompt with Runtime-Read List convention); nothing to remove.
- **Optional step candidate:** the diagram step was vacuous in sba-3-2 and sba-3-3 (empty `diagrams` arrays) — already handled by empty arrays, no change needed.
- **Handoff format candidate:** none — the generator/evaluator/documentation handoffs were parsed cleanly by every downstream reader; predecessor-read handoffs were load-bearing and sufficient.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: new `templates/generator/strings-extraction.md` (or a named "Extraction Form" section inside `templates/generator/refactor.md`).
- **Change**: Codify the extraction-form variant that all three tasks hand-rolled: (a) removal-discipline spine (inline literal gone the instant the store entry exists) with the completeness sweep explicitly covering **bare-literal forms inside in-scope files** — `wp_die('…')`, `echo '…'`, bare JSX text — not only the dominant gettext-call/attribute forms; (b) a Byte-Identity Contract section that **names the esbuild `loader:'jsx'` transform as the standard verification for any bare multi-line or adjacent-to-expression JSX text**; (c) the sweep-table-in-handoff requirement; (d) meaning-based-naming + interpolation-as-function + cross-call-site-collapse conventions.
- **Evidence**: sba-3-1/2/3 manifests each carry the same multi-line extraction-form customisation; H1 is a bare-`wp_die`-in-named-file miss the sweep scoping did not cover; M1 is a bare-JSX-text whitespace slip the esbuild technique (adopted in sba-3-2, absent in sba-3-1) would have caught; sba-3-2's generator reflection explicitly requests the esbuild technique be pre-named.
- **Rationale**: converts a three-times-repeated hand adaptation into a first-class template and closes the exact two blind spots that produced this phase's only two code findings.

**Recommendation 2** (priority: low)
- **Template/config**: `.context/praxis/config/commands.json`.
- **Change**: add a `cli-test` key (`cd cli && npm test`) under `validation`.
- **Evidence**: sba-3-3 exercised the CLI suite (51 tests asserting USAGE strings) but had to carry it as a documented task-specific check because no canonical key exists; the sba-3-3 task-creation-result flagged this as a "config recommendation for the phase review." sba-7-1 will edit CLI strings and needs the same gate.
- **Rationale**: gives CLI-touching tasks a canonical reference instead of re-hardcoding the invocation; low-cost infra change (out of a generator skill's remit, hence surfaced here).

---

## Phase 3-Specific Analyses

### Appendix 1 — Byte-Identity Spot-Audit

Pre-phase-3 baseline commit: **f3adc853** (sba-2-review closure; the phase-3 folder-creation commit 046c1d1e carries no source). Store values at HEAD compared against `git show f3adc853:<original>`.

| String (class) | Original location | Store location | Verdict |
|---|---|---|---|
| `installProCta` "Install WP Component Editor Pro" (OLD-name trap) | ComponentSelectorModal.tsx:293 `ctaText=`, GreyedOutTab.tsx docstring | editor.ts:68 | **IDENTICAL** (old product name preserved, guard-commented) |
| ComponentCard tooltip em dash | ComponentCard.tsx:183 `title="Defined inline — …handle"` | editor.ts:37 `inlineSectionTooltip` | **IDENTICAL** |
| MenuField em-dash suffix (bare JSX text) | MenuField.tsx:116 `— {menu.locations.join(', ')}` | fields.ts:126 `menuLocationsSuffix` | **CHANGED** — leading space added (M1); esbuild-verified |
| MassMigration dialog em dash | MassMigrationPreviewDialog.tsx:110 `'Preview unavailable — section id…'`; :221 `{' — '}` | mass-migration/strings.ts:108,102 | **IDENTICAL** (original was explicit `{' — '}` with leading space) |
| CLI Blade content em dash | add-section.js:105 `${handle} section — edit fields…` | cli/lib/strings.js:44 `bladeSectionTemplate` | **IDENTICAL** (full nested template) |
| "Content Types" family | ScopeHandleSelect.tsx:124/128/134/140 | mass-migration/strings.ts:119-134 | **IDENTICAL** (all five branches; em dash preserved) |
| Toast | ComponentCard.tsx:124 `toast.success('Section copied to clipboard')` | editor.ts:41 `sectionCopiedToClipboard` | **IDENTICAL** |
| Toast (apostrophe) | ComponentCard.tsx:127 `"Couldn't copy section"` | editor.ts:42 `sectionCopyFailed` | **IDENTICAL** |
| Validation default | ValidationContext.tsx:262/274/286/298 | validation.ts:11-14 | **IDENTICAL** (all four; interpolation shape preserved) |
| Interpolated template | InsertionPoint.tsx:58 `` `Insert component at position ${insertAtIndex + 1}` `` | editor.ts:111 `insertComponentAt(n)` | **IDENTICAL** (function output shape) |
| PHP notice | pro root file version-guard; Bootstrap global.yaml notice | pro Strings.php:30,48 | **IDENTICAL** (trailing `: ` preserved on the global.yaml notice) |
| CLI USAGE block (full, byte-for-byte) | bin.js:5 `const USAGE = \`Usage: sek <command>…--help  Show this help message\`` | cli/lib/strings.js:17 `usage` | **IDENTICAL** (entire block) |

11 of 12 sampled strings IDENTICAL; the one CHANGED (MenuField) is M1. The MassMigration-vs-MenuField contrast is instructive: identical `' — '` extractions, but only one was byte-correct because only one original actually carried a leading space — which is exactly why the esbuild-verification discipline matters (Section 3 Rec 1).

### Appendix 2 — Cross-Language Store Parity Audit

| Surface | Convention | Conforms? | Evidence |
|---|---|---|---|
| src/strings/editor.ts | flat `as const`, meaning-based keys, interpolation fns | Yes | 155 lines, no nesting; installProCta guard-commented |
| src/strings/fields.ts | as above + cross-module import from editor.ts | Yes | imports `editorStrings` for label-keyed confirm/cancel/remove triplet |
| src/strings/validation.ts | as above | Yes | byte-identical `validateRule()` defaults + SaveValidator aggregates |
| src/admin/{4 islands}/strings.ts | flat `as const`, per-bundle placement (documented divergence) | Yes | per-Vite-entry; cross-bundle UsageListPopup ownership stays in global-sections-list; intentional duplication of `pagesUsingTitle` documented inline |
| free Strings.php | gettext-literal static methods, domain inline, no escaping baked | Yes | `rg '__(\$\|self::\|static::'` empty; `rg 'esc_html(\|esc_attr('` = doc comments only |
| pro Strings.php | as above, domain `section-editor-kit-pro` | Yes | same sweeps clean; `declare(strict_types=1)` |
| cli/lib/strings.js | ESM flat const, matches `cli/lib/` siblings | Yes | `export const cliStrings`, no gettext concern |
| No barrels | no re-export chains | Yes | `src/strings/index.ts` and `src/admin/strings.ts` both absent |
| No new config-tree walker | `section-callsites…recursive-descent` must NOT fire | Yes (correctly) | no `reconcileFields`/`SectionDescent`/`collectSectionInstances` in any store or store consumer — no scope creep |

TS↔TS parity: conforms. TS↔PHP/CLI naming parity with designed shape divergence: conforms; the PHP static-method-class shape is the pre-pinned architecture, documented in both `Strings.php` headers and the sba-3-3 handoff. Domainless i18n calls eliminated across both plugins (sweeps empty). The scope-creep tripwire (a store growing a recursive walker) did not fire, as expected.

### Appendix 3 — Coverage Reconciliation

`research/sek-strings-surface.md` (2026-07-09 snapshot; treated as a floor) reconciled against HEAD, plus inventory-independent sweeps.

- **Inventory hotspots/toasts/titles/notices:** all named items resolve through a store. Every research-listed toast (`Copied to clipboard`, `Copy failed`, `Failed to load global sections`, `Failed to load clipboard entries`, `Failed to remove clipboard entry`, `Section copied to clipboard`, `Couldn't copy section`) → `editorStrings.{copiedToClipboard, copyFailed, failedToLoadGlobalSections, failedToLoadClipboardEntries, failedToRemoveClipboardEntry, sectionCopiedToClipboard, sectionCopyFailed}`. Admin titles/menus, PHP notices, CLI USAGE blocks all store-resident (Appendix 1).
- **Independent inline-literal sweeps:**
  - `rg 'aria-label="|placeholder="|title="' src/components/ src/admin/ -g '!*.test.tsx'` → **zero** survivors.
  - `rg 'toast\.(success|error|info|warning)\(\s*[quote]' src/ -g '!*.test.tsx'` → **zero** (all toasts read from stores).
  - `rg 'const USAGE' cli/` → **zero**.
  - PHP i18n-call sweep outside `Strings.php` (both plugins + pro root) → **zero**.
- **Survivors reconciled:**
  - `ConfigFormHandler.php:27,32` `wp_die('Security check failed.')` / `wp_die('Insufficient permissions.')` → **unaccounted gap → H1** (byte-identical store entries exist but are not consumed here; not in any sweep-table disposition).
  - `AdminPages.php:796,803` `esc_attr('resources/views/blocks'|'config/post-types')` → default input **values**, accepted as config defaults (non-finding, recorded in Section 1).
  - `ConfigFileManager.php` internal exception messages → recorded disposition (sba-3-3 sweep table), accepted.
- **Post-snapshot spot-reads:** the fourth admin island `sections-list/` (added post-snapshot at pa-9.5) is covered by `sections-list/strings.ts`; GoogleMapsProvider.tsx (outside the snapshot's hotspot list) folded into `fields.ts`. No post-snapshot string found unaccounted.

Result: inventory fully reconciled; one gap found (H1); two accepted dispositions confirmed.

### Appendix 4 — Phase-Exit Gate Set

This is the phase-exit record the spec's Testing Strategy demands. All gates green (full table with evidence in **Validation Results** above): type-check / lint / Vitest (130 files, 2048 tests) / build:free / build:premium / php-test (free 462·1401·1-skip, pro 255·1358) / CLI (51) / lint:config / lint:config:field-types / check:schema / Playwright spot-check-free (25 pass, 2 skip, artefacts at `test-results/sba-3-review-spot-check-free`) / Playwright spot-check-premium (33 pass, artefacts at `test-results/sba-3-review-spot-check-premium`). Docker preflight green (both sites HTTP 200) before php-test and Playwright; builds run before Playwright so bundles were fresh. **No red row** — H1 and M1 are latent (unexercised/whitespace-insensitive surfaces), not gate failures, consistent with the byte-identity tripwire staying green.

**Assumption Validation Log audit:** no A-row is scoped to Phase 3 (A1/A5 closed in Phase 2; A2/A3/A4/A6/A7/A8 await Phases 4–8). The log is correctly unchanged — not a finding.

---

## Recommendation: REQUEST_CHANGES

The phase is substantially sound: the store architecture is clean and consistent across four surfaces, cross-language parity holds with the designed divergences intact, phase-boundary discipline is well kept, and the entire phase-exit gate set is green including the Playwright byte-identity tripwire. But the phase's *single load-bearing contract* is byte-identity + full store coverage, and the review surfaced two genuine, in-band breaches of it:

- **H1** — two user-facing `wp_die()` strings in the in-scope `ConfigFormHandler.php` were not extracted and now duplicate existing store entries, leaving the free plugin's "all strings resolve through the store" requirement unmet and seeding a silent Phase-7 drift.
- **M1** — `MenuField`'s em-dash suffix acquired a leading space, a real (if inert) byte deviation from the zero-copy contract.

Both fixes are mechanical and the correct patterns already exist in the same files. Because this phase is the clean baseline Phase 7's voice pass and Playwright's verbatim assertions build on, it is worth closing both before proceeding — route them through a review-fix pass:

1. **H1**: `ConfigFormHandler.php:27,32` → `wp_die(esc_html(Strings::securityCheckFailed()));` / `wp_die(esc_html(Strings::insufficientPermissionsBare()));`.
2. **M1**: `fields.ts:126` → drop the leading space (`\`— ${locations}\``), or consciously re-baseline it as an sba-7-1-routed change.
3. **L1**: record the one-line localised-install text-domain note (no code change).

Section 2 and Section 3 carry non-blocking follow-ups (bump `cross-category-schema-parity-via-predecessor-read` 3→4; codify the thrice-repeated extraction-form generator variant with the two sweep/verification blind spots closed; add a `cli-test` commands.json key). None of these gate the phase; they are the forward-looking harvest.
