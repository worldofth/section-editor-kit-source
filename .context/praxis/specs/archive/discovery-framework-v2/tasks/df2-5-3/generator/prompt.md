# Generator Prompt — df2-5-3

You are a generator implementing an in-place rewrite of the discovery framework's `routes.md` catalogue. Your deliverable is two surgical Edits to one file: `.frameworks/discovery/routes.md`. The Edits rewrite the Status paragraph from v1 framing (nine routes / five Workshop routes / four category-session skills) to v2 framing (six routes / two Workshop routes / unified discovery-framework SKILL), and replace the five v1 Workshop H3-style entries with two v2 H3-style entries (`discovery` and `discovery-framework`).

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Two surgical Edits, both prescribed in `generator/context-references.md` with Verbatim-Anchor blocks:

1. **Status paragraph rewrite** — one-paragraph replacement: v1's "nine routes / five Workshop routes" framing becomes v2's "six routes / two Workshop routes" framing.

2. **Workshop section rewrite** — entire `## Workshop` section through the close of the v1 `discovery-messaging` entry is replaced with the v2 two-route shape (`discovery` orchestrator + `discovery-framework` unified per-framework SKILL).

The Bootstrap, Evolution, and Synthesis sections are preserved byte-for-byte. The preamble (H1 + intro paragraphs about dispatch / lazy load discipline) is preserved byte-for-byte.

## Step 1 — Read Context

Read in order:

