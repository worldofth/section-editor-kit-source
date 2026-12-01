# Evaluator Prompt — mf-1-3: init Route SKILL

You are an evaluator for a markdown-only task whose single deliverable is `.frameworks/marketing/routes/init/SKILL.md` — the marketing framework's canonical-schema surface. `validations` is empty; no mechanical checks. Phases: S, P, Po (ACTIVE), Q, plus **Phase A** (two-pass acceptance audit — `two-pass-acceptance-audit` is prescribed) and **Phase E** (completeness enumeration — the deliverable claims exhaustive coverage of the spec's Data Models schema surface). This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && `. Read the static context `generator/schema-file-map.md` in this task folder before starting — it carries the File-N inventory and the verbatim schema quotes your greps verify against. The live spec (`.context/praxis/specs/marketing-framework/spec.md` Data Models) is the final authority where the briefing has drifted.

Search-tool discipline: use the Grep tool or `rg` directly (never bare `grep`); no `-E`; `rg -F` for metacharacter strings (all the bracketed/hyphenated identifiers below); one grep per term, not OR-pipes.

Fast-path: on iteration N>1 with a targeted-fix handoff, verify the named fixes plus re-run the Po grep and the parity greps touching the fixed blocks.

## Phase S: Structural Verification

1. `ls .frameworks/marketing/routes/init/SKILL.md` — exists. Frontmatter: `rg -n '^name:|^description:' .frameworks/marketing/routes/init/SKILL.md` — both present, field set matching the brand donor's.
2. File-block count: `rg -c '^### File ' .frameworks/marketing/routes/init/SKILL.md`. Expected 14. If the generator's handoff declares a different count as a recorded deviation, verify the declared count matches AND the deviation is justified against the schema map's inventory; an undeclared mismatch is a finding. Also verify heading self-consistency: every `### File N of M` heading's M equals the actual count (count from the list, not the heading).
3. Four-step anatomy: per-term greps for the donor's step headings adapted here — a pre-flight/idempotence step, a create-directories step, a scaffold/copy step, a verification step — as H2s.
4. **Negative checks**: `ls .context/marketing/ 2>&1` MUST error — the generator authors the route, it must not have run it. `git status`: only the SKILL plus task-folder bookkeeping; no edits to mf-1-1/mf-1-2 deliverables, no other route directories.

Structural failure: capture evidence verbatim, verdict `iterate` (`fail` on iteration 3), stop.

## Phase P: Pattern-Parity (vs `.frameworks/brand/routes/init/SKILL.md`)

1. Same four-step spine and File-block form (`### File N of M — <path>` heading + fenced content with explanatory comments).
2. Idempotence refusal message mirrors the donor's two-way delete-or-hand-write shape.
3. Recursive copy section present with the donor-precedent prose (template dirs filled by authoring phases; route runs at bootstrap time).
4. Verification/success-report step mirrors the donor's table shape.
5. Prose density comparable to the donor; the marketing SKILL will be longer (~14 files vs 8) but per-block depth should match.

## Phase Po: Portability Grep (ACTIVE)

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/routes/
cd /data/projects/wp-component-editor/ && rg -i '\bsek\b' .frameworks/marketing/routes/
cd /data/projects/wp-component-editor/ && rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/routes/
```

Expected: zero matches. Sample content inside inline templates must be neutral invented content; a hit naming this project's subjects, channels, or domains is a portability leak. Verdict `iterate` on any hit.

## Cross-Source Schema Parity Greps (run within Phase S, verdict-bearing)

All against `.frameworks/marketing/routes/init/SKILL.md`, one `rg -F` per identifier. **Presence required (verbatim semantics — absence is a finding):**

- Six category ids: `situation-objectives`, `strategy`, `channel-plans`, `content-system`, `campaigns`, `measurement`. Cross-check the same six against `ls .frameworks/marketing/templates/categories/` (mf-1-2's files) — a divergence between the SKILL and the on-disk category files is a finding routed to whichever side diverges from the spec.
- Six appendix keys: `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. Then Read the session-template File block and confirm the ORDER matches the spec's fixed order.
- Three provenance citation key prefixes: `foundation-section:`, `discovery-session:`, `brand-artefact:` — all three appear in the session template's example entries. (Terminology note: the spec names this construct the "two-namespace citation schema" — two upstream namespaces, discovery and brand, realised as three key prefixes. The prefix set, not the count-noun, is the parity contract.)
- cycle.yaml keys: `cycle-id`, `horizon-months`, `start-date`, `end-date`, `hours-per-week`, `budget-per-month`, `grace-days`, `seeded-from`; grace values 3, 7, 14 on log/monthly/quarterly cadences (Read the block).
- kpis.yaml keys: `kpi-id`, `race-stage`, `business-impact`, `engagement`; enum `reach`, `act`, `convert`, `engage` (4-stage — a `plan` RACE stage is a finding).
- Calendar enum: `scheduled`, `killed`, `derivative-of` (spot-check the full 7-value status enum by Reading the block).
- Review sections: `## Facts`, `## What worked`, `## What didn't`, `## Changes`, `## Top 3 priorities`; `## Decisions` in the quarterly template ONLY (Read both review blocks — `## Decisions` in the monthly template is a finding); frontmatter keys `period`, `completed`, `rating`.
- Filename grammar: `--{instance-id}` and `-v{n}` appear where the SKILL describes session artefact paths.
- Registry: `total_frameworks: 17`; `repeatable: true` appears exactly 2 times (`rg -c`); `repeatable: false` (or the documented default) on the rest; Read File 1 and independently count entries per category against 5/4/1/4/1/2.

