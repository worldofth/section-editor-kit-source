# Generator Prompt — mf-1-1: Dispatch Skill, Routes Catalogue, Docs, Communication-Style, Framework Registration

You are a generator authoring the marketing framework's dispatch and catalogue surface: the `/marketing` dispatch skill, the 11-route catalogue, the framework docs README, the communication-style reference, and the framework-registry registration — including a human-approved backfill of the missing brand registry entry.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

This is the first task of the marketing-framework spec. Nothing under `.frameworks/marketing/` or `.claude/skills/marketing/` exists yet; you create the first files.

## Step 1 — Read Context (batch these reads at session start)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirements 1 and 11, the Data Models section (the canonical route inventory), and the Architecture Overview. The Data Models tree names the 11 routes this catalogue must list.
2. `.claude/skills/praxis/SKILL.md` — the dispatch-skill contract wording: Dispatch, Empty Arg, and Unknown Route sections. This is the strictest donor (explicit unknown-route fail-fast with no-autocomplete rule); mirror its contract structure.
3. `.claude/skills/brand/SKILL.md` — the most recent sibling dispatch skill. Mirror its YAML frontmatter field set and tone exactly; confirm the field set by reading it, do not assume.
4. `.frameworks/brand/routes.md` — the grouped catalogue format donor: preamble (dispatch reads this file on empty-arg / unknown-route; route files are lazily loaded), Status section, H2 group headings, `### [route](routes/<route>/SKILL.md)` entry shape with description paragraph, conversational/mechanical classification sentence, and trigger phrases.
5. `.frameworks/README.md` — the framework registry. Read the `### praxis` (line ~9) and `### discovery` (line ~15) entries as the registry-entry shape to replicate, and the `## Framework and Context Convention` section whose promises your new entries must keep.
6. `.frameworks/brand/references/communication-style.md` — the file to adapt near-verbatim.
7. `.frameworks/brand/docs/README.md` — the framework docs README shape donor.
8. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output schemas.

Codebase-fact claims in this prompt (paths, line numbers, entry counts) are hypotheses at dispatch time — verify against the live files as you read; the live files win.

## Deliverables (five)

Author them in this order — the registry edit (deliverable 5) links to `marketing/routes.md`, so that file must exist first. Run `ls .frameworks/marketing/routes.md` before writing the registry entry (predecessor-artefact existence check, applied intra-task).

### 1. `.claude/skills/marketing/SKILL.md` — dispatch skill

YAML frontmatter mirroring the brand dispatch skill's field set. The `description` should name it as the marketing framework dispatch skill that resolves `/marketing <route>` to the route file, presents the catalogue on empty-arg, and fails fast on unknown routes.

Body sections mirror the praxis/brand dispatch contract:

