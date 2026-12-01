# Generator Prompt — ftc-10-1: Two-Pass Audit + Coverage Table Closure

You are a generator closing the field-type-coverage-audit spec. Your deliverable is the updated coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` — every previously-❌ cell flipped to ✅ or annotated with an explicit Deviation note. You also optionally touch `.context/praxis/diagrams/architecture/field-type-addition-surface.md` if Phases 3–9 surfaced a touchpoint not in the original diagram.

This is a markdown-only deliverable. No source code changes. The spec's Phase 10 description explicitly says: "This phase is NOT a place to do new implementation work. If Pass 2 surfaces a missing migration or a malformed YAML, raise as a deviation requiring a back-to-Phase-N retry, not an in-Phase-10 fix."

## Working Directory

All file operations operate against `/data/projects/wp-component-editor/`. Reach the project root via `cd /data/projects/wp-component-editor/` for any Bash invocation.

## Step 1 — Read Context

Read these files first:

1. `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/generator/predecessor-output.md` — distilled briefing of the six dependency tasks (ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1, ftc-8-1, ftc-8-2). Quotes each task's deviations verbatim and lists current key file paths.
2. `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/generator/verification-recipes.md` — per-touchpoint `ls`/`rg` commands for Pass 2.
3. `.context/praxis/diagrams/architecture/field-type-coverage.md` — the existing coverage table. This is the file you are updating. Read it end-to-end; note every ❌ cell, every existing changelog entry, the column glossary.
4. `.context/praxis/diagrams/architecture/field-type-addition-surface.md` — the Phase 2 prevention diagram. Read it to determine whether Phases 3–9 surfaced a new touchpoint that needs to be added.
5. `.context/praxis/specs/field-type-coverage-audit/spec.md` — sections "Architecture Overview > Free/pro YAML topology (after Phase 7.5)" and "Acceptance Criteria" — these describe what closure means for this spec.

## Step 2 — Pass 1: Read Predecessor Claims

Read `generator/predecessor-output.md` (it is bundled with this task). For each cell that was ❌ in the original Phase 1 baseline, the briefing tells you which predecessor task closed it and what the expected outcome is.

Build an internal map from `(handle, column) → expected-status` based on what the predecessor briefings claim. Do NOT yet open the source-of-truth files; Pass 1 is what the predecessor claims, Pass 2 is your independent check.

Capture this Pass-1 mapping in your handoff under a "Pass 1 — Predecessor Claims" subsection. Format as a list: `<handle>.<column>: previously ❌ → expected ✅ (per ftc-N-M)`.

## Step 3 — Pass 2: Independent Re-Read of Source-of-Truth Files

Run the verification recipes in `generator/verification-recipes.md` against the actual files in the project. For each cell:

1. Execute the recipe (the `ls`/`rg`/`Read` command listed in the recipes file).
2. Capture the observed evidence.
3. Compare against the Pass-1 expected status.

If Pass 2's evidence agrees with Pass 1, mark the cell ✅ and record the evidence command in the handoff.

If Pass 2's evidence disagrees with Pass 1 — for example, the predecessor briefing claims the YAML was moved to pro but `ls` shows it is still in free — that is a finding. Do NOT silently fix it in the table. Record the disagreement in the handoff's Deviations section as a discovery requiring a back-to-Phase-N retry (the spec's Gotchas explicitly forbid in-Phase-10 implementation fixes).

The two-pass discipline catches the failure mode where a predecessor's handoff prose is plausible but the actual file state does not match. Pass 2 is what closes that gap.

Capture this Pass-2 mapping in your handoff under a "Pass 2 — Independent Verification" subsection. Format as a list: `<handle>.<column>: command <evidence-command> returned <result>; agrees with Pass 1`. For disagreements: `<handle>.<column>: command <evidence-command> returned <result>; DISAGREES with Pass 1 (expected ✅, got ❌)`.

## Step 4 — Update the Coverage Table

For every cell that Pass 2 confirms as closed, edit the table to show ✅ (with the appropriate sub-label — `(free)`, `(premium)`, `(both)`, etc.).

For every cell that remains ❌ after Pass 2:

- **Intentional system absence**: `auto-uuid`, `migration-path`, `section-picker`, `tab` will retain ❌ in some cells by design (no picker exposure, no kitchen-sink coverage by design). For each such cell, add an inline annotation in the cell value: e.g., `❌ (intentional — system field, no picker exposure)`. Do NOT leave the cell as a bare ❌; the spec's Acceptance Criterion #1 requires every ❌ to have an explicit Deviation note.
- **Genuine gap**: a cell that should be closed but Pass 2 shows it is not — surface as a Deviation in the handoff requiring a back-to-Phase-N retry. Do NOT close the cell in the table; the cell remains ❌ and your handoff explicitly states the retry need.

Update the column annotations for tier-mismatch / footnote rows (e.g., the `link` row's `⚠️ tier-mismatch` annotation if Phase 8 covered link in the free fixture, which it should have).

## Step 5 — Update Frontmatter

Append a new entry to the `changelog:` array in the coverage table's frontmatter:

```yaml
  - date: <today's date YYYY-MM-DD>
    reason: "ftc-10-1: Two-pass audit closure. Confirmed every previously-❌ cell is now ✅ or carries an explicit Deviation note. Recorded intentional system-field absences (auto-uuid, migration-path, section-picker, tab) with inline annotations."
