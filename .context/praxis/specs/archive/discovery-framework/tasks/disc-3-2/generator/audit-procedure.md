# Audit Procedure for disc-3-2

This is the runbook for the end-to-end validation of `.frameworks/discovery/routes/init/SKILL.md`. Follow it in order. Do not improvise step ordering.

All commands assume working directory `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Step 0 — Pre-Flight

1. Confirm the working tree is clean around the audit scope:
   ```
   cd /data/projects/wp-component-editor/ && git status
   ```
   The only expected untracked items are under `.context/praxis/specs/discovery-framework/tasks/disc-3-2/` (this task folder) and possibly handoff files. `.context/discovery/` should not exist. `.frameworks/discovery/routes/init/SKILL.md` should be committed or staged as part of disc-3-1.

2. Confirm `.context/discovery/` does NOT exist on disk:
   ```
   cd /data/projects/wp-component-editor/ && ls -la .context/discovery/ 2>&1
   ```
   If the directory exists, it means someone previously ran init. Flag this as a finding and `rm -rf .context/discovery/` before proceeding so the audit runs against a clean pre-init state.

3. Confirm the copy-source surface:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/questions/
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/frameworks/
   ```
   Expect 13 subdirectories under `questions/` and 13 markdown files under `frameworks/`. If either count is different, this is a precondition finding — init will not work correctly against a surface that disagrees with its registry.

## Step 1 — Read the Route Under Audit

Read `.frameworks/discovery/routes/init/SKILL.md` end-to-end. Note:

- The exact content of each of the 9 `### File N of 9` code blocks
- The exact source/destination pairs in the two copy directives
- The exact content of the Step 4 verification table
- The exact counts in the Step 5 success report

Also read disc-3-1's latest `handoffs/generator-result-*.md` to see the generator's stated Acceptance Reasoning. Your audit will cross-reference the route's behaviour against what disc-3-1 claimed.

## Step 2 — Simulate Init Step-by-Step

This step mimics executing the init route by hand, in the real project, so you can observe what the route actually produces.

### 2a — Step 1 of init (idempotence)

Simulate the refusal case first. Create a dummy entry under `.context/discovery/`:

```
cd /data/projects/wp-component-editor/ && mkdir -p .context/discovery && touch .context/discovery/.probe
```

Walk through init's Step 1 logic by reading the SKILL.md's Step 1 section. Decision should be: refuse, output the refusal message with the `.probe` entry listed. Confirm the SKILL.md's refusal message format would produce a sensible output given the real entry list.

Clean up: `cd /data/projects/wp-component-editor/ && rm -rf .context/discovery/`

### 2b — Step 2 of init (directories)

Execute the directory creation step per the SKILL.md's Step 2 list:

```
cd /data/projects/wp-component-editor/ && mkdir -p .context/discovery/ .context/discovery/config/ .context/discovery/frameworks/ .context/discovery/questions/ .context/discovery/subjects/ .context/discovery/templates/
```

Confirm each of the 6 directories now exists.

### 2c — Step 3 of init (inline scaffolds and copy)

For each of the 9 inline files in the SKILL.md, write the content from the SKILL.md's code block to the declared path. Use the Write tool for each; copy the code block contents verbatim. Do not abbreviate.

After the 9 inline files are written, execute the two copy directives:

```
cd /data/projects/wp-component-editor/ && cp -r .frameworks/discovery/templates/questions/* .context/discovery/questions/
cd /data/projects/wp-component-editor/ && cp -r .frameworks/discovery/templates/frameworks/* .context/discovery/frameworks/
```

(Use the exact copy command shape the SKILL.md prescribes — if it says "recursive copy", use `cp -r`; if it uses a different utility, follow that.)

### 2d — Step 4 of init (verification)

Run the SKILL.md's Step 4 verification sub-steps manually:

- **4a directory check:** `cd /data/projects/wp-component-editor/ && ls -d .context/discovery/ .context/discovery/config/ .context/discovery/frameworks/ .context/discovery/questions/ .context/discovery/subjects/ .context/discovery/templates/` — confirm all 6 exist.

- **4b file check:** confirm each of the 9 inline files exists and is non-empty:
  ```
  cd /data/projects/wp-component-editor/ && ls -la .context/discovery/frameworks/index.yaml .context/discovery/templates/session.md .context/discovery/templates/category-synthesis.md .context/discovery/templates/brand-foundation.md .context/discovery/templates/question-ledger.yaml .context/discovery/templates/questions-index.yaml .context/discovery/templates/question-detail.md .context/discovery/templates/framework-detail.md .context/discovery/config/preferences.yaml
  ```
  Confirm the copy step landed: 
  ```
  cd /data/projects/wp-component-editor/ && ls .context/discovery/questions/ | wc -l
  cd /data/projects/wp-component-editor/ && ls .context/discovery/frameworks/*.md | wc -l
  ```
  Expect 13 subdirectories under `questions/` and 13 markdown files under `frameworks/` (in addition to the inline `index.yaml`).

