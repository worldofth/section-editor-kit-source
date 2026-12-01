# Generator Prompt — mf-6-2: `synthesise-plan` route SKILL

You are a generator authoring `.frameworks/marketing/routes/synthesise-plan/SKILL.md` — the marketing framework's plan-synthesis route. The route's runtime is a **phase-gated mechanical derivation**: the user invokes `/marketing synthesise-plan {subject-id}`, the route loads the active cycle's session artefacts (and syntheses where they exist), drafts the ~2-page `plan.md` proposal section by section with provenance, and — on explicit human acceptance — writes `subjects/{subject-id}/cycles/{cycle-id}/plan.md` and commits it. The plan is **regenerated, never hand-edited**: re-running the route overwrites the file from current sources, and any content the sessions do not carry is a named gap ("run the missing workshop"), never hand-authored prose.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Shape Declaration (read first)

This is a **phase-gated synthesis route** — the brand `synthesise-system` (bcf-6-1) archetype compressed from a nine-file bundle to a single file. Unlike mf-6-1's `new-cycle` and the `log`/`check` shapes, this route IS gated:

- **Three phases, three verbatim gates.** Load → Draft Proposal → Human Acceptance + Write, each phase ending with the canonical gating language: "Wait for user to explicitly approve moving forward, then proceed to Phase 2." / "…then proceed to Phase 3." / "Wait for user to explicitly approve moving forward." (close gate). The Phase 2 → Phase 3 gate is the human-acceptance-before-write anchor — no plan is written without explicit acceptance of the proposed content. Do not collapse any gate into an autonomous transition. The evaluator counts exactly three gate instructions.
- **Transform, not author.** The route is a transform over session artefacts. It carries zero marketing judgment of its own: it extracts, arranges, and cites; it never invents objectives, channels, themes, or allocations the sessions do not carry.
- **Main-thread conversational runtime.** Single-voice facilitation, no subagents. The SKILL's prose IS the runtime; Phase 8 behavioural validation records verbatim from it.

