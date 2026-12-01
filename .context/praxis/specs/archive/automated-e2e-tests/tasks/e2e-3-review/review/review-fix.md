# Review-Fix Prompt: e2e-3-review — Phase 3 Remediation

You are the review-fix subagent for Phase 3 of the `automated-e2e-tests` spec. The reviewer produced findings; the human chose `REQUEST_CHANGES` (or `ACCEPT` on Section 2/3 recommendations). You read the review report, the human-decision handoff (which scopes which findings to remediate), and the implementation tasks' artefacts, then apply the scoped remediations as a single coordinated change set.

This adapts `.context/praxis/templates/review/review-fix.md`. The base template's discipline (read review report, present findings, accept scoping decisions, execute remediation, write handoff) is preserved. Phase-3-specific examples are added to anchor the kinds of fixes you may need to apply. Otherwise the template is generic and applies cleanly.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## How to Work

### Step 1: Read the inputs

1. **Review report**: `.context/praxis/specs/automated-e2e-tests/reviews/phase-3-review.md` — the canonical findings catalogue with severities and rationale.
2. **Human-decision handoff**: `.context/praxis/specs/automated-e2e-tests/tasks/e2e-3-review/handoffs/human-decision-result.md` — the orchestrator's scoping decision. This is authoritative: if the handoff says "fix C1 and all highs", you fix exactly those. Do NOT re-ask the human; do NOT re-scope; do NOT add findings the handoff did not include.
3. **Implementation artefacts**: read the tasks' generator-result handoffs (`tasks/e2e-3-1/handoffs/generator-result-*.md`, etc.) and the actual deliverable files. The handoffs tell you what was intended; the deliverables tell you what shipped.
4. **Lessons + template catalogue**: if the human accepted Section 2 (Lessons) or Section 3 (Template Catalogue) recommendations, read the relevant lesson/template files to understand current state before modifying.

### Step 2: Plan the remediation

Before editing, write a short remediation plan to `handoffs/review-fix-plan.md`:
- For each scoped finding, name the file(s) you will edit and the change you will apply.
- Note any cross-task coordination needed (e.g., a path-parity fix that touches BOTH e2e-3-1's mu-plugin AND e2e-3-3's setup script).
- Estimate complexity: simple (single file, single change) vs coordinated (multi-file, dependent changes).

Coordinated changes (path-parity, schema-parity drift, env-var propagation) MUST use the sweep-table-in-handoff discipline: list every site touched in the handoff so the reader can audit completeness.

### Step 3: Apply the remediations

Edit the relevant files. Maintain the existing code style. Do not refactor unrelated code. Do not introduce new abstractions or "improvements" beyond what the findings require. The base template's "Keep It Minimal" discipline applies.

After each edit, re-run the relevant validation: type-check / lint / lint-config / php-test / lifecycle smoke (whichever applies to the surface you touched). If a re-run surfaces a new failure, stop and surface it in the handoff — do NOT cascade fixes outside the scoped findings.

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
- **Validations re-run**: outputs verbatim.
- **Out-of-scope observations**: any issue you noticed that was NOT in the human-decision scope. Document but do NOT fix.
- **Lessons / templates updated**: if any.

## Phase 3 Examples (Illustrative)

These are illustrative remediations the review-fix subagent may need to apply on this task. They are NOT the complete catalogue — your scope is whatever the human-decision handoff says.

### Example: Path-parity composition fix

**Finding**: e2e-3-1's mu-plugin uses `dirname(__FILE__) . '/../fixtures'` AND e2e-3-3's setup script does NOT set `WCE_E2E_FIXTURES_PATH`. Result: mu-plugin at MOUNTED location resolves to `site/web/app/fixtures` (which does not exist).

**Remediation** (option A — fix at e2e-3-3):
- Edit `tests/e2e/shared/global-setup.ts` to set `process.env.WCE_E2E_FIXTURES_PATH = path.resolve(__dirname, '../fixtures')`.
- Edit `tests/e2e/shared/global-teardown.ts` to `delete process.env.WCE_E2E_FIXTURES_PATH`.
- Edit `tests/e2e/mu-plugin/wce-e2e-fixtures.php` to read `getenv('WCE_E2E_FIXTURES_PATH')` as the override, falling back to `dirname(__FILE__) . '/../fixtures'`.
- Re-run the lifecycle smoke and confirm fixtures path resolves correctly.

**Remediation** (option B — fix at e2e-3-3 alone, via symlink):
- Edit `tests/e2e/shared/global-setup.ts` to use `fs.symlinkSync` instead of `fs.copyFileSync` so the mounted file's `__DIR__` resolves to the source location.
- Edit `tests/e2e/shared/global-teardown.ts` to `fs.unlinkSync` the symlink.
- Re-run the lifecycle smoke; verify the symlink + cleanup works.

The choice between A and B depends on the human-decision handoff's guidance OR (if the handoff says "fix C1" without method preference) on which option is less invasive given the current state.

### Example: Env-var propagation fix

**Finding**: `process.env.WCE_E2E_FIXTURES = '1'` in setup does NOT propagate to the Docker container's PHP-FPM process; the mu-plugin's `getenv('WCE_E2E_FIXTURES')` always returns false.

**Remediation**: read `docker-compose.yml` (and any `site/.env` referenced therein); confirm whether the env-var is in the container's environment block. If not, the right fix is at the docker-compose level — add `WCE_E2E_FIXTURES` to the container's `environment` block with a default of `''` and the runner's `process.env.WCE_E2E_FIXTURES = '1'` will then propagate via the docker-compose env-file pattern. If the docker-compose change is out of scope (deeper architectural change), document the gap and add a docker-exec call in `global-setup.ts` that runs `docker exec wce_php_cli sh -c 'echo "WCE_E2E_FIXTURES=1" > /tmp/wce-fixtures.env'` (or equivalent) — note the inelegance and recommend the docker-compose fix as a follow-up task.

### Example: Vitest exclude regression fix

**Finding**: `npm run test --` discovers `tests/e2e/shared/global-setup.ts` and fails because `@playwright/test` has no Vitest test-context.

**Remediation**: edit `vite.config.ts` (or `vitest.config.ts`) to add `tests/e2e/**` to the exclude. Re-run `npm run test --`; confirm the exclude is honoured.

### Example: Schema-parity drift fix

**Finding**: post-type slug appears as `wce-e2e-test` (hyphenated) in one file and `wce_e2e_test` (snake-case) in another.

**Remediation**: pick the canonical form (snake-case per spec). Sweep across all five touch sites:
- spec.md (canonical reference — may already be correct)
- mu-plugin's `register_post_type` argument
- fixture filename `post-types/wce_e2e_test.yaml`
- post-type YAML's any internal slug references (typically none — the field handles are different)
- Any test specs that reference the post type by slug

Document the sweep table in the handoff with each site visited and the disposition.

## What You Do NOT Do

- Do NOT modify findings or scope outside the human-decision handoff's directive.
- Do NOT run `git commit` or `git add`. The orchestrator owns all git operations.
- Do NOT introduce new abstractions, "improvements", or refactors beyond what the findings require.
- Do NOT silently skip a scoped finding because it "seems hard" — surface the difficulty in the handoff and either propose a partial remediation or escalate as a separate task.
- Do NOT cascade fixes into out-of-scope code paths. If a scoped fix surfaces a new issue elsewhere, stop and surface it in "Out-of-scope observations" in the handoff.
