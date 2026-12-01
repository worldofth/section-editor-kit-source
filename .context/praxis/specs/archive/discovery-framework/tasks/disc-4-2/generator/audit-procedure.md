# Audit Procedure for disc-4-2

This is the runbook for the end-to-end validation of `.frameworks/discovery/routes/discovery-identity/SKILL.md`. Follow it in order. Do not improvise step ordering.

All commands assume working directory `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Step 0 — Pre-Flight

1. Confirm the working tree is clean around the audit scope:
   ```
   cd /data/projects/wp-component-editor/ && git status
   ```
   The only expected untracked items are under `.context/praxis/specs/discovery-framework/tasks/disc-4-2/` (this task folder) and possibly handoff files. `.context/discovery/` should not exist. `.frameworks/discovery/routes/discovery-identity/SKILL.md` should be committed or staged as part of disc-4-1.

2. Confirm `.context/discovery/` does NOT exist on disk:
   ```
   cd /data/projects/wp-component-editor/ && ls -la .context/discovery/ 2>&1
   ```
   If the directory exists, it means someone previously ran init. Flag this as a finding and `rm -rf .context/discovery/` before proceeding so the audit runs against a clean pre-init state.

3. Confirm the Phase 2 seed surface and the Phase 3 init route exist as expected:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/frameworks/ | wc -l
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/questions/
   cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/init/SKILL.md
   cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/discovery-identity/SKILL.md
   ```
   Expect 13 framework markdown files, 13 subdirectories under `questions/`, both `SKILL.md` files present. Any discrepancy is a precondition finding — the audit cannot run correctly against a surface that disagrees with the spec.

## Step 1 — Read the Route Under Audit

Read `.frameworks/discovery/routes/discovery-identity/SKILL.md` end-to-end. Note:

- The exact phase-gating language for each of the four phase transitions
- The four-element contract structure (where each element sits, what its documented behaviour is)
- The pre-init refusal message shape
- The per-framework facilitator notes content
- The Boundaries section statements
- The filename convention and field shapes for session artefacts (Element 4)
- The skip-log entry shape (Element 2)
- Any inline YAML blocks (artefact appendix schema, skip-log example)

Also read disc-4-1's latest `handoffs/generator-result-*.md` to see the generator's stated Acceptance Reasoning. Your audit will cross-reference the route's behaviour against what disc-4-1 claimed.

## Step 2 — Simulate Init to Produce a Populated Tree

Discovery-identity loads state from `.context/discovery/`. To exercise it end-to-end, you first need a populated tree. Simulate init the way disc-3-2 did:

### 2a — Execute init's Step 1 pre-flight check

Walk through init's Step 1 logic manually. Since `.context/discovery/` does not exist, init proceeds; no refusal expected.

### 2b — Execute init's Step 2 directory creation

```
cd /data/projects/wp-component-editor/ && mkdir -p .context/discovery/ .context/discovery/config/ .context/discovery/frameworks/ .context/discovery/questions/ .context/discovery/subjects/ .context/discovery/templates/
```

Confirm each of the 6 directories now exists.

### 2c — Execute init's Step 3 inline scaffolds and copy

For each of the 9 inline files in `.frameworks/discovery/routes/init/SKILL.md`, write the content from its code block to the declared path. Use the Write tool for each; copy the block verbatim.

After the 9 inline files are written, execute the two copy directives:

```
cd /data/projects/wp-component-editor/ && cp -r .frameworks/discovery/templates/questions/* .context/discovery/questions/
cd /data/projects/wp-component-editor/ && cp -r .frameworks/discovery/templates/frameworks/* .context/discovery/frameworks/
```

### 2d — Confirm tree is populated

```
cd /data/projects/wp-component-editor/ && ls -la .context/discovery/
cd /data/projects/wp-component-editor/ && ls .context/discovery/frameworks/
cd /data/projects/wp-component-editor/ && ls .context/discovery/questions/
```

Expect the registry `index.yaml` plus 13 framework markdown files under `frameworks/`, and 13 subdirectories under `questions/`.

