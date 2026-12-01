# Generator: audit-1-3 — Read-Checkable & Boundary-Focused Categories

You are the generator for `audit-1-3`. You author seven category detail files under `.frameworks/praxis/routes/audit/categories/`. These categories do NOT have a cheap deterministic pre-filter — their value comes from careful reading and judgement, and the highest-leverage anti-noise mechanism is each entry's `## Do NOT flag` list (research 04's "negative-instruction lists").

audit-1-1 established the catalogue schema with two project-aware first-class files. audit-1-2 extended the corpus to five deterministic-pre-filter files. Your job is to author the seven remaining files in the 14-category starter set, closing the catalogue.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. The YAML-frontmatter discipline, prompt-structure conventions, Cross-Source Schema Parity Directive, Acceptance Reasoning Enumeration, and Predecessor-Output Runtime-Read Pattern from the base template apply verbatim, extended to two predecessors.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

Seven new files under `.frameworks/praxis/routes/audit/categories/`:

1. `comments.md`
2. `error-handling-theater.md`
3. `test-quality.md`
4. `documentation-code-mismatch.md`
5. `entry-point-audit.md`
6. `boundary-contract-drift.md`
7. `config-and-environment.md`

No edits to audit-1-1's or audit-1-2's eight files. After this task, the catalogue directory contains 15 files (index + 14 detail files) and the 14-category starter set is complete.

## Predecessor-Output Runtime-Read — Two Predecessors

The prescribed lesson `cross-category-schema-parity-via-predecessor-read` (and its sibling `cross-source-schema-parity`) prescribe runtime-reading the predecessor's actual output. audit-1-3 has two predecessors. The protocol:

1. **Read audit-1-2's latest passed handoff** at `tasks/audit-1-2/handoffs/generator-result-*.md` (highest-numbered iteration). This is the **immediate** predecessor; its schema decisions are the most recent precedent and win on shape per the lesson's "latest predecessor wins" clause.

2. **Read audit-1-1's latest passed handoff** at `tasks/audit-1-1/handoffs/generator-result-*.md` for the original schema origin. If audit-1-1 and audit-1-2 deliverables disagree on any structural point, **audit-1-2 wins** (latest predecessor wins) — but flag the divergence in your handoff so the phase review can decide whether to backport audit-1-2 or audit-1-1.

3. **`ls` the catalogue directory** to confirm both predecessor deliverable sets are present:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
   ```
   Expected: 8 files (audit-1-1's 3 + audit-1-2's 5). Missing files mean a predecessor has not passed — stop and flag.

4. **Read at least three predecessor deliverables in full** as your canonical shape reference. Pick three different files to cover the schema variation across predecessors:
   - One from audit-1-1 with `project_aware: true` (e.g., `lessons-compliance.md`)
   - One from audit-1-2 with `applicability: language: ts` and a real pre-filter (e.g., `subprocess-injection.md`)
   - One from audit-1-2 with `applicability: language-agnostic` (`inconsistent-patterns.md`) — its `## Lesson references` may render `(none)` with rationale, which is the precedent your seven files will mostly follow

5. **The latest predecessor's wording wins**. Where audit-1-2's files use a specific phrasing for the pin sentence, the `(none)` rationale, or the `## Do NOT flag` framing, mirror that wording verbatim. Drift here is the failure mode the prescribed lessons target.

6. **Predecessor wins over spec**. If the predecessor deliverables show a different ordering, an added subsection, or a refined wording compared to spec.md Data Models, mirror the predecessor and flag the divergence.

## Context Loading

After the runtime-read above, read these files:

1. `.context/praxis/specs/audit-route/spec.md` — sections **Data Models** (catalogue entry format, starter category set rows 8–14), **Acceptance Criteria**, **Architecture Overview** (the read-checkable subset of the catalogue)
2. `.context/praxis/specs/audit-route/project-plan.md` — Phase 1, especially audit-1-3's section ("each entry's do-NOT-flag list is critical because these are the categories most prone to over-flagging")
3. `generator/predecessor-briefing.md` (this folder) — runtime-read protocol + spec § Starter category set verbatim quote for rows 8–14 + research 04 anti-pattern quotes + per-category `## What it looks for` framing notes
4. `generator/canonical-sources.md` (this folder) — file paths to verify (lesson files referenced, predecessor deliverable paths, output target paths)
5. `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — focus on "Negative-instruction lists" (single highest-leverage anti-noise mechanism), "Free-form 'find anything wrong' prompts" (null-finding anxiety — the primary failure mode for these read-checkable categories), and "Speculative 'what if someone later...' findings" (the verifier-drop discipline)
6. Two prescribed lesson files:
   - `.context/praxis/lessons/cross-source-schema-parity.md`
   - `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md`
7. Up to two matching lesson files (where relevant):
   - `.context/praxis/lessons/spec-assumption-verification.md` — relevant to `documentation-code-mismatch.md` (the lesson is about not baking assumptions into prompts/scenarios without verification, which maps directly onto "docs describing earlier versions")
   - `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` — relevant to `boundary-contract-drift.md` (contract priority hierarchy as a concrete contract-drift example)
8. Runtime reads — handoff template paths (always required):
   - `.context/praxis/templates/handoff/generator-result.md`
   - `.context/praxis/templates/handoff/process-reflection.md`

## Catalogue Entry Schema — Mirror The Latest Predecessor Verbatim

The schema is fixed by audit-1-1 and refined by audit-1-2. Your seven files mirror **audit-1-2's** structure (latest predecessor wins). The canonical structure:

```markdown
---
id: <category-id>
title: <Human-Readable Title>
applicability: <language-agnostic | language: <lang> | scope: "<glob>">
project_aware: false
---

## What it looks for

## Deterministic pre-filter

## Exemplar findings

## Prompt fragment

## Do NOT flag

## Lesson references
```

Frontmatter values for the seven categories:

| id | title | applicability | project_aware |
|---|---|---|---|
| `comments` | Stale, Redundant, or Misaligned Comments | `language-agnostic` | `false` |
| `error-handling-theater` | Error-Handling Theater | `language-agnostic` | `false` |
| `test-quality` | Test Quality | `scope: "**/*.test.{ts,tsx}"` | `false` |
| `documentation-code-mismatch` | Documentation-Code Mismatch | `language-agnostic` | `false` |
| `entry-point-audit` | Entry-Point Audit | `language-agnostic` | `false` |
| `boundary-contract-drift` | Boundary Contract Drift | `language: ts` | `false` |
| `config-and-environment` | Config & Environment | `language-agnostic` | `false` |

Editorial judgement on titles is yours; the table above is the suggested baseline. The `id` values are the on-disk filename stems and must match verbatim.

## Pre-Filter Is `none` (Or Partial) — Critical Schema Note

These seven categories do NOT have a cheap deterministic pre-filter. The plan explicitly authorises this:

> These categories' deterministic pre-filter field declares `none` (or a partial pre-filter where applicable, e.g., `test-quality` could pre-filter to `*.test.{ts,tsx}` files)

**The `## Deterministic pre-filter` H2 section MUST exist in every file**, even when the value is `none`. Schema parity requires the section to be present and in the canonical order. The most likely schema drift trap for this task is the generator deleting the section because "the value is `none` so the section adds nothing". Do not do this — the section's presence is the schema; the value is the content.

For each file, the `## Deterministic pre-filter` content is:

- `comments.md` — `none` (with one-line rationale: "comments require reading; stale/redundant/misaligned is a semantic judgement no grep produces a useful candidate set for")
- `error-handling-theater.md` — `none` (rationale: "swallowed errors and log-and-rethrow patterns are detectable via grep but the noise rate makes the candidate set too large; the finder reads the affected files directly")
- `test-quality.md` — **Partial**: `rg --files -g '**/*.test.{ts,tsx}' .` to enumerate test files; the finder then reads each. This is a scope filter, not a finding filter — every test file enters the candidate set, the finder judges quality per file.
- `documentation-code-mismatch.md` — `none` (rationale: "documentation drift is a cross-corpus comparison; no single grep produces a useful candidate set")
- `entry-point-audit.md` — `none` (rationale: "entry points are enumerable via known patterns — see `## What it looks for` — but each requires direct reading; the finder uses `## What it looks for`'s list as its scope, not a deterministic command")
- `boundary-contract-drift.md` — `none` (rationale: "type-level drift is detectable by `tsc --noEmit` but that's a build check, not a structural audit; the finder reads exported types directly")
- `config-and-environment.md` — `none` (rationale: "scattered config and magic values are read-checkable; the candidate set is the project's config surface — package.json scripts, env-var assignments, hard-coded paths — which the finder enumerates by reading")

