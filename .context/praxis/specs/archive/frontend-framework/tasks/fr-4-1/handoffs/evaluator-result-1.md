# Evaluator Result: fr-4-1

Markdown-only deliverable variant (`.context/praxis/templates/evaluator/prompt-markdown-only.md`).
`tasks/index.yaml` confirms `validations: []` for `fr-4-1` (line 175) — the standard mechanical-check
fields (typecheck/lint/test/build/browser) are `not-applicable`.

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
verdict: pass
iteration: 1
```

## Phase set run

Phase S, Phase P, Phase Q, Phase Behavioural-S (load-bearing), Phase Po (RUN), Runtime-Re-verification-
Embedding check (in place of Phase C). Phase A, Phase E, Phase R, and Phase C's history-source form were
not prescribed and were not run, per the task-specific evaluator prompt.

## Phase S — Structural Verification

`ls .frameworks/frontend/routes/sitemap/` → `SKILL.md` (only file; the `routes/sitemap/` directory
itself is newly created — confirmed via `git status`, which lists `.frameworks/frontend/routes/sitemap/`
as untracked). `generator/validation-evidence.md` exists with the prescribed structure: Scenario 1 and
Scenario 2 sections each carrying Fixture setup / Simulated user input / Recorded SKILL response /
Observation checklist / Verdict, a `## Cross-scenario observations` section, the
`## Assumption Validation Log — proposed transitions` section, and a `## Cleanup` section — all present
and in that order.

`git status` output (full, verbatim):

```
On branch main
Your branch is ahead of 'origin/main' by 4 commits.
  (use "git push" to publish your local commits)

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   .context/praxis/specs/frontend-framework/tasks/fr-4-1/handoffs/index.yaml

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.context/praxis/specs/frontend-framework/tasks/fr-4-1/generator/validation-evidence.md
	.context/praxis/specs/frontend-framework/tasks/fr-4-1/handoffs/generator-result-1.md
	.context/praxis/specs/frontend-framework/tasks/fr-4-1/handoffs/process-reflection-generator.md
	.frameworks/frontend/routes/sitemap/

no changes added to commit (use "git add" and/or "git commit -a")
```

Only the two deliverables plus task-folder bookkeeping (`handoffs/index.yaml`, `generator-result-1.md`,
`process-reflection-generator.md`) appear. No `.ts`/`.tsx`/`.php`. `git diff --stat` against
`.frameworks/frontend/routes/init/SKILL.md`, `.frameworks/frontend/routes.md`,
`.frameworks/frontend/templates/`, and `.frameworks/frontend/references/` returned empty — the
Phase 1–3 deliverables and Phase 2 playground infra are untouched. No writes into
`.context/{brand,marketing,discovery}/`. No real `sitemap.md` was authored. The throwaway target tree
does not appear in `git status` (confirmed removed — see Behavioural-S5 below).

Frontmatter well-formed: `name: sitemap`, `description` (carries trigger phrases: "author the
sitemap", "map the whole site's pages", "define the site's information architecture",
"/frontend sitemap <target>"), `argument-hint: <target>`, `user-invocable: true`, `model: opus`,
`effort: max`. All required keys present.

**Phase S: no findings.**

## Phase P — Pattern-Parity

Compared against `.frameworks/brand/routes/brand-framework/SKILL.md`. The conversational-workshop
shape is present and in order: full frontmatter → `## Philosophy and Lifecycle Role` →
`## Context Loading on Startup` (ordered, pre-init probe at step 3, ahead of the sibling-context reads
at steps 4–7) → `## Pre-init Refusal` → `## Phase-Gated Session Flow` (four per-phase H3s, each ending
in the verbatim gate sentence) → `## The Four-Element Contract` (four independently-checkable H3s) →
`## Boundaries` → `## What This Route Does NOT Do`. Domain content is sitemap-specific (whole-site IA,
sibling-context ingestion via `context-consumption.md`) — confirmed no question-corpus/coverage-lens
machinery was copied from the brand runner; the generator explicitly dropped that machinery per its
handoff's Deviations section, and a read of the full SKILL confirms no `coverage_lenses`,
`questions-deployed`, or per-framework versioning language appears. Prose follows
`.frameworks/frontend/references/communication-style.md` (flowing prose; lists reserved for the
YAML block keys, the re-entry routing options, and the context-loading sequence — the same convention
the brand archetype itself follows).

**Phase-gate verbatim check.** `rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/sitemap/SKILL.md` (verbatim output):

```
80:Gate sentence (verbatim): "Ready to move into the sibling-context convergence, or do you want to adjust the target or the re-entry choice first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."
86:Gate sentence (verbatim): "Ready to work through the pages one at a time, or do you want to keep shaping the page set first? Wait for user to explicitly approve moving forward, then proceed to Phase 3."
92:Gate sentence (verbatim): "Ready to synthesise the map and write sitemap.md, or do you want to revisit any page first? Wait for user to explicitly approve moving forward, then proceed to Phase 4."
100:Gate sentence (verbatim): "Sitemap written to .context/frontend/subjects/{subject}/targets/{target}/sitemap.md. Close the session, or keep refining the map? Wait for user to explicitly approve moving forward."
```

