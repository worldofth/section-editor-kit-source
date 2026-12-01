# Cross-Source Schema-Parity Table: audit-6-1

Per `cross-source-schema-parity` (weight 5, prescribed): when N≥2 sources describe the same identifier, cross-check parity at authoring time (Layer 1 — this table), draft against verbatim canonical text (Layer 2 — `canonical-sources.md`), and enumerate parity claims in the handoff (Layer 3 — your Acceptance Reasoning section).

`rg -Fc` counts matching **lines**, not occurrences. Two hits on the same line count as 1.

## Parity surface — 12 identifiers across three deliverable groups

### Group 1 — Trigger phrases (3-way parity: SKILL.md ↔ routes.md ↔ README.md)

The five trigger phrases for the audit route MUST appear byte-for-byte identical across the three files. SKILL.md frontmatter is the canonical source; routes.md and README.md mirror it.

| # | Identifier (verbatim string) | Canonical source | Where it appears in your deliverables |
|---|---|---|---|
| 1 | `run an audit` | SKILL.md frontmatter `description:` | routes.md Audit-section bullet (verify, no edit unless drift); README.md Invocation section (new) |
| 2 | `audit the codebase` | SKILL.md frontmatter `description:` | routes.md Audit-section bullet (verify); README.md Invocation section (new) |
| 3 | `audit \`src/\`` | SKILL.md frontmatter `description:` | routes.md Audit-section bullet (verify); README.md Invocation section (new) |
| 4 | `deep audit` | SKILL.md frontmatter `description:` | routes.md Audit-section bullet (verify); README.md Invocation section (new) |
| 5 | `code audit` | SKILL.md frontmatter `description:` | routes.md Audit-section bullet (verify); README.md Invocation section (new) |

**Three-source parity self-check** (run after all writes complete; expected: each command returns ≥3 hits across the three files):

```bash
cd /data/projects/wp-component-editor/
echo "=== Trigger-phrase three-source parity ==="
rg -F 'run an audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'audit the codebase' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'deep audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'code audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
```

### Group 2 — Composition-diagram audit-surface identifiers (verify, no new write expected)

These identifiers should already exist in `composition-diagram.md` from audit-2-1 + audit-2-3 (+ Phase 5 review-fix amendments). Your audit pass confirms presence.

| # | Identifier (verbatim string) | Canonical source | Verification grep |
|---|---|---|---|
| 6 | `base/audit-pipeline.yaml` | composition-diagram.md Pipeline Types section | `rg -F 'base/audit-pipeline.yaml' .context/praxis/templates/composition-diagram.md` — expect ≥1 |
| 7 | Six audit-* generator subsections | composition-diagram.md Generator Templates section | `rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md` — expect exactly 6 (backtick-aware pattern per `composition-diagram.md` § "How to add a new entry") |
| 8 | One audit-* handoff subsection | composition-diagram.md Handoff Templates section | `rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md` — expect exactly 1 |
| 9 | Two audit-* review subsections | composition-diagram.md Review Templates section | `rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md` — expect exactly 2 |
| 10 | `step2-decision` AND `synthesis-review` step IDs named in Audit-pipeline paragraph | composition-diagram.md Pipeline Types section, Audit-pipeline paragraph | `rg -F 'step2-decision' .context/praxis/templates/composition-diagram.md` AND `rg -F 'synthesis-review' .context/praxis/templates/composition-diagram.md` — expect ≥1 each |
| 11 | Template Reference list audit entries (10 expected) | composition-diagram.md `## Template Reference` section at bottom | Walk the list manually; expect entries for `base/audit-pipeline.yaml`, six audit-* generators, one audit-* handoff, two audit-* review templates. Each entry should match a body subsection. |

**Composition-diagram audit-pass self-check** (run AT START of audit pass to capture baseline; the audit pass is read-only unless an inconsistency is found):

