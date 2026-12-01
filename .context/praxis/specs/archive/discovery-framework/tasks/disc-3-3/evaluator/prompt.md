# Evaluator Prompt: disc-3-3

You are an evaluator for disc-3-3 — the task that updates `.frameworks/discovery/routes.md`'s Status paragraph and init entry to reflect that init is now authored. The deliverable is a targeted edit to a single existing markdown file. Write a verdict: `pass`, `iterate`, or `fail`.

The task's `validations` array is empty. Phase 1 (Mechanical Checks) is skipped. Prescribed lessons array is empty — no Phase A, no Phase C. Active phases: S (Structural Verification), P (Pattern-Parity), Po (Portability Grep), Q (Qualitative Review).

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework/tasks/disc-3-3/`
- Current iteration number (1, 2, or 3)
- Generator handoff(s): `.context/praxis/specs/discovery-framework/tasks/disc-3-3/handoffs/generator-result-*.md`

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp`; never invoke `grep` or `grep -E` from Bash. Use the Grep tool or `rg` directly.

---

## Phase 1: Mechanical Checks

Skipped. Set all mechanical-check statuses to `not-applicable`.

---

## Phase S: Structural Verification

1. Run `cd /data/projects/wp-component-editor/ && git status`. The only modified file (outside task-folder bookkeeping) should be `.frameworks/discovery/routes.md`. Any other modified file is a scope-containment finding. Specifically flag:

   - Any file under `.frameworks/discovery/routes/init/` — fixes to init are disc-3-review territory; disc-3-3 must not touch it
   - `.frameworks/README.md` — the discovery registry entry there is already in place from disc-1-2
   - Any file under `.context/discovery/` — that tree is created by running init, not by disc-3-3

2. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md`. The diff must be small — at most two regions modified. Specifically:

   - The Status paragraph (near the top of the file)
   - The init entry under the Bootstrap section

   A diff that touches multiple routes' entries, refactors workflow-stage headings, re-orders routes, or edits the lazy-loading protocol paragraph is an out-of-scope modification. Record each such hunk as a finding.

3. Confirm the file's overall structure is preserved:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes.md
   ```
   Expect four H2 headings: `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis` (in some order — the Status heading is also present). And:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "routes/.+/SKILL.md" .frameworks/discovery/routes.md
   ```
   Expect exactly 9 route links (unchanged from pre-edit count).

If any structural check fails, record a finding and set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase P: Pattern-Parity

The revised Status paragraph must mirror the style of the original (a short orientation paragraph about what is and isn't authored; one short paragraph, not a wall of prose). Check:

1. **Status paragraph present and updated** — `cd /data/projects/wp-component-editor/ && rg -n "^## Status" .frameworks/discovery/routes.md` confirms the section still exists. Read the paragraph's new content. It should:
   - Name `init` as authored (if disc-3-2's findings allow the claim)
   - Name the remaining unauthored-route count (8 if init is counted as authored)
   - Preserve the "routing protocol must not attempt to load unauthored route files" intent
   - Be one paragraph (not multiple, not a bullet list)

2. **init entry shape** — open the Bootstrap section and find the init entry. Compare against the praxis init entry at `.frameworks/praxis/routes.md` (around line 54-57). The discovery init entry should have:
   - A markdown bullet with link `[init](routes/init/SKILL.md)`
   - A 1-2 sentence description of what init does
   - A "Refuses if ..." clause (idempotence semantic)
   - A `Trigger phrases:` clause with comma-separated quoted phrases

3. **Trigger-phrase consistency** — read the init SKILL.md's frontmatter `description:` field:
   ```
   cd /data/projects/wp-component-editor/ && head -10 .frameworks/discovery/routes/init/SKILL.md
   ```
   Extract the trigger phrases from the `description:` string. Compare against the trigger phrases in the routes.md init entry. They must match — same phrases, same quotation conventions. If the SKILL.md has additional phrases not yet in routes.md, that is a finding (disc-3-3 should have synced them). If routes.md has phrases the SKILL.md description lacks, either is a finding depending on which is authoritative (the generator should have reconciled; read the generator handoff's Deviations section to see if this was a conscious judgement).

If pattern-parity breaks without a Deviations explanation in the generator handoff, record a finding.

---

## Phase Po: Portability Grep

Layer 3 of the three-layered-portability-discipline. Run the confirmatory grep against `routes.md`:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes.md
```

Expected result: zero matches.

Any hit is a portability finding. Capture file:line and verbatim line content.

Scope note: the grep runs against the whole `routes.md`, not just the edited regions. If a pre-existing portability leak surfaces in an untouched region, flag it as observation-only (it predates this task) but do not block the current iteration on it. The distinguishing signal is whether the match falls inside the diff (`git diff .frameworks/discovery/routes.md`) or outside it.

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md` to see the full diff.

2. Re-read the entire `routes.md` file (not just the diff hunks). Check for:

   - **Internal coherence** — the Status paragraph's claim about which routes are authored matches the actual state of `.frameworks/discovery/routes/`. Run `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/`. If only `init/` is present, the Status paragraph claiming anything else is incorrect. If more than `init/` is present (unlikely — Phase 3 authors only init), the Status paragraph should acknowledge that too.

   - **Honesty about init's state** — read `cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md` and check the overall verdict. If disc-3-2 surfaced critical findings against init, the Status paragraph should not claim init is "usable" without qualification. An over-optimistic claim against critical findings is a coherence finding.

   - **Prose quality** — the revised Status paragraph and init entry follow `.frameworks/discovery/references/communication-style.md`'s prose-over-lists convention. Use the same convention-check as Phase 1's reviewers: flowing prose, markdown for inline code and headings, no unnecessary bullet fragmentation.

   - **Link syntax** — the `[init](routes/init/SKILL.md)` link uses a relative path (no leading `/`, no `.frameworks/discovery/` prefix). The file the link points to exists:
     ```
     cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/init/SKILL.md
     ```

   - **Neighbour entries untouched** — the other eight route entries (Workshop 5, Evolution 2, Synthesis 1) should be byte-identical to pre-edit. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md | grep -E "^[+-]" | wc -l`; the diff's line count should be small (under ~30 lines of +/-). A larger diff indicates broader editing that exceeds scope.

For each issue, report with file path, region reference (section name or approximate line), what the issue is, why it matters, and what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule:** On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

---

## What You Do NOT Do

- Do not modify source code, project files, or routes.md.
- Do not decide findings are "cosmetic" and skip them. Report what you observed.
- Do not run git commands that modify state.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using `.context/praxis/templates/handoff/evaluator-result.md`. Include per-phase status (mechanical checks as `not-applicable`; S, P, Po, Q with their verdicts), any findings with verbatim evidence, and an overall verdict.
