# Evaluator Overlay — Generative-Artefact Pipeline Verification (Phase T)

This is an **evaluator overlay**, not a standalone evaluator prompt. It codifies the task-specific verification phase (**Phase T**) for any task whose deliverable is a **committed generated artefact produced by a generator script and guarded by a freshness gate** — e.g. `generate:schema` → `*.schema.json`, `generate:tokens` → a brand-file write-back + `tokens.generated.css`, or any future such generator. Compose it **on top of** a base evaluator template (`evaluator/prompt.md` for TS/build tasks, `evaluator/prompt-markdown-only.md` when the pipeline touches only markdown/YAML): the base contributes Phase 1 (Mechanical Checks) and Phase 3 (Qualitative Review); this overlay supplies the Phase T block that runs **only when Phase 1 is green** and gates Phase 3.

Codified from `sba-4-1` (sek-brand-application Phase 4), whose bespoke evaluator produced Phase T evidence thorough enough that independent post-commit review found zero gaps. The shape is generator-agnostic — parameterise the placeholders below per task; do not hardcode the token-pipeline specifics.

## Parameters to fill in per task

Name these concretely in the composed prompt before dispatch:

- `GENERATOR_CMD` — the command that (re)emits every committed artefact (e.g. `node scripts/generate-tokens.mjs`, `npm run generate:schema`). Must exit 0 on a clean run.
- `FRESHNESS_CMD` — the side-effect-free freshness gate (e.g. `npm run check:tokens`, `npm run check:schema`). Exit-code contract: **exit 1** = committed artefacts stale (regeneration fixes it); **exit 2** = the computation itself failed (a gate caught a regression, or a dependency could not load — regeneration will NOT fix it).
- `ARTEFACTS[]` — every committed file the generator emits (the write-back target(s) and any emitted file such as a `.css`/`.json`).
- `SOURCE_OF_TRUTH` — the input the generator reads (TS interface, brand token file, seed) whose perturbation drives the gate in T2.
- `INNER_GATE` — the domain invariant the pipeline hard-fails on (AA contrast, schema post-processing rule, …), if the pipeline has one beyond staleness. Set `INNER_GATE=none` when the pipeline's only gate is staleness (no domain invariant beyond recompute-and-diff — e.g. a pure value-layer or verbatim-transclusion artefact); `INNER_GATE=none` **skips T2 by contract**, not as an ad-hoc omission — state it explicitly in the composed prompt so the skip is a recorded parameter choice, and note it in the verdict body ("T2 not applicable: INNER_GATE=none").
- `SCOPE_SET` — the exact set of files the change is allowed to touch (for T6).

## T0 — Perturbation sanction and restore discipline

T2 and T3 temporarily perturb files to prove the gates fail when they should. This is the **one** sanctioned exception to the no-modification rule, under this exact procedure:

- On **iteration 1** the working tree holds the generator's **UNCOMMITTED** deliverable, so `git checkout --` would destroy it. NEVER restore via git on an uncommitted deliverable. Back up by copy: `cp <file> /tmp/<task>-backup-<name>` before perturbing; restore with the reverse `cp` after. (At review time, when the deliverable is committed, `git checkout -- <file>` is the correct restore — choose the restore mechanism by whether the artefact is committed yet.)
- Before any perturbation, record the tree state: `git diff | sha1sum > /tmp/<task>-diff-before.txt`.
- After ALL perturbation work: `git diff | sha1sum` must equal the recorded checksum, and `git status` must show no files beyond the deliverable's own change set. A mismatch is a **hard stop** — restore until clean before writing any verdict. An unreconcilable mismatch is reported to the human as a blocker, never silently absorbed.

**Untracked-committed-artefact checksum ergonomics (iteration 1 — the tree is not yet in git).** On iteration 1 the emitted artefact tree is **untracked**, so `git diff | sha1sum` does NOT cover it (untracked files never appear in `git diff`), and you fall back to hashing the tree directly. Two `sha256sum`/`comm` pitfalls waste a cycle each here — pre-empt both:

- **`sha256sum` embeds the filename in the digest, so a tree checksum is cwd/path-basis-sensitive.** Hashing the same byte-identical tree from the repo root vs. from inside the sub-package (`docs-site/`) yields **different** digests purely because the paths fed to `sha256sum` differ, producing a phantom "non-idempotent" mismatch. Fix: compute every comparison from a **FIXED cwd / path basis** (always `cd` to the same directory before hashing, and pass identical relative paths), **or** hash **content-only** so filenames drop out of the digest entirely — e.g. `find <dir> -type f | sort | xargs cat | sha256sum` (content-concatenated, path-independent). Use the same recipe on both sides of the before/after comparison.
- **Prefer `find -printf '%f\n'` over `ls` when building a set for `comm`.** An aliased/colourised `ls` injects ANSI escape sequences into its output; those invisible bytes make otherwise-identical entries compare unequal, so `comm` reports **false set differences** (a phantom drop/add) between the arm enumeration and the emitted-fragment set. Build both sides with `find <dir> -maxdepth 1 -type f -printf '%f\n' | sort` (bare basenames, no colour, no escapes) before `comm`. Reference: docs-site ds-3-1 evaluator — one cycle lost to the path-prefix digest artefact, one to ANSI-polluted `comm`; both are recurring first-run friction for any untracked-artefact Phase-T verification.

## Gitignored-artefact variant

Use this variant when the artefact is **gitignored and regenerated** rather than committed (a release tree and ZIP, a packaged bundle), and the check takes the artefact directory as a positional argument. T0's `git diff | sha1sum` discipline does not apply, because `git diff` never sees the artefact. Replace it as follows:

- **T1:** run the generator twice and compare an artefact content hash (`sha256sum <zip>`, or a content-only tree hash), not `git diff | sha1sum`.
- **T2 and T3:** run on `cp -a` scratch copies of the artefact passed to the check's positional directory argument. Nothing is perturbed in place, so there is no restore step.
- **Side-effect proof:** `git status --porcelain` before = after, plus `diff -r <artefact> <pre-mutation copy>` (exit 0).
- **At least one T3 drift outside the regenerated sub-tree.** Change, delete or add a **copied source** file in the scratch copy (a PHP file under `includes/`, a starter or language file, first-party vendored source), not only a byte in the rebuilt bundle. The check must fail on it.

Evidence: the pds-3-1 and pds-3-2 evaluators and the pds-3-review reviewer each re-derived this adaptation by hand. The pds-3-2 evaluator's T3 rows all drifted `dist/`, which is how a gate with no copied-source parity rule passed evaluation (pds-3-review H1).

## T1 — Idempotence (determinism proof)

The generator already ran; the current tree IS its output. Re-running must change nothing:

```
git diff | sha1sum
<GENERATOR_CMD>
git diff | sha1sum
```

