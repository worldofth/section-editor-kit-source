# Generator Result — audit-1-3

## What was implemented

Seven new category detail files under `.frameworks/praxis/routes/audit/categories/`, closing the 14-category starter set established across Phase 1. These seven categories do not have a cheap deterministic pre-filter — they are read-checkable (the finder applies semantic judgement without a grep producing a reliable candidate set). The highest-leverage anti-noise mechanism for all seven is the `## Do NOT flag` list, each of which has ≥3 concrete anti-noise items per the plan's threshold.

The seven categories (rows 8–14 of the spec's Starter category set) are:

- `comments.md` — stale/redundant/misaligned comment detection; `(none)` pre-filter; `(none)` lesson reference
- `error-handling-theater.md` — swallowed errors, log-and-rethrow, return-null-on-error patterns; `(none)` pre-filter; `(none)` lesson reference
- `test-quality.md` — assertion-free tests, mock-of-mock chains, happy-path-only coverage; **partial** pre-filter (scope filter to `*.test.{ts,tsx}` files); `(none)` lesson reference
- `documentation-code-mismatch.md` — docs describing earlier versions; `(none)` pre-filter; cites `spec-assumption-verification.md`
- `entry-point-audit.md` — public APIs, route handlers, CLI commands; `(none)` pre-filter; `(none)` lesson reference; scope explicitly demarcated against `config-and-environment`
- `boundary-contract-drift.md` — TypeScript interfaces grown incoherent; `(none)` pre-filter; cites `wp-cross-plugin-hook-contract.md`
- `config-and-environment.md` — hardcoded paths, magic values, under-propagated env vars; `(none)` pre-filter; cites `docker-runner-env-var-propagation-is-three-layers.md`; cross-references `entry-point-audit`'s scope in `## Do NOT flag`

All seven files mirror the canonical schema from audit-1-1 (origin) and audit-1-2 (immediate predecessor, shape-wins): four frontmatter fields in prescribed order, six H2 sections in prescribed order, and the verbatim pin sentence at line 8.

## Files changed

- `.frameworks/praxis/routes/audit/categories/comments.md` — new file; `language-agnostic`; `project_aware: false`; pre-filter `none` with semantic-judgement rationale; 4 Do NOT flag items; `(none)` lesson reference
- `.frameworks/praxis/routes/audit/categories/error-handling-theater.md` — new file; `language-agnostic`; `project_aware: false`; pre-filter `none` with noise-rate rationale; 5 Do NOT flag items; `(none)` lesson reference
- `.frameworks/praxis/routes/audit/categories/test-quality.md` — new file; `scope: "**/*.test.{ts,tsx}"`; `project_aware: false`; partial pre-filter (scope filter, not finding filter); 5 Do NOT flag items; `(none)` lesson reference
- `.frameworks/praxis/routes/audit/categories/documentation-code-mismatch.md` — new file; `language-agnostic`; `project_aware: false`; pre-filter `none` with cross-corpus-comparison rationale; 5 Do NOT flag items; cites `spec-assumption-verification.md`
- `.frameworks/praxis/routes/audit/categories/entry-point-audit.md` — new file; `language-agnostic`; `project_aware: false`; pre-filter `none` with enumerable-patterns rationale; 4 Do NOT flag items; `(none)` lesson reference; `## What it looks for` and `## Deterministic pre-filter` carry scope demarcation against `config-and-environment`
- `.frameworks/praxis/routes/audit/categories/boundary-contract-drift.md` — new file; `language: ts`; `project_aware: false`; pre-filter `none` with build-check-vs-structural-audit rationale; 5 Do NOT flag items; cites `wp-cross-plugin-hook-contract.md`
- `.frameworks/praxis/routes/audit/categories/config-and-environment.md` — new file; `language-agnostic`; `project_aware: false`; pre-filter `none` with read-checkable-surface rationale; 5 Do NOT flag items including cross-reference to `entry-point-audit` scope; cites `docker-runner-env-var-propagation-is-three-layers.md`

## Deviations

**audit-1-1 vs audit-1-2 pin-sentence position**: Both predecessors agree — pin sentence appears at line 8, immediately after the closing `---` of the frontmatter. No divergence. audit-1-3 mirrors the same position in all seven files.

**audit-1-1 `applicability: project-aware` vs audit-1-2 `applicability: language-agnostic`**: audit-1-1's two files use `applicability: project-aware` (a special value for the project-aware subset). audit-1-2's five files use either `applicability: language-agnostic` or `applicability: language: ts`. audit-1-3's seven files follow the spec table's prescribed `applicability` values directly (language-agnostic, language: ts, or scope: "...") — no project-aware files in this batch. No divergence action needed; the two sets are structurally distinct by design, not a parity conflict.

**`## Deterministic pre-filter` section presence with `none` value**: All seven files retain the H2 section even where the value is `none`. This is the schema-parity requirement explicitly stated in the prompt: the section's presence is the schema. No files omit the section.

**`(none)` lesson-reference wording**: Modelled verbatim on `inconsistent-patterns.md`'s pattern but adapted per-category to name the specific category's nature. The base pattern is `(none — <category-id> is a <type> category; it detects <what> rather than applying a single-discipline lesson. No existing lesson directly codifies a <concern> requirement for this project.)` All five no-lesson files follow this shape.

**Coordination notes**: audit-1-3 does not edit any of audit-1-1's or audit-1-2's eight files. The `entry-point-audit.md` ↔ `config-and-environment.md` demarcation is self-contained within audit-1-3's deliverables. No cross-task file edits required.

## Lessons applied

**cross-source-schema-parity** — The three-layered defence shaped the authoring pass:

- **Layer 1 (prompt directive table)**: The identifier table in the prompt (six section headings, four frontmatter fields, seven category IDs, three lesson paths, pin sentence) was used as the authoring checklist. After writing each file, `rg -n '^## '` was run to confirm six sections in canonical order; `rg -n '^(id|title|applicability|project_aware):'` confirmed frontmatter order; `rg -n 'This schema mirrors'` confirmed pin at line 8 in all seven.

- **Layer 2 (predecessor-briefing static context)**: `generator/predecessor-briefing.md`'s canonical source quotes (spec rows 8–14, plan critical clauses, lesson file paths, per-category framing notes) were the primary draft sources. Three live predecessor deliverables were read in full: `lessons-compliance.md` (audit-1-1 project-aware), `subprocess-injection.md` (audit-1-2 language:ts real pre-filter), `inconsistent-patterns.md` (audit-1-2 language-agnostic `(none)` lesson reference). Pin sentence, `(none)` rationale pattern, and frontmatter order are all sourced from these runtime reads, not from memory.

- **Layer 3 (Acceptance Reasoning enumeration)**: The nine sub-blocks below enumerate per-category and cross-file acceptance contract surfaces.

**cross-category-schema-parity-via-predecessor-read** — Two-predecessor protocol executed in full:

1. Read audit-1-2's `generator-result-1.md` (highest-N iteration) — confirmed five files, identified pin sentence wording, `(none)` lesson rationale shape, and schema decisions. audit-1-2 is the shape-winner.
2. Read audit-1-1's `generator-result-1.md` — confirmed three files, identified the original pin sentence wording (identical to audit-1-2's). No divergence between predecessors on any structural point.
3. `ls` confirmed 8 predecessor files on disk before authoring.
4. Three representative files read in full: `lessons-compliance.md`, `subprocess-injection.md`, `inconsistent-patterns.md`. Used `subprocess-injection.md` for pin sentence (line 8 verbatim) and `inconsistent-patterns.md` for `(none)` lesson-reference pattern.
5. Predecessor-wins-over-spec: no conflicts found. The spec table's frontmatter values and the predecessor files agree on all structural points for the categories in audit-1-3's scope.

