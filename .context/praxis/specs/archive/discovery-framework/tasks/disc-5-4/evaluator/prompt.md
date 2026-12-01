# Evaluator: routes.md Status update

You are evaluating disc-5-4: a small edit to `.frameworks/discovery/routes.md` updating the Status paragraph to mark the four category-session skills authored, plus optional trigger-phrase alignment edits to the four Workshop-section route entries. Markdown-only deliverable; `validations: []`. Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md`.

## Working directory

Prefix all bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Phases to run

`lessons` is `[]` (empty). Run S, P, Po, Q only. Skip C and A.

## Phase S — Structural Verification

1. `cd /data/projects/wp-component-editor/ && git diff --stat .frameworks/discovery/routes.md` — confirm only `routes.md` is modified.
2. `cd /data/projects/wp-component-editor/ && git status` — only `routes.md` and task-folder bookkeeping artefacts. No SKILL.md files modified.
3. `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes.md` — confirm five H2 headings still present in order: Status, Bootstrap, Workshop, Evolution, Synthesis.

## Phase P — Pattern-Parity

The pattern source is the prior state of `.frameworks/discovery/routes.md` (preserved structure) and the parallel `.frameworks/praxis/routes.md` (for the Status-paragraph wording shape).

1. The Status paragraph should remain a single paragraph that names which routes are authored and which are target-only.
2. The Workshop section structure should be unchanged: each entry is a `[name](routes/.../SKILL.md)` link followed by a description and a `Trigger phrases:` line.
3. No new H2 sections added; no H2 sections removed.

## Phase Po — Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes.md
```

Zero hits.

## Phase Q — Qualitative Review

1. Read the updated `.frameworks/discovery/routes.md` in full.
2. Status paragraph accuracy:
   - Names all five authored routes (init, discovery-identity, discovery-positioning, discovery-audience, discovery-messaging).
   - Names all four target-only routes (discovery orchestrator, category-retrospective, review-questions, synthesise-foundation).
   - Preserves the routing-protocol caveat (do not attempt to load unauthored route files).
3. Trigger-phrase alignment:
   - For each of the four category routes, read the routes.md `Trigger phrases:` line and the SKILL.md `description` field's trigger-phrase set. They should be consistent — the routes.md entry is a faithful summary of the SKILL.md description's triggers.
   - Spot-check by running, for each of the four routes:
     ```
     cd /data/projects/wp-component-editor/ && rg -n "Triggers on" .frameworks/discovery/routes/discovery-positioning/SKILL.md
     cd /data/projects/wp-component-editor/ && rg -n "Trigger phrases" .frameworks/discovery/routes.md
     ```
     and confirming the trigger phrases in routes.md align with the SKILL.md.
   - The orchestrator entry should be unchanged.
4. Parenthetical framework-list alignment (per Phase 5 review T-rec-5):
   - For each category route entry in routes.md's Workshop section, the parenthetical framework list in the description prose must match the framework count and names scoped by the SKILL.md frontmatter's `description` field. For example, if `discovery-positioning/SKILL.md`'s frontmatter description names three frameworks (`dunford-positioning`, `three-word-brief`, `jobs-to-be-done`), the routes.md parenthetical must enumerate the same three frameworks in reader-friendly form (April Dunford positioning, three-word brief, jobs-to-be-done). Undercounts and vague "and related" phrasing are findings.
   - Spot-check by reading each SKILL.md frontmatter description field and confirming the routes.md parenthetical enumerates the same count.
5. Internal coherence:
   - All link targets resolve (`routes/<name>/SKILL.md` paths exist for the five authored routes; the four unauthored routes' link targets also remain — they will resolve in later phases).
   - Run:
     ```
     cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/init/SKILL.md .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md
     ```
     All five should exist.
6. Run `git diff .frameworks/discovery/routes.md` and confirm the diff is scope-contained (Status paragraph + Workshop-section trigger phrases + Workshop-section parenthetical framework lists only; no edits to other sections).

If issues found, set `iterate`.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All phases pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Process reflection

Write to `handoffs/process-reflection-evaluator.md`. Tool-call friction.

## Output format

Write to `handoffs/evaluator-result-{N}.md`.
