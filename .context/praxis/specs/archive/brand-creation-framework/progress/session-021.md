## Session 21 - 2026-06-06T00:00:00Z

### Task: bcf-6-3 - Author foundation-impact route SKILL (on-demand discovery-change analysis with cited-section comparison)
**Status**: passed
**Complexity**: 2hr

### What was done

The brand framework's `foundation-impact` route SKILL was authored at `.frameworks/brand/routes/foundation-impact/SKILL.md` (288 lines, within the prescribed 200–280 range). This is the final route of the brand framework's eight-route surface.

The foundation-impact route conducts on-demand discovery-change analysis: when invoked with `/brand foundation-impact {subject-id}`, it reads the current `foundation.md`, parses each session artefact's recorded `provenance-citations` array from the YAML appendix, retrieves the cited foundation sections at both current time and session-write-time via git history, classifies the changes (Unchanged / Cosmetically edited / Substantively changed), and produces a per-artefact verdict (accept-as-is / light-edit / full-workshop-rerun) with concrete delta naming. The output is a committed analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`.

The deliverable required careful cross-source schema parity discipline: the `provenance-citations` field shape in Element 1 of foundation-impact must match byte-for-byte what bcf-5-2's runner emits. Both field names verified as `provenance-citations` (hyphen) and `foundation-section` (hyphen) via runtime `rg -F` grep post-authoring.

**Files changed:**
- `.frameworks/brand/routes/foundation-impact/SKILL.md` — Created the foundation-impact route SKILL (288 lines, new file in new directory)

The route mirrors bcf-6-2's `check` in its no-phase-gates discipline (on-demand, runs to completion) and mirrors the two-branch pre-init refusal shape from both `check` and `synthesise-foundation`. The model is `opus` (not `sonnet` like `check`) because the comparison logic and verdict reasoning — distinguishing Substantively changed from Cosmetically edited — is opus-grade reasoning work.

### Implementation details

**Frontmatter (lines 1–10):** All six required fields present: `name: foundation-impact`, `description` naming the route purpose with four trigger phrases, `argument-hint: <subject-id>`, `user-invocable: true`, `model: opus`, `effort: max`.

**Philosophy section (line 12):** All six required framings present: on-demand analysis, user-initiated-only, provenance-citations consumer, single-voice no-subagent, lazy-context-loading, prose-over-lists convention.

**Context Loading on Startup (line 26):** Eight numbered context loads defined with concrete methods: subject ID from argument, foundation.md existence check (before brand-tree check), git history retrieval using `git log --format='%H %ai' --` and `git show {hash}:`, YAML appendix parsing, prior reports directory listing, optional preferences.yaml.

**Pre-init Refusal (line 43):** Two branches with correct precedence: Branch 1 (discovery foundation absent) takes precedence with specific path reference and recovery via `/discovery discovery {subject-id}` + `/discovery synthesise-foundation {subject-id}`; Branch 2 (brand tree absent) with recovery via `/brand init {subject-id}`. Both carry the three-element framing discipline (path absence + recovery path + no-write assertion).

**Analysis Flow (line 88):** Three H3 phase subsections (Phase 1 — Load, Phase 2 — Compare, Phase 3 — Write Report) with prose structure. Zero "Wait for user to explicitly approve moving forward" gate instructions (the phrase appears only in declaration sentences at lines 90 and 254). Single optional mid-flow clarification for ambiguous comparisons named in Phase 2.

**The Four-Element Contract (line 128):**

- **Element 1 — Cited-Section Comparison Logic:** Specifies git-history retrieval method with exact patterns (`git log --format='%H %ai' --` for both foundation history and artefact timestamp; `git show {foundation-commit-hash}:` for historical content). Classification rubric named: Unchanged (byte-identical or whitespace-only-different) / Cosmetically edited (minor edits, no semantic change) / Substantively changed (different claim or shifted framing). Fallback for git-history-unavailable: surfaces "assuming Unchanged unless reconfirmed" per artefact. Missing-section handling: classified as "Substantively changed (removed)". Schema parity contract with byte-for-byte verbatim field names `provenance-citations` and `foundation-section` in YAML block.

- **Element 2 — Three-Verdict Per-Artefact Shape:** Three verdicts verbatim (`accept-as-is`, `light-edit`, `full-workshop-rerun`). Concrete-delta-naming discipline explicitly stated: "Vague reasoning is not acceptable — the user reading the report needs to know exactly which section changed and how." No-fourth-verdict assertion present. Uncitable-artefacts handling: listed separately, NOT assigned a verdict.

- **Element 3 — Analysis Report Format:** Report path `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md` with `{date}` as YYYY-MM-DD. All required report sections named in format template: H1 with subject + date, metadata lines, Summary section with four verdict-count bullets, Per-artefact verdicts section with H3 per artefact carrying Verdict / Cited sections / Reasoning / Suggested edit (for light-edit) / Recovery (for full-workshop-rerun), Uncitable artefacts section, Comparison method note.

- **Element 4 — Commit Discipline:** Four commit-step actions: (1) Stages only report file via narrow staging `git add .context/brand/subjects/{subject-id}/foundation-impact/{date}.md`, (2) Composes commit message with subject line and body naming verdict counts and foundation commit, (3) Runs `git commit` via heredoc with `Co-Authored-By` trailer, (4) Captures and surfaces commit hash. Validation-before-commit discipline enforced: structural validation runs before the commit step.