**Important:** the init route itself has two known high findings (nested-fence in File 2, prose-only copy directives) pending review-fix. Work around them mechanically; if any inline scaffold is malformed or any copy step fails, record the observation but do not patch init — note it in the out-of-scope observations section of your findings (it is disc-3-review's territory).

## Step 3 — Audit Discovery-Identity End-to-End

This is the core of the audit. You are not running a live session — that requires human facilitation (see the autonomous-vs-live boundary in `generator/context-references.md`). You are exercising every autonomously-verifiable property of the SKILL.md against the populated tree.

### 3a — Schema consistency against init's output

Verify each schema the SKILL.md documents loading against what init actually produced:

- **Framework registry** (`.context/discovery/frameworks/index.yaml`) — does the registry's entry shape (id, category, status, file) match what the SKILL.md's Context Loading Step 2 documents it reading? Are there exactly 4 `category: identity` entries?
- **Framework detail files** (`.context/discovery/frameworks/{ikigai,dharma,golden-circle,archetypes}.md`) — do each one's sections (Purpose, Coverage Map, Facilitator Notes) match the shape the SKILL.md's Context Loading Step 3 documents?
- **Question index** (`.context/discovery/questions/{framework-id}/index.yaml`) — does the question-entry shape (id, weight, lens, status, summary, file) match what the SKILL.md's Phase 3 question-deployment loop documents? Pick one identity framework (e.g., ikigai) and confirm every question entry has all six fields.
- **Session template** (`.context/discovery/templates/session.md`) — does the template's prose-plus-appendix shape match the SKILL.md's Element 4 documentation? Pay specific attention to the YAML appendix keys (questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, re-entry-markers) and their entry shapes.

Record each schema-consistency finding with file paths, schema documented by the SKILL.md, schema produced by init, and the divergence.

### 3b — Pre-init refusal path

Temporarily move the populated tree aside to exercise the refusal path:

```
cd /data/projects/wp-component-editor/ && mv .context/discovery/ .context/discovery-backup/
```

Read the SKILL.md's Context Loading Step that detects an absent tree. Confirm the refusal message would render sensibly with no tree present: does the message include a clear recovery path (invoke init), a "no files written" assertion, and avoid assuming any prior state?

Restore the tree:

```
cd /data/projects/wp-component-editor/ && mv .context/discovery-backup/ .context/discovery/
```

Confirm restoration:

```
cd /data/projects/wp-component-editor/ && ls .context/discovery/frameworks/ | head -3
```

### 3c — Phase-gate structure

For each of the four phase transitions documented in the SKILL.md, verify:

- The phase ends with a structurally identifiable gate (phrasing "wait for user approval", "confirm before", "ready to proceed", or equivalent)
- The gate is not accidentally autonomous — no "dispatch an agent", "spawn a subagent", "continue automatically" phrasing
- The gate's prompt question is meaningful (offers the user a real choice, not a rhetorical "shall I continue?")

A phase transition without an explicit gate, or with autonomous-collapsing language, is a HIGH finding — the prescribed lesson `conversational-vs-autonomous` in disc-4-1 is about preserving these gates.

### 3d — Four-element contract coverage

Walk through each contract element as a hypothetical trace:

- **Element 1 (re-entry)** — with no prior session artefact at `.context/discovery/subjects/test-subject/sessions/ikigai-v1.md`, the skill starts a fresh session. Trace the documented flow: load subject state, confirm no artefact exists, proceed to fresh session. Then imagine an artefact does exist (you don't need to write one — just reason about what the SKILL.md says it would do): the documented re-entry flow presents a summary, asks continue/fresh/switch, routes. Is any step ambiguous? Does the documented flow resolve cleanly?
- **Element 2 (skip-with-reason)** — trace the documented flow: user declines a framework; skill prompts for reason; skill writes skip-log entry to the framework's registry entry (shape documented); skill writes mirror entry to the session artefact's `skipped-frameworks` appendix. Does the documented skip-log shape parse as YAML within the registry's entry structure? Does the mirror-entry field shape match?
- **Element 3 (coverage tracking)** — trace: during a session, the skill maintains a running list of lenses touched; at natural break points surfaces remaining gaps. The documented behaviour explicitly names v1 (manual) and explicitly defers CAT-style selection. Are both statements present? Is the gap-surfacing behaviour described specifically enough that a future agent reading the SKILL.md knows what "natural break point" means?
- **Element 4 (artefact format)** — write a synthetic session artefact conforming to the documented shape:

```
cd /data/projects/wp-component-editor/ && mkdir -p .context/discovery/subjects/audit-probe/sessions/
```

Write `.context/discovery/subjects/audit-probe/sessions/ikigai-v1.md` with the documented shape: H1 title, prose section with per-framework H2 sub-heading, `---` separator, YAML appendix with all five keys (questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, re-entry-markers). Fill in minimal placeholder content.

Parse the appendix YAML:

```
cd /data/projects/wp-component-editor/ && python3 -c "import yaml; content = open('.context/discovery/subjects/audit-probe/sessions/ikigai-v1.md').read(); appendix = content.split('---')[1] if '---' in content else ''; yaml.safe_load(appendix)"
```

Does the appendix parse cleanly? Is the shape self-consistent? A documented shape that doesn't produce a parseable artefact is a HIGH finding.

Delete the synthetic artefact:

```
cd /data/projects/wp-component-editor/ && rm -rf .context/discovery/subjects/audit-probe/
```

### 3e — Per-framework facilitator-notes consistency

For each of the four identity frameworks, compare the SKILL.md's facilitator-notes paragraph against the framework's own detail file (`.frameworks/discovery/templates/frameworks/{framework-id}.md` or equivalently the copied `.context/discovery/frameworks/{framework-id}.md`). Look for:

- Contradictions (SKILL.md says one thing, detail file says another)
- Generic facilitation advice that doesn't differentiate per framework
- Missing framework-specific rhythm or tone that the detail file calls out

Contradictions are MEDIUM findings; generic non-differentiation is MEDIUM; missing detail-file-aligned rhythm is LOW.

### 3f — Boundaries section substantiveness

Re-read the SKILL.md's Boundaries section. Confirm it explicitly names:

- Main-thread operation (runs in the main conversation thread)
- No sub-agent spawning
- Phase gates required for re-entry
- Scope limited to identity category
- Read-only against the question corpus (no weight mutations, no new questions, no retirements)
- Does not run init; if tree missing, refuses

Any missing statement is a finding. The main-thread / no-sub-agent statement is load-bearing for `conversational-vs-autonomous` — its absence is HIGH.

### 3g — Portability re-grep of the SKILL.md

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/discovery-identity/SKILL.md
```

Expected result: zero hits (the SKILL.md was portability-grepped by disc-4-1's evaluator; this is a re-confirmation, layer 3 applied at audit time). "Peter Docker" as a surname in author citations is an observation-only false positive (same note as disc-4-1 evaluator).

## Step 4 — Catalogue Findings

For each discrepancy between what the SKILL.md declares and what the audit produced or would produce, record a finding with:

- **Category:** schema-consistency / phase-gate / contract-element / facilitator-notes / boundaries / portability / pre-init-refusal
- **Severity:** critical (discovery-identity produces a broken artefact or cannot run; breaks Phase 5 replication) / high (documented behaviour is ambiguous or contradicts init's output; Boundaries missing a load-bearing statement) / medium (cosmetic or documentation mismatch; facilitator-notes contradiction) / low (minor wording nit)
- **Symptom:** what the audit observed
- **Expected:** what the SKILL.md or spec claims should happen
- **Suspected fix location:** the specific section/element/paragraph in `.frameworks/discovery/routes/discovery-identity/SKILL.md` that needs editing
- **Proposed fix shape:** one-line description of what would resolve the finding (do not implement — record only)

Do NOT attempt fixes. Record all findings in the deliverable.

## Step 5 — Restore the Working Tree

The `.context/discovery/` tree created during simulation must NOT persist after the audit. Delete it:

```
cd /data/projects/wp-component-editor/ && rm -rf .context/discovery/
```

Confirm the tree is gone:

```
cd /data/projects/wp-component-editor/ && ls -la .context/discovery/ 2>&1 | head -2
```

Run `git status` to confirm the working tree is clean except for:
- `.context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md` (the deliverable you will write next)
- Task-folder bookkeeping (handoffs, process reflections)

If any file under `.context/discovery/`, `.frameworks/discovery/routes/discovery-identity/`, or `.frameworks/discovery/routes/init/` appears in `git status` as modified, flag it and investigate — a leaked artefact is a process finding.

## Step 6 — Write the Deliverable

Write `generator/findings.md` in this task folder. Structure follows the default audit-deliverable shape from `.context/praxis/templates/generator/audit.md`:

1. **Header** — audit date, task ID, working-tree-at-start assertion (clean), target audited (`.frameworks/discovery/routes/discovery-identity/SKILL.md`), populated-tree assertion (init simulated, 13 frameworks + 13 question corpora confirmed), simulation-isolation assertion (`.context/discovery/` was clean at start and is clean at end), autonomous-scope assertion (live facilitation not exercisable; recorded as named out-of-scope observation below).

2. **Summary** — counts by severity. Example: "0 critical, 1 high, 3 medium, 1 low". One-line overall verdict: would discovery-identity produce a usable session artefact and handle the full flow the spec's acceptance criteria name, given what is autonomously exercisable? What portion of the acceptance criteria requires live facilitation to verify?

3. **Per-unit verdict table** — one row per contract element and phase gate:

   | Unit | Verdict | Notes |
   |------|---------|-------|
   | Phase 1 gate | pass / partial / fail | ... |
   | Phase 2 gate | ... | ... |
   | Phase 3 gate | ... | ... |
   | Phase 4 gate | ... | ... |
   | Element 1 (re-entry) | ... | ... |
   | Element 2 (skip-with-reason) | ... | ... |
   | Element 3 (coverage tracking) | ... | ... |
   | Element 4 (artefact format) | ... | ... |
   | Pre-init refusal | ... | ... |
   | Boundaries section | ... | ... |
   | Portability layer 1 re-grep | ... | ... |

4. **Findings** (grouped by severity) — one subsection per finding with the fields described in Step 4 above.

5. **Recommendations for successors** — the formal handoff to the phase review (disc-4-review). Name the findings that a remediation task (review-fix) would close, estimate aggregate remediation complexity, recommend a decomposition if the total exceeds a coordinated-fix threshold (typically 3hr). If findings are cosmetic-only, state that explicitly. If the HIGH findings include a load-bearing issue (missing Boundaries statement, documented artefact shape that doesn't parse, phase-gate collapse), flag as "cannot proceed to Phase 5 replication without fix" and recommend BLOCK or REQUEST_CHANGES verdict to the reviewer.

6. **Out-of-scope observations** — at minimum, include the two named observations this task's scope requires:
   - **"Live facilitation not exercisable autonomously"** — the dialogic portion of discovery-identity (real question deployment against a real subject, receiving depthful answers, re-entry mid-session) cannot be exercised by a coding agent. A human-paired live session run is the follow-up if desired. This observation is structural to the audit scope, not a finding.
   - **"Open init findings from disc-3-review"** — if the audit encountered friction attributable to init's pending review-fix (nested-fence in File 2, prose-only copy directives), note it here as out-of-scope rather than cataloguing init findings in Step 4 (disc-3-review owns them).
   
   Any other observation the audit noticed but correctly declined to fix goes here as well.

7. **Git status confirmation** — an assertion that `git status` shows only the deliverable and allowed task-folder artefacts at handoff time. Include the verbatim `git status` output.

Be specific. Cite paths with line numbers where possible. A finding like "Element 4's YAML appendix has an issue" should say "Element 4, line X of the fenced YAML example — `questions-deployed` entry field `confidence-on-answer` is documented as enum but examples use free-form string".

## Discipline Reminders

- **No fixes.** Every temptation to silently clean up a typo, patch an inline schema error, re-shape a section, must be refused. Findings flow to the phase review; the review routes remediation.
- **No staging, no committing.** The orchestrator commits after documentation.
- **Restore before handoff.** `.context/discovery/` must not exist on disk when you write the process reflection. `git status` must be clean except for the deliverable and task-folder artefacts.
- **Honesty about scope.** The autonomous-vs-live boundary is documented as an out-of-scope observation, not hand-waved. A findings document that claims coverage of live facilitation would mislead the phase review.