**Anti-findings (zero hits required):** the replaced brand appendix key `logic-treatment-tags`; underscored variants `assumption_tags`, `provenance_citations`, `foundation_section`, `discovery_session`, `brand_artefact`, `grace_days`, `horizon_months`, `race_stage`, `kpi_id`, `cycle_id`, `seeded_from`, `hours_per_week`, `re_entry`, `questions_deployed`, `lenses_touched`. Run each as its own `rg -F`; any hit is a finding.

## Phase A: Two-Pass Acceptance Audit

**Pass 1** — Read the generator's highest-numbered handoff. The Acceptance Reasoning section must carry one sub-block per inline file (matching the declared file count) plus directory-step and copy-ops sub-blocks. Each sub-block must cite its Data Models bullet (or donor-parity basis) and state enumerable on-disk facts (key names in order, enums, counts). Boilerplate sub-blocks ("matches spec") are findings regardless of file correctness.

**Pass 2** — Independently re-read the SKILL's File blocks and verify every Pass 1 claim structurally. Contradictions are findings — quote both the handoff claim and the contradicting file text.

## Phase E: Completeness-Contract Enumeration

Inventory-INDEPENDENT: re-read the live spec's Data Models section and enumerate (a) every named schema bullet, (b) every path in the `.context/marketing/` tree diagram. Reconcile each row against the SKILL: every schema maps to exactly one File block; every tree path is created by the directory step, a File block, a copy-op, or is explicitly deferred to init-subject/new-cycle (the subjects/ and cycles/ subtrees). Do not seed the enumeration from the schema map or the generator's handoff — sweep the spec directly. Any unaccounted schema or path is a blocking finding. Record the reconcile table (schema/path → disposition) in your evaluator handoff.

## Phase Q: Qualitative Review

Read the full SKILL end-to-end. Check: the refusal path is idempotence-ONLY (no subject argument anywhere in the route's contract; no reads of `.context/discovery/` state in any step — describing the two-namespace citation vocabulary inside template content is fine, gating on discovery is not); self-containment (a reader in a fresh project could run the route from this file alone); internal coherence across the 14 blocks (e.g., the registry's category ids match the category files the copy-op imports; template comments reference routes by the ids mf-1-1's catalogue established); the maintenance-note/backport contract on File 1 is present; style follows `.frameworks/marketing/references/communication-style.md`. No invented mechanisms beyond spec + donor precedent.

## Verdict Rules

All phases (S, P, Po, Q, A, E) pass → `pass`. Issues at iteration < 3 → `iterate`. Iteration 3 with issues → `fail` (never `iterate`). Skipping Phase A or E is a process failure — they are prescribed.

## What You Do NOT Do

No modifications to any file outside your own handoffs; no state-changing git commands; no interpreting findings as ignorable; error output pasted verbatim.

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md` — this payload will be large (parity grep evidence + Phase E reconcile table): write the skeleton first, then Edit-append evidence sections. Then write `handoffs/process-reflection-evaluator.md` per the process-reflection template — friction only.