The two checksums must match. (Run `GENERATOR_CMD` here once and count it for Phase 1's generator-exit-0 check too.) A mismatch means non-deterministic output — unstable key/line ordering, an embedded timestamp rewritten on every run, or re-derivation drift — and is a finding. A generation DATE in a provenance note is acceptable **only** if the script does not rewrite it when the computed values are unchanged; a second run that dirties the diff by re-stamping the date is exactly the non-determinism this check exists to catch.

## T2 — Inner gate fires on a synthetic violation (skip when `INNER_GATE=none`)

Prove the domain gate is not theatre:

1. `cp <SOURCE_OF_TRUTH> /tmp/<task>-backup-sot`.
2. Perturb `SOURCE_OF_TRUTH` into a state that must trip `INNER_GATE` (e.g. alias a semantic colour onto a near-identical tone to force an AA failure; introduce a shape the post-processor must reject). Choose the violating case **independently** — do not reuse an example the generator's own handoff already walked.
3. `<GENERATOR_CMD> > /tmp/<task>-gate.log 2>&1; echo "exit=$?"` — exit code MUST be non-zero and the log MUST name the offending unit and the measured evidence (failing pair + both resolved values + the ratio, or the rejected shape + the rule). Capture the log excerpt verbatim.
4. Restore: `cp /tmp/<task>-backup-sot <SOURCE_OF_TRUTH>`.
5. **No partial write**: if step 3 emitted any artefact before failing, restore those too and record the partial-write as a qualitative finding — a correct gate fails *before* emitting.

A gate that exits 0 on the synthetic violation is a **blocking** finding regardless of everything else being green.

## T3 — Freshness tripwire fires on drift, and is side-effect-free

1. `cp <one ARTEFACT> /tmp/<task>-backup-artefact`.
2. Perturb the committed artefact minimally (one hex digit, one property value).
3. `<FRESHNESS_CMD> > /tmp/<task>-fresh.log 2>&1; echo "exit=$?"` — MUST exit non-zero (exit 1 for a pure staleness perturbation) with a message directing the reader to `GENERATOR_CMD`.
4. Restore from backup; re-run `<FRESHNESS_CMD>` — MUST exit 0.
5. **Side-effect-free**: after step 3's FAILING run, `git diff --stat` must show no modifications beyond the perturbation itself — the check must never "helpfully" regenerate anything.

Then complete T0's closing discipline: final `git diff | sha1sum` matches the pre-perturbation checksum; `git status` clean of stray files.

## T4 — Write-back / artefact-integrity structural audit

For a **surgical write-back** target (the generator edits an existing committed file in place), inspect `git diff <write-back file>`:

- Changed lines must be ONLY the sanctioned value lines (the regenerated `$value`s / computed fields) plus any declared provenance line. Any structural change — keys added/removed/reordered, alias strings altered, sibling annotations touched, non-regenerated literals changed, or whitespace/layout churn from full re-serialization — is a finding. The original line-oriented layout must survive (the surgical-write-back pin: per-value string replacement, never a `JSON.stringify` round-trip).
- If the artefact is strict JSON, confirm it still parses (`node -e "JSON.parse(require('fs').readFileSync('<file>','utf8'))"`). Do NOT `JSON.parse` a JSONC file (tsconfig-style) — its clean type-check exit is the validity gate instead.
- Cross-check the generator's handoff value-diff/coordinates table against the actual diff: every changed value in the diff appears in the table with matching old/new values (walk at least the strata the handoff claims to cover exhaustively, not a token sample). A missing or wrong row is a **blocking** finding when that table is a human sign-off surface.

For a **freshly emitted** artefact (a new generated file), confirm it is byte-identical to what the generator emits (T1 + `FRESHNESS_CMD` cover this) and that its content honours any phase-boundary seam the spec pins (e.g. an artefact that must NOT yet contain a downstream phase's constructs — verify their absence with a zero-match sweep: `rg -F '<forbidden-construct>' <file>; echo "SWEEP_DONE exit=$?"`, clean absence → `exit=1`).

For a **verbatim transclusion** — the artefact copies a load-bearing block (a rules-component list, a banned-terms list, a principle-set slice) byte-for-byte from a source, and a deterministic *paraphrase* would slip past a naive freshness diff — do not manual-spot-check when the block has more than a handful of entries. **Script a source-array-vs-extracted-array presence + order diff**: parse the source (`node`/`js-yaml`/`JSON.parse`) into an ordered array of ids/terms, extract the rendered block from the emitted artefact into the same shape, and assert the two arrays are equal element-for-element (id/term **and** per-entry text), reporting the first mismatch index. This makes the many-entry transclusion audit exhaustive-by-default rather than sampled, and catches a reorder/drop/add/reword the freshness gate alone would not localise. Spot-checking is acceptable only for a handful (≤ ~5) of entries.

**Consumer-call-shape note for frontmatter-ingesting pipelines (`normalizeDesignSystem`).** When the emitted artefact is a markdown file whose **frontmatter** is ingested downstream by `normalizeDesignSystem` (the design-contract → detector-floor pipeline is the canonical case), verify the consumer passes the **wrapper object** `normalizeDesignSystem({ frontmatter, sourcePath, ... })` — NOT the raw parsed frontmatter object. The wrapper's fields are ALL optional (`{ frontmatter?, sidecar?, sourcePath?, sidecarPath?, mdNewerThanJson? }`), so a call that passes the raw frontmatter directly (or any other wrong shape) **fails silently**: it returns a degenerate normalized system with no thrown error and no type-check or freshness-gate signal, and the artefact's values silently never reach the detector. Confirm the call site (e.g. `scripts/design-floor.mjs`'s `loadDesignSystem`, which does `normalizeDesignSystem({ frontmatter, sourcePath: DESIGN_CONTRACT_PATH })`) wraps the frontmatter before passing it — a bare `normalizeDesignSystem(frontmatter)` is the failure mode to catch here.

## T5 — Scope containment

`git status` — the change set must be limited to `SCOPE_SET` (the generator sources, the emitted/written-back artefacts, dependency-manifest wiring, and task-folder handoffs). Any edit outside it — a downstream consumer, a sibling artefact the task does not own, unrelated config — is a scope-violation finding.

## Include-render verification (Phase-2b gate — the standard gate for artefact-inclusion spikes)

Use this named gate whenever a task **includes a generated artefact into a hand-authored page** — an artefact-inclusion spike (a fragment transcluded/component-imported beneath prose), a worked page that pulls in a `_generated` block, or any deliverable whose success claim is "the generated content actually renders where it is included." A **green build does not certify a render**: the artefact can compile, and the page can build, while the fragment is never actually rendered on the page (or is silently pasted inline instead of included) — a distinct failure mode Phase 1's build check cannot see. This gate is **standalone**: compose it onto a base evaluator directly (as ds-3-2 did onto a `docs-build`-only evaluator) even when the full Phase T does not apply — an inclusion spike often has no freshness gate of its own to exercise.

Run it against the **built output**, not the source:

1. **Locate the built page.** From the generator handoff / slug decision, identify the worked page's route and Read its built HTML (e.g. `dist/<route>/index.html`) — not the `.mdx`/`.md` source, which only proves authoring intent, not the compiled result.
2. **Both halves must render.** Confirm the built HTML carries BOTH the hand-authored prose AND the included generated content (the actual rows/values/enum text from the fragment, not just a heading). Prose-without-fragment (or fragment-without-prose) is a **High** finding — the include mechanism did not work end-to-end.
3. **Included, not copied.** Read the page **source**: it must import/reference the fragment (per the recipe), never paste the fragment's Markdown/HTML inline. A copied-inline block defeats the generated-artefact contract (it silently drifts from source the moment the generator re-emits) and is a **High** finding even though it renders identically today.
4. **No provenance leak into the render.** Confirm the fragment's do-not-edit / provenance comment does NOT appear in the rendered HTML — its absence is positive proof the fragment was **component-included** (comment suppressed by the include mechanism), not string-pasted. A leaked do-not-edit comment in the render is itself evidence of a copy-paste inclusion.

A page that builds green but fails any of (2)–(4) is `iterate` (or `fail` on iteration 3), never `pass`-eligible — the same verdict weight as a Phase 1 mechanical failure. Reference: docs-site ds-3-2 — the include-mechanism spike whose bespoke "Phase 2b" render check this codifies; a `docs-build`-only gate would have let a copied-inline table pass.

## Composition and verdict

- This overlay's checks carry the **same verdict weight** as Phase 1 mechanical checks: any Phase T failure is `iterate` (or `fail` on iteration 3), never `pass`-eligible. There is no baseline exception (`test-failures-never-out-of-scope`).
- Phase T runs **after** Phase 1 is green and **gates** Phase 3 — if any Phase T check fails, skip Phase 3 and write the verdict.
- Restoration failures (an unreconcilable T0 checksum mismatch) are reported to the human as blockers.
- The base template supplies the output format; include the Phase T evidence (checksums, gate logs, sweep exit markers, the write-back diff audit) verbatim in the result body.
