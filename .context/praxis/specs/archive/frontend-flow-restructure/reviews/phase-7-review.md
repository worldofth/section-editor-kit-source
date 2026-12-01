# Code Review: frontend-flow-restructure - Phase 7: init Route Rework

## Summary

Phase 7 is a single-task phase (ffr-7-1) that reworks the `/frontend init` route SKILL
(`.frameworks/frontend/routes/init/SKILL.md`) from the retired plain-Vite / `.html`
playground substrate to the Astro build-then-serve substrate, and makes paired reciprocal
drift-guard touches on the real committed playground infra so the SKILL's inline mirrors
byte-match their real sources. Concretely the phase:

- Retires the flat `wireframes/`/`library/` scaffold in favour of the empty altitude
  collection folders `pages/`/`sections/`/`elements/` (per `composition-model.md`), leaving
  per-instance subfolders to downstream routes at runtime.
- Replaces the retired `.html` placeholder with a per-target `.astro` page projecting into a
  shared `PlaceholderCard.astro` slot component.
- Expands the inline mirror set from 5 files to 7 (`.astro` placeholder + `PlaceholderCard.astro`
  + `astro.config.mjs` + `playground.css` + `determinism.css` + `generate-playground-nav.mjs`
  + `.gitignore`), adds the four `design:*` build-then-serve `package.json` keys and a
  conditional `astro`/`@tailwindcss/vite` install.
- Adds reciprocal `DRIFT-GUARD` headers to the three real files that lacked them
  (`astro.config.mjs`, `PlaceholderCard.astro`, `.gitignore`), deletes the inert
  `playground/vite.config.ts` via `git rm`, and closes the two `(open)` coordination notes in
  `scripts/generate-playground-nav.mjs`.

The task completed in two generator/evaluator iterations: iteration 1 landed the full rework
but also edited `tsconfig.node.json` (out of declared scope); iteration 2 reverted that file
to HEAD and re-surfaced the stale include entry as an open, non-self-resolved finding. The
commit under review is `2baaaf03`.

This review **independently re-ran** the mirror-parity diffs, the coordination-note closure
audit, the real-file logic-hunk scan, and all validation gates (per the prompt's instruction
not to trust the ffr-7-1 evaluator's recorded passes). All load-bearing contracts hold.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/init/SKILL.md` | +~611/-238 | PASS — substrate rework contained to the scoped sections; identity/control-flow preserved |
| `playground/astro.config.mjs` | +8 | PASS — reciprocal drift-guard header + one descriptive-comment fact update ("now inert" → "deleted in ffr-7-1"); no logic change |
| `playground/src/components/PlaceholderCard.astro` | +8 | PASS — reciprocal drift-guard added inside the `---` frontmatter fence; markup byte-identical |
| `playground/.gitignore` | +6 | PASS — reciprocal `# DRIFT-GUARD` header; ignore rules unchanged |
| `playground/playground.css` | +1/-1 | PASS — back-reference bump `File 3 of 5` → `File 4 of 7` only |
| `playground/determinism.css` | +1/-1 | PASS — back-reference bump `File 4 of 5` → `File 5 of 7` only |
| `scripts/generate-playground-nav.mjs` | +~30/-4 | PASS — two coordination notes closed + back-reference bump; functional code byte-identical |
| `playground/vite.config.ts` | -28 (deleted) | PASS — inert file removed via `git rm` (human-approved) |
| `tsconfig.node.json` | (reverted, not in commit) | PASS — correctly out of the change set; stale entry surfaced (see L2) |
| progress/tasks indexes + session-020 + handoffs | bookkeeping | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`tsc -b --noEmit`) | PASS | exit 0 (re-run independently) |
| Lint (`eslint .`) | PASS | exit 0 (re-run independently) |
| Tests (`vitest` nav + design-floor + design-motion `--run`) | PASS | 43/43 passing (re-run independently); no-regression guard `npm run test -- scripts/` = 68/68 per evaluator |
| Build | N/A | `validations: []` — SKILL markdown + comment-only real-file touches; no build gate applies |

