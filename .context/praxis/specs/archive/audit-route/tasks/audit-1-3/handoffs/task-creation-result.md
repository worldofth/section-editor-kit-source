# Task Creation Result — audit-1-3

## Task overview

`audit-1-3` is the third and final implementation task of Phase 1 (Catalogue Foundation). It authors seven category detail files closing the 14-category starter catalogue: `comments.md`, `error-handling-theater.md`, `test-quality.md`, `documentation-code-mismatch.md`, `entry-point-audit.md`, `boundary-contract-drift.md`, `config-and-environment.md`. These categories share two properties that distinguish them from audit-1-2's: their deterministic pre-filter is `none` (or partial for `test-quality`), and their value at audit time depends entirely on the finder agent's careful reading — there is no cheap structural shortcut. As a result, the `## Do NOT flag` list per category is the highest-leverage anti-noise mechanism, and the plan codifies a ≥3-concrete-items threshold.

The task fills the final gap in the catalogue's read-checkable + boundary-focused coverage. After audit-1-3 lands, the catalogue is complete (15 files: index + 14 detail files), the spec's catalogue-shape Acceptance Criteria are satisfied, and audit-1-review can run.

## Template catalogue patterns referenced

The generator prompt **adapts `coding/skill-implementation.md`** with the same customisations as audit-1-2 plus three task-specific additions:

1. **Two-predecessor runtime-read protocol**. audit-1-3 has two passed predecessors (audit-1-1, audit-1-2). The lesson `cross-category-schema-parity-via-predecessor-read` codifies "latest predecessor wins for shape" — audit-1-2's deliverables are the most recent precedent. The prompt instructs reading both handoffs and at least three representative deliverable files spanning the schema variation (one audit-1-1 project-aware file, one audit-1-2 language-typed file with a real pre-filter, one audit-1-2 language-agnostic file with `(none)` lesson reference).

2. **Pre-Filter Is `none` (Or Partial) section**. The most likely schema drift trap: deleting the `## Deterministic pre-filter` H2 because the value is `none`. The prompt explicitly forbids deletion — the section's presence is the schema, the value is the content.

3. **Do NOT Flag List Is Load-Bearing section**. Reinforces the plan's ≥3-concrete-items threshold and gives per-category anti-noise sketches (e.g., comments: don't flag JSDoc on public-API exports; error-handling: don't flag try/catch at well-defined system boundaries; test-quality: don't flag explicit smoke tests without assertions). The sketches are starting points the generator elaborates.

4. **Entry-Point vs Config-and-Environment Demarcation section**. The spec deferred `security-ish-concerns` into these two categories. They must not overlap, or the finder dispatched against both flags the same finding twice. The prompt prescribes the demarcation language: entry-point scopes to runtime contracts (validation, preconditions, error-handling at the boundary); config-and-environment scopes to configuration state (env vars, magic values, propagation). A function that reads an env var has one entry-point concern (does it validate?) and one config-and-environment concern (does it propagate correctly?), which are distinct.

The evaluator prompt **adapts `evaluator/prompt-markdown-only.md`**. Phase P (Pattern-Parity) is extended to all 14 detail files (cross-spec check). Phase Q adds:

- A per-category check that `## Deterministic pre-filter` value is `none` or partial (the schema-drift trap mitigation)
- A `## Do NOT flag` bullet-count check (≥3 per file)
- A demarcation cross-reference check (entry-point-audit.md and config-and-environment.md must each mention the other)

Phase A is structured as nine sub-blocks (seven per-category + cross-file parity + demarcation).

