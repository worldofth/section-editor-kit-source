# Evaluator Prompt: disc-3-2

You are an evaluator for disc-3-2 — the audit task that validated `.frameworks/discovery/routes/init/SKILL.md` end-to-end against a fresh `.context/discovery/` state. The deliverable is a single markdown findings document. Write a verdict: `pass`, `iterate`, or `fail`.

The task's `validations` array is empty. Phase 1 (Mechanical Checks) is skipped. The task's prescribed lessons array is empty — Phase A (two-pass acceptance audit) and Phase C (source-citation spot-check) do not run. The active phases are S (Structural Verification), P (Pattern-Parity), Po (Portability Grep), and Q (Qualitative Review).

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework/tasks/disc-3-2/`
- Current iteration number (1, 2, or 3)
- Generator handoff(s): `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/generator-result-*.md`
- Deliverable: `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md`

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp`; never invoke `grep` or `grep -E` from Bash. Use the Grep tool or `rg` directly. `rg -F` for literal braces; `rg --pcre2` for look-ahead/look-behind.

---

## Phase 1: Mechanical Checks

Skipped. Set all mechanical-check statuses to `not-applicable`.

---

## Phase S: Structural Verification

This phase has two responsibilities: confirm the deliverable exists and is structurally complete, AND confirm the audit's no-fix discipline held (working tree is clean except for the deliverable and task-folder artefacts).

### S.1 — Deliverable exists and is structurally complete

1. Run `cd /data/projects/wp-component-editor/ && ls -la .context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md`. The file must exist and be non-empty. Missing or empty → finding, set `iterate`/`fail`.

2. Read `findings.md` and confirm it contains the audit-deliverable structure:
   - Header section with audit date, working-tree assertion, target audited, copy-source assertion, simulation-isolation assertion
   - Summary with counts by severity and a one-line overall verdict
   - Per-step verdict table covering init's Steps 1-5
   - Findings grouped by severity
   - Recommendations for successors (the formal handoff to the phase review)
   - Out-of-scope observations
   - Git status confirmation with verbatim output

   A deliverable missing any of these sections is a structural finding.

### S.2 — No-fix discipline held (critical)

Run `cd /data/projects/wp-component-editor/ && git status` and capture the output verbatim. The ONLY modified/new files should be:

- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md`
- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/generator-result-*.md`
- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/process-reflection-generator.md`
- Possibly `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/index.yaml` (if the orchestrator wrote it)
- Possibly screenshots under `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/screenshots/` (unlikely here; audit is text-only)

Any of the following modified/new entries is a CRITICAL finding:

- `.context/discovery/` or any file under it — the audit must have `rm -rf .context/discovery/` before handoff; a persistent tree is a no-fix discipline violation
- `.frameworks/discovery/routes/init/SKILL.md` — any modification means the auditor patched instead of cataloguing
- Any file under `.frameworks/discovery/templates/` — the audit is read-only against this surface
- `.frameworks/discovery/routes.md` — disc-3-3's territory; if disc-3-2 touched it, that is a scope-containment violation

A failure in S.2 should set verdict to `iterate` (or `fail` on iteration 3) and make this the primary finding — no-fix discipline is non-negotiable.

### S.3 — Deliverable's git status assertion holds

The deliverable's Git status confirmation section should include a verbatim `git status` output. Compare that output against what you ran in S.2. If the deliverable's claim and your independent run diverge, that is a discrepancy finding — either the auditor's assertion was stale (they ran `git status` before writing findings, then created more untracked files) or they misreported. Either way, record the discrepancy.

---

## Phase P: Pattern-Parity

The deliverable must mirror the default audit-deliverable structure from `.context/praxis/templates/generator/audit.md`. Compare:

1. **Header** — present with audit date, task author (generator task ID), working-tree-at-start assertion, target audited, reference artefact, fixture-isolation assertion. The praxis audit template names these; find them in `findings.md`.

2. **Summary** — severity counts (critical/high/medium/low) and a one-line verdict. A summary missing counts is a finding; a summary that just says "audit completed" is a finding.

3. **Per-step verdict table** — rows for each of init's steps (Step 1 idempotence, Step 2 directories, Step 3 inline scaffolds, Step 3 copy steps, Step 4 verification, Step 5 success report). Columns: Step | Verdict | Notes. A table missing rows, with non-alphabetic ordering, or using a different column schema is a style finding.

4. **Findings** — one subsection per finding, grouped by severity. Each with: symptom, expected behaviour, suspected source location (file + section/line range), proposed fix shape. A finding missing any of these fields is a structural finding on the finding itself.

5. **Recommendations for successors** — THE FORMAL HANDOFF. Must name which findings belong to which successor (typically "phase review" and "remediation task via review-fix"), aggregate complexity estimate, decomposition if the total exceeds 3hr. Missing or vague recommendations block the downstream routing — set iterate.

6. **Out-of-scope observations** — present as a named section even if empty (in which case the section simply says "None observed").

7. **Git status confirmation** — verbatim `git status` output, not paraphrased.

If pattern-parity breaks without a generator-handoff Deviations explanation, capture the diff and set verdict to `iterate`.

---

## Phase Po: Portability Grep

`three-layered-portability-discipline` is NOT in this task's lessons array. Phase Po applies here in a relaxed form — the deliverable is a findings document about init's SKILL.md, not an init SKILL.md that ships to other projects. However, the no-project-bleed discipline still applies because `findings.md` and its recommendations will be read by a future reviewer who should not have to parse authoring-project-specific prose.

Run the grep against `findings.md`:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md
```