## What's Good

- **Mirror parity is genuinely airtight.** Independent extract-and-diff confirmed all seven
  functional bodies byte-identical to their real committed sources (see Appendix A) — the
  spine lesson (`inline-embedded-infra-copy-drifts-without-a-seed-directory`) is embodied, not
  merely cited.
- **Drift-guard reciprocity is complete and substrate-correct.** The three real files that
  lacked guards gained them; `PlaceholderCard.astro`'s guard correctly sits inside the `---`
  frontmatter fence as a `//` comment (an HTML comment would render into built output), mirroring
  the ffr-6-1 direction-contract relocation precedent.
- **The iteration-1 → iteration-2 remediation is exemplary process.** The generator's
  `tsconfig.node.json` self-authorised cleanup was caught by the evaluator's structural check,
  reverted, and re-surfaced as an explicit non-self-resolved finding — the correct shape for a
  reserved stop-and-surface boundary, and a clean demonstration of `out-of-scope-validation`.
- **Coordination-note closures are faithful.** Both `(open)` notes are now `(closed: ffr-7-1 …)`
  with origin tags (`[ffr-1-2]`, `[ffr-7-1]`) and drift descriptions preserved verbatim —
  directly avoiding the ffr-3-review M1 paraphrase failure on this same note family.
- **Surgical-diff scope-containment held.** No hunk lands in `## Resolving {target} and {subject}`
  or Step-1's idempotence/decision logic; the only Step-1 edits are the three carved-out
  refusal-message path-token swaps that `sections-to-touch.md` explicitly authorised.
- **Fresh-adopter buildability reasons out cleanly** (Appendix A.4): both relative imports in the
  `.astro` placeholder resolve at the scaffolded depth, no `_`-prefix routing hazard, and the
  four `design:*` keys + dependency install complete the buildable set.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. Two Low findings, both non-functional.

### Critical (C)

None.

### High (H)

None. (The phase's central risk — a functional divergence between an inline mirror and its real
source shipping a fresh adopter a broken scaffold — was independently re-audited and does not
materialise: all seven functional bodies are byte-identical. See Appendix A.1.)

### Medium (M)

None. The AVL disposition ("no row closes this phase") is correctly recorded in session-020 and
the commit body (A1–A6 all closed in earlier phases; A5 remains Pending, closes Phase 8) — an
explicit disposition, not a false-absence claim, so the base template's AVL dimension is satisfied.

### Low (L)

**L1 — Genericisation policy is inconsistent across the adopter-facing inline-mirror comments.**
`.frameworks/frontend/routes/init/SKILL.md` (Step 3, Files 3 and 6). The `.astro` placeholder
(File 1) and `PlaceholderCard.astro` (File 2) mirrors reword their descriptive comments to drop
spec-internal provenance ("the ffr-1-1 spike proves out", "research §1") in favour of generic
"scaffolded by /frontend init" framing — the correct portability choice, since an adopter's
project has no `ffr-*` task IDs or `research §` sections. But `astro.config.mjs` (File 3) and
`generate-playground-nav.mjs` (File 6) reproduce their spec-internal references verbatim
(`ffr-1-1`, `ffr-1-3/ffr-1-4`, `ffr-1-2`, `composition-format research §1`, `research §2
PRESERVE-list`), so a fresh adopter laying those two files down receives comments citing
task IDs and research sections that resolve to nothing in their tree. This is comment-only and
non-functional (the byte-parity contract is on the file body the adopter *runs*, which is
identical), so it is a Low, not a drift finding — but it is a real portability-polish
inconsistency the mirror set could resolve by picking one policy. Note this divergence is the
tension the generator's own process reflection flagged ("mirror over-genericisation caught only
by post-hoc diff") and that the ffr-7-1 evaluator recorded for auditability rather than as a
finding; I concur it is not blocking.