The documentation prompt **adapts `documentation/standard.md`**. next_task on pass is `audit-1-review` (the phase's review task). No current_phase advance.

## Validations rationale

`validations: [lint]`. Same rationale as audit-1-1 and audit-1-2.

## Prompt design choices

The prompt is optimised for **subjective-category null-finding-anxiety prevention**. These seven categories don't have a cheap pre-filter to ground the finder agent in a small candidate set; the finder reads files directly and judges. Research 04 names this as the primary failure mode for free-form audit prompts ("the model will find something, even if it's pretty obscure and isn't really a bug"). The mitigation is the `## Do NOT flag` discipline: each list is a structured pre-commitment to anti-noise that the finder agent reads alongside the `## Prompt fragment` and respects at audit time.

The prompt also handles the **two-predecessor latest-wins resolution**. When audit-1-1 and audit-1-2 disagree on a structural decision (pin-sentence wording, `(none)` rationale phrasing, frontmatter field ordering), the generator must pick audit-1-2's wording and flag the divergence for backporting. This is the third application of `cross-category-schema-parity-via-predecessor-read` in the spec (audit-1-2 was the first; this is the second and most demanding because there are two predecessors).

Context files:

- `generator/predecessor-briefing.md` — quotes spec § Starter category set rows 8–14 verbatim; quotes project-plan's ≥3-concrete-items threshold verbatim; quotes research 04's negative-instruction-lists framing verbatim; provides per-category `## What it looks for` framing sketches; names the pin-sentence resolution rule ("audit-1-2 wins; if you see a different wording in audit-1-1, use audit-1-2's").
- `generator/canonical-sources.md` — path inventory for the 8 predecessor files, the 2 predecessor handoffs, the 3 direct-citation lesson files (`spec-assumption-verification`, `wp-cross-plugin-hook-contract`, `docker-runner-env-var-propagation-is-three-layers`), and the 7 output target paths.

Excluded:

- The seven matching lesson detail files for indirect cross-references — most categories render `(none)` per audit-1-2's `inconsistent-patterns.md` precedent. Three direct citations (documentation-code-mismatch → spec-assumption-verification; boundary-contract-drift → wp-cross-plugin-hook-contract; config-and-environment → docker-runner-env-var-propagation-is-three-layers) are noted but not given full context files.
- audit-1-1's index.md — the generator references it indirectly (the canonical-sources inventory) but reads the two project-aware detail files for schema canon.

## Concerns and risks

- **The schema-drift trap of deleting `## Deterministic pre-filter`**. When the value is `none`, a generator might "helpfully" remove the section as redundant. The prompt's Pre-Filter Is `none` section explicitly forbids this. The evaluator's Phase Q section-presence grep catches it. This is the most likely single-iteration failure mode for this task.

- **`## Do NOT flag` bullet-concreteness gate** (added in the post-review-fix revision). The phase-1 review surfaced (M2) that the original evaluator checked the ≥3 numeric floor but not the semantic concreteness — a file could pass with three generic-anti-noise platitudes ("don't flag minor issues") that give the finder agent no decision power. The evaluator Phase Q was revised to add a two-step concreteness audit: (a) anti-pattern grep semantic (presence is a finding) against generic-attribution phrasings — `minor issue|stylistic|style preference|cosmetic|not a real bug|nitpick` — Medium per match; (b) per-file specificity spot-check sampling 2 bullets non-deterministically and classifying each as Concrete (passes; names a specific code-shape the finder can `rg` for) or Generic (fails; category-vague). A file with all sampled bullets Generic escalates to High finding (the discipline failed even though the numeric threshold was satisfied procedurally).

- **The `## Do NOT flag` ≥3-items threshold producing oversize files**. Each file needs ≥3 concrete bullets. Combined with the schema's 6-H2-section requirement and the `## What it looks for` 1–3 paragraph elaboration, a category like `error-handling-theater` could land 100+ lines. The research-05 target is ≤80 lines per detail file. The phase-1 review should flag oversize files as Medium findings; the documentation step doesn't currently enforce line budget.

- **Predecessor-vs-predecessor divergence absorption**. audit-1-1 and audit-1-2 may disagree on small wording (e.g., audit-1-1 used "This schema mirrors X." with a trailing period; audit-1-2 used "This schema mirrors X" without). The generator picks audit-1-2's wording (latest wins) and flags. If unflagged, the divergence propagates silently through audit-1-3's seven files. The phase-1 review must spot-check audit-1-1 vs audit-1-2 vs audit-1-3 for unflagged divergences.

- **Entry-point ↔ Config-and-environment demarcation drift**. The two categories' scopes are easy to blur. If the generator's `## What it looks for` sections overlap, the finder dispatched against both will flag the same finding twice at audit time. The evaluator's Phase Q includes a demarcation grep (each file must mention the other), but the qualitative scope-distinction check is human-judgement-only — the phase-1 review should verify the scopes don't overlap on concrete examples.

- **`config-and-environment.md` lesson-reference judgement**. The category may cite `docker-runner-env-var-propagation-is-three-layers.md` if the generator decides it's directly relevant, or render `(none)` with rationale. Either is acceptable. The risk is the generator splits the difference (cites the lesson but also writes `(none — also see docker-runner-...`) which produces an inconsistent `## Lesson references` shape. The evaluator's Phase Q lesson-reference check accepts either rendering but not a hybrid.

- **`test-quality.md` partial pre-filter wording**. The spec uses "`*.test.{ts,tsx}` files"; the plan says "could pre-filter to `*.test.{ts,tsx}` files". The generator must write executable Bash, not the spec shorthand. A common drift: writing `glob '**/*.test.{ts,tsx}'` (not a real command) instead of `rg --files -g '**/*.test.{ts,tsx}' .` (the executable form). The evaluator's Phase Q test-quality-specific grep catches it.
