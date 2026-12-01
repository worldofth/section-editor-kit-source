# Code Review: starterkit-themes - Phase 4: Canonical vocabulary + shared assets

## Summary

Phase 4 produces the **shared source-of-truth surfaces** that Phases 5 and 6 both inherit: the
canonical Fieldwork vocabulary doc (skt-4-1), the repointed Tabler icon pipeline (skt-4-2), the
pinned Picsum demo-image set (skt-4-3), and the commented-template convention doc (skt-4-4). None
of the four tasks authors a theme, section YAML, `.php`, or `.tsx` — all such work is deferred to
Phases 5/6. The phase is documentation- and asset-heavy with a single build-script edit.

This review independently re-ran the load-bearing verifications rather than trusting handoffs: the
icon generator was re-run and its emitted sprite inspected; the demo-image binaries were type- and
dimension-checked; every compound/nested `_sek_data` shape in the vocabulary doc was diffed against
`kitchen-sink.blade.php`; the `global-section` exclusion, the AVL A8 update, and the dual-engine
convention parity were all confirmed against the live tree. The phase is clean. No Critical, High,
or Medium findings. Two Low observations concern documentation-consistency nits (an AVL annotation
asymmetry and a self-disclosed 35-vs-36 count), both already reasoned honestly in the deliverables.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `vocabulary/fieldwork-vocabulary.md` | new (~600 lines) | PASS — shapes match kitchen-sink verbatim; provenance ledger honest |
| `conventions/commented-template-convention.md` | new | PASS — dual-engine parity byte-identical; two-iteration fix landed |
| `assets/demo-images/*.jpg` (13) + `manifest.yaml` | new | PASS — real JPEGs at pinned `/id/` URLs |
| `scripts/build-icons.mjs` | rewritten | PASS — fill-stamp fixed; run-generated sprite verified outline |
| `playground/src/icons/manifest.json` | curated to 12 | PASS — 12 entries = 12 emitted symbols |
| `package.json` / `package-lock.json` | +`@tabler/icons@3.46.0`, −FontAwesome | PASS — exact pin, no `^`/`~` |
| `spec.md` | A8 row updated | PASS — partial evidence, stays Pending |
| `progress/`, `tasks/index.yaml`, task `handoffs/` | bookkeeping | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TS/source touched (skt-4-2 is a `.mjs`; not TS-config-covered) |
| Lint | PASS (smoke) | Only skt-4-2 carried `[lint]`; flat `eslint.config.js` rules cover `**/*.{ts,tsx}` only, so `eslint .` walks `build-icons.mjs` parse-only. skt-4-2's real gate was its evaluator Phase T |
| Tests | N/A | No test-bearing code changed this phase |
| Build | PASS | `npm run design:icons` re-run clean: 12 icons → sprite (v-stamped) |
| Icon sprite audit | PASS | `fill="currentColor"` = 0; `<symbol>` = 12; `fill="none"` = 24 |
| Demo images | PASS | 13 real progressive JPEGs at exact manifest dimensions; no 0-byte/HTML bodies |

## What's Good

- **Data-shape parity is exact.** Every compound/nested shape the vocabulary pins — `link`,
  `gallery`, `file`, `address`/`location`, `map`, `block-padding`, `range` (dual `"min,max"` and
  single number-string), `date-range`, `children` (`values`-nested), `sections` (`[{handle,
  values}]`), `tabs` (tab-handle-keyed) — matches `kitchen-sink.blade.php` verbatim. This is the
  highest-value correctness surface (Phases 5/6 `@foreach` against these with no compile-time
  signal), and it holds without a single drift.
- **Honest provenance discipline.** The five field types absent from kitchen-sink (`post-object`,
  `taxonomy`, `user`, `menu`, `shortcode`) are explicitly marked "inferred from source" and each
  is traced to a named React field-component (and, for `shortcode`, corroborated by
  `helpers.php::sek_compose_shortcode_value()` and the live `cta-1.blade.php:23` call site — both
  independently verified in this review). No shape was invented outside the ledger.
- **The fill-stamp fix genuinely produces outline icons.** Re-running the generator confirms the
  old `fill="currentColor"` flood-fill is gone; all 12 symbols carry `fill="none"` +
  `stroke="currentColor"`. The sprite is gitignored ephemera (verified untracked), so
  `schema-generation-invariant` was honoured — verified by running the script, never hand-edited.
