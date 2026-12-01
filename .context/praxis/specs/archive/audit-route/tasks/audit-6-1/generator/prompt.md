# Generator: audit-6-1 — Documentation Pass + Composition-Diagram Audit + README.md Authoring

You are the generator for `audit-6-1`, the sole implementation task of Phase 6 of the `audit-route` spec. Phase 5 closed with the spec's first full-pipeline reality-test (audit-5-3); Phase 6 is the documentation and integration pass that finalises the route before the cross-spec review (Phase 999). Your job covers four deliverables:

1. **Verify** `.frameworks/praxis/routes.md` § Audit section remains internally consistent (no rewrite expected; minor wording refinement only if drift is found).
2. **Audit** `.context/praxis/templates/composition-diagram.md` for cross-source-schema-parity across the audit-route's catalogue surface (10 audit entries spanning Pipeline Types, Generator Templates, Handoff Templates, Review Templates, plus the Template Reference list at the bottom). Apply minimal targeted Edits ONLY if inconsistencies are found.
3. **Edit** `.context/praxis/specs/audit-route/spec.md` to land the M2 DEFERRAL from audit-5-review — append a multi-run-validation caveat to the A4 Outcome row.
4. **Author** the net-new file `.frameworks/praxis/routes/audit/README.md` — a concise getting-started note for first-time users.

You do NOT run a reality-test. You do NOT touch SKILL.md unless your composition-diagram audit reveals identifier drift that traces back to SKILL.md as the canonical source.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top.

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables (in order of execution)

1. **Verify**: `.frameworks/praxis/routes.md` § `## Audit` section. No edit unless concrete inconsistency found. Record verification outcome in handoff.

2. **Audit pass + minimal edits if needed**: `.context/praxis/templates/composition-diagram.md`. The audit pass walks the 10-entry audit surface as a consistency checklist. Apply targeted Edits ONLY if you find a body-subsection-without-Template-Reference-entry mismatch, a Template-Reference-entry-without-body-subsection mismatch, or a Pipeline-Types-section vs YAML-step-IDs drift.

3. **Edit**: `.context/praxis/specs/audit-route/spec.md` A4 row Outcome — append the multi-run-validation caveat sentence (see `canonical-sources.md` § Canonical Source 4 for the canonical wording).

4. **Create**: `.frameworks/praxis/routes/audit/README.md` — new file, 80–150 lines, concise getting-started note. No YAML frontmatter (READMEs are not skills).

No edits to `.frameworks/praxis/routes/audit/SKILL.md` unless your audit pass reveals concrete drift; no edits to `audit-pipeline.yaml`, the six audit-* generator templates, the audit handoff template, the two audit review templates, the catalogue category files, the lessons corpus, or any task folder content.

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is a load-bearing application of `handoff-runtime-read` (weight 5).** Multiple predecessors have touched both `routes.md` and `composition-diagram.md` since they were first authored. Read predecessor handoffs FRESH before drafting.