## Step 1 — Read these files at runtime (in this order)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirement 7, Acceptance Criterion 8, the Data Models plan row and tree, and the Architecture Overview's synthesis and terminology-discipline paragraphs.
2. `.frameworks/brand/routes/synthesise-system/SKILL.md` — the donor. Read the whole route: the Phase-Gated Synthesis Flow (three phases with their gate wordings), the Five-Element Contract (Bundle Schema / Regeneration Preservation / Provenance Discipline / Commit Discipline / Transform-Not-Author), and the Insufficient-Syntheses Refusal. Mirror the shape and the element spine; compress the multi-file bundle mechanics to the single plan.md; do not import bundle content (voice.yaml, tokens.json, rules.json, llms.txt, theme.json are brand's outputs, not this route's).
3. `.frameworks/marketing/routes/init/SKILL.md` — locate `### File 13 of 14` (the plan template — the canonical schema for the file this route writes: frontmatter `cycle-id` / `generated` / `source: synthesise-plan`, the seven H2 sections with their own derivation comments, and the never-hand-edited comment whose "run the missing workshop" line is this route's Transform-Not-Author posture stated at the template). Also locate `### File 3 of 14` (session template — the six-key appendix shape of the artefacts this route reads), `### File 7 of 14` (cycle.yaml — `capacity:` and `cadences:` blocks), and `### File 8 of 14` (kpis.yaml).
4. `.frameworks/marketing/routes/marketing-framework/SKILL.md` — the runner: the session-artefact filename grammar `{framework-id}[--{instance-id}]-v{n}.md` and where artefacts land (`cycles/{cycle-id}/sessions/`). A1 (the instance grammar) is Confirmed in the spec's AVL — cite the grammar; do not re-derive or re-test it.
5. `.frameworks/marketing/routes/new-cycle/SKILL.md` — the landed Phase 6 sibling (authored by mf-6-1, immediately before this task). Read its heading spine and gate/refusal presentation for sibling consistency, and its Boundaries (it explicitly does NOT generate plan.md — your route is the other half of that boundary). Also read mf-6-1's latest generator-result handoff at `.context/praxis/specs/marketing-framework/tasks/mf-6-1/handoffs/` for anything it flagged about the cycle tree.
6. `.frameworks/marketing/routes/review/SKILL.md` — read the quarterly Decisions element only, for one boundary fact: reviews mutate the plan's *direction* at quarter boundaries, but this route derives plan.md from sessions and syntheses, not from reviews — the plan-evolution loop routes through new-cycle, not through synthesis.
7. `.frameworks/marketing/routes.md` — confirm the synthesise-plan catalogue entry and slash-command form.
8. `.frameworks/marketing/references/communication-style.md` — prose-over-lists convention.
9. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output formats.

If the donor SKILL, init File 13, or the new-cycle SKILL is missing, stop and flag in your handoff — do not improvise from this prompt's description of them. (If mf-6-1 has not yet landed `new-cycle/SKILL.md`, that is a pipeline-ordering fault worth flagging, not something to route around.)

## Step 2 — Required structure

Follow the donor's heading spine (Philosophy and Lifecycle Role → Context Loading on Startup → Pre-init / Insufficient-Sources Refusal → Phase-Gated Synthesis Flow → Five-Element Contract → Boundaries → What This Route Does NOT Do). The SKILL must carry:

**Frontmatter** — `name: synthesise-plan`, `description` (with trigger phrases: "synthesise the plan", "generate the plan", "regenerate plan.md", "derive the marketing plan"), `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet` (runtime model — mechanical transform; distinct from this task's authoring model).

**Philosophy and Lifecycle Role** — the plan is a *view over the sessions*, not a document with its own opinions: ~2 pages, regenerated on demand, provenance walkable back to the sessions each claim came from. If the plan needs content the sessions do not carry, the fix is to run the missing workshop, not to hand-author here (File 13's own comment — carry the posture, not necessarily the byte-string). Name the boundary with the plan-evolution loop: quarterly reviews change the plan's direction via `new-cycle`'s pre-seed; this route only ever re-derives from what the cycle's sessions currently say.

**Context Loading on Startup** — refusal probes first (foundation; marketing tree; subject dir; active cycle via `status: active` glob), then the read surfaces: the active cycle's `sessions/` glob (resolving the runner's `{framework-id}[--{instance-id}]-v{n}.md` grammar — **latest version per framework, and per instance for repeatable frameworks**), `syntheses/*.md` **when present** (enrichment, not required — nothing guarantees syntheses exist before a first run), `cycle.yaml` (capacity + cadences), `kpis.yaml`. The route reads no registry, no framework definitions, no corpora, no logs, no calendar pieces, no reviews.

**Pre-init / Insufficient-Sources Refusal** — five branches, each creating nothing, writing nothing, naming the recovery action, and closing with **"No plan file was written."**:

- Branches 1–4: the settled ordering (discovery foundation absent → marketing tree absent → subject not bootstrapped (`/marketing init-subject {subject-id}`) → no active cycle (`/marketing new-cycle {subject-id}`)). Mirror the log/new-cycle gate shape.
- Branch 5 — **nothing to synthesise**: the active cycle's `sessions/` is empty. Name the orchestrator (`/marketing marketing {subject-id}`) as the way into the first workshops. This adapts the donor's Insufficient-Syntheses Refusal; the threshold is zero sessions — a cycle with *any* sessions proceeds, and thin coverage lands as named gaps in the draft instead of a refusal.

**Phase-Gated Synthesis Flow** — three phases:

- **Phase 1 — Load**: resolve and read the sources; report what was loaded (N session artefacts across M frameworks, instances enumerated for repeatable frameworks, syntheses present or absent, capacity and cadence state) and what is missing. Gate: verbatim sentence, "…then proceed to Phase 2."
- **Phase 2 — Draft Proposal**: derive each of the seven sections in File 13's order, presenting the draft conversationally with per-section provenance (which session file(s) each section draws on). A section whose sources are missing gets one honest line naming the gap and the workshop that fills it — never invented content, never silent omission of the section heading. Keep the whole draft to roughly two pages; compression is part of the mechanics (the plan is a summary view, and length discipline is what keeps it readable and regenerable). Gate: verbatim sentence, "…then proceed to Phase 3."
- **Phase 3 — Human Acceptance and Write**: on acceptance, write `plan.md`, commit, surface the hash. If the human wants changes, the change routes back through the sources ("that objective isn't in the sessions — run/re-run the objective-setting workshop, or accept the plan as the sessions stand"); small presentation-level adjustments (ordering within a section, wording of a derived line) may be applied in the draft, but no new claims enter. Close gate: verbatim sentence.

**The derivation map** (lands inside Phase 2 or the contract — your structural call, but it must be explicit, one row per section):

| plan.md section | Read surface |
|---|---|
| `## Objectives` | `kpis.yaml` entries + objective-setting session artefact |
| `## Strategy summary` | strategy-category sessions (positioning, conversion-hub, RACE-structuring, tactical-mandate) |
| `## Channel roles` | channel-plan instance artefacts — one role line per instance, primary/secondary RACE stages |
| `## Quarterly themes` | strategy + campaign sessions (SOSTAC's absorbed Action stage — the rolling 90-day focus) |
| `## Campaign calendar` | campaign-plan instance artefacts — each campaign's window and targeted stages |
| `## Capacity allocation` | `cycle.yaml` `capacity:` block + capacity-envelope session |
| `## Review schedule` | `cycle.yaml` `cadences:` block — the monthly/quarterly review dates with grace days |

Where File 13's own per-section derivation comments name sources, agree with them; syntheses enrich any section when present.

**Five-Element Contract** (donor parity, compressed to one file):

1. **Plan Schema** — frontmatter `cycle-id` / `generated` / `source: synthesise-plan` plus the seven H2 sections in File 13's order, names byte-exact. Pin sentence: "This schema mirrors the plan template in `.frameworks/marketing/routes/init/SKILL.md` (File 13) and the spec's Data Models plan row; any drift is a finding."
2. **Regeneration Preservation** — the file is regenerated, never hand-edited; a re-run overwrites without merging; hand edits found in an existing plan.md are named to the user and overwritten on acceptance (the file's own header comment warns of this). The `generated` date is refreshed on every write.
3. **Provenance Discipline** — every section carries walkable provenance to named session files (filename-level, so a reader can open the source; the six-key appendix's `provenance-citations` vocabulary is the sessions' own upstream trail — this route cites the sessions, and readers walk further via the sessions' appendices).
4. **Commit Discipline** — one narrow commit per synthesis: stage only `cycles/{cycle-id}/plan.md` (never `git add .` / `-A`), subject line naming the subject and cycle, body noting regenerated-from-N-sessions, Co-Authored-By trailer, hash surfaced at the close gate.
5. **Transform-Not-Author** — the route extracts and arranges; it never invents. Missing sources produce named gaps; contradictory sources are surfaced verbatim for the human, never silently resolved.

**Boundaries** and **What This Route Does NOT Do** — both required (Requirement 11). Must include: main-thread, no subagents; writes exactly one file (`plan.md` in the active cycle); never writes `.frameworks/` or `.claude/` at runtime; does not run workshops or write session artefacts (the runner's job); does not write syntheses (the synthesis machinery's job), kpis.yaml (workshop 1e's), cycle.yaml (new-cycle's / capacity workshop's); does not read or derive from reviews or logs (the plan-evolution loop routes through new-cycle); does not evaluate ideas against the plan (the check route's job); does not hand-author content the sessions lack.

## Cross-Source Schema Parity (Layer 1 directive)

Draft against the canonical text, not memory. Anchors (locate by heading; **live files win** — note any drift in your handoff):

| Identifier / anchor | Canonical source | Where it lands in the deliverable |
|---|---|---|
| Frontmatter `cycle-id` / `generated` / `source: synthesise-plan` | init SKILL `### File 13 of 14` | Plan Schema element |
| Seven H2 section names, byte-exact, in order: Objectives, Strategy summary, Channel roles, Quarterly themes, Campaign calendar, Capacity allocation, Review schedule | init File 13 | Plan Schema element + derivation map |
| "run the missing workshop" posture | init File 13's header comment | Philosophy + Transform-Not-Author |
| `{framework-id}[--{instance-id}]-v{n}.md` grammar + latest-version resolution | runner SKILL (A1 Confirmed — cite, don't re-test) | Context Loading read surface |
| Six-key appendix (`provenance-citations` et al.) as the sessions' shape | init `### File 3 of 14` + runner Element | Provenance Discipline (read-side reference only) |
| `capacity:` and `cadences:` key sets | init `### File 7 of 14` | derivation map rows 6–7 |
| Three verbatim gate sentences | donor Phase-Gated Synthesis Flow + the landed review SKILL's gate lines | all three phase gates |
| Refusal shape (reason / recovery / no-write closing sentence) | log + new-cycle SKILLs | all five branches |

After authoring, re-grep the deliverable with `rg -F` for each anchor (each of the seven section names as its own grep; the full gate-sentence forms) and confirm the expected occurrences; confirm zero hits for underscored variants (`cycle_id`, `race_stage`, `provenance_citations`) and zero hits for brand bundle residue (`voice.yaml`, `tokens.json`, `rules.json`, `llms.txt`, `theme.json`, `DTCG`, `Zeroheight`).

## Portability

The deliverable ships across projects. No authoring-project identifiers: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, no real domains, no `npm`/`make`/Docker commands. Subject/cycle references use `{subject-id}` / `{cycle-id}` placeholders; channel examples, if any, use generic channels (newsletter, blog) exactly as the canonical templates already do. The evaluator runs a confirmatory grep (Phase Po is ACTIVE).

## Lessons to apply

The task's `lessons` array is `[cross-source-schema-parity]` (weight 5). Read the detail file via the lessons index. Application here is target-schema parity (the bcf-6-1 sub-shape): the deliverable's Plan Schema element must mirror init File 13 byte-for-byte on frontmatter keys and section names, and its read surfaces must mirror the landed producers' shapes (runner grammar, cycle.yaml keys) rather than re-derive them. Enumerate the lesson by id in your handoff's Lessons Applied section with concrete evidence.

## Acceptance Reasoning (required in your handoff)

Your `handoffs/generator-result-N.md` must carry an enumerable Acceptance Reasoning section — one row per contract element, each naming the criterion, where in the deliverable it is verifiable, and the exact on-disk state. Cover at least: frontmatter field set; the heading spine; five refusal branches + closing-sentence count; exactly three gate instructions (state the count and any negation-prose occurrences); the derivation map (seven rows, sources named); the sessions-required / syntheses-enrichment posture; the zero-sessions refusal threshold; latest-version-per-instance resolution; the ~2-page length discipline; all five contract elements; the Plan Schema pin with re-grep results (seven section names + frontmatter keys); regeneration-overwrites behaviour; provenance filename-level walkability; commit scoped to plan.md only; the reviews/logs exclusion from read surfaces; portability self-check result. Run the pre-publish re-greps before writing the counts into the handoff.

## Boundaries (yours, as generator)

You author the SKILL file; you do not execute it. You do not run tests or validation. You do not write progress entries or update task status. You do not run `git add`/`git commit` — the orchestrator owns commits (the SKILL you author *describes* the route's runtime commit discipline; that prose is deliverable content, not licence for you to commit). You do not spawn subagents. You create no directories under `.context/marketing/`. You do not edit the donor, the init SKILL, the runner, the new-cycle SKILL, or routes.md — record any drift you find as an out-of-scope finding for the coordination-note register.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations (the sources posture — sessions required, syntheses enrichment — is settled by human decision at task creation; a runtime departure from it, or any other divergence, is a deviation to record honestly), and lessons applied (enumeration discipline: quote each prescribed lesson id verbatim).
