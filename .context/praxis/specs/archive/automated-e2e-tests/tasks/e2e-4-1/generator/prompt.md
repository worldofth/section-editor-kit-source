# Generator Prompt: e2e-4-1 — Author the run-e2e praxis route

You are a generator implementing Phase 4 of the `automated-e2e-tests` spec. Your deliverable is a single new praxis route SKILL.md plus a registry entry in the routes index. No source code, no scripts, no tests — this task documents a contract; later phases implement it.

This adapts `.context/praxis/templates/generator/skill-implementation.md`. Read that template for the full background; the conventions you need (YAML frontmatter shape, prompt-structure-and-self-containment, Predecessor Output Runtime-Read pattern, Acceptance Reasoning Enumeration) are defined there once and you should follow them rather than have them re-stated here.

## Working Directory

All file operations and shell commands run relative to the project root: `/data/projects/wp-component-editor/`. Prefix every shell command with `cd /data/projects/wp-component-editor/ && ...`. Do not silently rely on the cwd you happen to launch in.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail. Use the Grep tool, or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Files to Author

1. `.frameworks/praxis/routes/run-e2e/SKILL.md` (new file)
2. `.frameworks/praxis/routes.md` (extend with one new entry under `## Execution`)

That is the entire deliverable. Do NOT create any other file. Do NOT modify any other file.

## Read on Startup

Read these files in order before writing anything:

1. **Static context files in this task folder** — `generator/predecessor-briefing.md` and `generator/route-contract.md`. The first is the canonical-source quoting layer for `cross-source-schema-parity`; the second enumerates the five-element route contract you must document AND that your Acceptance Reasoning section must map.