- **Demo images are deterministic.** Every `source_url` uses Picsum's pinned `/id/{id}/` form, not
  the random form; the manifest's role annotations map each file to the exact vocabulary attachment
  id it stands in for. No network blocker was hit and no placeholder binaries were fabricated.
- **The convention doc's two-iteration cycle worked as designed.** Evaluator-1 caught a real
  data-shape error (a `description` field mislabeled `text` where live `cta-1.yaml` is `textarea`)
  and an unverified `icon()` helper citation; generator-2 fixed both; evaluator-2 re-verified all
  field types against live source. This is round-trip verification catching exactly the class of
  error the phase most needed to prevent.
- **Dual-engine parity is byte-identical.** The Hero worked example's Blade and classic-PHP comment
  blocks carry the same handles, types, shapes, and threading notes, differing only in comment
  delimiter and echo idiom — the convention's stated purpose, confirmed.

---

## Section 1: Code Findings

Issues found in the code changes. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The four Phase-4 focus-area correctness checks that would each be a High finding on failure —
vocabulary↔kitchen-sink shape parity, block-12 `global-section` handling, the fill-stamp outline
fix, and dual-engine convention parity — all pass.

### Medium (M)

None. Cross-deliverable consistency holds: the convention doc's data-shape vocabulary matches the
vocabulary doc's shapes, and the demo-image inventory (`hero` 101, `gallery-01..06` 201-206,
`showreel-poster` 208, `testimonial-priya` 301, `team-sam/marco/jen` 401-403) covers exactly the
vocabulary's `image`/`gallery` attachment-id usages across blocks 1, 3, 4, and 5. No drift among the
three sibling deliverables.

### Low (L)

**L1 — AVL annotation asymmetry between A8 and A6.** `spec.md` (`skt-4-1`) annotates the A8 row's
"Validated When" as `Phase 4 (skt-4-1) — partial` with an Outcome cell explaining the paper-only
scope, while keeping Status `Pending`. `skt-4-4` correctly kept A6 (`terse header comments stay
accurate without an automated check`) as `Pending` since the convention doc is groundwork that does
not validate the assumption — but it left A6's Validated-When / Method / Outcome columns fully blank
(`- | - | -`) rather than adding a parallel `Phase 4 (skt-4-4) — groundwork` annotation.
*Failure scenario:* a future reader scanning the AVL sees A8 carrying a Phase-4 breadcrumb and A6
carrying none, and cannot tell from the table alone that Phase 4 laid A6's groundwork (the reasoning
lives only in `skt-4-4`'s documentation handoff, not the spec). This is a cosmetic
audit-trail-legibility nit, not a correctness defect — leaving a genuinely-unvalidated row Pending
is the honest choice, and the Analysis-Dimensions rule (an unchanged Pending row for a *now-validated*
assumption is a finding) is not triggered because A6 is not validated. Optional fix: a one-line
"Phase 4 (skt-4-4) — groundwork; empirical test Phase 5/6" note in A6's Validated-When column for
parity with A8.

**L2 — The 35-vs-36 field-type count is presented as two numbers.** Per the task instruction the
vocabulary doc records the free kit as showcasing **35** non-`password` field types (36 minus the
excluded `global-section`), and its Coverage Summary states this. It then adds an honest "Honesty
note on the exact count" disclosing that a fresh independent enumeration of the types actually
assigned across the twelve blocks totals **36**, tracing the one-type gap to latent internal
inconsistencies in `content-hierarchy.md`'s own closing coverage comment (which the doc followed the
per-block prose over). *Failure scenario:* a Phase 5/6 author scanning for a single definitive count
sees both 35 and 36 and must read two paragraphs to learn the load-bearing fact is unaffected
(`global-section`, and only it, is the deliberate drop). The disclosure is scrupulously honest and
correct — this is a presentation nit, not an error. It resolves itself empirically in Phase 5 when
the real section YAMLs are authored and the true assigned-type count becomes ground truth; no action
required now beyond awareness for the Phase 5 review.

### Process Observations

#### Common Friction Points