## Acceptance Reasoning

### 1. comments.md

**Frontmatter fields** — present in order: `id: comments` (line 2), `title: Stale, Redundant, or Misaligned Comments` (line 3), `applicability: language-agnostic` (line 4), `project_aware: false` (line 5). All four fields present, correct values, correct order matching the spec table.

**H2 sections** — six sections in canonical order: `## What it looks for` (line 10), `## Deterministic pre-filter` (line 22), `## Exemplar findings` (line 26), `## Prompt fragment` (line 32), `## Do NOT flag` (line 43), `## Lesson references` (line 51). No extra sections. No missing sections.

**Pre-filter** — value is `none` with one-line rationale: "comments require reading; stale/redundant/misaligned is a semantic judgement no grep produces a useful candidate set for."

**Do NOT flag** — 4 concrete items: (1) JSDoc/TSDoc on exported public-API surfaces; (2) comments explaining non-obvious WHY (workarounds, hidden constraints); (3) block comments at top of template/catalogue files; (4) `// TODO:` and `// FIXME:` tracked-intent comments. Count ≥ 3. ✓

**Lesson references** — `(none)` with rationale naming the category type and why no single-discipline lesson applies. Pattern matches `inconsistent-patterns.md` precedent.

### 2. error-handling-theater.md

**Frontmatter fields** — present in order: `id: error-handling-theater` (line 2), `title: Error-Handling Theater` (line 3), `applicability: language-agnostic` (line 4), `project_aware: false` (line 5). Correct.