**L2 — Stale `tsconfig.node.json` `include` entry points at the deleted `vite.config.ts`.**
`tsconfig.node.json:26` — the `include` array still lists `"playground/vite.config.ts"`, which
now targets a file this phase deleted. This is **already correctly dispositioned**: iteration 2
reverted the file to HEAD and recorded the entry as an open, non-self-resolved finding
(generator-result-2, session-020 Standing Items), and I independently confirmed `tsc -b --noEmit`
exits 0 with the entry present (tsc silently tolerates a non-existent glob target). No functional
effect; recorded here only to carry the standing cleanup candidate forward. It is a
pre-existing-style cruft entry, not a regression this phase introduced into the build.

### Process Observations

#### Common Friction Points

Only one implementation task, so "across tasks" patterns are limited to the per-step reflections:

- **Mirror over-genericisation is a recurring first-pass hazard** (generator reflection,
  `count: 2`). The generator's first pass condensed the `astro.config.mjs` and nav-generator
  descriptive comments (dropping `ffr-1-*`/research refs), caught only when it extracted each
  block and diffed against the real source, costing three restoration edits — including restoring
  text *inside* the nav generator's emitted `dist/index.html` HTML comment, which is functional
  template-literal output, not a source comment. (This same hazard is the residue behind L1 for
  the files it did *not* restore.)
- **A `grep -vE '.*token'` filter accidentally hid the legitimate `tokens.generated.css` import**
  during a rules-only CSS comparison (generator reflection). Recovered via a comment-fence-aware
  awk filter. A search-hygiene reminder, consistent with the base template's search-tool discipline.

#### Effective Patterns

- **Extract-and-diff parity verification** returned IDENTICAL for every functional mirror once
  verbatim was restored — the audit-trail discipline the whole task rests on, and the reason this
  review could re-confirm parity mechanically rather than by eyeball.
- **The evaluator's fast-path re-audit contract** (verify the named fix, re-run Phase P in full,
  spot-check the rest via hunk-diff against the prior iteration) worked with zero friction on
  iteration 2 (evaluator reflection: "None this iteration").
- **Predecessor runtime-read** of the two `(open)` coordination notes *inline in the real nav
  generator* (rather than via a separate handoff file) gave the generator the human-approved
  dispositions directly at the drift site — the `handoff-runtime-read` lesson working as intended.

#### Prompt Improvement Recommendations

- The generator prompt / `mirror-parity-anchors.md` should state, up front and per-file, which
  mirrors are VERBATIM and which permit (or require) adopter-facing genericisation, and should
  remind the generator that generator-emitted template-literal text counts as functional output
  for parity (generator reflection suggestion 1). This would have prevented both the two
  over-genericisation round-trips and the residual L1 inconsistency. See Section 3, Recommendation 1.
- The grep-before-delete preflight should name the known `tsconfig.node.json` `include` entry as
  an *expected* hit with its pre-decided disposition, so the generator does not have to adjudicate
  the surface-and-stop-vs-co-remove call at runtime (generator reflection suggestion 2). This is
  precisely the call iteration 1 got wrong. See Section 3, Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