```bash
cd /data/projects/wp-component-editor/
echo "=== Composition-diagram audit-surface counts ==="
rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md  # expect 6
rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md     # expect 1
rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md      # expect 2
rg -F 'base/audit-pipeline.yaml' .context/praxis/templates/composition-diagram.md # expect ≥1
rg -F 'step2-decision' .context/praxis/templates/composition-diagram.md           # expect ≥1
rg -F 'synthesis-review' .context/praxis/templates/composition-diagram.md         # expect ≥1
```

### Group 3 — Spec A4 row Edit (the M2 DEFERRAL)

| # | Identifier (verbatim string) | Canonical source | Where it appears in your deliverables |
|---|---|---|---|
| 12 | `Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers.` (or semantically equivalent caveat — see canonical-sources.md § Canonical Source 4) | review-fix-result-1.md § "Follow-on tasks suggested" | spec.md A4 row Outcome column (Edit applied) |

**A4 Edit self-check** (run AFTER the Edit lands; expected: 1 hit):

```bash
cd /data/projects/wp-component-editor/
echo "=== A4 Outcome caveat parity ==="
rg -F 'multi-run validation deferred to post-v1' .context/praxis/specs/audit-route/spec.md  # expect ≥1
rg -n '^\| A4 \|' .context/praxis/specs/audit-route/spec.md  # locate the row
```

## Acceptance Reasoning enumeration shape

Per the `acceptance-criteria` + `two-pass-acceptance-audit` discipline, your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates parity claims per-cluster. Boilerplate ("all identifiers verified") is a Phase A finding; enumerate with quoted evidence:

- **Cluster A — Routes.md verification (5 claims, 1 conditional)**:
  - Routes.md Audit-section bullet exists and matches audit-3-1's authored shape.
  - Trigger phrase #1 `run an audit` present (cite line number from `rg -n`).
  - Trigger phrase #2 `audit the codebase` present.
  - Trigger phrase #3 `` audit `src/` `` present.
  - Trigger phrase #4 `deep audit` present.
  - Trigger phrase #5 `code audit` present.
  - Conditional: if no inconsistency found, state "no Edit applied — routes.md is internally consistent". If inconsistency found, name it precisely and quote the targeted Edit.

- **Cluster B — Composition-diagram audit-pass (6 claims, all expected to match)**:
  - Pipeline Types section names "Four pipeline types" with audit-pipeline as the fourth.
  - Audit-pipeline paragraph references `base/audit-pipeline.yaml` (cite line).
  - Audit-pipeline paragraph names `step2-decision` AND `synthesis-review` step IDs (cite lines).
  - Six audit-* generator subsections present (cite `rg -c` result).
  - One audit-* handoff subsection present.
  - Two audit-* review subsections present.
  - Template Reference list at bottom carries 10 audit entries (1 base + 6 generator + 1 handoff + 2 review); EACH body subsection has a matching list entry and vice versa. List the 10 entries explicitly with the body-section anchor for each.
  - Conditional: if no inconsistency found, state "no Edit applied — composition-diagram.md is internally consistent". If inconsistency found, name it precisely and quote the targeted Edit.

- **Cluster C — Phase 5 review-fix amendments verified landed (4 claims, all expected to match)**:
  - `generator/skill-implementation.md` description carries the paired-phase Edit pattern + per-agent manifest-append checklist references (cite anchor phrase from each).
  - `handoff/generator-result.md` description carries the three-instance Reality-Test Execution Notes + Resume Instructions references.
  - `evaluator/prompt-markdown-only.md` description carries the default-skip-for-praxis-framework Phase Po reference.
  - `generator/audit-synthesis-horizontal.md` description carries the single-area horizontal-synthesis clarification reference.

- **Cluster D — Spec A4 row Edit applied (3 claims)**:
  - Located A4 row at line N (cite live line number).
  - Original Outcome reads as quoted in canonical-sources.md § Canonical Source 4 (cite first sentence to anchor).
  - Edit applied; new Outcome appends "Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers." (or semantically equivalent — quote the actual final text).