Four hits, one per phase (four phases). The final phase's gate correctly omits the forward pointer.

**Phase P: no findings.**

## Phase Q — Qualitative Review

Both deliverables read in full (via Read; both are new untracked files on this iteration 1).

- **Conversational, not deterministic** — confirmed. Four-phase gated workshop with approval gates and
  open-ended per-page dialogue (Phase 3's "Work through the agreed page set one page at a time"),
  contrasting cleanly with `init`'s deterministic scaffold. Gate-collapse-forbidding preamble present
  verbatim: "Do not collapse any gate into an autonomous transition, even when the conversation feels
  like it is flowing in one direction" (Phase-Gated Session Flow preamble, line 72).
- **Main-thread operation stated** — `## Philosophy and Lifecycle Role` ("You are a single-voice
  facilitator dialoguing directly with the user in the main conversation thread. This route does not
  spawn sub-agents...") and `## Boundaries` ("Runs in the main conversation thread as a single-voice
  facilitator. Does not spawn sub-agents.") both state it.
- **Design-only boundary** — stated in Philosophy ("no Blade templates, no SEK YAML config, no
  wireframes, no rendered designs, and no interactivity") and restated in `## What This Route Does NOT
  Do`. Writes only `targets/{target}/sitemap.md`; reads-never-writes the sibling `.context/` trees
  (Boundaries: "Reads — and never writes — the sibling `.context/{brand,marketing,discovery}/
  subjects/{subject}/` trees").
- **Four-element contract task-appropriate** — Re-entry Detection / Sibling-Context Ingestion and
  Runtime Re-read / Whole-Site Map Ownership / Sitemap-Artefact Format, each its own H3 under
  `## The Four-Element Contract`, each independently spot-checkable.
- **Pre-init refusal three elements** — confirmed present in the refusal code block: (1) tree-absent
  explanation ("does not exist on disk, which means /frontend init has not yet run for this target");
  (2) `/frontend init {target}` recovery path plus the `/frontend sitemap {target}` re-invocation;
  (3) explicit "No sitemap was written." The refusal section states it runs before Phase 1's gate, and
  Context Loading step 3 routes to it ahead of any gate.
- **Element 4 schema-parity** — independently re-read `.frameworks/frontend/templates/sitemap.md`.
  H1 `# Sitemap — {target}`, intro paragraph, per-page `## {Page name}` + prose + fenced ` ```yaml `
  block with keys `page` / `purpose` / `intent` / `primary-cta` / `user-flow` (nested `entry`/`exit`),
  in that order. Element 4's prose reproduces this key set and ordering exactly, byte-for-byte. No
  drift found.
- **Handoff Acceptance Reasoning substantive** — the generator's handoff enumerates each gate with
  line number and verbatim sentence, each of the four elements with its fields, the Boundaries
  statements, the Pre-init Refusal's three elements, and the Element-4 parity source. Not boilerplate.

**Phase Q: no findings.**

## Phase Behavioural-S — Behavioural-Evidence Audit (load-bearing)

Re-execution was not performed; all checks below are recording-vs-source cross-checks against
independently re-read live files.

**Behavioural-S1 — Quote-Source Verification.**

- Discovery foundation intent line, `.context/discovery/subjects/wp-component-editor/foundation.md`
  `## Brand purpose` (independently re-read): "The WP Component Editor exists to align the shared
  mental model of sections in a WordPress environment so that agency is distributed and flow is
  promoted across the levels of dev, editor, and customer." — matches the evidence's quote verbatim.
- Marketing active cycle resolution independently re-verified: `ls .context/marketing/subjects/
  wp-component-editor/cycles/` → only `2026-h2`; its `cycle.yaml` carries `status: active` — matches
  the evidence's claim.
- Marketing primary-conversion-door quote, `.context/marketing/subjects/wp-component-editor/cycles/
  2026-h2/sessions/conversion-hub-v1.md`, independently `rg`-verified: "the starter kit becomes the
  primary conversion path and the main entry point" — found verbatim (bold markup stripped in the
  recording, as declared). The forward-contract quote "route toward the **starter-kit page**, not a
  generic homepage and not straight to wp.org" — found verbatim, bold markup preserved in the
  recording.
- Brand voice cue, `.context/brand/subjects/wp-component-editor/system/voice.yaml`,
  `tone-by-context:` → `marketing:` (line 50): "idea-led and grounded; no hype-lift; the hype belongs
  to the reader and is produced by comprehension" — matches the evidence's quote verbatim.
- Phase-1 gate sentence: confirmed the SKILL's line-80 gate sentence and the evidence's recorded gate
  sentence are byte-identical.

No Critical, High, Medium, or Low findings under S1 — every quoted excerpt verified verbatim against
its named live source.

**Behavioural-S2 — Content-Surface Source-Artefact Verification.** Not applicable. Neither scenario
quotes a "most-recently-modified artefact" content excerpt.

**Behavioural-S3 — Routing-Sort Verification.** Scenario 1 is the fresh-target path: no prior
`sitemap.md`, Element 1 records no prior state, no version-sort applies. Confirmed the recording
reflects the no-prior-artefact path (Context Loading step 7 finds the probe path absent; Phase 1
"states plainly that this is a fresh map"). Confirmed the SKILL waits at the Phase-1 gate rather than
auto-advancing: the evidence records the simulated user turn `yes` before "the route advances to
Phase 2" — no auto-advance without the simulated approval. Scenario 2 (Pre-init Refusal) records no
user turn because the refusal fires before any gate, which is the correct behaviour per the SKILL's
own Context Loading step 3 ordering. No re-entry (prior-artefact) path was exercised in either
scenario, so the "refine / start fresh" routing-options check is not exercised by this evidence set
(the SKILL prose itself carries both options with an explicit wait, per Phase Q above).

No findings under S3.

**Behavioural-S4 — AVL Grounded-Citation Verification.** The evidence's `A1` row cites "Scenario 1
observations #1–#8; Scenario 2 observations #1–#6" — specific scenario and observation numbers, not a
boilerplate gesture. Cross-checked the underlying `spec.md` Assumption Validation Log
(`.context/praxis/specs/frontend-framework/spec.md`, lines 102–114): row `A1` exists with matching
assumption text ("Route decomposition (sitemap/wireframe/design/library + init) is the right split"),
currently `Pending`. The proposed outcome is `Confirmed (partial)`, not `Refined`/`Invalidated`, so no
counterexample is required by the template's rule; the evidence is honest about partial-vs-full scope
("This is partial, not a full close: one route out of the four-plus-`init` split..."). Rows A2–A7 are
correctly left "no evidence this phase" and their descriptions match the live `spec.md` table
(cross-checked A1, A4, A5, A6, A7 directly; A2/A3 present in the table and match the evidence's
one-line characterisations).

No findings under S4.

**Behavioural-S5 — Cleanup Verification.** Independently ran:

```
$ ls .context/frontend/subjects/wp-component-editor/targets/fr4-fixture/
".context/frontend/subjects/wp-component-editor/targets/fr4-fixture/": No such file or directory (os error 2)

$ ls .context/frontend
".context/frontend": No such file or directory (os error 2)

$ git status --short .context/
 M .context/praxis/specs/frontend-framework/tasks/fr-4-1/handoffs/index.yaml
?? .context/praxis/specs/frontend-framework/tasks/fr-4-1/generator/validation-evidence.md
?? .context/praxis/specs/frontend-framework/tasks/fr-4-1/handoffs/generator-result-1.md
?? .context/praxis/specs/frontend-framework/tasks/fr-4-1/handoffs/process-reflection-generator.md
```

The throwaway scaffold and the entire `.context/frontend/` tree it created are confirmed absent;
`.context/` git status shows only expected task-folder bookkeeping. No lingering scaffold.

No findings under S5.

**Phase Behavioural-S: no findings across S1–S5.**

## Phase Po — Portability Grep (RUN)

Scoped to `.frameworks/frontend/routes/sitemap/SKILL.md` only (`validation-evidence.md` and the
throwaway target tree are exempt per the task prompt — they legitimately name the real subject and
throwaway target as project-state validation records).

```
$ rg -i "wp-component-editor" .frameworks/frontend/routes/sitemap/SKILL.md
(no output — exit 1, zero hits)

$ rg -i "wce-config|sek\.dev|tom-hopkins|npm run|make up|make down|make ps|docker|wp-admin" .frameworks/frontend/routes/sitemap/SKILL.md
(no output — exit 1, zero hits)

$ rg -in "\bwebsite\b" .frameworks/frontend/routes/sitemap/SKILL.md
30:1. Resolve `{target}` from the first positional argument. If it is absent, ask the user which build target they want to map (illustrative examples only — e.g. `website` or `starterkit`) before proceeding. Never guess or invent a target.
```

The single `website` hit at line 30 is the illustrative form the phase's own criterion carves out
("e.g. `website`" for `{target}`) — not baked into an instruction as a literal target. Not a finding.

**Phase Po: RUN, no findings.**

## Runtime-Re-verification-Embedding check (in place of Phase C)

Confirmed the SKILL embeds a runtime re-read instruction in two places: `## Context Loading on
Startup` closes with a "Runtime re-read — the live file wins" paragraph ("Re-read each sibling
artefact from disk at the moment this route runs, and treat what is on disk as authoritative over
anything this SKILL, `context-consumption.md`, or any prior summary paraphrases — the live file
wins."), and `### Element 2 — Sibling-Context Ingestion and Runtime Re-read` restates the same
discipline ("Every sibling artefact is re-read live from disk at the moment the route runs, and the
live file is authoritative over anything this SKILL or `context-consumption.md` paraphrases — the
live file wins."). Both directives instruct the future runtime to re-read live sibling artefacts
rather than trusting a frozen snapshot, satisfying the two-level discipline for a template deliverable.

**Runtime-Re-verification-Embedding check: no findings.**

## Verdict

All of Phase S, Phase P, Phase Q, Phase Behavioural-S (S1–S5), Phase Po, and the
Runtime-Re-verification-Embedding check pass with zero findings (no Critical, High, Medium, or Low).

**verdict: pass**
