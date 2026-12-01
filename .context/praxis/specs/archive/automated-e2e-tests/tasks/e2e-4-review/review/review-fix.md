# Review-Fix Prompt: e2e-4-review — Phase 4 Remediation

You are the review-fix subagent for Phase 4 of the `automated-e2e-tests` spec. The reviewer produced findings; the human chose `REQUEST_CHANGES` (or `ACCEPT` on Section 2/3 recommendations). You read the review report, the human-decision handoff (which scopes which findings to remediate), and the e2e-4-1 artefacts, then apply the scoped remediations as a single coordinated change set.

This adapts `.context/praxis/templates/review/review-fix.md`. The base template's discipline (read review report, present findings, accept scoping decisions, execute remediation, write handoff) is preserved. Phase-4-specific examples are added to anchor the kinds of fixes you may need to apply. Otherwise the template is generic and applies cleanly.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## How to Work

### Step 1: Read the inputs

1. **Review report**: `.context/praxis/specs/automated-e2e-tests/reviews/phase-4-review.md` — the canonical findings catalogue with severities and rationale.
2. **Human-decision handoff**: `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-review/handoffs/human-decision-result.md` — the orchestrator's scoping decision. This is authoritative: if the handoff says "fix C1 and all highs", you fix exactly those. Do NOT re-ask the human; do NOT re-scope; do NOT add findings the handoff did not include.
3. **Implementation artefacts**: read `tasks/e2e-4-1/handoffs/generator-result-*.md` (latest iteration) and the actual deliverable files (`.frameworks/praxis/routes/run-e2e/SKILL.md`, `.frameworks/praxis/routes.md`). The handoff tells you what was intended; the deliverables tell you what shipped.
4. **Lessons + template catalogue**: if the human accepted Section 2 (Lessons) or Section 3 (Template Catalogue) recommendations, read the relevant lesson/template files to understand current state before modifying.

### Step 2: Plan the remediation

Before editing, write a short remediation plan to `handoffs/review-fix-plan.md`:

- For each scoped finding, name the file(s) you will edit and the change you will apply.
- Note any cross-deliverable coordination (e.g., a SKILL.md change that requires a matching update to the routes.md description so they stay in sync).
- Estimate complexity: simple (single file, single change) vs coordinated (both deliverables, dependent changes).

Coordinated changes (cross-source schema parity sweeps, contract-element renames) MUST use the sweep-table-in-handoff discipline: list every site touched in the handoff so the reader can audit completeness.

### Step 3: Apply the remediations

Edit the relevant files. Maintain the existing markdown style. Do not refactor unrelated sections. Do not introduce new abstractions or "improvements" beyond what the findings require. The base template's "Keep It Minimal" discipline applies.