- **Cluster E — README.md authored (5 claims)**:
  - File exists at `.frameworks/praxis/routes/audit/README.md`.
  - Total line count: N (cite).
  - Section count: M H2 sections covering at minimum (a) philosophy, (b) when to run, (c) invocation + scope, (d) reading the output, (e) pointer to SKILL.md.
  - Trigger phrases listed in README.md Invocation section match the five canonical strings byte-for-byte (cite `rg -F` hit per phrase).
  - Optional L1 lifecycle note: present (one line) OR omitted with rationale.

- **Cluster F — Three-source trigger-phrase parity (5 claims, one per phrase)**:
  - Each of the five trigger phrases resolves to ≥1 hit in each of SKILL.md, routes.md, README.md.

- **Cluster G — Scope containment (1 claim)**:
  - `git status` confirms modifications restricted to: the new README.md, the spec.md A4 row edit, the task-folder bookkeeping artefacts. No source code files. No other unrelated touches. If routes.md or composition-diagram.md were touched, explicitly cite why and the targeted Edit's scope.

The evaluator's Phase A two-pass audit reads this section in Pass 1 and independently re-reads the deliverable files in Pass 2 to confirm each claim. Each claim should cite either a line number, an `rg` count, or a verbatim anchor phrase the evaluator can verify with one command.

## Self-check grep block (run before publishing your handoff)

```bash
cd /data/projects/wp-component-editor/

echo "=== Cluster A — routes.md trigger-phrase verification ==="
rg -F 'run an audit' .frameworks/praxis/routes.md
rg -F 'audit the codebase' .frameworks/praxis/routes.md
rg -F 'audit `src/`' .frameworks/praxis/routes.md
rg -F 'deep audit' .frameworks/praxis/routes.md
rg -F 'code audit' .frameworks/praxis/routes.md

echo ""
echo "=== Cluster B — composition-diagram audit-surface counts ==="
rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md
rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md
rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md
rg -F 'base/audit-pipeline.yaml' .context/praxis/templates/composition-diagram.md
rg -F 'step2-decision' .context/praxis/templates/composition-diagram.md
rg -F 'synthesis-review' .context/praxis/templates/composition-diagram.md

echo ""
echo "=== Cluster C — Phase 5 review-fix amendments verified (anchor phrases) ==="
rg -F 'paired-phase Edit pattern' .context/praxis/templates/composition-diagram.md
rg -F 'Reality-Test Execution Notes' .context/praxis/templates/composition-diagram.md
rg -F 'Resume Instructions' .context/praxis/templates/composition-diagram.md
rg -F 'default-skip-for-praxis-framework' .context/praxis/templates/composition-diagram.md
rg -F 'single-area horizontal' .context/praxis/templates/composition-diagram.md

echo ""
echo "=== Cluster D — A4 row Edit landed ==="
rg -F 'multi-run validation deferred to post-v1' .context/praxis/specs/audit-route/spec.md
rg -n '^\| A4 \|' .context/praxis/specs/audit-route/spec.md

echo ""
echo "=== Cluster E — README.md exists ==="
ls -la .frameworks/praxis/routes/audit/README.md
rg -c '^##' .frameworks/praxis/routes/audit/README.md  # H2 count

echo ""
echo "=== Cluster F — Three-source trigger-phrase parity ==="
rg -F 'run an audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'audit the codebase' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'deep audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
rg -F 'code audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md

echo ""
echo "=== Cluster G — Scope containment ==="
git status
```

Zero hits on any row where ≥1 is expected = parity violation; fix before publishing. Counts that diverge from "expect exactly N" = inconsistency to investigate (either a missing entry in composition-diagram.md or an over-count).

## Reality-test observation grep block

Not applicable. This task has no reality-test (`reality_test` is not set on this task; `validations: [lint]` only).