- **npm ERESOLVE peer conflict (`skt-4-2`).** Plain `npm install` fails on a pre-existing
  `@types/node` peer conflict between `@wordpress/e2e-test-utils-playwright` and `msw`/`vitest`,
  unrelated to the Tabler swap. The generator correctly diagnosed it as pre-existing (stash /
  re-run / pop) and resolved with npm's own suggested `--legacy-peer-deps`. One-shot; not a repeated
  pattern.
- **zsh array-loop friction on batch curl (`skt-4-3`).** Inline Bash-tool array expansions for the
  12-image batch fetch tripped on zsh syntax, needing one discovery retry. The generator suggested
  prompts that ask for batch fetches note zsh-safe syntax or a script-file-with-shebang upfront.

Neither friction point recurred across ≥2 tasks; both were one-shot diagnose-and-resolve.

#### Effective Patterns

- **Binary-integrity verification via `file -b` + `stat -c%s` (`skt-4-3`)** cleanly confirmed all 12
  downloads as real JPEGs at exact pixel dimensions with non-trivial byte sizes — the correct guard
  against 0-byte files or HTML error bodies.
- **`git status --porcelain` to separate deliverable from bookkeeping (`skt-4-3`/`skt-4-4`
  evaluators)** cleanly isolated the one deliverable from task-folder index churn.
- **`sed -n` line-range diff for dual-engine parity (`skt-4-4` evaluator)** confirmed byte-identical
  comment blocks in one shot.
- **Explicit A6 guidance in the `skt-4-4` prompt** eliminated assumption-log-treatment ambiguity —
  the generator recorded groundwork-not-validation without hesitation.

#### Prompt Improvement Recommendations

- **`skt-4-3` generator prompt** (and any future batch-fetch task): add a one-line note that inline
  Bash array loops should use zsh-safe syntax or be written to a `#!/usr/bin/env bash` script file,
  per the `skt-4-3` process reflection. Priority: low (one-shot friction, self-resolved).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **skt-4-2 → `schema-generation-invariant` (weight 3).**
  - *Prescribed:* the single lesson on the phase's only source-touching task.
  - *Self-reported:* `session-016` / the documentation handoff report the sprite and
    `icon-version.js` were produced exclusively by `npm run design:icons`, never hand-edited; when
    the first iteration needed stroke-width/linecap/linejoin adjustment, the generator edited
    `build-icons.mjs` and re-ran the build rather than patching the emitted sprite.
  - *Code evidence:* confirmed independently — the sprite is `.gitignore`-d and untracked
    (`git ls-files` returns empty), and re-running the generator in this review reproduced a clean
    12-symbol outline sprite. The lesson was applied faithfully and demonstrably prevented the
    hand-edit-a-generated-artefact anti-pattern. **Effective.**
- **skt-4-1, skt-4-3, skt-4-4 — empty `lessons` arrays.** Noted; no alignment findings invented for
  these markdown/asset tasks, per the base template and this prompt's instruction.

### Suggested Actions

- **No new lessons recommended.** The phase's discipline is already well-served by existing lessons.
  Two candidate patterns were considered and rejected as already-captured or too-narrow:
  - The "independently re-verify generated output by re-running the generator, not by trusting the
    handoff's grep" discipline that made the icon audit trustworthy is already the essence of
    `schema-generation-invariant`; no new lesson needed.
  - The `skt-4-4` two-iteration catch (evaluator flags a data-shape/type mislabel in a doc that
    mirrors a live config) is a good instance of round-trip verification but is one occurrence and
    doc-specific; not yet a cross-spec pattern warranting a lesson.
- **No weight adjustments.** `schema-generation-invariant` at weight 3 was prescribed once and
  applied cleanly — insufficient evidence to move it either direction.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **skt-4-1 (vocabulary doc, `generator/general.md`).** *Prompt effectiveness:* high — the generator
  produced the intended parity-anchor doc with per-block field tables, stored shapes, and demo
  content, and correctly executed the pre-approved block-12 rework. *Prompt issues:* none material;
  the one deviation (block-12 `global-section` removal) was pre-approved and named in the task
  title/brief. The generator's own honesty note on the 35-vs-36 count (L2) reflects a latent
  `content-hierarchy.md` inconsistency the prompt correctly steered around by naming the per-block
  prose as authoritative. *Validations accuracy:* empty array correct for a markdown deliverable.