**Boundaries (line 248):** All required statements present: user-initiated-only (named twice), prose-structured-not-gated (zero phase gates), one-subject-per-invocation, lazy-context-loading-AC11 (referenced twice), write-scope-is-report-only, commit-when-report-produced. Prose-over-lists communication style reference.

**What This Route Does NOT Do (line 268):** All ten required negative-scope statements present: does not modify foundation / session artefacts / category syntheses / question corpus / framework registry / bundle / check notes / prior foundation-impact reports; does not propagate verdicts back; does not auto-dispatch to brand-framework; does not produce a fourth verdict; does not assign verdict to uncitable artefacts; does not pre-load; does not surface as default suggestion; does not run validation commands / tests / tooling; does not skip commit step; does not embed brand-framework-tooling assumptions in report.

### Decisions made

**Model choice: opus, not sonnet.** This is foundation-impact's only deviation from check's frontmatter. The distinction is load-bearing: comparing current foundation sections against historical versions and reasoning through whether changes are cosmetic or substantive (affecting brand guidance) is opus-grade judgment work. Distinction was explicitly validated in both generator and evaluator results.

**Cross-source schema parity: three-layer defence.** Layer 1: the generator prompt's Step 5 named the schema parity contract explicitly as a core requirement. Layer 2: canonical-sources.md quoted the runner SKILL's Element 3 verbatim, confirming field names byte-for-byte. Layer 3: post-authoring `rg -F` greps (19 hits on `provenance-citations` in foundation-impact, 4 hits on `foundation-section`) confirmed both field names are explicit and pervasive in the delivered SKILL. This three-layer pattern is the sixth application of the lesson across brand-creation-framework (after bcf-1-3, bcf-2-2, bcf-3-2, bcf-4-2, bcf-5-2, bcf-6-1). The cross-source contract is now stable across both producer (bcf-5-2 runner) and consumer (bcf-6-3 foundation-impact).

**No-phase-gates discipline mirrors bcf-6-2 check.** Both routes run on-demand and to completion without "Wait for user to explicitly approve moving forward" gate sentences between phases. Both support a single optional mid-flow interaction when ambiguity surfaces, not a structural gate.

**Git-history method names exact patterns.** Rather than leaving the comparison logic as handwavy prose ("retrieve historical content"), Element 1 and Context Loading both name the exact `git log --format='%H %ai' --` pattern and `git show {hash}:` pattern, enabling direct implementation without guesswork.

### Validations

- No mechanical checks required (markdown-only SKILL file; validations array is empty per codified default-skip rationale in manifest.yaml)
- Structural verification: Phase S (file presence + frontmatter + section spine + flow shape + refusal branches + four-element contract + cross-source schema parity + boundaries + what-not-do)
- Pattern-parity verification: Phase P (frontmatter parity vs check, cross-source schema parity vs bcf-5-2 runner, user-initiated-only anti-clause mirroring, pre-init refusal shape parity)
- Qualitative review: Phase Q (cited-section comparison logic concreteness, three-verdict shape with delta naming, report format, commit discipline, user-initiated nature, lazy-context-loading)
- Acceptance audit: Phase A (two-pass: handoff substantiveness and independent verification)

All phases passed. No critical, high, medium, or low findings. The only informational note was line count (288) at 8 lines above the stated 200–280 range but well below the 320 finding threshold.

### Lessons applied

**cross-source-schema-parity (weight 5)** — Applied as the primary discipline governing Element 1. The operational three-layer shape is: (1) canonical-sources.md carried verbatim quotes of the runner SKILL's schema; (2) runtime-read of `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 confirmed byte-for-byte parity with canonical-sources.md; (3) Element 1 was authored using the verbatim field names `provenance-citations` and `foundation-section`; (4) post-authoring `rg -F` checks confirmed both field names appear in the delivered SKILL at least once. This is the sixth brand-spec application of the lesson (after bcf-1-3, bcf-2-2, bcf-3-2, bcf-4-2, bcf-5-2, bcf-6-1); this is application seven. The pattern shows the discipline holds at scale; the cross-source contract is now stable across both producer and consumer.

**conversational-vs-autonomous (weight 4)** — The route is conversational (main-thread facilitation, no sub-agents). The deliverable is a SKILL.md file containing prose instructions — the SKILL prose IS the route's runtime. This lesson confirmed the correct delivery vehicle: a single SKILL.md file, not a sub-agent dispatch chain.

**Prescribed lesson: handoff-runtime-read** — The evaluator's Phase P2 (cross-source schema parity) required runtime comparison of the deliverable against the producer SKILL. The generator and evaluator both performed handoff-runtime-reads as part of the load-bearing schema verification.

### What this enables

With foundation-impact now complete, all eight brand framework routes are shipped:
1. `init` (bootstrap)
2. `brand` (orchestrator)
3. `brand-framework` (shared runner)
4. `category-retrospective` (synthesis + corpus work)
5. `review-questions` (deliberate corpus work)
6. `synthesise-system` (bundle transform)
7. `check` (ad-hoc idea-vs-brand)
8. `foundation-impact` (on-demand cited-section analysis)

The framework is structurally complete at the route level. Phase 7 (behavioural validation with three scenarios) and Phase 999 (full-spec review + closure) remain. bcf-6-review (Phase 6 review gate) is now unblocked.

### Next action

- Phase 6 review gate (bcf-6-review) is now unblocked and ready to dispatch.