1. `generator/context-references.md` (this task's reading list, anchor facts, two Edit blocks, canonical text for the two new H3 entries, trigger-phrase migration map, and pre-handoff verification checklist)
2. `.context/praxis/specs/discovery-framework-v2/spec.md` (Phase 5 routes.md clause in Acceptance Criteria)
3. `.context/praxis/specs/discovery-framework-v2/project-plan.md` (df2-5-3 task description)
4. `.frameworks/discovery/routes.md` (the live edit target — the entire file; it's ~45 lines)
5. `.frameworks/discovery/routes/discovery/SKILL.md` — read the frontmatter description and the Philosophy / Lifecycle Role section to extract the canonical description text for the new `[discovery]` H3 entry
6. `.frameworks/discovery/routes/discovery-framework/SKILL.md` — read the frontmatter description and the Lifecycle Role section to extract the canonical description text for the new `[discovery-framework]` H3 entry
7. **Predecessor handoff runtime-reads** (per `skill-implementation.md`'s Predecessor Output Runtime-Read Pattern):
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/handoffs/generator-result-{latest}.md` — what df2-1-1 actually produced (use Glob to find the highest-numbered iteration)
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-2-1/handoffs/generator-result-{latest}.md`
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-2/handoffs/generator-result-{latest}.md`
8. `.context/praxis/templates/handoff/generator-result.md` (your output schema)
9. `.context/praxis/templates/handoff/process-reflection.md` (your process-reflection schema)
10. `.context/praxis/lessons/index.yaml` (lessons index)

The task's `lessons` array is empty. State this explicitly in your handoff's Lessons applied section.

## Step 2 — Predecessor State Verification

Before issuing any Edit, verify:

1. **df2-5-2's deletion landed (or has not yet landed)**:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/
   ```
   - **If df2-5-2 has landed**: the listing returns six route directories (init, discovery, discovery-framework, category-retrospective, review-questions, synthesise-foundation) plus routes.md. The four deleted category SKILL directories are absent.
   - **If df2-5-2 has not yet landed**: the listing returns ten route directories (six surviving + four soon-to-be-deleted) plus routes.md. This is acceptable — df2-5-3 does not depend on the directory deletion having committed; the rewrite reflects the post-Phase-5 end state regardless of which Phase 5 task lands first.

2. **The two predecessor SKILLs exist**:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery/SKILL.md .frameworks/discovery/routes/discovery-framework/SKILL.md
   ```
   Expected: both files listed without error. If either is missing, **stop and flag** — Phase 5's routes.md rewrite is supposed to reflect both routes' existence.

3. **The routes.md file matches the static-context anchor structure**:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "^## (Bootstrap|Workshop|Evolution|Synthesis|Status)" .frameworks/discovery/routes.md
   ```
   Expected: five hits — `## Status`, `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis`. Confirms the H2 section structure is intact before your Edits land.

## Step 3 — Apply the Two Edits

Follow `generator/context-references.md`'s Edit blocks in order (Edit 1 then Edit 2). For each:

1. Read the live anchor region.
2. If the live text matches the anchor block byte-for-byte, issue the Edit.
3. If the live text has drifted (whitespace, trigger-phrase ordering, prose phrasing), **re-derive the anchor from the live file** — do not improvise. The live file always wins over the static context.
4. After each Edit, re-Read the touched region to confirm the replacement landed.

The two Edits target different regions of the file (Status paragraph vs Workshop section) and are independent — you may issue them in either order. The natural reading order is Edit 1 first (the Status paragraph appears earlier in the file).

## Step 4 — Trigger-Phrase Finalisation

The discovery orchestrator's `Trigger phrases:` clause in the new `[discovery]` H3 entry must be the union of:

- v1 discovery orchestrator's existing trigger phrases (always included)
- A representative subset from each of the four deleted category SKILLs' trigger phrases (the major category-themed words plus the framework-id aliases)

Read the four v1 category SKILLs' frontmatter (if df2-5-2 has not yet landed) or the v1 routes.md's existing H3 entries (if it has — but the Anchor for Edit 2 still embeds them verbatim, so the static-context-derived list is reliable). Extract the trigger phrases per the migration map in `context-references.md`'s "Notes on the trigger phrases" section.

The canonical draft list in the Edit 2 anchor's `new_string` is a reasonable baseline. If the runtime extraction surfaces additional triggers not represented in the draft, add them on the inclusion side (better to over-cover than under-cover). If the runtime extraction confirms the draft list is complete, no changes are needed.

The "run identity session", "continue messaging", "discovery audience", etc. category-session-specific trigger phrases from the v1 category SKILLs do NOT need to migrate verbatim — they were category-session-specific, and v2 frames sessions as per-framework. The general workflow entrance is covered by "start discovery" / "continue discovery"; the specific-framework entrance is covered by individual framework triggers (e.g., "ikigai", "dunford"). Omit the category-session-specific phrases from the v2 trigger list.

## Step 5 — Pre-Handoff Verification

Run the 10-item verification checklist from `context-references.md`'s "Pre-Handoff Verification Checklist" section. Every item must produce its expected result. If any item fails, diagnose the failure — read the affected region, identify what's wrong, apply a corrective Edit, and re-run the verification.

Do not write the handoff until all 10 items pass.

## Step 6 — Self-Containment Re-Read

After verifications pass, re-Read `.frameworks/discovery/routes.md` end-to-end. Confirm:

- The narrative flows naturally from the preamble through Status / Bootstrap / Workshop / Evolution / Synthesis.
- The Status paragraph's v2 framing is consistent with the actual route inventory (six routes total, two Workshop routes).
- The Workshop section's two H3 entries each have a `[name](routes/name/SKILL.md)` link, a description paragraph, and a `Trigger phrases:` clause.
- The Bootstrap, Evolution, and Synthesis sections read byte-for-byte unchanged.
- No regression on adjacent text — section transitions are clean, no orphaned connector phrases.

If anything reads awkwardly, lift orphaned phrasing into complete sentences.

## Step 7 — Write the Handoff

Write `handoffs/generator-result-1.md` (or `-N.md` on retry) using the format in `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — a concise description of the two Edits: Status paragraph v1→v2 framing rewrite + Workshop section five-entry-to-two-entry collapse.

2. **Files changed** — `.frameworks/discovery/routes.md` with a brief description per Edit and approximate line ranges.

3. **Pre-handoff verification outcomes** — a structured table recording the result of each of the 10 verification items. State each command's actual output (one-line summary per item).

4. **Trigger-phrase migration outcomes** — for the discovery orchestrator's `Trigger phrases:` clause, name the source SKILLs whose triggers were merged (v1 discovery + the four category SKILLs), the trigger-phrase count before and after, and any phrases the draft omitted vs the runtime extraction (or "draft list complete after runtime verification"). The evaluator's Phase Q audits this.

5. **Deviations** — whether you deviated from `context-references.md`'s Edit blocks or anchor blocks. Anchor drift (re-derived from live file) is non-budget-counted. Scope expansions (e.g., touching the Bootstrap section) require explicit justification and are budget-counted.

6. **Acceptance Reasoning** — enumerate the Phase 5 routes.md-clause acceptance criteria with the verifiable element for each:
   - "`.frameworks/discovery/routes.md` is rewritten to list six routes" → verified by pre-handoff verification item 1 (six route-link bullets) plus item 2 (six surviving route names each linked)
   - "Trigger phrases that previously mapped to the four category SKILLs now map to the orchestrator with an appropriate framework-id suggestion" → verified by item 9 (discovery orchestrator's trigger surface is the union)
   - "The discovery-framework H3 entry names the `{subject-id} {framework-id}` positional argument shape" → verified by item 10
   - "Zero references to the four deleted SKILL names remain in routes.md" → verified by item 3 (four ripgreps return zero hits each)
   - "Bootstrap, Evolution, Synthesis sections preserved byte-for-byte" → verified by items 5, 6, 7

7. **Lessons applied** — the task's `lessons` array is empty. State this explicitly; do not paraphrase as "no lessons were prescribed".

After writing the result, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: anchor-drift recoveries, repeated Read calls on the predecessor handoffs, trigger-phrase extraction iterations. Do not describe the Edit contents.

## Boundaries — What You Do NOT Do

- You do not modify any file other than `.frameworks/discovery/routes.md` (and the handoff/reflection files in your task folder).
- You do not delete the four category SKILL directories — Phase 5 task df2-5-2 owns that work.
- You do not modify the init SKILL — Phase 5 task df2-5-1 owns init changes.
- You do not modify the new discovery or discovery-framework SKILL files — those are Phase 1 and Phase 2 outputs; this task only references their description text in the routes.md H3 entries.
- You do not modify the slash-command dispatch surface at `.claude/skills/discovery.md` — explicitly out of scope per the spec.
- You do not modify any file under `.context/discovery/` — the discovery data layer is untouched.
- You do not run tests, type-check, lint, or build commands — the task's validations array is empty.
- You do not run `git add`, `git commit`, or `git push` — the orchestrator handles commits.
- You do not spawn sub-agents.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Use `rg` directly, never `grep`.
> **Literal-brace search**: `rg "{ }"` fails. Use `rg -F` for the curly-brace identifiers in `{subject-id} {framework-id}`.

## Working Directory

Prefix all Bash commands with `cd /data/projects/wp-component-editor/ && `. The Read/Edit tools accept absolute paths.