- **skt-4-2 (icon pipeline, `generator/general.md`).** *Prompt effectiveness:* high — repoint,
  fill-stamp fix, manifest curation, and dependency pin all landed. *Prompt issues:* none; the four
  generator-reported deviations were mechanical (dead-dep removal, `--legacy-peer-deps`, broader
  stroke stamp, anticipatory manifest curation) and correctly assessed as uncounted.
  *Validations accuracy:* `[lint]` is a cheap smoke check (flat config rules cover only TS/TSX); the
  real gate was the evaluator's Phase T sprite inspection, which correctly caught nothing because the
  fix was sound. Appropriate.
- **skt-4-3 (demo images, `generator/general.md`).** *Prompt effectiveness:* high — 13 deterministic
  pinned-`/id/` images with a role-annotated manifest. *Validations accuracy:* empty array correct
  for an asset deliverable.
- **skt-4-4 (convention doc, `generator/general.md`).** *Prompt effectiveness:* high, via a
  two-iteration cycle — the evaluator's Phase Q caught a mislabeled field type and an unverified
  helper, both fixed. *Prompt issues:* none; the explicit A6-groundwork guidance worked. *Validations
  accuracy:* empty array correct for a markdown deliverable; the evaluator's qualitative phases were
  the right gate for a doc.

Cross-task: every validations array matched what the task touched (three empty markdown/asset arrays,
one `[lint]` on the `.mjs` edit). No task authored theme/section-YAML/`.php`/`.tsx`; no task edited
`cta-1.blade.php` or `kitchen-sink.blade.php` (both referenced as read-only source/contrast). Scope
containment is clean.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-4-1 | standard (generator/general.md) | markdown-only evaluator; portability-exempt | Pre-approved block-12 rework recorded as uncounted deviation |
| skt-4-2 | standard (generator/general.md) | `[lint]` smoke gate; sprite-inspection evaluator phase | None structural |
| skt-4-3 | standard (generator/general.md) | asset-fetch + binary-integrity evaluator checks | None structural |
| skt-4-4 | standard (generator/general.md) | markdown-only evaluator; portability-exempt (Phase Po skipped) | Two-iteration fix cycle |

### Pattern Observations

- **Customisation candidates:** None. The `generator/general.md` base pipeline with markdown-only /
  asset evaluator phases fit all four tasks without recurring customisation.
- **Context removal candidates:** None identified — process reflections report all context/template
  files were read and used without noting unused inputs across ≥2 tasks.
- **Optional step candidates:** The portability step (Phase Po / `three-layered-portability-
  discipline`) was correctly skipped on both markdown-doc tasks (skt-4-1, skt-4-4) as spec-internal
  artefacts. This is a per-task exemption already granted in the prompts, not a base-pipeline gap —
  no change needed, but it is the phase's clearest "markdown deliverable authored FOR this spec ⇒
  portability-exempt" signal, consistent across two tasks.
- **Handoff format candidates:** None — the documentation/evaluator handoff formats parsed cleanly
  and the AVL-audit and coordination-note sections were populated correctly on every task.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/generator/general.md` § the batch-shell-command guidance
  (or the task-authoring notes for fetch-heavy tasks)
- **Change**: add a one-line note that inline Bash-tool array loops in this environment must use
  zsh-safe syntax or be written to an explicit `#!/usr/bin/env bash` script file.
- **Evidence**: skt-4-3's generator hit a one-shot zsh array-loop friction on the 12-image batch
  curl and flagged it in its process reflection.
- **Rationale**: cheap prophylactic against a re-discovery cost on any future batch-fetch task;
  low priority because it was a one-shot, self-resolved friction.

No high- or medium-priority template changes are warranted; the base pipeline fit this phase well.

---

## Phase 4-Specific Analyses

### Shared-Surface Parity Table

The five shared surfaces Phases 5/6 inherit, each audited against its source of truth (per-surface
findings live in Section 1; this table makes the parity audit legible at a glance).