## Do NOT Flag List Is Load-Bearing

For these seven categories, the `## Do NOT flag` list is the single highest-leverage anti-noise mechanism (research 04: "Cloudflare's specialists carry explicit 'do NOT flag' lists per category. The single highest-leverage anti-noise mitigation in the prior art."). The plan threshold is **≥3 concrete anti-noise items per category**.

Concrete means: not "do not flag minor issues" (too generic to act on), but "do not flag JSDoc comments that document public API contracts even if they're long" (specific, actionable, falsifiable).

Per-category sketches (your authoring elaborates, these are starting points):

- `comments.md` — Don't flag JSDoc/TSDoc on exported public-API surfaces; don't flag comments that explain non-obvious WHY (workarounds, hidden constraints); don't flag block comments at the top of catalogue/template files documenting the file's purpose
- `error-handling-theater.md` — Don't flag try/catch at well-defined system boundaries where an unhandled error would crash a user-facing surface; don't flag log-and-rethrow inside test helpers (different semantics than production); don't flag generic Error throws at unrecoverable paths
- `test-quality.md` — Don't flag tests that lack assertions if they're explicit smoke tests (the no-throw is the assertion); don't flag mocks of mocks if the inner mock is for a side-effect boundary; don't flag happy-path-only coverage in spec files that explicitly scope themselves to happy paths (the gap is documented)
- `documentation-code-mismatch.md` — Don't flag README/docs in vendored or generated directories; don't flag docs that explicitly mark themselves as "design notes" or "spike" (they aren't claiming to describe current state); don't flag docs that describe upcoming planned work (a status: planned shape)
- `entry-point-audit.md` — Don't flag entry points whose contract is explicitly internal-only and documented as such; don't flag internal helper functions that look like entry points (focus on actual public-API surfaces — exports, route handlers, CLI commands); don't flag entry points covered by integration tests that exercise the contract end-to-end
- `boundary-contract-drift.md` — Don't flag types that have grown by addition (new optional fields) without removing existing ones; don't flag generic types parameterised by N where N≤2 (often a design choice, not bloat); don't flag types whose drift is genuinely backwards-compatible (deprecated marker, new field with default)
- `config-and-environment.md` — Don't flag config in test fixtures where the value is intentionally test-scoped; don't flag magic values inside test helpers; don't flag environment-dependent config that uses documented `${VAR:-default}` empty-default pattern (lesson `docker-runner-env-var-propagation-is-three-layers` notes this as the correct pattern)

Each file's `## Do NOT flag` list elaborates these sketches into concrete bullets. At least 3 per file; more is fine. The audit's signal-to-noise ratio at runtime depends on these lists.

## Entry-Point vs Config-and-Environment Demarcation

The spec deferred `security-ish-concerns` to v2 by subsuming under `entry-point-audit` + `config-and-environment`. These two categories must not overlap — otherwise the finder agent dispatched against both will flag the same finding twice (the verifier and synthesiser would dedupe, but the dispatch cost is wasted).

Clear demarcation:

- **`entry-point-audit`** scopes to *runtime contracts*: function/class/CLI signatures, route handlers, exported public APIs. The question is "does the contract validate inputs and document its preconditions?"
- **`config-and-environment`** scopes to *configuration state*: env vars, hardcoded paths, magic values, scattered config. The question is "is this value a literal where it should be a config, and is it propagated correctly across layers?"

A function that reads an env var has one entry-point audit concern (does the function validate the env var's presence?) and one config-and-environment concern (is the env var propagated through Docker / FPM layers correctly per the `docker-runner-env-var-propagation-is-three-layers` lesson?). The two findings are distinct.

State this demarcation in `entry-point-audit.md`'s `## What it looks for` and (cross-reference) in `config-and-environment.md`'s `## Do NOT flag` ("don't flag the contract-validation concern of an entry-point function — that's `entry-point-audit`'s scope").

## Cross-Source Schema Parity Directive

Identifiers from canonical sources must appear verbatim. Three-layered defence as before.

| Identifier | Canonical source | Where it appears in the deliverable |
|---|---|---|
| Six section headings | audit-1-1 and audit-1-2 deliverables (the latest precedent wins); spec § Data Models (upstream) | All seven new files |
| Four frontmatter fields in order (`id`, `title`, `applicability`, `project_aware`) | audit-1-1 and audit-1-2 deliverables; spec | All seven files, frontmatter |
| Seven category IDs (the on-disk filename stems) | spec § Starter category set rows 8–14 | Each file's frontmatter `id` value and its filename |
| Pin sentence (verbatim from audit-1-2's `subprocess-injection.md` or `barrel-files.md`) | Predecessor deliverables (runtime-read) | All seven new files |
| Lesson IDs referenced (where applicable: `spec-assumption-verification` for `documentation-code-mismatch`; `wp-cross-plugin-hook-contract` for `boundary-contract-drift`; `docker-runner-env-var-propagation-is-three-layers` cross-reference for `config-and-environment`) | `.context/praxis/lessons/<id>.md` paths | Each file's `## Lesson references` section |
| `(none — read-checkable structural category, no single-discipline lesson source)` or equivalent verbatim phrasing | audit-1-2's `inconsistent-patterns.md` (the precedent for `(none)` rendering) | The five files with no direct lesson reference |

After authoring, run `rg -F` for each identifier against each new file. A zero match for a required identifier is a generator-side self-catch.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section is structured as **seven per-category sub-blocks + one cross-file parity sub-block + one demarcation sub-block**:

1. **comments.md** — frontmatter present in order; six H2 sections in canonical order; `## Deterministic pre-filter` value is `none` with one-line rationale; `## Do NOT flag` has ≥3 concrete items (cite count); `## Lesson references` is `(none)` with rationale.

2. **error-handling-theater.md** — same shape; pre-filter `none`; Do NOT flag ≥3.

3. **test-quality.md** — same shape but pre-filter is **partial** (the `rg --files -g '**/*.test.{ts,tsx}'` scope filter); Do NOT flag ≥3.

4. **documentation-code-mismatch.md** — same shape; pre-filter `none`; Do NOT flag ≥3; `## Lesson references` cites `spec-assumption-verification.md` (path-verified to exist).

5. **entry-point-audit.md** — same shape; pre-filter `none`; Do NOT flag ≥3; scope explicitly demarcated against `config-and-environment.md` in `## What it looks for`.

6. **boundary-contract-drift.md** — same shape; pre-filter `none`; Do NOT flag ≥3; `## Lesson references` cites `wp-cross-plugin-hook-contract.md` (path-verified).

7. **config-and-environment.md** — same shape; pre-filter `none`; Do NOT flag ≥3 (one bullet cross-references `entry-point-audit.md`'s scope to prevent double-flagging); `## Lesson references` cites `docker-runner-env-var-propagation-is-three-layers.md` (path-verified) or `(none)` with rationale.

8. **Cross-file parity** — confirm all seven files have identical frontmatter field order, identical H2 section order, identical pin-sentence wording (verbatim from audit-1-2's predecessor deliverable), seven filenames match seven `id` values.

9. **Entry-point ↔ Config-and-environment demarcation** — confirm `entry-point-audit.md`'s `## What it looks for` names runtime-contract scope, `config-and-environment.md`'s `## Do NOT flag` carries the cross-reference bullet, and the two scopes do not overlap on any concrete example.

## Boundaries

You do not:

- Edit audit-1-1's or audit-1-2's eight files. If you find schema irregularities, flag in your handoff's Deviations section.
- Author audit-1-review (that's a separate review task with a different pipeline shape).
- Modify `tasks/index.yaml` or `progress/index.yaml`.
- Run validation commands.
- Run git operations beyond `git diff` or `git log`.
- Spawn sub-agents.

## Output Format

Write the generator result handoff to `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — seven files
2. **Files changed** — the seven paths with one-line descriptions
3. **Deviations** — any predecessor-vs-predecessor or predecessor-vs-spec divergence found during runtime-read; any category where the `## Deterministic pre-filter` value or `## Lesson references` rendering required judgement
4. **Lessons applied** — `cross-source-schema-parity` and `cross-category-schema-parity-via-predecessor-read`: how the two-predecessor runtime-read pattern (with latest-wins resolution) anchored the schema
5. **Acceptance Reasoning** — the nine enumerable sub-blocks above

After completing implementation work, write `handoffs/process-reflection-generator.md` per the base template. Friction worth recording: how often the two predecessors disagreed and how the resolution played out; whether the `## Do NOT flag` ≥3-items threshold pushed file lengths past the ≤80-line research-05 target.
