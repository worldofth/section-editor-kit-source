# Task Creation Result — audit-1-1

## Task overview

`audit-1-1` is the first task of Phase 1 (Catalogue Foundation) in the audit-route spec. It authors three markdown files under `.frameworks/praxis/routes/audit/categories/`: a catalogue `index.md` (judgement-first preamble plus a one-line-per-category table for all 14 starter categories) and two project-aware first-class detail files (`lessons-compliance.md` and `diagram-drift.md`). The task fills the gap of having no audit-categories catalogue at all in the codebase, and — load-bearingly — establishes the per-entry schema that audit-1-2 (five deterministic-pre-filter categories) and audit-1-3 (seven read-checkable and boundary-focused categories) will runtime-read and mirror. The two project-aware files are also the audit's most opinionated entries: each declares its checkable subset (12 lessons for `lessons-compliance`; 5 `status: implemented` diagrams for `diagram-drift`) and names what it skips, so audit-1-2 and audit-1-3 can author the rest of the catalogue against a stable, demonstrated shape rather than a specification ideal.

## Template catalogue patterns referenced

The generator prompt **adapts `coding/skill-implementation.md`**. The kept structural elements: YAML-frontmatter discipline (the catalogue detail files carry frontmatter Claude Code does not auto-discover, but the YAML conventions still matter for downstream parsers), prompt-structure conventions, the Cross-Source Schema Parity Directive (rendered as a six-row identifier table in the prompt), and the Acceptance Reasoning Enumeration spec (rendered as four sub-blocks — Files exist / Schema parity / Index completeness / Project-aware subsets). The stripped elements: the Predecessor Output Runtime-Read Pattern (audit-1-1 has no predecessor; it establishes the schema rather than mirroring one), and the session-skill / subagent-context fallbacks (this is a markdown-content task, not a conversational skill or a subagent-restricted environment). Added two task-specific sections: a "Catalogue Entry Schema — The Eight Required Elements" section that names the four frontmatter fields and six H2 sections verbatim from the spec data-model, and a "Project-Aware Scope Discipline" section that names the 11 unique lesson IDs and 5 implemented-diagram paths verbatim from research 02 and 03.

The evaluator prompt **adapts `evaluator/prompt-markdown-only.md`**. Phase 1 (Mechanical Checks) is partial — only `npm run lint` runs (`validations: [lint]` per the plan); type-check, test, and build are dropped because no source files are touched. Phase Po (Portability Grep) is **skipped with documented rationale** matching the e2e-4-1 precedent: `.frameworks/<framework>/` content authored AT this project FOR this project's audit workflow is project-bound by design, and the project-aware category files specifically scope to this project's corpora. Phase A (Two-Pass Acceptance Audit) is ON because `cross-source-schema-parity` is prescribed and the deliverable has an enumerable contract. Phase Q includes a load-bearing Cross-Source Schema Parity grep section with five sub-checks: section headings (6 × 2 files = 12 expected matches), lesson IDs (11), diagram paths (5), pin sentence (2), and category IDs (14).

The documentation prompt **adapts `documentation/standard.md`**. Thin per-task adapter: injects task identity (audit-1-1), the empty diagrams array (Step 4 skipped), the prescribed lesson list (`cross-source-schema-parity`), the `next_task` computation rule (audit-1-2 on pass), the no-advance-`current_phase` directive (phase 1 stays open until audit-1-review), the Step 3a no-op note (no A-rows scoped to catalogue authoring), and the `feat` commit type.

## Validations rationale

`validations: [lint]` per the plan. The `lint` command is `npm run lint`, present at `.context/praxis/config/commands.json`. The other available validations were considered and rejected:

- **type-check** — no `.ts`/`.tsx` files touched; would only echo pre-existing baseline state.
- **test** — no production code or test files touched; no unit test coverage for markdown catalogue content.
- **build** — no source files touched; no build output affected.
- **php-test** — irrelevant; no PHP touched.
- **browser** — no UI surface; the catalogue is read-only framework content consumed by future audit agents, not by end users.

Including `lint` is a conservative gate: it catches the case where the generator accidentally edits a TypeScript file outside its declared scope. The evaluator's Phase 1 explicitly names this rationale and instructs lint failures to be treated as never-out-of-scope per the `test-failures-never-out-of-scope` discipline.