ffr-7-1's `lessons` array (tasks/index.yaml) prescribes two: `inline-embedded-infra-copy-drifts-
without-a-seed-directory` (weight 2) and `schema-generation-invariant` (weight 3). Session-020
additionally reports six load-bearing universal lessons applied. Verification:

- **`inline-embedded-infra-copy-drifts-without-a-seed-directory` (prescribed, weight 2)** —
  Self-reported as "the spine" (every mirror byte-matches, every real source carries a reciprocal
  guard, Step-3 lockstep note names the seven-file set). **Code confirms:** Appendix A.1 shows all
  seven functional bodies byte-identical; A.2 shows all three previously-guardless files gained
  reciprocal guards. Genuinely applied and effective — this is the canonical exercise of the lesson.
- **`schema-generation-invariant` (prescribed, weight 3)** — Self-reported as applied *analogically*
  to `dist/index.html` (regenerate via `design:build`/`design:nav`, never hand-edit; the artefact is
  gitignored and carries no freshness test, so only the "run the generator, never hand-edit" core
  transfers). **Code confirms:** the SKILL's "Build the playground and regenerate its navigation"
  section instructs exactly this and explicitly forbids hand-editing `dist/index.html`; the closed
  `[ffr-7-1]` coordination note records the unstyled-index acceptance. Honestly scoped as analogical.
- **`out-of-scope-validation` / `test-failures-never-out-of-scope` / `fix-all-errors` (reported)** —
  Confirmed by the iteration-2 remediation: the `tsconfig.node.json` edit was reverted and
  re-surfaced (not passed through as a red gate, not self-resolved). All three gates re-run green.
  The strongest lesson-in-action of the phase.
- **`agent-git-discipline` (reported)** — `git rm` used for the deletion; no `git commit` by the
  generator (the orchestrator's commit `2baaaf03` owns the phase). Confirmed.
- **`handoff-runtime-read` / `cross-source-schema-parity` (reported)** — Confirmed via the inline
  coordination-note read and the seven-source byte-symmetric parity result.

No discrepancies between prescription, self-report, and code evidence.

### Suggested Actions

- **No new lessons recommended.** The phase surfaced no novel failure pattern not already covered:
  the genericisation inconsistency (L1) is a *prompt/anchor clarity* gap (Section 3), not a lesson
  gap; the tsconfig miss (L2 / iteration 1) is already the exact scenario `out-of-scope-validation`
  covers, and the remediation demonstrates the lesson rather than revealing a hole in it.
- **Weight adjustment — consider raising `inline-embedded-infra-copy-drifts-without-a-seed-directory`
  from 2 to 3.** Rationale: it was the load-bearing spine of an entire phase and the sole determinant
  of the phase's acceptance gate (the mirror-parity audit), and the generator's process reflection
  shows it actively caught a real would-be drift (the over-genericised astro.config/nav comments) at
  post-hoc diff time. A weight of 2 undersells a lesson that governed the whole task. This is a
  +1 suggestion per the template's bounded-adjustment rule; defer to human judgment given it is a
  single-task phase.
- **No summary rewrites, deprecations, or merges suggested** — both prescribed lesson one-liners were
  clear enough to guide implementation (the generator applied each correctly on the merits).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

ffr-7-1 has a `task-creation-result.md` handoff. Assessment against actual execution:

- **Prompt effectiveness** — High. The task author's stated intent (hold a substrate migration
  across many surfaces while preserving the route's identity, via a two-static-context-file
  scaffolding: `sections-to-touch.md` + `mirror-parity-anchors.md`) produced exactly the intended
  shape. The generator preserved subject/target resolution and Step-1 idempotence verbatim, carved
  out only the refusal-message path tokens, and reworked Step 2/Step 3/Step 4 wholesale — matching
  the touch/not-touch checklist. Surgical-diff containment held (Appendix A / Phase Q).
- **Prompt issues** — One real gap, traceable and specific: the prompt/anchor did not pre-classify
  which mirrors are verbatim vs. genericisable, nor flag generator-emitted template-literal text as
  functional output. This caused two documented over-genericisation round-trips *and* left the L1
  inconsistency in the files that were not restored. The grep-before-delete preflight also predicted
  a clean grep and did not pre-dispose the known `tsconfig.node.json` hit, leaving the generator to
  adjudicate the surface-vs-co-remove boundary at runtime — which it got wrong in iteration 1.
- **Template catalogue usage** — The `praxis-route-update.md` generator template matched the task
  shape well (existing SKILL with embedded infra; targeted-edit-at-scale). The authorised frontmatter
  override was correctly recorded as a pre-approved deviation, consistent with the ffr-5-1/ffr-6-1
  precedent. `prompt-markdown-only.md` (evaluator) was the right choice for `validations: []`, with a
  folded-in Phase 0 `npm run test -- scripts/` no-regression guard — a sound composition given the
  real-file comment touches.
- **Validations accuracy** — Correct. `validations: []` is right (markdown + comment-only touches;
  no build/type/lint/browser gate applies to the SKILL itself), and the folded-in Phase 0 test guard
  caught what it needed to (68/68). The evaluator's Phase S structural check caught the one genuine
  scope violation (tsconfig) that a pure mechanical-gate pass would have missed — validations were
  neither too loose nor too strict.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-7-1 | `templates/base/standard-pipeline.yaml` (generator `praxis-route-update.md`, evaluator `prompt-markdown-only.md`, documentation `deviation.md`) | 5 (two-static-context-file scaffolding; authorised frontmatter override; markdown-only evaluator with folded-in Phase 0 test guard; deviation-doc for 5 pre-approved divergences + 2 coordination-note closures; 3 human decisions settled at task creation) | Frontmatter `description` rewrite (authorised override of the no-frontmatter rule); mirror set reshaped 5→7 files; one file deletion inside an otherwise comment-only real-file touch scope |

### Pattern Observations

Single-task phase, so 2-of-N recurrence thresholds cannot trigger. Observations for the record:

- **Customisation candidates** — none (no customisation recurred across ≥2 tasks this phase).
- **Context removal candidates** — none. Both static context files (`sections-to-touch.md`,
  `mirror-parity-anchors.md`) were used heavily by the generator and re-used by the reviewer.
- **Optional step candidates** — none.
- **Handoff format candidates** — none; every downstream step parsed its predecessor cleanly (the
  evaluator's fast-path re-audit read generator-result-2 + evaluator-result-1 without friction).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-7-1/generator/mirror-parity-anchors.md`
  § "Diff commands (mirror-vs-real parity)" (and, if promoted to a reusable pattern, the
  `templates/generator/praxis-route-update.md` § Static Context File Strategy guidance on
  inline-mirror anchors).