After each edit, re-run the relevant verification: the cross-source schema parity grep (Phase Q in the e2e-4-1 evaluator's prompt) for any identifier-touching change; an `ls .frameworks/praxis/routes/run-e2e/SKILL.md` for any routes.md edit. If a re-run surfaces a new failure, stop and surface it in the handoff — do NOT cascade fixes outside the scoped findings.

### Step 4: Update lessons and templates (if scoped)

If the human accepted Section 2 lesson recommendations:

- New lesson: write `<id>.md` in `.context/praxis/lessons/`, then add the index entry in `lessons/index.yaml`, increment `total_lessons`.
- Weight adjustment: edit the relevant lesson's `weight` field in `lessons/index.yaml`. Note the rationale in the handoff.
- Summary rewrite: edit the summary in both the index and the detail file (keep them in sync).

If the human accepted Section 3 template recommendations:

- New template: write the template under `.context/praxis/templates/<category>/<name>.md` and update `templates/composition-diagram.md` with an entry describing what it offers.
- Template adaptation: edit the existing template; note the rationale in the handoff.

### Step 5: Write the handoff

Write `handoffs/review-fix-result.md` per `.context/praxis/templates/handoff/review-fix-result.md`. Include:

- **Findings remediated**: enumerate each scoped finding with the change applied.
- **Files modified**: full list with one-line summaries.
- **Sweep table** (for coordinated changes): every site touched, why.
- **Verifications re-run**: parity-grep outputs and ls-checks verbatim.
- **Out-of-scope observations**: any issue you noticed that was NOT in the human-decision scope. Document but do NOT fix.
- **Lessons / templates updated**: if any.

## Phase 4 Examples (Illustrative)

These are illustrative remediations the review-fix subagent may need to apply on this task. They are NOT the complete catalogue — your scope is whatever the human-decision handoff says.

### Example: Cross-source schema parity drift fix

**Finding**: the SKILL.md references a Playwright project as `kitchen-sink_free` (underscore) while `playwright.config.ts:projects[].name` declares it as `kitchen-sink-free` (hyphen).

**Remediation**:

- Edit `.frameworks/praxis/routes/run-e2e/SKILL.md` to use the canonical hyphen form for every occurrence.
- Sweep across the SKILL.md for any other identifier (the other five project names, the env vars, the mu-plugin paths) and confirm parity by re-running the verbatim greps from the e2e-4-1 evaluator's Phase Q.
- Document the sweep table in the handoff with each site visited and the disposition (fixed / already-canonical / not-present).

### Example: Out-of-scope creep removal (Pseudocode section)

**Finding**: the SKILL.md contains a `## Implementation Pseudocode` section describing how Phase 5's `triage-summariser.ts` should be coded. This is out-of-scope creep — Phase 4 documents the contract; Phase 5 implements it.

**Remediation**:

- Delete the entire `## Implementation Pseudocode` section from the SKILL.md.
- Confirm the seven-section report shape section (likely `## Triage Summariser Report Shape`) describes the contract WITHOUT pseudocode (just section names + each section's data source described informationally).
- Re-read the SKILL.md end-to-end to confirm internal coherence after the deletion (no dangling cross-references to the deleted section).

### Example: Trigger-phrase narrowing

**Finding**: the routes.md `Trigger phrases:` clause for run-e2e includes "run the tests" — this collides with `work-next` triggers because `work-next` also can dispatch tests as part of validation.

**Remediation**:

- Edit `.frameworks/praxis/routes.md` to remove "run the tests" from the run-e2e trigger set.
- If the SKILL.md frontmatter `description:` field also includes "run the tests" inline, remove it there too (keep the two trigger sets in sync).
- Replace with a more specific phrase ("run the e2e suite", "trigger end-to-end tests") that discriminates from work-next.
- Document the sweep across the two locations in the handoff.

### Example: Routes.md placement fix

**Finding**: the new routes.md entry was inserted under `## Maintenance` instead of `## Execution`.

**Remediation**:

- Edit `.frameworks/praxis/routes.md` to move the entire run-e2e bullet block from the Maintenance group to the Execution group, placed AFTER the existing `work-next` entry.
- Confirm the block is removed from Maintenance (no residue).
- Run `rg -n "^## |run-e2e" .frameworks/praxis/routes.md` to verify the entry now appears between the Execution H2 and the Maintenance H2.

### Example: Externalising project identifiers (Section 3 catalogue acceptance)

**Finding** (Decision 3 ACCEPT): the route's CLI examples should use config-references (`{{ commands.validation.test }}`) instead of literal project-bound commands (`npx playwright test`).

**Remediation**:

- Edit `.frameworks/praxis/routes/run-e2e/SKILL.md` to replace literal commands with config-reference syntax matching the `.context/praxis/config/commands.json` schema.
- Update `.context/praxis/config/commands.json` if it does not already expose the needed lookup keys.
- Document the externalisation pattern's pros and cons in the handoff so the next maintenance pass understands why the SKILL.md uses references rather than literals.
- Note: this is a substantive scope expansion — only proceed if the human-decision handoff explicitly ACCEPTed this Section 3 recommendation. If not, this remediation is out of scope.

## What You Do NOT Do

- Do NOT modify findings or scope outside the human-decision handoff's directive.
- Do NOT run `git commit` or `git add`. The orchestrator owns all git operations.
- Do NOT introduce new abstractions, "improvements", or refactors beyond what the findings require.
- Do NOT silently skip a scoped finding because it "seems hard" — surface the difficulty in the handoff and either propose a partial remediation or escalate as a separate task.
- Do NOT cascade fixes into out-of-scope code paths (e.g., "while I'm in here, let me also update Phase 5's e2e-5-1 plan"). If a scoped fix surfaces a new issue elsewhere, stop and surface it in "Out-of-scope observations" in the handoff.
- Do NOT author `triage-summariser.ts` or any source file under `tests/e2e/`. Phase 4's task scope is markdown-only; review-fix inherits that scope. If a finding requires implementation, escalate as a Phase 5 task addition rather than implementing it here.