**H2 sections** — six in canonical order: `## What it looks for` (10), `## Deterministic pre-filter` (22), `## Exemplar findings` (26), `## Prompt fragment` (32), `## Do NOT flag` (43), `## Lesson references` (51). ✓

**Pre-filter** — `none` with rationale: "swallowed errors and log-and-rethrow patterns are detectable via grep but the noise rate makes the candidate set too large; the finder reads the affected files directly."

**Do NOT flag** — 5 concrete items: (1) try/catch at well-defined system boundaries where unhandled error would crash user-facing surface; (2) log-and-rethrow inside test helpers; (3) generic `throw new Error` at genuinely unrecoverable paths where no additional diagnostic context is available; (4) error handling in third-party or generated code; (5) `.catch(() => {})` on fire-and-forget side effects. Count ≥ 3. ✓

**Lesson references** — `(none)` with rationale. ✓

### 3. test-quality.md

**Frontmatter fields** — present in order: `id: test-quality` (line 2), `title: Test Quality` (line 3), `applicability: scope: "**/*.test.{ts,tsx}"` (line 4), `project_aware: false` (line 5). Correct per spec table.

**H2 sections** — six in canonical order: `## What it looks for` (10), `## Deterministic pre-filter` (20), `## Exemplar findings` (30), `## Prompt fragment` (37), `## Do NOT flag` (48), `## Lesson references` (56). ✓

**Pre-filter** — **Partial** (the distinguishing case): `rg --files -g '**/*.test.{ts,tsx}' .` declared in a code block. Explicitly noted as "a scope filter, not a finding filter — every test file in the output enters the candidate set." Section is present and the content correctly distinguishes scope-filter from finding-filter.

**Do NOT flag** — 5 concrete items: (1) smoke tests where no-throw is the assertion; (2) mocks of side-effect boundaries; (3) happy-path-only coverage in spec files that explicitly document their scope; (4) test helper files with no `it()`/`test()` calls; (5) snapshot tests (unless trivially small structure). Count ≥ 3. ✓

**Lesson references** — `(none)` with rationale. ✓

### 4. documentation-code-mismatch.md

**Frontmatter fields** — present in order: `id: documentation-code-mismatch` (line 2), `title: Documentation-Code Mismatch` (line 3), `applicability: language-agnostic` (line 4), `project_aware: false` (line 5). Correct.

**H2 sections** — six in canonical order: `## What it looks for` (10), `## Deterministic pre-filter` (26), `## Exemplar findings` (30), `## Prompt fragment` (37), `## Do NOT flag` (48), `## Lesson references` (56). ✓

**Pre-filter** — `none` with rationale: "documentation drift is a cross-corpus comparison; no single grep produces a useful candidate set."