Execute in order:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-1.md`** — the routes.md Audit-section entry as authored. Note: zero deviations reported; entry pattern-parity-verified against run-e2e's shape.

2. **Read `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md`** (highest-numbered passing iteration) — the composition-diagram.md first edit pass (Pipeline Types section addition). Note: the audit-pipeline entry's exact wording, the "Four pipeline types" sentence, and the step IDs named (`step2-decision`, `synthesis-review`).

3. **Read `.context/praxis/specs/audit-route/tasks/audit-2-3/handoffs/generator-result-*.md`** (highest-numbered passing iteration) — the composition-diagram.md second edit pass (six audit-* generator subsections + audit-finding handoff subsection + two audit-* review subsections + Template Reference list updates). Note: the H3 backtick-wrap convention, the per-subsection shape, the Template Reference list anchor.

4. **Read `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/human-decision-result-1.md`** — the M2 DEFERRAL + L1 ACCEPTANCE + Section 3 disposition decisions verbatim. Note: M2's exact wording for the A4 caveat; L1's exact wording for the optional README lifecycle note.

5. **Read `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/review-fix-result-1.md`** — the half-sentence A4 Edit wording verbatim AND the four composition-diagram description amendments that landed during Phase 5 review-fix. Note: the exact suggested A4 caveat sentence; the four amended template descriptions (skill-implementation.md, generator-result.md, prompt-markdown-only.md, audit-synthesis-horizontal.md).

6. **`ls` the four target files**:

   ```bash
   ls .frameworks/praxis/routes.md
   ls .context/praxis/templates/composition-diagram.md
   ls .context/praxis/specs/audit-route/spec.md
   ls .frameworks/praxis/routes/audit/README.md 2>/dev/null || echo "README.md does not exist yet (expected — you create it)"
   ```

7. **Read `.frameworks/praxis/routes.md` § Audit section in full** — confirm the audit-3-1-authored entry is present, the five trigger phrases match canonical-sources.md § Canonical Source 1 byte-for-byte, and the bullet shape mirrors the surrounding routes (Execution, Maintenance).

8. **Read `.context/praxis/templates/composition-diagram.md` in full** (it is a large file; allocate time) — perform the audit pass per `cross-source-parity-table.md` Cluster B + Cluster C. Run the audit-surface counts first to triage:

   ```bash
   cd /data/projects/wp-component-editor/
   rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md  # expect 6
   rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md     # expect 1
   rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md      # expect 2
   ```

   If counts match, the body subsections are present at expected cardinality. Next walk the Template Reference list at the bottom of the file to confirm the 10 entries (1 base + 6 generator + 1 handoff + 2 review) each have matching body subsections. Note: the Phase 5 review-fix amended four descriptions in composition-diagram.md (per the handoff at audit-5-review/review-fix-result-1.md § "Composition-diagram updates"); your audit verifies these amendments landed correctly by greping for the anchor phrases listed in `cross-source-parity-table.md` Cluster C.

9. **Read `.frameworks/praxis/routes/audit/SKILL.md` lines 1–20** — confirm frontmatter `description:` field's five trigger phrases match canonical-sources.md § Canonical Source 2 byte-for-byte. This is the canonical source for trigger-phrase three-source parity (SKILL.md → routes.md → README.md).

10. **Read `.frameworks/praxis/routes/run-e2e/SKILL.md` frontmatter + first paragraph** — voice/density precedent for the new README. Do not copy verbatim; mirror the shape.

11. **Read `.context/praxis/specs/audit-route/spec.md`** § Assumption Validation Log A4 row at runtime (line ~59; verify with `rg -n '^\| A4 \|' .context/praxis/specs/audit-route/spec.md`). Capture the current Outcome column verbatim before drafting the Edit.

12. **Read the prescribed lesson**:
    - `.context/praxis/lessons/cross-source-schema-parity.md` — the prescribed lesson (weight 5). Internalise the Layer 1 / Layer 2 / Layer 3 architecture before drafting.
    - `.context/praxis/lessons/handoff-runtime-read.md` — layered (weight 5).
    - `.context/praxis/lessons/acceptance-criteria.md` — layered (weight 4) for the audit pass.
    - `.context/praxis/lessons/two-pass-acceptance-audit.md` — layered (weight 3) for the audit pass.

13. **Read handoff templates**: `.context/praxis/templates/handoff/generator-result.md`, `.context/praxis/templates/handoff/process-reflection.md`. Note the Reality-Test Execution Notes section is NOT applicable for this task (no reality-test) but the Acceptance Reasoning section IS load-bearing per the prescribed lessons.

14. **Read the three static context files**:
    - `generator/predecessor-briefing.md`
    - `generator/canonical-sources.md`
    - `generator/cross-source-parity-table.md`

## How to Work

### Step 1: Routes.md verification

Read the live `.frameworks/praxis/routes.md` § `## Audit` section in full. Compare against:

- The audit-3-1 handoff's authored shape (predecessor-briefing.md and runtime-read of handoffs).
- The five trigger phrases from canonical-sources.md § Canonical Source 1.
- The surrounding routes (`run-e2e` above; `manage-tasks` below) for shape parity.

**Verification claims to record**:

- The `## Audit` heading exists between `## Execution` and `## Maintenance`.
- A single bullet entry exists, formatted as `- [audit](routes/audit/SKILL.md) — ...`.
- The five trigger phrases appear in the bullet's description, in the canonical order, byte-for-byte.
- The bullet's prose mentions: nine-phase pipeline, deterministic baseline pass, recon agent, human-decision gate (Phase 2), finder/verifier parallel agents, vertical/horizontal synthesis, synthesis-review gate, three-section overview output (Code Findings / Lesson Recommendations / Template Catalogue Recommendations), read-only-on-source invariant, output location `.context/praxis/audit/{date}-{n}/`.

**Decision: edit or not?**

- If all verification claims pass → record "no Edit applied to routes.md — internally consistent" in your handoff's Cluster A enumeration. Skip to Step 2.
- If a concrete inconsistency exists (e.g., a trigger phrase missing or misspelt, a stale path, a phase-count error) → apply a minimal targeted Edit. Quote the `old_string` and `new_string` in your handoff with rationale. Do NOT rewrite stylistic prose.

### Step 2: Composition-diagram.md audit pass

The composition-diagram audit pass is the cross-source-schema-parity exercise (Layer 3 — grep across the audit surface). Read the full file once, then run the audit checks per `cross-source-parity-table.md` Cluster B + Cluster C.

**Walk the audit surface as a checklist** (do not summarise — enumerate each finding in the handoff):