| Shared surface | Source of truth | Deliverable's realisation | Verdict |
|---|---|---|---|
| Vocabulary data shapes | `kitchen-sink.blade.php` (round-trip-verified) + spec Data Models; React field components for the 5 non-kitchen-sink types | `fieldwork-vocabulary.md` shape legend + per-block tables | **PASS** — all compound/nested shapes verbatim; `children`/`sections` `values`-nesting and `tabs` tab-handle keying correct; 5 inferred types honestly sourced |
| Block-12 field set | `content-hierarchy.md` block-12 (4 fields incl. `global-section`) → reworked A8 three-field set | `fieldwork-vocabulary.md` §12: `sections` + `shortcode` + `link`; `global-section` recorded as intentionally excluded (premium) | **PASS** — `rg -i global-section` hits only the exclusion note, never a block-12 field; A8 logged as Phase-4 partial, stays Pending |
| Icon manifest / sprite | `playground/src/icons/manifest.json` (12 curated Tabler outline names) | `build-icons.mjs` re-run → `sprite.svg` (untracked): 12 `<symbol>`, 0 `fill="currentColor"`, `fill="none"` outline | **PASS** — count matches; flood-fill eliminated; `@tabler/icons@3.46.0` exact-pinned + installed; sprite is run-generated ephemera |
| Demo images | `manifest.yaml` pinned `/id/{id}/` Picsum URLs; vocabulary attachment ids | 13 real progressive JPEGs at exact manifest dimensions; roles map to vocabulary block/field/id | **PASS** — no random-form URLs, no 0-byte/HTML bodies; covers all `image`/`gallery` usages (blocks 1/3/4/5) |
| Comment convention | `fieldwork-vocabulary.md` shapes + spec Architecture (dual-engine parity) | `commented-template-convention.md`: 3-part header, dual-engine Hero example, cta-1 contrast | **PASS** — Blade/classic comment blocks byte-identical; cta-1 example matches live `cta-1.blade.php`/`cta-1.yaml` fields; `sek_text()→do_shortcode()` threading claim verified against `helpers.php:85-88` |

### Coordination-Note Sweep Disposition

`rg 'COORDINATION-NOTE (open)'` across the Phase 4 progress sessions and task handoffs found **no
open note originating in Phase 4**. `session-015` (skt-4-1) explicitly records that its
Phase-5/6-relevant observation is *not* a deferred out-of-scope finding and warrants no
`COORDINATION-NOTE (open)` marker (per deviation.md Step 3b) — a correct disposition, since the
vocabulary doc is itself the shared surface the later phases consume rather than a deferred cross-scope
fix. The sweep also surfaced the pre-existing **skt-3-3 → skt-6-1** note (`session-012`: classic
`page.php` must emit `wp_footer()` before a literal `</body>`), which is a Phase 3 carry-forward
whose target task is in Phase 6. **Disposition: re-carry explicitly** — it remains legitimately open
because the surface that must change (`page.php`) belongs to Phase 6; it stays `(open)` for the
Phase 6 review's sweep. No open note is silently carried past.

---

## Recommendation: APPROVE

Phase 4 is sound. The four shared source-of-truth surfaces are correct and mutually consistent, and
the review re-verified — rather than trusted — each load-bearing claim:

- Vocabulary `_sek_data` shapes match `kitchen-sink.blade.php` verbatim, including every compound and
  nested shape Phases 5/6 will `@foreach` against; the five inferred types are honestly sourced.
- The block-12 `global-section` rework is correct and honest: excluded as premium with an explicit
  exclusion note, A8 logged as Phase-4-partial and kept Pending (empirical test deferred to Phase 5).
- The fill-stamp fix genuinely produces outline icons (re-run generator: 12 symbols, zero flood-fill),
  `@tabler/icons` is exact-pinned and installed, and the sprite is run-generated untracked ephemera —
  `schema-generation-invariant` honoured.
- The demo images are deterministic real JPEGs on pinned `/id/` URLs; the convention doc is
  prescriptive, dual-engine byte-identical, and matches the live `cta-1` contrast case.

The only findings are two Low documentation-consistency nits (L1 AVL annotation asymmetry; L2 the
self-disclosed 35-vs-36 count), both already reasoned honestly in the deliverables and neither
affecting correctness of the shared surfaces. Scope containment and validations arrays are clean, no
open coordination note originates in this phase, and the one carried-forward Phase-3 note is correctly
re-carried to Phase 6. No changes are required before proceeding to Phase 5.