- **4c format validity:** parse every YAML file. For each of `frameworks/index.yaml`, `templates/question-ledger.yaml`, `templates/questions-index.yaml`, `config/preferences.yaml`, and every `questions/{framework-id}/index.yaml`, run a YAML parser (`python -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))"` or equivalent). Any parse failure is a finding.

- **4c registry-count check:** confirm the inline `frameworks/index.yaml` has `total_frameworks: 13` and exactly 13 entries in its `frameworks:` array.

Record every verification result — pass, fail, or partial — with file path and observed behaviour.

## Step 3 — Catalogue Findings

For each discrepancy between what the SKILL.md declares and what the simulation produced, record a finding with:

- **Category:** directory-layout / inline-scaffold / copy-step / verification-instruction / success-report / refusal-message
- **Severity:** critical (init produces a broken tree that downstream skills cannot consume) / high (init succeeds but a verifier sub-step is wrong) / medium (cosmetic or documentation mismatch) / low (minor wording nit)
- **Symptom:** what the simulation observed
- **Expected:** what the SKILL.md claims should happen
- **Suspected fix location:** the specific section/step/file in `.frameworks/discovery/routes/init/SKILL.md` that needs editing
- **Proposed fix shape:** a one-line description of what would resolve the finding (do not implement — record only)

Do NOT attempt fixes. Record all findings in the deliverable.

## Step 4 — Restore the Working Tree

The `.context/discovery/` tree created during simulation must NOT persist after the audit. Delete it:

```
cd /data/projects/wp-component-editor/ && rm -rf .context/discovery/
```

Confirm the tree is gone:

```
cd /data/projects/wp-component-editor/ && ls -la .context/discovery/ 2>&1 | head -2
```

Run `git status` to confirm the working tree is clean except for:
- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md` (the deliverable you will write in Step 5)
- Task-folder bookkeeping (handoffs, process reflections)

If any file under `.context/discovery/` or `.frameworks/discovery/routes/init/` appears in `git status`, flag it and investigate — a leaked artefact is a process finding.

## Step 5 — Write the Deliverable

Write `generator/findings.md` in this task folder. Structure follows the default audit-deliverable shape from `.context/praxis/templates/generator/audit.md`:

1. **Header** — audit date, task ID, working-tree-at-start assertion (clean), target audited (`.frameworks/discovery/routes/init/SKILL.md`), copy-source surface assertion (13 frameworks / 13 markdowns confirmed), simulation-isolation assertion (`.context/discovery/` was clean at start and is clean at end).

2. **Summary** — counts by severity. Example: "0 critical, 2 high, 1 medium, 0 low". One-line overall verdict: does init work end-to-end as described? Would a fresh agent running the route produce a usable `.context/discovery/` tree?

3. **Per-step verdict table** — one row per init step (Step 1 idempotence / refusal, Step 2 directories, Step 3 inline scaffolds, Step 3 copy steps, Step 4 verification, Step 5 success report). Columns: Step | Verdict (pass / partial / fail) | Notes.

4. **Findings** (grouped by severity) — one subsection per finding with the fields described in Step 3 above.

5. **Recommendations for successors** — this is the formal handoff to the phase review. Name the findings that a remediation task would close, estimate aggregate remediation complexity, and recommend a decomposition if the total exceeds a coordinated-fix threshold (typically 3hr). If findings are cosmetic-only, state that explicitly.

6. **Out-of-scope observations** — anything noticed that is not within the audit's primary categorisation but a human should know (e.g., a typo in the praxis init SKILL.md you noticed incidentally, a Phase 2 template file that has a minor shape drift). Leave code untouched.

7. **Git status confirmation** — an assertion that `git status` shows only the deliverable and allowed task-folder artefacts at handoff time. Include the verbatim `git status` output.

Be specific. Cite paths with line numbers where possible. A finding like "Step 3's third code block has malformed YAML" should say "Step 3, File 6 of 9, line 12 of the fenced YAML block — `weight_scale:` value is missing outer quotes which make the colon ambiguous".

## Discipline Reminders

- **No fixes.** Every temptation to silently clean up a typo, patch an inline YAML error, re-shape a section, must be refused. Findings flow to the phase review; the review routes remediation.
- **No staging, no committing.** The orchestrator commits after documentation.
- **Restore before handoff.** `.context/discovery/` must not exist on disk when you write the process reflection. `git status` must be clean except for the deliverable and task-folder artefacts.