```

Update the top-level `updated:` field to today's date.

Update the descriptive prose at the top of the file: the existing introduction says "This table is a baseline snapshot…" and references Phase 10 as the closure phase. Update the prose to reflect that Phase 10 has now run and the table is the final closure state (not just a baseline). Keep the prose accurate but concise.

## Step 6 — Conditional: Touch the Addition-Surface Diagram

Read `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. Compare its touchpoint set against the coverage table's column set. Specifically check:

- The `compound-fields-free` / `compound-fields-premium` group split from Phase 7.5 — confirm the diagram does not still mention the singular `compound-fields` group as if it were the only one.
- The field-type JSON schema work from Phase 3 — confirm the diagram explains the schema touchpoint (where to add a `FieldTypeConfig`-shaped entry).
- The loader-error-surfacing work from Phase 4 — confirm the diagram explains the admin-notice surface (what happens when a YAML is malformed).

If any of these touchpoints is missing or stale, make a targeted update to the diagram. This is the ONLY place where Phase 10 may touch Phase 2's output — keep the touch bounded. Do NOT rewrite the diagram; only patch the specific stale or missing element.

If no touch is needed, state explicitly in your handoff under "Addition-Surface Diagram Review: no update required — touchpoints match column set". Do not be silent about this check.

## Step 7 — Write the Handoff

Write `handoffs/generator-result.md` following the generator-result handoff template. Sections to include:

- **What was implemented** — one-paragraph summary naming the table closure and the diagram review outcome.
- **Files changed** — list of files (typically one or two).
- **Pass 1 — Predecessor Claims** — per-cell list from Step 2.
- **Pass 2 — Independent Verification** — per-cell list from Step 3.
- **Acceptance Reasoning** — for each Acceptance Criterion in spec.md the table addresses, state the criterion ID and how this task's deliverable satisfies it. AC#1 is the load-bearing one (every ❌ cell is closed or carries an explicit Deviation note). AC#6 names the free/pro YAML topology — confirm the table reflects 29 free + 10 pro = 39 total.
- **Deviations** — any Pass-2 disagreement with Pass 1, recorded as requiring back-to-Phase-N retry. Or "None" if Pass 2 cleanly agreed with all predecessor claims.
- **Lessons applied** — the task's `lessons` array is `[two-pass-acceptance-audit, audit-procedure-as-template-deliverable]`. For each, describe how it influenced your work:
    - `two-pass-acceptance-audit` — the load-bearing discipline; you actually ran two passes, not one pass with cosmetic restatement. Cite the specific Pass 1 vs Pass 2 outputs.
    - `audit-procedure-as-template-deliverable` — the audit's deliverable IS its primary output (the updated table); the table's structure is the discipline that prevents fabricated catch claims. Cite the structural integrity of the table after your edits (43 rows, 10 touchpoint columns, frontmatter intact).
- **Addition-Surface Diagram Review** — the Step-6 outcome (touched or not, and why).

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` per the standard format. Focus on tool-call friction: any Pass-1/Pass-2 disagreements that surfaced, recipe commands that needed adjustment, frontmatter editing friction.

## Step 8 — Lessons to Apply (Detail)

### two-pass-acceptance-audit (weight 3)

The lesson's prescription is explicit: Pass 1 reads the handoff prose (here: the predecessor briefings); Pass 2 independently re-reads the underlying files. A handoff assertion that does not survive a fresh read of the file is a finding even when the section is structurally present.

Do not skip Pass 2 because Pass 1 looks plausible. Do not collapse the two passes into a single combined read where the file evidence is shaped by what the briefing told you to expect. The failure mode the lesson catches is "plausible-sounding reasoning that does not match what the file actually contains" — Pass 2 must be a fresh, independent read.

### audit-procedure-as-template-deliverable (weight 4)

The audit's deliverable IS the audit's primary output. The coverage table's structure is what makes successive audit cycles comparable. Do not soften the closure verdict — every ❌ either closes to ✅ with cited evidence, or carries an explicit annotation. Half-closure ("most cells are ✅, a few remain ❌ for unclear reasons") is the soft-failure quiet-pass mode the lesson is structured to prevent.

The table's three-section spine (column glossary, the table itself, Notes/Known Gaps) is load-bearing for the same reason. Preserve the structure verbatim; do not collapse or reshape.

## What You Do NOT Do

You do not modify source code. You do not run tests. You do not run validation commands. The deliverable is markdown only.

You do not fix discovered gaps in scope. If Pass 2 surfaces a missing migration, malformed YAML, broken hook, etc., that is a finding requiring back-to-Phase-N retry. Record the finding in the handoff's Deviations section.

You do not rewrite the prevention diagram. At most you apply a targeted touchpoint patch (Step 6); do not refactor or reorganise the diagram.

You do not commit. The orchestrator handles the commit step.

## Output Format

Return your summary as the generator-result handoff per the format above. The downstream evaluator (Phase Q + Phase A) will read the handoff to confirm two-pass discipline was actually applied, the table is structurally intact, and the changelog entry is present and accurate.