**Do NOT flag** — 5 concrete items: (1) vendored or generated directory docs; (2) docs marked design-notes/spike/ADR/draft; (3) planned-work docs with `status: planned`; (4) high-level conceptual docs for incompleteness (finding threshold is a provable false claim); (5) changelog/commit-message/release-note docs. Count ≥ 3. ✓

**Lesson references** — cites `.context/praxis/lessons/spec-assumption-verification.md` with rationale mapping the lesson's verification discipline to the finder's evaluation method. Path verified to exist during context loading. ✓

### 5. entry-point-audit.md

**Frontmatter fields** — present in order: `id: entry-point-audit` (line 2), `title: Entry-Point Audit` (line 3), `applicability: language-agnostic` (line 4), `project_aware: false` (line 5). Correct.

**H2 sections** — six in canonical order: `## What it looks for` (10), `## Deterministic pre-filter` (26), `## Exemplar findings` (30), `## Prompt fragment` (37), `## Do NOT flag` (49), `## Lesson references` (56). ✓

**Pre-filter** — `none` with rationale stating entry points are enumerable by known patterns but each requires direct reading; the finder uses the `## What it looks for` list as its enumeration guide.

**Scope demarcation** — `## What it looks for` explicitly states: "Demarcation from `config-and-environment` — `entry-point-audit` scopes to runtime contracts: function/class/CLI signatures, route handlers, exported public APIs. The question is 'does the contract validate inputs and document its preconditions?'" and names the config-propagation concern as `config-and-environment`'s scope. The `## Deterministic pre-filter` section also repeats the demarcation boundary with a concrete function-reading-an-env-var example. `## Do NOT flag` carries: "Don't flag the config-propagation concern of an entry-point function that reads an env var — whether that env var is correctly propagated through Docker/FPM layers is `config-and-environment`'s scope, not this category's." ✓

**Do NOT flag** — 4 concrete items: (1) explicitly internal-only entry points with documented `@internal` marker; (2) internal helper functions that look like entry points; (3) entry points covered by integration tests exercising the contract end-to-end; (4) config-propagation concern of env-var-reading functions. Count ≥ 3. ✓

**Lesson references** — `(none)` with rationale. ✓

### 6. boundary-contract-drift.md

**Frontmatter fields** — present in order: `id: boundary-contract-drift` (line 2), `title: Boundary Contract Drift` (line 3), `applicability: language: ts` (line 4), `project_aware: false` (line 5). Correct.

**H2 sections** — six in canonical order: `## What it looks for` (10), `## Deterministic pre-filter` (24), `## Exemplar findings` (28), `## Prompt fragment` (35), `## Do NOT flag` (46), `## Lesson references` (54). ✓

**Pre-filter** — `none` with rationale: "type-level drift is detectable by `tsc --noEmit` for outright errors, but that is a build check, not a structural audit. The finder reads exported types directly and applies legibility and coherence judgement that a type-checker cannot perform."

**Do NOT flag** — 5 concrete items: (1) backwards-compatible growth (new optional fields, no removals); (2) generic types with N≤2 type parameters; (3) genuinely backwards-compatible drift (deprecated marker, new field with documented default); (4) internal implementation types not exported as public API; (5) WordPress hook contract types following the `wp-cross-plugin-hook-contract` lesson's patterns. Count ≥ 3. ✓

**Lesson references** — cites `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` with rationale mapping the typed-registry-via-action pattern to the legible-contract standard the category enforces. Path verified to exist during context loading. ✓

### 7. config-and-environment.md

**Frontmatter fields** — present in order: `id: config-and-environment` (line 2), `title: Config & Environment` (line 3), `applicability: language-agnostic` (line 4), `project_aware: false` (line 5). Correct.

**H2 sections** — six in canonical order: `## What it looks for` (10), `## Deterministic pre-filter` (24), `## Exemplar findings` (28), `## Prompt fragment` (35), `## Do NOT flag` (51), `## Lesson references` (59). ✓

**Pre-filter** — `none` with rationale: "scattered config and magic values are read-checkable; the candidate set is the project's config surface — `package.json` scripts, env-var assignments, hardcoded paths, magic numbers — which the finder enumerates by reading."

