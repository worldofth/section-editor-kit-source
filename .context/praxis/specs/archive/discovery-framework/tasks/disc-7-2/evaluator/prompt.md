# Evaluator: disc-7-2 — Routes.md Update for Evolution-Loop and Synthesis Routes

You are an evaluator for a markdown-only task. The deliverable is a targeted Edit against `.frameworks/discovery/routes.md` rewriting the Status paragraph and (conditionally) updating any route entry's trigger-phrase clause that drifted from the SKILL.md it links to. The task's `validations` array is empty.

The verification burden falls on Structural Verification (Phase S), Pattern-Parity (Phase P), Portability Grep (Phase Po), and Qualitative Review (Phase Q). Phase A does NOT fire (the task does not prescribe `acceptance-criteria`). Phase C does NOT fire (no `spec-assumption-verification`).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && ...`.

Search-tool discipline: `grep` is aliased to `rp` in zsh — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or `rg` directly.

Read the task's `lessons` array from `.context/praxis/specs/discovery-framework/tasks/index.yaml`: empty (`[]`). No conditional phases fire from lesson prescription.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes, verify only the named fixes plus re-run Phase Po. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S — Structural Verification

1. Run `cd /data/projects/wp-component-editor/ && git status`. The only modified file should be `.frameworks/discovery/routes.md` plus task-folder bookkeeping (handoff artefacts under `.context/praxis/specs/discovery-framework/tasks/disc-7-2/handoffs/`). No other files in `.frameworks/`, `.context/`, or `.claude/` should appear. SKILL.md files MUST NOT appear in `git status` — disc-7-2 reads them but does not edit them.

2. Run `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes.md`. The expected H2 set is unchanged from the prior version: `## Status`, `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis`. No new H2 added, no H2 removed.

3. Run `cd /data/projects/wp-component-editor/ && rg -n "^- \[" .frameworks/discovery/routes.md`. Count the route-link bullets. The expected count is **8**: init, discovery (orchestrator), discovery-identity, discovery-positioning, discovery-audience, discovery-messaging, category-retrospective, review-questions, synthesise-foundation — wait, that is 9. Recount: init under Bootstrap (1) + discovery, discovery-identity, discovery-positioning, discovery-audience, discovery-messaging under Workshop (5) + category-retrospective, review-questions under Evolution (2) + synthesise-foundation under Synthesis (1) = **9**. Confirm 9 route-link bullets are present, none added, none removed.

### Predecessor-Artefact Existence Check

Run:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/init/SKILL.md .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md .frameworks/discovery/routes/synthesise-foundation/SKILL.md
```

Every one of these eight files must exist (the routes.md links them all and the Status paragraph claims they are authored). Separately confirm that `.frameworks/discovery/routes/discovery/SKILL.md` does NOT exist:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery/SKILL.md 2>&1 || true
```

Expected: "No such file or directory" (or equivalent). The orchestrator is the only route the Status paragraph should still call out as target-only.

If any of the eight authored SKILL.mds is missing, the Status paragraph would link to a non-existent file — that is a finding even if the prose is correct.

## Phase P — Pattern-Parity

1. Status-paragraph accuracy. Read the new Status paragraph (the prose paragraph immediately after `## Status`). Verify it states:
   - init is authored and usable.
   - The four category-session skills (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging) are authored.
   - category-retrospective and review-questions (the Evolution routes) are authored.
   - synthesise-foundation (the Synthesis route) is authored.
   - The discovery orchestrator under Workshop is the only remaining target-only route.
   - The routing-protocol caveat (do not attempt to load an unauthored route file) is preserved.

   The paragraph should be prose, not a bulleted list. Length should be similar to the existing paragraph (within ±50%).

2. Trigger-phrase parity. For each of the seven currently-authored routes (init, discovery-identity, discovery-positioning, discovery-audience, discovery-messaging, category-retrospective, review-questions, synthesise-foundation = 8 routes — the orchestrator is excluded because its SKILL.md does not exist), compare the trigger-phrase clause in routes.md against the corresponding SKILL.md frontmatter description's trigger phrases.

   For each route, run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "Trigger phrases:" .frameworks/discovery/routes.md
   cd /data/projects/wp-component-editor/ && rg -n "^description:|Triggers on" .frameworks/discovery/routes/{route-name}/SKILL.md
   ```

   The set of comma-separated quoted phrases after "Trigger phrases:" in routes.md must match the set after "Triggers on" in the SKILL.md frontmatter description. The order may vary. The two sets must contain the same phrases.

   For synthesise-foundation specifically: confirm the routes.md entry's trigger phrases match what disc-7-1's SKILL.md frontmatter declares. The routes.md entry should NOT have been changed in description prose by this task — only its trigger-phrase clause if drift is present.

   If any drift exists between routes.md and a SKILL.md, that is a finding only if the generator did not apply the corresponding fix. If the generator's handoff reports applying a trigger-phrase parity edit, verify the edit landed correctly. If the generator's handoff reports parity passed without changes, verify that claim independently.

3. Discovery orchestrator entry preservation. The `- [discovery]` entry under Workshop should be unchanged from before disc-7-2 ran. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md` and confirm the orchestrator's bullet line is not in the diff.

## Phase Po — Portability Grep

Run the confirmatory grep against the new Status paragraph and any trigger-phrase clauses the generator edited:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes.md
```

Expected: zero matches. Pre-existing matches in untouched regions of the file (if any — there should not be any) are observation-only; matches inside the diff are findings.

## Phase Q — Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md`. The diff should be a focused Status paragraph rewrite plus (at most) trigger-phrase clause edits. Anything else in the diff (route descriptions, headings, link paths, ordering changes) is a scope-bleed finding.

2. Re-read the new Status paragraph in full. Check for:

   - **Internal coherence** — the paragraph should flow as a single narrative naming what is authored and what remains. No half-edited fragments from the previous paragraph.
   - **Stale-status accuracy** — confirm no route the file claims is authored is actually missing on disk (re-run the predecessor-artefact existence check from Phase S if uncertain).
   - **Routing-protocol caveat preserved** — the closing sentence about not attempting to load an unauthored route file should be present, since the discovery orchestrator is still target-only.
   - **Prose-over-lists** — the paragraph should be prose, not a bulleted list. The convention from `.frameworks/discovery/references/communication-style.md` applies: lists only for genuinely discrete items. A status narrative is not a discrete-items case.
   - **No mention of disc-7-2 itself or task IDs** — the Status paragraph is framework-level documentation; it should not reference the spec or its task IDs. Generic prose ("after subsequent phases authored each remaining route") is the right register; specific task IDs are project-internal noise that does not belong in a portable framework's routes.md.

3. If trigger-phrase parity edits were applied to any entry, verify each edit:

   - The clause sits inside its existing entry's bullet, not in a new line.
   - The clause's quoted phrases match the corresponding SKILL.md frontmatter's trigger-phrase set verbatim (allowing reordering).
   - No description-prose changes ride alongside the clause edit. The clause edit is mechanical; description rewriting would be scope-bleed.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and line numbers.
- Do not flag style preferences or nitpicks.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-7-2/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- Do not modify the deliverable or any project files.
- Do not interpret findings as ignorable.
- Do not run git commands that modify state.
- Do not summarise error output.

## Output Format

Write the evaluator result to `.context/praxis/specs/discovery-framework/tasks/disc-7-2/handoffs/evaluator-result-{N}.md` using `.context/praxis/templates/handoff/evaluator-result.md`.