## Prompt design choices

The prompt is optimised for **schema-precedent authoring**: audit-1-1 is the first in a three-task corpus-authoring series, and its primary risk is producing a catalogue shape audit-1-2 and audit-1-3 cannot mirror cleanly. The three-layered Cross-Source Schema Parity defence (Layer 1 prompt directive + Layer 2 predecessor-briefing.md static context + Layer 3 Acceptance Reasoning Enumeration) is what reproduces the e2e-4-1 N=4 success: identifiers from multiple canonical sources (spec data-model, research 02, research 03, composition-diagram) are pinned to verbatim quotes in `generator/predecessor-briefing.md`, the generator drafts against quoted text rather than memory, the generator self-checks via `rg -F`, and the evaluator confirms via the same `rg -F` calls in Phase Q.

Context files selected:

- `generator/predecessor-briefing.md` — quotes seven canonical sources verbatim (spec data-model entry format, spec data-model index shape, spec starter category set, research 02 12-lesson subset, research 03 5-diagram subset, composition-diagram opening philosophy, research 05 weaknesses-to-avoid). This is the load-bearing Layer 2 of the parity defence — without it, the prompt's directive table is a checklist the generator marks off from memory.
- `generator/canonical-sources.md` — path-existence inventory (11 lesson paths, 5 implemented-diagram paths, 2 planned-diagram paths, the six external spec/research/template files, the three output target paths). The generator runs `ls` against these batches before authoring to catch a stale subset (a renamed lesson, a missing diagram).

Context files considered but excluded:

- `spec.md` Full file — excluded as a context file because the prompt instructs the generator to read it at runtime as part of Context Loading step 1, and only the Data Models / Architecture Overview / Acceptance Criteria sections matter for this task. The full file is 358 lines; reading targeted sections at runtime is leaner.
- The 11 lesson detail files — excluded; the generator references them by ID, but reading their full content is not needed for the catalogue file (the `## Lesson references` section cites them; the lesson's own discipline lives in the lesson file, not duplicated in the catalogue).

## Concerns and risks

- **First-of-series schema risk**. Audit-1-1 establishes the schema that audit-1-2 and audit-1-3 mirror. If this task ships with a schema irregularity, the irregularity cascades into 12 more files in the same phase. The three-layered parity defence is the mitigation, but a deviation surfacing only at phase-1 review would be expensive — re-running audit-1-1 means re-running audit-1-2 and audit-1-3 against the corrected schema. The phase-1 review subagent must spot-check parity across all three tasks' deliverables.

- **The 11-vs-12 lesson-count discrepancy**. Research 02 lists `subprocess-injection-via-args-array` twice (positions 2 and 10), making the count 12 entries but only 11 unique IDs. The predecessor-briefing names this explicitly and the prompt instructs the generator to dedupe. If the generator carries the "12" through and lists `subprocess-injection-via-args-array` twice in `lessons-compliance.md`, that's a finding the evaluator's Phase Q grep would catch (one of the 11 IDs would have a multi-match where one was expected). Reproducing the research's typo verbatim is the discipline failure here — the generator must apply judgement, not mechanical copy.

- **Dangling index links by design**. The `index.md` table references 14 detail files, but only three exist after audit-1-1. The evaluator's predecessor-artefact existence check is therefore scoped to the three files this task authors; the phase-1 review must check the full set when audit-1-3 lands. This carve-out is documented in both the generator prompt (Catalogue Index Shape section) and the evaluator prompt (Phase S step 4 + Phase Q step 5). If a reviewer reads only the evaluator and misses the generator's framing, they might flag the dangling links as a finding — the carve-out's repeated framing is the mitigation.

- **Size budget violation risk**. The research-05-recommended size budget is ≤200 lines for `index.md` and ≤80 lines per detail file. The 11-lesson subset table plus rationale plus 5-item "Lessons NOT in scope" subsection plus a complete `## Prompt fragment` could push `lessons-compliance.md` past 100 lines. The prompt allows budget flex up to ~100 if the subset rationale needs it, but more than that is a sign the file has accumulated explanation that belongs in the lesson detail files instead. The evaluator's Phase Q (Internal coherence) doesn't currently enforce a line budget; the phase-1 review subagent should flag oversize files as a Medium finding.
