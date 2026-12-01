# Code Review: docs-voice-remediation - Phase 4: Detection gate

## Summary

Phase 4 is a single implementation task (`dvr-4-1`) plus this review. `dvr-4-1` adds one new file,
`docs-site/src/lib/__checks__/no-emdash.test.ts`: a vitest module, auto-discovered by the existing
`docs-test` token, that mechanically fails the docs-site suite if a banned em dash (U+2014) or a scoped
banned term (`component` / `solution` / `page builder` / `content type`) reappears across BOTH the
authored content tree (`src/content/docs/**`, nested) and the generated fragment tree
(`src/lib/field-reference/_generated/**`, flat). It is the downstream *detection* half of the spec's
defense-in-depth pair (Phase 1's template wiring is the upstream *prevention* half). It lands last so
it is green on arrival, Phases 2 and 3 having already emptied both trees.

The load-bearing concern for a detection gate is not ordinary code correctness but **gate
genuineness**: a gate that passes vacuously reads as protection while guaranteeing nothing. I did not
trust the generator's or evaluator's recorded passes; I re-ran the mutation test myself (Appendix A)
and confirmed the gate goes red on a planted violation in a nested subdirectory (proving both teeth and
recursion) and returns to green on removal, leaving no residue. The banned-term half was independently
mutation-tested too: it flags a bare `solution` and correctly does NOT flag a `resolution` control on
the adjacent line. The A2 assumption closure in `spec.md` is grounded and correct (Appendix B). No
open coordination notes survive into this phase. The implementation is clean, precise, and
well-commented; findings are two Low future-proofing/efficiency notes only.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/src/lib/__checks__/no-emdash.test.ts` | +178 (new file) | PASS |

No other file was created, modified, or deleted by `dvr-4-1` (confirmed: `git show --stat f1a31f44`
carries only this file plus the phase bookkeeping; `git status --porcelain` is clean after my mutation
test). No new token was added to `.context/praxis/config/commands.json` (`rg 'no-emdash|emdash'` → zero
hits); the gate rides `docs-test` by auto-discovery, exactly as planned.

## Validation Results

All commands run from `/data/projects/wp-component-editor/`. Root tokens (`type-check`/`lint`/`test`/
`build`) are correctly `not-applicable` for the isolated docs-site sub-package (the root suites do not
traverse into docs-site), consistent with the phase's Isolated Sub-Package Phase Profile.

| Check | Status | Notes |
|-------|--------|-------|
| docs-test (`cd docs-site && npm test`) | PASS | 3 test files, 99 tests passed (re-run independently) |
| docs-type-check (`cd docs-site && npm run type-check`) | PASS | 0 errors, 0 warnings, 0 hints (14 files) |
| docs-build (`cd docs-site && npm run build`) | PASS | 32 pages built, exit 0. Pre-existing unrelated sitemap WARN (no `site` in astro.config), not this diff |
| Acceptance grep (`rg -c '\x{2014}' docs-site/` excl. node_modules) | PASS | Zero matches (exit 1) — tree-wide, broader than the gate's two trees |
| Self-trip sweep (`rg -n '\x{2014}' no-emdash.test.ts`) | PASS | Zero matches (exit 1) — module's own source carries no literal glyph |
| Root type-check / lint / test / build | N/A | Isolated sub-package; root suites do not cover docs-site |

## What's Good

- **The gate genuinely has teeth, and I proved it independently.** The mutation test (Appendix A)
  turned the suite red the instant a raw-byte U+2014 was planted into a nested `content/docs`
  subdirectory, named the exact offending file and line, and returned to green on removal. The plant
  targeted a subdirectory specifically, so the same test doubles as empirical proof the walk recurses.
- **Dual-tree coverage rides the generator's own source of truth.** `OUT_DIR` is imported directly from
  `../field-reference/generate.mjs` rather than reconstructed as a string, so the gate and the generator
  can never disagree about where the fragments live. `CONTENT_DIR` is resolved relative to the test
  file's own `import.meta.dirname`, never hardcoded absolute.
- **U+2014 specificity is a construction-level guarantee.** `/—/` is a codepoint-literal regex that
  structurally cannot match the ASCII hyphen-minus, en dash (U+2013), or minus sign (U+2212); `--free`
  CLI flags and `block-padding` handles cannot false-positive. The tree is full of legitimate hyphens
  and the 74-file suite passes clean.
- **The self-trip guard is honoured, and the near-miss is a teaching artifact.** Every em-dash reference
  in the module's own source uses the `—` escape. The generator's recorded first-draft glyph paste
  (caught by the self-sweep before any test ran) is exactly the dvr-2-1 regression carried forward, and
  the write → self-sweep → test discipline caught it — a literal-glyph regex would have passed its own
  file's assertions while carrying the violation.
- **The banned-term allowlist is precise in both directions.** Word boundaries exclude `resolution` and
  plural `components/` import paths without needing allowlist entries (the boundary is the fix, not a
  suppression); the allowlist is keyed per `(file, line, term)` so both `component` occurrences on
  `config-and-yaml.mdx:140` are covered by one entry while a `component` on any other line stays caught.
  Nothing is blanket-exempted at the file or term level.
- **A defensive file-discovery sanity block** pins non-zero counts in both trees, so a broken walk fails
  loudly rather than making every downstream assertion vacuously true. This is the right instinct for a
  gate whose whole value is non-vacuity.
- **The module is unusually well-commented** — each design decision (recursion rationale, codepoint
  specificity, word-boundary reasoning, the R8 scope decision, per-line allowlist keying) is documented
  inline where a future maintainer will read it.

---

## Section 1: Code Findings

Issues found in the code changes, categorized by severity and numbered sequentially. No Critical, High,
or Medium findings. Two Low findings, both future-proofing/efficiency — neither blocks approval.

### Critical (C)

None.

### High (H)

None. In particular, the two High-risk failure modes the prompt flagged were both checked and cleared:
the gate is NOT vacuous (Appendix A mutation test: red-on-plant, green-on-remove), and the content walk
DOES recurse into subdirectories (proven empirically by the nested plant, and by construction via
`readdirSync(dir, { recursive: true })`).

### Medium (M)

None. A2's Assumption Validation Log row was already closed to `Confirmed` by `dvr-4-1`'s documentation
step with grounded evidence, so the "unchanged Pending row" Medium does not apply (Appendix B confirms
the closure against evidence rather than re-opening it).

### Low (L)

**L1 — Content scope is narrowed to `content/docs`, one level below R1/R8's stated `src/content/**`.**
`CONTENT_DIR` resolves to `src/content/docs` (`no-emdash.test.ts:29`), whereas R1
(`docs-site/src/content/**/*.mdx`) and R8 (`src/content/**`) state the requirement one level higher.
This is harmless *today* — I verified every `.mdx` under `src/content` lives under `content/docs`
(`find src/content -name '*.mdx' -not -path 'src/content/docs/*'` → empty), and the only non-docs
content entry is `src/content/i18n/en.json`, which is not `.mdx` and would be filtered out anyway. But
if a future author adds a second content collection (e.g. `src/content/blog/*.mdx`), the gate would
silently miss it while the acceptance criterion still expects `src/content/**` clean. The fix is a
one-line widening: `resolve(SRC_DIR, 'content')` instead of `resolve(SRC_DIR, 'content', 'docs')` — the
`.endsWith('.mdx')` filter already excludes `en.json`, so widening the root is strictly safer with no
false-positive cost. Optional; flag for the review-fix to weigh against "keep the scope pinned to the
collection that exists."

**L2 — Each `.mdx` file is read from disk once per gate rather than once per run (minor redundancy).**
The em-dash `describe` reads every file once (one `it` per file); the banned-term `describe` re-reads
every file once per term (four terms → four more reads each), so each file is `readFileSync`'d ~5 times
per run. At this scale (74 small files, ~160ms total suite time) the cost is negligible and the
per-file/per-term test granularity it buys is arguably worth it (a failure names the specific file for
em dash, the specific term for banned terms). If ever consolidated, read each file once into a
`Map<file, string>` and share it across both gates. Purely cosmetic at current scale; noted for
completeness, not worth changing on its own.

### Process Observations

#### Common Friction Points

Single-task phase, single generator pass, no retries — no cross-task friction to aggregate. The one
recorded intra-pass friction was the first-draft literal-glyph paste in the module's own source, caught
by the mandated self-sweep before any test ran. This is not a prompt defect; it is the prompt's
self-trip guard working exactly as designed. The generator correctly used a Python script (not the
text-based Edit tool) to rewrite the glyph to the escape form, avoiding recurrence of the same
paste-glyph risk through the fix itself — a sharp instinct worth preserving as narrative.

#### Effective Patterns

- **Pre-solving the allowlist in the task prompt from verified tree evidence** meant the generator did
  zero runtime rediscovery of the two A5 exemptions and the word-boundary rationale; the allowlist
  landed correct on the first pass with no tuning (deviation 3 confirms A2 held without adjustment).
- **Mandating the mutation self-test in BOTH the generator and the evaluator** (the evaluator does not
  trust the handoff) produced two independent red-on-plant confirmations before this review added a
  third. Triple-layer teeth verification is the right shape for a detection gate.
- **Importing `OUT_DIR` rather than hardcoding the generated path** is the pattern that keeps the gate
  and the generator from silently diverging; worth citing as the canonical shape for any future check
  that must mirror a generated tree.

#### Prompt Improvement Recommendations

None specific to this phase's prompts, which were effective. One catalogue-level note (a possible
`generator/docs-site-check.md` variant) is carried in Section 3 as the task-creation handoff itself
flagged.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`dvr-4-1`'s prescribed `lessons` array (from `tasks/index.yaml`) was
`[handoff-runtime-read, test-failures-never-out-of-scope, spec-assumption-verification,
enumerate-then-reconcile-for-completeness-contracts]`. Session-014's `lessons_applied` matches exactly.
Code-evidence verification of each:

- **`handoff-runtime-read` (weight 5)** — *Confirmed applied.* The module imports `OUT_DIR` from
  `generate.mjs` (read live, not reconstructed) and mirrors `generate.test.ts`'s `—`-escape matcher
  form, which the generator located by string content rather than trusting a paraphrase. The self-trip
  near-miss was caught precisely because the generator re-swept its own output rather than trusting it.
  Demonstrably effective: it prevented the dvr-2-1-class glyph regression from shipping.
- **`test-failures-never-out-of-scope` (weight 5)** — *Confirmed applied.* All three docs-site gates
  were run green by generator, evaluator, and this review. The generator additionally proved
  `docs-type-check` genuinely type-checks the new `.ts` module (temporary deliberate type error → 4 real
  `ts(2345)` errors → reverted), which is exactly the "don't trust the tool reported success" posture
  this lesson encodes.
- **`spec-assumption-verification` (weight 3)** — *Confirmed applied.* The generator re-verified the four
  banned terms are still on the live 19-term rulebook and re-verified the pre-solved allowlist count
  (three `component` occurrences across two files) against the live tree before trusting it.
- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — *Confirmed applied.* The
  banned-term completeness claim is backed by an inventory-independent per-line regex scan at test-run
  time, and the allowlist is reconciled to exact `(file, line, term)` rows rather than a frozen
  inventory or a file-level exemption. This is the lesson's canonical shape.

No discrepancies: every prescribed lesson is genuinely reflected in the code, and no non-prescribed
lesson is contradicted.

### Suggested Actions

- **New lessons**: None recommended. The em-dash-gate discipline (write → self-sweep → test; codepoint
  escape never literal glyph) is already captured across `handoff-runtime-read` application and the
  dvr-2-1 deviation record; it does not need a standalone lesson.
- **Weight adjustments**: None. `handoff-runtime-read` (weight 5) and `test-failures-never-out-of-scope`
  (weight 5) are already at ceiling and were both load-bearing this phase; no adjustment warranted.
- **Summary rewrites / deprecations / merges**: None. All four prescribed lessons have clear,
  guiding one-liners and were applied without ambiguity.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`dvr-4-1` has a `task-creation-result.md` handoff. Assessment:

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning
  intended — a `general.md`-adapted TypeScript vitest check module, dual-tree coverage via imported
  `OUT_DIR`, `—`-escape self-trip guard, four-term scope, per-`(file, line)` allowlist. Every
  pre-solved discovery (recursion trap, `OUT_DIR` import, self-trip glyph) landed as prescribed.
- **Prompt issues**: None traceable to prompt ambiguity. The one intra-pass hiccup (first-draft glyph
  paste) was caught by a discipline the prompt explicitly mandated, not caused by a prompt gap.
- **Template catalogue usage**: `generator/general.md` (Mode-B canonical-project-files variant, empty
  `context[]` + live runtime-read list), `evaluator/prompt.md` under the Isolated Sub-Package Phase
  Profile, `documentation/deviation.md`. All three matched the task shape. `deviation.md` was the right
  documentation choice because A2 closure is legitimately a deviation-shaped record (surfaced-then-held
  assumption), and it correctly closed the A2 AVL row.
- **Validations accuracy**: `[docs-test, docs-build, docs-type-check]` was correct and complete.
  `docs-type-check` was added during the create-next-tasks review (finding M2) precisely because neither
  vitest (esbuild) nor astro type-checks a `.test.ts` file — a genuinely load-bearing addition, since
  the deliverable is a new `.ts` module. The evaluator caught what it should; nothing was too strict or
  too loose.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| dvr-4-1 | `templates/base/standard-pipeline.yaml` | 9 (all documenting the general.md-as-docs-site-TS-module adaptation, dual-tree/self-trip/allowlist/scope pre-solving, and the Isolated Sub-Package evaluator profile) | None structural — generator, evaluator, and documentation handoffs all matched their template's expected shape |

### Pattern Observations

- **Customisation candidates**: The `general.md`-as-docs-site-TypeScript-check-module adaptation has now
  been used **twice** in this spec (`dvr-2-1`, `dvr-4-1`) — both JS/TS work in the isolated docs-site
  package, both with `docs-test`/`docs-build` validations, empty `context[]` + live runtime-read list,
  and the Isolated Sub-Package evaluator profile. Two occurrences is the catalogue's stated threshold
  for considering a dedicated variant. This is a genuine (low-priority) candidate; see Recommendation 1.
- **Context removal candidates**: None. `dvr-4-1` staged zero static context files (Mode-B live
  runtime-read), so there is nothing unused to remove.
- **Optional step candidates**: None — single-task phase, standard pipeline, no steps skipped.
- **Handoff format candidates**: None. The generator, evaluator, and documentation handoffs were all
  cleanly parseable and gave this review sufficient context; no format friction.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/general.md` § `## Mode B — Canonical Project Files` (or a new
  sibling note `templates/generator/docs-site-check.md` if the catalogue prefers a named variant over an
  in-place example).
- **Change**: Add a short worked example / cross-reference capturing the "docs-site TypeScript
  vitest-check-module" adaptation shape: empty `context[]` + live runtime-read list, dual-tree coverage
  via importing the generator's own `OUT_DIR`, `—`-escape self-trip discipline, and the Isolated
  Sub-Package evaluator profile.
- **Evidence**: `dvr-2-1` and `dvr-4-1` both derived this same adaptation independently from
  `general.md`; the `dvr-4-1` task-creation handoff itself flagged that "if a third docs-site TS task
  appears it may be worth a `generator/docs-site-check.md` note."
- **Rationale**: Two independent derivations of the same non-obvious adaptation is the point at which a
  captured example saves the next task author from re-deriving it. Low priority because both derivations
  succeeded cleanly without it — this is efficiency, not correctness.

---

## Phase 4-Specific Analyses

### Appendix A: Gate Efficacy Verdict

Mutation-tested independently (recorded passes from the generator and evaluator were NOT trusted). All
commands run from `/data/projects/wp-component-editor/`.

| # | Check | Command | Observed | Verdict |
|---|-------|---------|----------|---------|
| 1 | Clean tree green | `cd docs-site && npm test` | 3 files / 99 tests passed | PASS |
| 2 | Plant U+2014 into a nested `content/docs` subdir (raw UTF-8 bytes, no glyph on CLI) | `printf '\xe2\x80\x94' >> docs-site/src/content/docs/getting-started/__throwaway__.mdx` (`xxd` confirms sole bytes `e2 80 94`) then `npm test` | Suite went RED: `FAIL … carries no em dash: content/docs/getting-started/__throwaway__.mdx` / `AssertionError: … contains U+2014 (em dash) on line(s): 1`. `Test Files 1 failed \| 2 passed`, `Tests 1 failed \| 99 passed` | PASS (teeth + recursion proven — the plant was in a subdirectory) |
| 3 | Remove throwaway, re-run | `rm …/__throwaway__.mdx && npm test` | 3 files / 99 tests passed; `git status --porcelain` empty (no residue) | PASS |
| 4a | Banned-term teeth: plant a bare `solution` | `printf 'This is a fine solution for you.\nAdjust the image resolution setting.\n' > …/__bantest__.mdx && npm test` | Suite went RED naming `__bantest__.mdx:1: This is a fine solution for you.` under the `"solution"` banned-term test | PASS |
| 4b | Word-boundary control: `resolution` on the adjacent line must NOT trip | (same run as 4a) | Line 2 (`image resolution`) was NOT flagged — only line 1 (`solution`) appeared in the failure; `\bsolution\b` correctly excludes `resolution` | PASS |
| 4c | Remove ban-test file, re-run | `rm …/__bantest__.mdx && npm test` | 3 files / 99 tests passed; `git status --porcelain` empty | PASS |

**Verdict: PASS.** The gate has genuine teeth on both halves. The em-dash half goes red on a planted
U+2014 in a nested subdirectory (simultaneously proving the content walk recurses rather than reading
only the top level) and green on removal; the banned-term half goes red on a bare `solution` and
correctly ignores `resolution` on the adjacent line. No planted violation was left behind — the working
tree is clean.

### Appendix B: Assumption Validation Log Closure Audit

Phase 4 was scoped to close exactly one AVL row: **A2** ("A small allowlist keeps the banned-term gate
low-false-positive"). Per the established pattern, `dvr-4-1`'s documentation step was expected to have
already flipped A2 to `Confirmed`; this review re-audits that closure against grounded evidence rather
than re-opening it. A1/A3/A4/A5 were closed in earlier phases and are out of scope here.

| Row | Status | Validation Method | Audit verdict | Finding |
|-----|--------|-------------------|---------------|---------|
| A2 | `Confirmed` — Validated When: `Phase 4 (dvr-4-1)` | Pre-solved allowlist (two files / three `component` occurrences; `\b`-bounded `solution`/`component`; no plain-phrase hits for `page builder`/`content type`) validated against the live dual-tree at gate implementation: zero false positives, zero false negatives; per-`(file, line, term)` keying verified sound in both under- and over-suppression directions | **OK — grounded.** The `Validation Method` cell cites specific, checkable evidence (the two exact A5 exemption sites, the word-boundary mechanism, the per-line keying), not boilerplate. I independently confirmed each grounding claim: `\bcomponent\b` matches exactly two content lines (`composing-pages.mdx:74`, `config-and-yaml.mdx:140`, the latter twice on one line — both are genuine `FieldRenderer` code-surface references per A5); `\bsolution\b` excludes `resolution` (Appendix A §4b proves this at runtime); plural `components/` import paths structurally fail the singular boundary. The `Outcome` cell carries substantive rationale ("zero adjustment needed at runtime confirms the initial analysis was sound"). | None |

**Verdict: A2 closure is confirmed against grounded evidence.** The row is correctly `Confirmed` (not
left `Pending`), the Validated-When is `Phase 4 (dvr-4-1)`, and both the Validation Method and Outcome
cells are substantive. No Medium finding applies. The generator's deviation 3 (allowlist held with zero
tuning) is consistent with this closure — the assumption was validated by the gate landing green on the
first pass, not by a surfaced-then-resolved false positive.

### Coordination-Note Disposition

Per the Context Loading sweep, I grepped the spec's progress and task trees for
`COORDINATION-NOTE (open)`. The only carry-forward candidate is the `dvr-2-review` note about docs-site
em dashes OUTSIDE the field-reference subsystem (`Premium.astro`, `PremiumAside.astro`, lightbox JS,
`skin.css`/`lightbox.css`, plus `screenshots/manifest.yaml` data fields and `screenshots/RECIPE.md`
prose). **Disposition: (a) already resolved and closed in Phase 2.** That note's token was flipped to
`COORDINATION-NOTE (closed: dvr-2-review)` in both `reviews/phase-2-review.md:330` and
`tasks/dvr-2-review/handoffs/review-result-1.md:51`; the dvr-2-review review-fix drove all eight
enumerated unowned files to zero em dashes. I verified closure holds tree-wide: the spec's own broader
acceptance criterion `rg -c '\x{2014}' docs-site/` (excluding node_modules) returns **zero** (exit 1),
so no em dash survives anywhere in docs-site, not merely in the gate's two trees. No live `(open)` token
remains in any session or review file (`rg -n '^COORDINATION-NOTE \(open\)'` over progress + reviews →
zero). The remaining `COORDINATION-NOTE (open)` grep hits are all template *instruction* text (the
documentation prompts' Step-3b conditional register, the review-fix flip-the-token instructions) or
narrative references to the already-closed note — none is a live emitted token. **Nothing to
re-carry.** Note that the gate's scope (`src/content` + `_generated`) does leave the non-content
docs-site surfaces (`.astro`/CSS/JS comments, screenshots metadata) uncovered *by design* — but since
those are currently at zero em dashes and R1 exempts non-rendering code comments, this is not a gap the
gate needs to close; a future regression in those files would be caught by neither the gate nor R1, only
by the broader `rg -c '—' docs-site/` acceptance criterion, which is a full-spec-review concern, not a
Phase 4 finding.

---

## Recommendation: APPROVE

Phase 4 delivers a genuine, well-constructed detection gate. The headline concern — gate genuineness —
is satisfied and independently re-verified: the gate goes red on a planted em dash in a nested
subdirectory (proving both teeth and recursion) and on a planted banned term, returns to green on
removal, and leaves no residue. Dual-tree coverage rides the generator's own `OUT_DIR` import; the
em-dash assertion is codepoint-specific by construction and cannot over-match hyphens/en-dashes/minus
signs; the module's own source is free of literal em-dash glyphs (self-sweep clean); the banned-term
scope is exactly the four specified terms with the `block`/hype-word widening consciously avoided; and
the allowlist is precise, per-`(file, line, term)`-keyed, and sound in both suppression directions. All
three docs-site validation gates are green, no new token was added, the A2 AVL row is closed with
grounded evidence (Appendix B), and no open coordination note survives (the sole carry-forward candidate
was already closed in Phase 2, and the whole docs-site tree is at zero em dashes).

The two findings are both Low and neither blocks: L1 (content scope pinned to `content/docs` rather than
`content/**` — harmless today, a one-line future-proofing widen) and L2 (per-file disk reads repeated
across gates — negligible at this scale). They can be addressed opportunistically or deferred to
full-spec closure; they do not warrant REQUEST_CHANGES.

- **APPROVE**: Changes are sound; the two Low findings can be addressed later or waived.

---

### Process Reflection

This review's load-bearing move was refusing to inherit the recorded passes: the generator and the
evaluator both mutation-tested the gate and both reported red-on-plant, but a detection gate's entire
value is non-vacuity, so a third independent red-then-green was worth the cost — it is the only evidence
that cannot be faked by a well-written handoff. The two Low findings both came from checking the gate's
scope against the *requirement text* (`src/content/**`) rather than against the *implementation's own
comments* (which describe `content/docs`), a reminder that scope findings live in the gap between what a
requirement says and what a gate walks. The single-task phase kept the spine's Sections 2 and 3
genuinely light (one lesson-application confirmation, one low-priority catalogue note), which is the
honest shape here rather than manufactured bulk — the appendices carry the phase's real verification
weight, exactly as the compact two-appendix pattern intends.