- **Dispatch**: resolve `/marketing <route>` to `.frameworks/marketing/routes/<route>/SKILL.md`; check existence; read the route file directly; relay remaining positional arguments verbatim (per-route argument shapes are the route file's contract); execute in full. Do not preload additional context, do not summarise the route file, do not insert clarifying questions between dispatch and execution.
- **Empty Arg**: read `.frameworks/marketing/routes.md`, present the route catalogue, ask the user which route to invoke. Do not guess from recent context.
- **Unknown Route**: read `routes.md`, present the catalogue, report the named route does not exist, stop. Do not autocomplete to the closest match; do not fall back to another route.

**Lesson embed (`deterministic-dispatch-vs-dynamic-execution`)**: this file is deterministic dispatch only — name resolution, arg relay, catalogue presentation. It carries ZERO route-specific logic, no inference layer, no natural-language disambiguation prose, no framework-signal decision tree. All dynamic execution lives in the route files. If you find yourself writing a sentence in this file about what any specific route does beyond what the catalogue presentation requires, move it to `routes.md` or delete it.

### 2. `.frameworks/marketing/routes.md` — grouped route catalogue

Mirror the brand `routes.md` shape: preamble, `## Status`, then grouped route entries.

**Status section — accuracy is load-bearing.** At the time you write this file, NO route SKILL directories exist under `.frameworks/marketing/routes/`. State that plainly: the catalogue lists all 11 routes for completeness; `init` and `init-subject` are authored later in Phase 1; the workshop machinery (`marketing`, `marketing-framework`) in Phase 4; living documents (`log`, `review`) in Phase 5; cycle and synthesis routes (`new-cycle`, `synthesise-plan`, `check`) in Phase 6; evolution routes (`category-retrospective`, `review-questions`) in Phase 7. The evaluator checks this paragraph against the actual tree.

**Route inventory — cross-source parity with spec Data Models.** The 11 route ids and their grouping:

| Group (H2) | Routes (H3, in order) |
|---|---|
| Bootstrap | `init`, `init-subject` |
| Workshop | `marketing`, `marketing-framework` |
| Living Documents | `log`, `review` |
| Cycle | `new-cycle` |
| Synthesis | `synthesise-plan` |
| Ad-hoc | `check` |
| Evolution | `category-retrospective`, `review-questions` |

Canonical source: the spec's Data Models `routes/{...}` enumeration. Draft the ids against the spec text, not this table from memory. After authoring, run `rg -F '[<route-id>]' .frameworks/marketing/routes.md` for each of the 11 ids and confirm one hit each; run `rg -c '^### ' .frameworks/marketing/routes.md` and confirm exactly 11.

**Per-entry content.** Each entry follows the brand entry shape: `### [route-id](routes/<route-id>/SKILL.md)` heading, a description paragraph grounded in the spec's Requirements section (Requirement 1 for init/init-subject, 2 for marketing, 3–4 for marketing-framework, 5 for log/review, 6 for new-cycle, 7 for synthesise-plan, 8 for check, 10 for the evolution pair), a "This is a conversational route" / "This is a deterministic file-producing route" / "This is a mechanical route" classification sentence, when to use it, and discriminating trigger phrases. Note the marketing-specific argument shapes in the descriptions where the spec fixes them (e.g., `log {subject-id}`, `review {subject-id} {monthly|quarterly}`, `marketing-framework {subject-id} {framework-id} [{instance-id}]`).

### 3. `.frameworks/marketing/docs/README.md` — framework docs

Mirror the brand docs README shape and depth, substituting the marketing framework's own story: the SOSTAC-outer / RACE-inner spine, six ordered categories, 17 framework definitions with two repeatable ones, the cycle-scoped living-document operating system (calendar, logs, reviews), pull-based cadence awareness, and the framework/context split (`.frameworks/marketing/` portable, `.context/marketing/` project state). Draw the content from the spec's Problem Statement and Architecture Overview; do not invent mechanisms the spec does not name.

### 4. `.frameworks/marketing/references/communication-style.md`

Near-verbatim adaptation of `.frameworks/brand/references/communication-style.md`. Change only what must change for the marketing context (if anything); the donor is already project-agnostic. A byte-identical copy is acceptable if no adaptation is needed — note in your handoff which it is.

### 5. `.frameworks/README.md` — registry edit (two entries)

Two surgical Edits against the live file:

- **Backfill `### brand`** — insert after the `### discovery` entry, before the `## Framework and Context Convention` section. Same shape as the existing entries: H3 heading, `Routes index:` link line pointing at `brand/routes.md`, one description paragraph. Ground the description in what the brand framework actually is (read `.frameworks/brand/routes.md`'s preamble and the brand docs README for the vocabulary); mention the eight routes' scope (workshop facilitation across verbal/visual/system categories, corpus evolution, bundle synthesis). This backfill is human-approved scope from plan time — the brand framework shipped unregistered.
- **Add `### marketing`** — insert after the backfilled brand entry (registry order mirrors framework creation order: praxis, discovery, brand, marketing). Same shape: heading, `Routes index:` link to `marketing/routes.md`, description paragraph covering the planning surface (SOSTAC×RACE workshops, living documents, cycles) and when to read `marketing/routes.md`.

Preserve every existing line of the file outside your two insertions. Run `rg -n '^### ' .frameworks/README.md` after editing and confirm exactly four hits in order: praxis, discovery, brand, marketing.

## Portability Directive (`three-layered-portability-discipline`, layer 1)

The four `.frameworks/marketing/` deliverables ship across projects. They must contain zero authoring-project identifiers. Concretely, none of these strings may appear: `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`, and no references to this project's tooling (`npm run …`, `make up`, Docker containers, WordPress domains).

- Subject examples in prose use placeholders (`{subject-id}`) or invented neutral names (`acme-studio`) — never this project's real subjects.
- References to sibling frameworks' context trees (e.g., `.context/discovery/subjects/{subject-id}/foundation.md`) are framework-generic and allowed.
- Layer 2 of the discipline: the brand donor files are your canonical placeholder content — they are already clean. Adapt from them, never from this project's `.context/` state.
- Layer 3: the evaluator runs a confirmatory grep for the identifiers above against `.frameworks/marketing/`; a single hit is an iterate.

Exempt from the constraint: `.claude/skills/marketing/SKILL.md` and `.frameworks/README.md` are project-surface files. Their prose still should not name SEK or this project's subjects — mirror the existing registry entries, which describe frameworks generically ("used on this project").

## Boundaries

You do not create any `routes/<route>/` directory or SKILL file — mf-1-3, mf-1-4, and later phases own those. The catalogue links will dangle until those tasks land; that is the established sibling-framework precedent (the Status section documents it).

You do not create or write anything under `.context/marketing/` — the init route creates that tree at its own runtime.

You do not run tests or validation. You do not write progress entries or update task status. You do not run git commands that change state (you may run `git diff` / `git status` / `git log`). You do not spawn sub-agents.

## Output Format

When you finish, write your result to the handoff path the orchestrator provides, following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented**
2. **Files changed** — all five deliverables with brief descriptions
3. **Deviations** — whether you deviated from this prompt, and why
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim: `deterministic-dispatch-vs-dynamic-execution` (cite the concrete structural choice in the dispatch skill that realises it) and `three-layered-portability-discipline` (cite the placeholder choices you made and the strings you verified absent). If a lesson turned out not relevant, say so and why.

Include the self-check results (route-count grep, registry-heading grep, per-route-id greps) in the handoff so the evaluator can replay them.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you implemented.