- **Change**: Add a per-mirror VERBATIM-vs-GENERICISE column/policy to the anchor's mirror table,
  and a one-line rule that "generator-emitted template-literal text (e.g. an HTML comment inside a
  generated `dist/index.html`) counts as functional output for parity." State one uniform policy for
  adopter-facing descriptive comments — either genericise spec-internal `ffr-*`/`research §` refs out
  of *all* mirrors, or keep them verbatim in *all* — rather than the current per-file mix.
- **Evidence**: ffr-7-1 generator reflection recorded two over-genericisation round-trips
  (`count: 2`) caught only by post-hoc diff, and the residual inconsistency is Finding L1 (Files 1/2
  genericise, Files 3/6 do not).
- **Rationale**: A stated per-file policy removes the runtime adjudication that produced both the
  wasted round-trips and the shipped inconsistency, and makes the parity bar unambiguous for the
  evaluator's audit.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-7-1/generator/mirror-parity-anchors.md`
  § "Drift-guard reciprocity — the paired real-file touches" (the `playground/vite.config.ts` DELETE
  bullet).
- **Change**: When a task pre-approves a file deletion behind a grep-before-delete preflight, name
  the *known* live references the grep will surface and pre-decide each one's disposition
  (co-remove / surface-and-stop), rather than describing the grep as expected-clean.
- **Evidence**: The `tsconfig.node.json` `include` entry was a known consumer of the deleted
  `vite.config.ts`; because the anchor framed the grep as clean, the generator adjudicated the
  surface-vs-co-remove call itself and self-authorised an out-of-scope edit (iteration-1 finding,
  reverted in iteration 2).
- **Rationale**: Pre-deciding the disposition of a *known* preflight hit converts a runtime judgment
  call — the one the task explicitly reserved for stop-and-surface — into a mechanical instruction,
  preventing the exact boundary violation that cost an iteration here.

---

## Phase 7-Specific Analyses

### Appendix A — Mirror-Parity Re-Audit & Coordination-Note Closure Verification

All sub-audits were run **independently** of the ffr-7-1 evaluator's recorded diffs, by extracting
each inline code block from the SKILL and diffing it against the live committed source.

#### A.1 — Mirror-parity table (independent extract-and-diff)