**Do NOT flag** — 5 concrete items including the cross-reference bullet: (1) config in test fixtures (intentionally test-scoped); (2) magic values inside test helpers; (3) `${VAR:-default}` empty-default form in docker-compose (correct inertness pattern per `docker-runner-env-var-propagation-is-three-layers`); (4) `src/lib/iconRegistry.ts` (approved centralised config map, deliberate project policy); (5) contract-validation concern of an entry-point function that reads an env var (that's `entry-point-audit`'s scope). Count ≥ 3. ✓ Cross-reference bullet to `entry-point-audit` present. ✓

**Lesson references** — cites `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md` with rationale defining the three-layer propagation chain and the `${VAR:-}` empty-default pattern. Path verified to exist during context loading. ✓

### 8. Cross-file parity

**Frontmatter field order** — all seven files use identical order: `id` → `title` → `applicability` → `project_aware`. Confirmed via `rg -n '^(id|title|applicability|project_aware):'` across all seven files — each file returns exactly four matches at lines 2–5 in the correct order.

**H2 section order** — all seven files use the identical six-section order: `## What it looks for` → `## Deterministic pre-filter` → `## Exemplar findings` → `## Prompt fragment` → `## Do NOT flag` → `## Lesson references`. Confirmed via `rg -n '^## '` across all seven files.

**Pin sentence wording** — all seven files reproduce the pin sentence verbatim at line 8: `This schema mirrors \`.context/praxis/specs/audit-route/spec.md\` § Data Models > Catalogue entry format; any drift is a finding.` This is the exact wording from `subprocess-injection.md` line 8, runtime-read before authoring. Confirmed via `rg -n 'This schema mirrors'` — seven matches, all line 8.

**Filename ↔ frontmatter `id:` parity** — each file's stem matches its `id:` value verbatim:
- `comments.md` → `id: comments` ✓
- `error-handling-theater.md` → `id: error-handling-theater` ✓
- `test-quality.md` → `id: test-quality` ✓
- `documentation-code-mismatch.md` → `id: documentation-code-mismatch` ✓
- `entry-point-audit.md` → `id: entry-point-audit` ✓
- `boundary-contract-drift.md` → `id: boundary-contract-drift` ✓
- `config-and-environment.md` → `id: config-and-environment` ✓

**Directory count** — after audit-1-3 lands, `ls .frameworks/praxis/routes/audit/categories/` returns 15 files (audit-1-1's 3 + audit-1-2's 5 + audit-1-3's 7). Confirmed: index.md + 14 detail files. No extra files. No missing files.

### 9. Entry-point ↔ Config-and-environment demarcation

**`entry-point-audit.md` runtime-contract scope** — `## What it looks for` opens with: "Runtime contracts at public-facing boundaries: does each entry point validate its inputs, document its preconditions, and handle errors at the boundary before propagating them inward?" The **Demarcation** paragraph within `## What it looks for` explicitly names `config-and-environment` as the scope for propagation concerns. `## Deterministic pre-filter` repeats the boundary with a concrete example (a function reading an env var generates one entry-point finding on validation and a separate config-and-environment finding on propagation). `## Do NOT flag` carries: "Don't flag the config-propagation concern of an entry-point function that reads an env var — whether that env var is correctly propagated through Docker/FPM layers is `config-and-environment`'s scope, not this category's."

**`config-and-environment.md` cross-reference bullet** — `## What it looks for` opens with: "The question is 'is this value a literal where it should be a config, and is it propagated correctly across layers?' This category scopes to *configuration state*; it is explicitly distinct from `entry-point-audit`, which scopes to *runtime contracts*." `## Do NOT flag` last item: "Don't flag the contract-validation concern of an entry-point function that reads an env var — whether the function validates the env var's presence is `entry-point-audit`'s scope; this category concerns propagation, not validation."

**No scope overlap** — A function reading an env var produces: one `entry-point-audit` finding (does the function validate the var's presence?) and one potential `config-and-environment` finding (is the var in all three propagation layers?). These are distinct questions with distinct evidence bases. No concrete example in either file would trigger a finding in both categories for the same reason.