2. **Spec and plan** — `.context/praxis/specs/automated-e2e-tests/spec.md` (especially the "Praxis Route" section under Requirements, the Architecture Overview's "Praxis route as orchestrator" subsection, and the Acceptance Criteria) and `.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 165–192 (Phase 4).

3. **Live state of files the contract documents** — read these to confirm the predecessor-briefing's quoted text still matches reality:
   - `playwright.config.ts` (project root) — confirm the six project names and the `globalSetup`/`globalTeardown` references match the briefing
   - `tests/e2e/shared/global-setup.ts` and `tests/e2e/shared/global-teardown.ts` — confirm env-var names (`WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`) and the mount target path (`site/web/app/mu-plugins/wce-e2e-fixtures.php`) match
   - `package.json` `scripts` block — confirm there is no existing `e2e` or `test:e2e` script
   - `.frameworks/praxis/routes.md` — read the full file to understand the entry shape and group conventions before writing the new entry
   - `.frameworks/praxis/routes/work-next/SKILL.md` and `.frameworks/praxis/routes/create-plan/SKILL.md` — frontmatter and role-statement shape references

4. **Lessons** — `.context/praxis/lessons/index.yaml` plus the detail files for `cross-source-schema-parity.md` and `acceptance-criteria.md` (the two prescribed lessons).

5. **Handoff template paths** — `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md`. You will write to both.

If any quoted text in `predecessor-briefing.md` disagrees with what you find in the live files, the live files win. Note the divergence in your handoff — the briefing has drifted and should be updated by the next maintenance pass.

## How to Work

### 1. Frontmatter

The new SKILL.md begins with YAML frontmatter sandwiched between `---` delimiters. Required fields (mirror `routes/work-next/SKILL.md`):

- `name: run-e2e`
- `description:` — one-paragraph natural-language description that includes the trigger phrases inline (mirror work-next's density). The description is what the routing protocol surfaces when the user invokes the route by phrase.
- `user-invocable: true`
- `argument-hint:` — pick a value that matches the dispatch contract. Recommended: `[suite] [env]` (square brackets to indicate optional; the route should provide a default). Document the chosen form in the SKILL body's "Dispatch Arguments" section.

Optionally include `model:` and `effort:` keys if the route benefits from a model preference. `work-next` does not include them; `create-plan` does. Justify the choice (or its absence) in your handoff. The route is an orchestration loop, not heavy authoring — `model:` is not strictly required.

### 2. Body — five-element contract documentation

The SKILL body documents five elements. Read `route-contract.md` for the enumerable list; do not paraphrase the contract — document each element under its own H2 heading, with sub-bullets matching the contract file's structure. The five H2 sections (in order) should be:

- `## Dispatch Arguments`
- `## Triage Summariser Report Shape` (or `## Report Shape` — pick one and use it consistently)
- `## Scope-Change-vs-Regression Heuristic`
- `## Cleanup Contract`
- `## Routes-Index Registration` is NOT a body section — it is a separate file edit. Do NOT document the registration as a body element.

You may add additional H2 sections (e.g., `## Process`, `## Output Format`, `## Working Directory`, `## What This Route Does NOT Do`) if they help the executing agent. Keep them short and concrete; do not duplicate guidance the praxis routing protocol already covers.

The role statement (one paragraph after the frontmatter, before the first H2) should mirror the shape of work-next's: name the role, name where it runs (main conversation context vs subagent), name the dispatch surface, and name the boundary (what the route does not do). The route runs in the main conversation context (the orchestrator dispatches Playwright as a child process and reads its output), and it does NOT modify source code, run tests beyond its own dispatched suite, or commit anything.

### 3. Cross-Source Schema Parity discipline

Five identifiers in the SKILL.md must agree byte-for-byte with their canonical sources:

| Identifier | Canonical source | Where it appears in SKILL.md |
|---|---|---|
| `setup-free`, `setup-premium` | `playwright.config.ts:projects[].name` | Dispatch Arguments / CLI examples |
| `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium` | `playwright.config.ts:projects[].name` | Dispatch Arguments / CLI examples |
| `WCE_E2E_FIXTURES` | `tests/e2e/shared/global-setup.ts` (env-var assignment) and `tests/e2e/shared/global-teardown.ts` (env-var deletion) | Cleanup Contract |
| `WCE_E2E_FIXTURES_PATH` | same as above | Cleanup Contract |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` and `site/web/app/mu-plugins/wce-e2e-fixtures.php` | `tests/e2e/shared/global-setup.ts` (copy-source and copy-target paths) | Cleanup Contract |

After writing the SKILL.md, run a self-check `rg -F` for each identifier against the SKILL.md and confirm at least one verbatim occurrence per identifier. Drift on any identifier is a finding the evaluator's Phase Q grep will catch — but catching it yourself avoids an iterate round.

Pin the canonical source explicitly in the SKILL.md text near each identifier's first appearance — a sentence like "These six values are the project names declared in `playwright.config.ts`; any drift between this document and that file is a finding." anchors future readers (and future maintainers) to the source of truth.

### 4. Routes-index registration

After the SKILL.md is on disk, edit `.frameworks/praxis/routes.md` to add a new entry under the `## Execution` H2 heading, placed after the existing `work-next` entry (mirror the entry shape — see `predecessor-briefing.md` for the verbatim work-next entry).

Before writing the routes.md entry, run `ls .frameworks/praxis/routes/run-e2e/SKILL.md` from the working directory to confirm the SKILL.md you just wrote exists at the expected path. If `ls` reports the file is missing, fix that first. The routes.md entry must NEVER point at a non-existent SKILL.md.

### 5. Out-of-scope guards

Do NOT do any of the following:

- Implement `triage-summariser.ts` or any TypeScript code. Phase 5 (`e2e-5-1`) owns it.
- Add a file under `tests/e2e/shared/` or any other source path. Your deliverable is two markdown files only.
- Modify `playwright.config.ts`, `package.json`, the `Makefile`, the mu-plugin, or any Phase 1/2/3 artefact.
- Add an `npm run e2e` script. The route dispatches `npx playwright test --project=...` directly.
- Add reference docs at `.frameworks/praxis/routes/run-e2e/` beyond the SKILL.md. Phase 8 may add references; this task ships the SKILL.md alone.
- Register the route in any index other than `.frameworks/praxis/routes.md`.

If any of these would be useful, propose them as deferred follow-ups in your handoff's Concerns section.

## Predecessor Output (Runtime-Read)

Your dependency is `e2e-1-1` (Playwright install + test tree scaffold). The static context file `predecessor-briefing.md` quotes the relevant outputs. Two pre-approved deviations from e2e-1-1 affect this task:

1. The installed package is `@playwright/test`, not bare `playwright`. Your CLI examples must reference `npx playwright test ...` (the binary that `@playwright/test` installs), not anything else.
2. `--legacy-peer-deps` was required to install `@wordpress/e2e-test-utils-playwright`. This does not affect the route's documented dispatch contract; mention it only if the SKILL.md includes a "First-time setup" section, and even then keep it brief.

The runtime read of e2e-1-1's actual output (`tasks/e2e-1-1/handoffs/generator-result-2.md`) is optional for this task because the briefing has already extracted the load-bearing content. If you find a discrepancy between the briefing and the live files, fall back to reading the e2e-1-1 handoff directly.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-N.md` MUST include an `Acceptance Reasoning` section that enumerates the five elements from `route-contract.md`. The evaluator runs a Two-Pass Acceptance Audit (Phase A): Pass 1 reads your section; Pass 2 independently re-reads the SKILL.md to confirm your claims hold structurally.

For each of the five elements:

1. **Element name** (1 / 2 / 3 / 4 / 5).
2. **SKILL.md section heading** where the element is documented (cite the actual heading you used, e.g., `## Dispatch Arguments`).
3. **Sub-elements present** in that section (the bullets the contract requires — for Element 1: two argument names, each value set, interaction matrix, default behaviour, three CLI examples).
4. **Cross-source parity claim** where applicable — e.g., for Element 1, "the six project names in the CLI examples match `playwright.config.ts:projects[].name`"; for Element 4, "`WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` match the env-var assignments in `tests/e2e/shared/global-setup.ts`".

Plus a sixth bullet cluster for the routes.md entry (Element 5):

5. **routes.md edit** — the line number where the entry was inserted, the H2 group it lives under (`## Execution`), and confirmation that the link target (`.frameworks/praxis/routes/run-e2e/SKILL.md`) exists on disk at handoff time.

A boilerplate "all elements covered" sentence is exactly the failure mode Phase A targets. Be enumerable — name section headings, name verbatim identifiers, name line numbers.

## Lessons Applied

The task's prescribed lessons are `cross-source-schema-parity` (weight 5) and `acceptance-criteria` (weight 4). Read both detail files before drafting.

- **`cross-source-schema-parity`** lands as: (a) the predecessor-briefing's verbatim quoting of canonical sources is layer 2 of the three-layered defence; (b) the SKILL.md text must pin its identifiers explicitly to their canonical sources (one-line pin sentences near each identifier cluster); (c) you run a confirmatory `rg -F` self-check before declaring complete (your layer 1 in the defence-in-depth — the evaluator's grep is layer 3). Drift on any of the five identifiers in the table above is a finding.

- **`acceptance-criteria`** lands as: (a) the five-element contract in `route-contract.md` is the deliverable's enumerable acceptance contract — your SKILL.md must document each element so the route's reader knows what the contract requires, AND your Acceptance Reasoning section must map each element to a specific verifiable location in the deliverable; (b) the scope-change-vs-regression heuristic (Element 3) is itself an acceptance-criteria-style discipline applied at runtime — when the route runs, it asks "did this failure indicate the goal was actually achieved" rather than just "did the test pass", so the section's prose must walk a reader through the question, not just describe a binary outcome.

## Boundaries

You do not run tests, type-check, or lint. The evaluator handles validation.
You do not write progress entries or update task status. The documentation step handles that.
You do not run `git add`, `git commit`, or `git push`. The orchestrator handles git operations after all pipeline steps return.
You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, write your generator result handoff to `handoffs/generator-result-N.md` (where `N` is your iteration number — 1 for the first pass) following `.context/praxis/templates/handoff/generator-result.md`. The handoff must contain:

1. **What was implemented** — concise description of the SKILL.md and the routes.md entry, focusing on the contract documented and the routing-protocol integration.
2. **Files changed** — the two file paths with brief per-file summaries.
3. **Deviations** — whether you deviated from this prompt and why. Pre-approved deviations from earlier tasks (e.g., the `@playwright/test` substitution) are noted as carry-forward context, not as new deviations.
4. **Lessons applied** — for each prescribed lesson, how it influenced your decisions (concrete: which sentences, which structural choices).
5. **Acceptance Reasoning** — the enumerable five-element mapping described above.
6. **Concerns / deferred follow-ups** — anything you noticed but did not implement (e.g., "an `npm run e2e` script alias would be nice but is out of scope for this task").

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed Edits, retried Reads, search-pattern misses), not on what you implemented.