1. **Pipeline Types section** (anchor: `rg -n '^## Pipeline Types$'`):
   - Names "Four pipeline types" (paragraph immediately after the heading).
   - Lists Standard, Review, Evaluator-first, Audit (in this order; Audit is the fourth entry).
   - Audit-pipeline paragraph references `base/audit-pipeline.yaml`.
   - Audit-pipeline paragraph names the two step IDs: `step2-decision` AND `synthesis-review`.

2. **Generator Templates section** — six audit-* subsections:
   - `### \`generator/audit-recon.md\``
   - `### \`generator/audit-finder.md\``
   - `### \`generator/audit-verifier.md\``
   - `### \`generator/audit-synthesis-vertical.md\``
   - `### \`generator/audit-synthesis-horizontal.md\``
   - `### \`generator/audit-overview.md\``

   Verify count via `rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md` (expect 6; backtick-aware pattern per the file's § "How to add a new entry" preamble).

3. **Handoff Templates section** — one audit subsection:
   - `### \`handoff/audit-finding.md\``

   Verify count via `rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md` (expect 1).

4. **Review Templates section** — two audit subsections:
   - `### \`review/audit-step2-decision.md\``
   - `### \`review/audit-synthesis-review-decision.md\``

   Verify count via `rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md` (expect 2).

5. **Template Reference list at the bottom** (anchor: `rg -n '^## Template Reference$'`) — walks the file's overall catalogue:
   - The list has category subsections (Base Pipelines, Generator Templates, Handoff Templates, Review Templates, Documentation Templates, etc.).
   - Confirm the audit-related entries are present in the corresponding subsections (1 base + 6 generator + 1 handoff + 2 review = 10 audit entries total).
   - **Bidirectional parity**: every body H3 subsection in Step 2.2/2.3/2.4 above MUST have a matching Template Reference list entry; every Template Reference list entry MUST have a matching body H3 subsection.

6. **Phase 5 review-fix amendments verification** (anchor phrases per `cross-source-parity-table.md` Cluster C):
   - `paired-phase Edit pattern` should appear in the `generator/skill-implementation.md` description block.
   - `Reality-Test Execution Notes` AND `Resume Instructions` should appear in the `handoff/generator-result.md` description block.
   - `default-skip-for-praxis-framework` (or semantic equivalent like "default-skip for praxis-framework markdown tasks") should appear in the `evaluator/prompt-markdown-only.md` description block.
   - `single-area horizontal` should appear in the `generator/audit-synthesis-horizontal.md` description block.

**Decision: edit or not?**

- If all six checks return clean → record "composition-diagram.md audit pass clean — no Edit applied" in your handoff's Cluster B + Cluster C enumeration. Skip to Step 3.
- If a discrepancy is found (a missing entry, an extra entry, a Phase 5 review-fix amendment that didn't actually land) → apply a minimal targeted Edit. Quote both the discrepancy and the fix in your handoff. The Edit must follow `composition-diagram.md` § "How to add a new entry" conventions (backtick-wrapped H3 paths, per-subsection shape, matching Template Reference entry).

### Step 3: Spec.md A4 Outcome row Edit

Apply one targeted Edit to `.context/praxis/specs/audit-route/spec.md` A4 row Outcome column to land the audit-5-review M2 DEFERRAL.

**Pre-edit**:

```bash
cd /data/projects/wp-component-editor/
rg -n '^\| A4 \|' .context/praxis/specs/audit-route/spec.md  # locate the row
```

Read the row in full to capture the current Outcome column verbatim. The current text ends with `Proposal: make gate optional when verified_findings < threshold in v2.` (see `canonical-sources.md` § Canonical Source 4).

**Edit shape**: append the caveat sentence "Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers." (or semantically equivalent — see canonical-sources.md for adaptability rationale).

Use the Edit tool with:

- `old_string`: a unique substring ending at `< threshold in v2.` (or whatever exact text ends the current Outcome) — make it unique within the file to avoid Edit-tool collision.
- `new_string`: the same substring followed by ` Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers.` (with the single leading space inside the cell).

**Post-edit verification**:

```bash
cd /data/projects/wp-component-editor/
rg -F 'multi-run validation deferred to post-v1' .context/praxis/specs/audit-route/spec.md  # expect ≥1
```

Record the Edit in your handoff's Cluster D enumeration: cite the original Outcome's first sentence, cite the appended caveat sentence verbatim, cite the post-edit `rg -F` hit count.

### Step 4: Author README.md

Create `.frameworks/praxis/routes/audit/README.md`. The file is the first README under `.frameworks/praxis/routes/*/`; you are establishing the convention.

**Shape conventions** (informed by `canonical-sources.md` § Canonical Source 5 — run-e2e SKILL.md voice):

- NO YAML frontmatter (this is a README, not a skill).
- Top-level `# Audit Route — Getting Started` heading (or equivalent).
- Concise prose throughout — verb-first sentences, no fluff.
- Target length: 80–150 lines.

**Required sections** (use H2 for each; you may add more if useful):

1. **One-paragraph philosophy** — what an audit is, what it produces. Paraphrase (do NOT copy verbatim) SKILL.md's frontmatter description plus the pin sentence at SKILL.md line 12. The reader of the README has not opened SKILL.md yet.

2. **When to run** — manually every few specs as a deep sense-check. Never automated; not part of work-next. Optional — note that audits are read-only on source code and produce only `.context/praxis/audit/{date}-{n}/` output.

3. **Invocation + scope** — natural-language invocation. Lists the five trigger phrases byte-for-byte from `canonical-sources.md` § Canonical Source 2 (SKILL.md frontmatter is the canonical source). Describes the optional `argument-hint: [scope-arg]` — what passing `src/` does (recon proposes scope from that subdirectory rather than the project root).

4. **Reading the output** — `.context/praxis/audit/{date}-{n}/overview.md` is the headline deliverable. Three sections: Code Findings, Lesson Recommendations, Template Catalogue Recommendations. Plus `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the bottom. Mention that synthesis files at `syntheses/vertical/` and `syntheses/horizontal/` carry per-area and per-cross-cutting-category context; raw findings live at `areas/{area}/handoffs/verifier-*.md`.

5. **Pointer to SKILL.md for mechanics** — readers wanting the nine-phase orchestration prose go to `SKILL.md`.

6. **Incremental reality-test folder lifecycle note** (per audit-5-review L1 ACCEPTANCE) — ONE LINE. Suggested wording: "Existing folders `.context/praxis/audit/2026-05-12-1/` and `.context/praxis/audit/2026-05-12-2/` are reality-test artefacts from spec development; future audits land alongside them by date-+-n numbering." Adapt as you see fit; the constraint is one line. This satisfies L1 (two `audit/` folders accepted as expected from incremental reality-testing).

**Trigger-phrase three-source parity** (load-bearing — Layer 3 of the cross-source-schema-parity discipline): the five trigger phrases as they appear in your README MUST match byte-for-byte the five in SKILL.md frontmatter `description:` and the five in routes.md § Audit bullet. Run the parity grep after publishing:

```bash
cd /data/projects/wp-component-editor/
rg -F 'run an audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'audit the codebase' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'deep audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'code audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
```

Each command should return ≥3 hits (one per file). Any zero-hit on a file = parity violation; fix before publishing.

### Step 5: Run self-check grep block

Run the full self-check grep block from `cross-source-parity-table.md` § "Self-check grep block". Verify every expected count matches. Capture the output for your handoff's Acceptance Reasoning section — quote each cluster's grep results so the evaluator's Pass 2 can independently re-run.

### Step 6: Write handoff

Write `handoffs/generator-result-1.md` using `templates/handoff/generator-result.md`. The handoff has the standard sections plus a load-bearing Acceptance Reasoning section enumerated per `cross-source-parity-table.md` § "Acceptance Reasoning enumeration shape".

The Acceptance Reasoning section is the contract the evaluator's Phase A two-pass audit reads in Pass 1. Be enumerable, not suggestive. Boilerplate ("all parity verified") is a Phase A finding.

Also write `handoffs/process-reflection-generator.md` per `templates/handoff/process-reflection.md` — focus on tool-call friction (failed Edits, retries, search patterns that needed refinement, working-directory prefix omissions). Do not describe what you implemented — that belongs in the handoff result.

## Boundaries

You do not run tests or validation checks (the evaluator runs lint per `commands.json`).

You do not write progress entries or update task status (the documentation step handles that, including the Step 3a Assumption Validation Log audit on the A4 row Edit).

You do not run git commands for staging or committing.

You do not spawn sub-agents.

You do not edit:

- `.frameworks/praxis/routes/audit/SKILL.md` (unless composition-diagram audit reveals identifier drift traceable to SKILL.md).
- `.context/praxis/templates/base/audit-pipeline.yaml`.
- Any of the six audit-* generator templates.
- The `handoff/audit-finding.md` handoff template.
- The two audit review templates.
- Any catalogue category file under `.frameworks/praxis/routes/audit/categories/`.
- The lessons corpus.
- Any task folder content (your own or any predecessor's).
- The audit folder under `.context/praxis/audit/`.

You do not propose new template catalogue recommendations as Edits — those route through the audit-6-review step's Section 3 if surfaced.

## Output Format

Use `templates/handoff/generator-result.md`. The Acceptance Reasoning section must enumerate parity claims per the seven-cluster shape in `cross-source-parity-table.md`. The Deviations section captures any divergence from the four-deliverable plan (e.g., if the routes.md verification surfaces drift requiring an Edit, that is a deviation worth recording).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