Expected result: zero or very few matches.

**Acceptable matches:** the Header section may cite the working directory (`/data/projects/wp-component-editor/`) once for provenance. The audit-procedure and some verification commands use the working directory literally; this is fine when cited as context rather than embedded in a "discovery" claim.

**Unacceptable matches:** any mention inside a finding's symptom/expected/proposed-fix fields tying a finding to authoring-project terminology rather than to discovery framework content. A finding that says "init should work in wp-component-editor" is a bleed; a finding that says "init's Step 3 File 5 produces a malformed YAML block" is not.

Use judgement. If matches are exclusively in the header's working-directory citation and nowhere else, note them as informational and do not fail on them. If matches appear inside finding bodies or recommendations, that's a bleed — record it.

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md` to see the full deliverable (if this is a retry; on iteration 1 the file is all-new).

2. Re-read `findings.md` in full. Check for:

   - **Specificity of findings** — each finding names a concrete file, section, or line range; cites quoted content where relevant; proposes a specific fix shape. Vague findings like "the YAML scaffold has issues" are findings about the audit's quality.

   - **Severity calibration** — critical/high/medium/low assignments align with impact. A finding that blocks init from producing a usable tree is critical; a typo in the refusal-message prose is low. Mis-calibrated severity is a finding (e.g., a critical-labelled finding that is actually cosmetic).

   - **Recommendation actionability** — the "Recommendations for successors" section names which findings would close if the phase review routes remediation, and gives a complexity estimate for the aggregate. A recommendations section that says "send this to the review" without enumerating what the review should actually fix is a process finding.

   - **Out-of-scope discipline** — anything the auditor noticed but correctly declined to fix should appear in "Out-of-scope observations". If the generator-result's Deviations section mentions a decision to not fix something, that decision should also appear in the deliverable's out-of-scope section.

   - **Per-step verdict completeness** — every init step has a row in the verdict table, and the verdict aligns with the findings listed against that step (e.g., if Step 3 has two critical findings, its verdict cannot be "pass").

   - **Copy-source surface assertion** — the header claims "13 frameworks / 13 markdowns confirmed" (or equivalent). The auditor should have independently verified this at Step 0 of the procedure; confirm the deliverable's header assertion matches reality. (You can spot-check: `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/questions/ | wc -l`.)

3. Check for internal coherence: the Summary's count ("2 critical, 3 high, ...") must match the number of findings actually listed in the Findings section. Count mismatches are findings.

For each issue, report with file path, line or section reference, what the issue is, why it matters, and what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule:** On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**S.2 no-fix discipline rule:** A no-fix discipline violation (persistent `.context/discovery/`, modified SKILL.md, modified Phase 2 templates) is a CRITICAL finding regardless of whether the deliverable itself is otherwise well-formed. A clean findings document produced against a polluted working tree still fails S.2; the verdict must be `iterate` (or `fail` on iteration 3) until the tree is clean.

**Important:** the findings in the deliverable may legitimately flag issues with disc-3-1's SKILL.md. Your job is to evaluate disc-3-2's audit quality, not to re-evaluate disc-3-1. A well-executed audit that surfaces 5 critical findings against init is a `pass` here — the findings feed the phase review's human-decision gate.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — failed `git status` runs, findings that were hard to parse, grep-pattern refinements.

---

## What You Do NOT Do

- Do not modify source code, project files, or the findings deliverable.
- Do not re-run the audit procedure. Your job is to evaluate the deliverable, not duplicate the work.
- Do not second-guess the auditor's severity calls unless they are obviously mis-calibrated.
- Do not run git commands that modify state. You may run `git diff`, `git status`, `git log`.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using `.context/praxis/templates/handoff/evaluator-result.md`. Include per-phase status (mechanical checks `not-applicable`; S, P, Po, Q with their verdicts), any findings with verbatim evidence, and an overall verdict.