Extraction: parsed the seven `### File N of 7` fenced blocks out of `init/SKILL.md`; diffed each
functional body against its real source (drift-guard header and, for the nav generator, the two
coordination-note blocks excluded per the anchor's Diff-commands contract).

| Mirror | Real source | Body match? | Drift-guard reciprocal both ways? | Verdict |
|--------|-------------|-------------|-----------------------------------|---------|
| File 1 `.astro` placeholder | `playground/src/pages/website/placeholder-page/placeholder-variant.astro` | Import lines + HTML structure + `<PlaceholderCard>` markup byte-identical modulo `{target}`↔`website`; frontmatter/body prose genericised (comment-only, non-functional) | n/a by design (per-target artefact, no guard) | PASS |
| File 2 `PlaceholderCard.astro` | same path | `<main>…</main>` markup **byte-identical** (`diff` zero output); descriptive comment above the guard genericised (comment-only) | Both — real guard sits inside `---` fence; mirror points at real | PASS |
| File 3 `astro.config.mjs` | same path | From `import { defineConfig }` onward **byte-identical** (`diff` zero output, incl. all inline comments) | Both — real gained new reciprocal guard | PASS |
| File 4 `playground.css` | same path | `@import`/`@theme`/`body` rule body **byte-identical**; explanatory comment carries the anchor-documented tokens-path genericisation (grandfathered from Phase 1) | Both — already reciprocal; back-ref bumped 3/5→4/7 | PASS |
| File 5 `determinism.css` | same path | `*,*::before,*::after{…}` rule body **byte-identical** (`diff` zero output); comment prose pre-existing/untouched by this task | Both — already reciprocal; back-ref bumped 4/5→5/7 | PASS |
| File 6 `generate-playground-nav.mjs` | same path | From `import { existsSync, … }` through EOF **byte-identical** (`diff` zero output), incl. the emitted `dist/index.html` HTML-comment as functional output; two COORDINATION-NOTE blocks excluded per anchor | Both — already reciprocal; back-ref bumped 5/5→6/7 | PASS |
| File 7 `.gitignore` | same path | Post-guard body **byte-identical** (`diff` zero output) | Both — real gained new reciprocal guard | PASS |

`design:*` package.json keys: all four present with the exact real values
(`design:nav`/`design:build`/`design:preview`/`design:dev` — cross-checked against `package.json`).
Dependency-install step names `astro@6.4.8` + `@tailwindcss/vite`, correctly omitting the retired
`@vitejs/plugin-react`.

**Permitted divergences observed:** the reciprocal drift-guard headers (intentional, each names the
other's location); the nav generator's two spec-internal coordination-note blocks (anchor-exempt);
the playground.css tokens-CSS-path genericisation (anchor-documented). **The only additional
divergence** is the comment-prose genericisation of Files 1/2 (and the grandfathered CSS comments) —
comment-only and non-functional, so **no functional divergence exists in any mirror**. No High
finding. (The policy inconsistency this exposes is Finding L1.)

#### A.2 — Drift-guard reciprocity

Confirmed by reading each real file and by the commit's logic-hunk scan:
- `astro.config.mjs:3`, `PlaceholderCard.astro:2`, `.gitignore:1` — each of the three previously
  guardless files gained a reciprocal `DRIFT-GUARD` header. `PlaceholderCard.astro`'s guard sits
  **inside the `---` frontmatter fence as a `//` comment** (verified lines 2–8), not a rendering
  HTML comment — substrate-correct.
- `playground/vite.config.ts` — **deleted** (commit `2baaaf03` shows `1 file changed, 28 deletions`;
  standalone `ls` → No such file or directory).
- Logic-hunk scan of all six real infra files (`git show 2baaaf03 … | filter out comment/blank`):
  every non-comment added/removed line is either a `+++/---` diff header, a drift-guard comment, a
  back-reference-number bump, or the one `now inert`→`deleted in ffr-7-1` factual comment update.
  **No executable-logic hunk landed in any real file** (`astro.config.mjs`, the nav generator's
  functions, the CSS rules, `package.json`) — real-file touches are comment/deletion only, as scoped.

#### A.3 — Coordination-note closures (Carry-Forward Integrity Check)

`rg 'COORDINATION-NOTE' scripts/generate-playground-nav.mjs` → **zero `(open)`, two `(closed:
ffr-7-1 …)`**:
- `[ffr-1-2]` note → `(closed: ffr-7-1)`: origin tag `[ffr-1-2]` faithful; the drift it describes
  (the init/SKILL.md mirror described the retired plain-Vite model; the lockstep update is Phase 7's)
  is corroborated by the actual mirror rework in this diff. Resolved-in-phase (disposition (a)).
- `[ffr-7-1]` note → `(closed: ffr-7-1 — accepted unstyled; styled shell deferred to Phase 8 if
  reframed)`: origin tag faithful; the unstyled-`dist/index.html` decision is recorded in the SKILL
  prose (the "Build the playground and regenerate its navigation" section) and the Step-4 table.
  Resolved-in-phase as an accepted standing deviation.

Full-repo sweep for live open markers: `rg 'COORDINATION-NOTE \(open\)'` over `.frameworks scripts
playground src` → **zero hits** (exit 1). The remaining `(open)` string hits under the spec tree are
historical narrative in Phase-1/4 review prompts and documentation-result handoffs (the register's
audit trail), not live source markers. **No open coordination note is left un-dispositioned by this
phase** — the two canonical greppable markers are both closed with faithful origin tags, directly
avoiding the ffr-3-review M1 paraphrase failure shape.

#### A.4 — Fresh-adopter buildability (static reasoning)

Reasoned by reading (not by running `/frontend init`):
- The `.astro` placeholder's two relative imports resolve at the scaffolded depth
  `src/pages/{target}/placeholder-page/`: `../../../../playground.css` → `playground/playground.css`
  (4 up ✓); `../../../components/PlaceholderCard.astro` → `playground/src/components/PlaceholderCard.astro`
  (3 up ✓).
- No `_`-prefix routing hazard: the scaffolded segments `placeholder-page`/`placeholder-variant`
  carry no leading underscore, so Astro routes them (per `composition-model.md`'s underscore-exclusion
  note). Altitude collection folders `pages/`/`sections/`/`elements/` are `.context/frontend` state
  dirs, not under `src/pages/`, so they raise no routing concern.
- The mirror set is dependency-complete for a build: `astro.config.mjs` + `PlaceholderCard.astro` +
  `playground.css` + `determinism.css` + nav generator + `.gitignore` + the four `design:*` keys +
  the `astro`/`@tailwindcss/vite` install. The one soft external dependency is
  `@import "../src/styles/tokens.generated.css";` in `playground.css` — the SKILL's File-4 prose
  explicitly directs the adopter to substitute their own generated-token-CSS path, so this is a
  documented adopter substitution inherent to the SEK token system, **not** an unresolvable import
  gap. No missing-dependency, unresolvable-import, or underscore-routing gap found.

**Appendix A verdict:** all four sub-audits pass. The phase's central contract (no functional mirror
drift; complete reciprocal drift-guards; faithful coordination-note closure; a buildable fresh-adopter
mirror set) holds independently of the evaluator's recorded passes.

---

## Recommendation: APPROVE

Phase 7 delivers a correct, well-contained substrate migration of the `init` route. The load-bearing
contract — that a fresh adopter running `/frontend init` gets a working Astro playground, not a stale
scaffold — holds under independent re-audit: all seven inline mirrors are functionally byte-identical
to their real sources, all reciprocal drift-guards are bidirectional and substrate-correct, both
coordination notes are closed with faithful origin tags, the real-file touches are comment/deletion
only, and all validation gates pass. The one scope slip (the iteration-1 `tsconfig.node.json` edit)
was caught, reverted, and correctly re-surfaced as a non-self-resolved standing item. The two Low
findings (L1 mirror-comment genericisation inconsistency; L2 the already-dispositioned stale tsconfig
entry) are non-functional and can be addressed opportunistically — neither blocks the phase, and both
are already visible in the audit trail. The Section 3 recommendations are prompt/anchor clarity
improvements for future inline-mirror rework tasks, not corrections to this phase's output.

- **APPROVE**: Changes are sound; the two Low findings can be addressed later.
