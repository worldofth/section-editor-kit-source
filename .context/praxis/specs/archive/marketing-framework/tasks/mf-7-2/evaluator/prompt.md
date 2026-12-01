# Evaluator Prompt — mf-7-2: `review-questions` route SKILL

You are evaluating a markdown-only deliverable: `.frameworks/marketing/routes/review-questions/SKILL.md`, the marketing-framework deliberate corpus-work route adapted from the brand donor. Adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md`; this prompt names the phases that run and the task-specific checks within each.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

The task's `validations` array is `[]` — confirm in `tasks/index.yaml`; run no mechanical checks. The `lessons` array is `[cross-category-schema-parity-via-predecessor-read]` — no conditional phase (C/A do not run; no `reality_test`, so Phase R does not run). **Run Phases S, P, Po, Q.**

Read the generator's handoff at `handoffs/generator-result-*.md` (latest iteration) first — its Acceptance Reasoning section and its adaptation-completeness `brand`-census, which the Phase P checks reconcile against.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/review-questions/SKILL.md` — the single deliverable exists.
2. `git status` — only the deliverable plus task-folder bookkeeping (handoffs, process reflections, `tasks/index.yaml` entry) is new/modified. No `.ts`/`.tsx`/`.php` or any `.context/marketing/` runtime file — this route is authored under `.frameworks/`; it writes nothing at authoring time.
3. Frontmatter carries `name: review-questions`, `description` (with trigger phrases), `argument-hint: <operation> <framework-id> [question-id]`, `user-invocable: true`, `model: opus`, `effort: max`.
4. Heading spine present and ordered: `## Philosophy and Lifecycle Role`, `## Context Loading on Startup`, `## Pre-init Refusal`, `## The Three Operations` (with add / update / retire-or-merge operation sub-sections, four phases each), `## The Three-Element Contract` (three H3 sub-sections), `## Per-Operation Facilitator Notes`, `## Boundaries`, `## What This Route Does NOT Do`.

## Phase P — Pattern-Parity

Canonical sources: the brand donor (`.frameworks/brand/routes/review-questions/SKILL.md`) for shape; the landed mf-7-1 sibling and marketing init Files 1/2/5/6 for the mutation schemas. Run each check with the grep semantic named.

1. **Four operations present (absence is a finding).** Confirm the four operation types are covered: `rg -Fi -e 'add' -e 'update' -e 'retire' -e 'merge'` will over-match, so instead confirm the operation section structure — each of add / update / retire-or-merge is an operation sub-section, and the argument shape `<operation> <framework-id> [question-id]` names `add | update | retire | merge`. Verify the argument-shape literal: `rg -F 'add | update | retire | merge'` (or the donor's exact spacing) returns ≥1.
2. **Per-operation gates — case-insensitive positive grep, each operation's Phase 2 → Phase 3 gate present.** This is a fully-gated route (no negation prose expected). Run `rg -Fic -- 'wait for user to explicitly approve moving forward' .frameworks/marketing/routes/review-questions/SKILL.md` — expect a substantial count (the donor carries roughly one per phase transition across the operations; a count below ~8 suggests missing gates). Then confirm each operation's **Phase 2 → Phase 3 approval gate** exists by reading the three operation bodies. Any operation missing its Phase 2 → Phase 3 gate is a finding (the human-approval-before-mutation anchor). The `-i` on the positive literal is mandatory (the deliverable may lowercase the quote).
3. **Mutation-schema parity (absence is a finding).** Confirm the three mutation-target schemas mirror init Files 5/6/2:
   - Questions-index: hyphenated `coverage-lenses` (`rg -F 'coverage-lenses'` ≥1), per-entry keys `{id, weight, lens, status, summary, file}`, status enum `active | retired` with `merged-into` extension.
   - Question-detail: `## History` with `source:` and `weight history:` shapes.
   - Framework-detail: the coverage-map is the edit target for lens operations.
   - No-`total_questions`: `rg -n 'total_questions'` — any hit must be a negation ("does NOT carry a total_questions"); a hit prescribing an increment is a finding.
4. **Donor provenance marker (carried verbatim, absence is a finding).** `rg -F 'deliberate corpus work by user via review-questions'` returns ≥1 (the audit-trail discriminator, kept unchanged from the brand donor). Then confirm the category-retrospective marker string does NOT appear: `rg -Fi 'retrospective session for subject'` returns zero. Disambiguation before flagging: the brand donor's Element 3 quotes the sibling route's marker verbatim inside a *contrast sentence* ("distinguishes … from category-retrospective mutations (which carry `retrospective session for subject …` instead)"), and the generator was directed to phrase that contrast indirectly. So a zero result is the expected pass. If the grep returns a hit, read it in context: a hit that is the donor's contrast sentence carried verbatim (a description of the OTHER route's marker, not a marker this route writes into a history entry) is a **Low** finding — reword it to reference "the category-retrospective route's own marker" indirectly. A hit where this route actually WRITES `retrospective session for subject …` into one of its own history-entry shapes is a High finding (marker cross-contamination — this route must write only the review-questions marker).
5. **Subject-agnostic constraint — `subjects/` appears only in negation prose (presence as a write path is a finding).** `rg -n 'subjects/' .frameworks/marketing/routes/review-questions/SKILL.md` — read every hit. Each must be negation-prose naming the scope violation ("Writes under `.context/marketing/subjects/` are scope violations", "nothing is read from `.context/marketing/subjects/`"). Any occurrence that names `subjects/` as a read or write target is a Critical finding — the subject-agnostic contract is broken.
6. **Registry parity — 17 frameworks / 6 categories, not brand's 24/3.** Confirm no brand-registry residue: `rg -Fi -e '24 framework' -e 'verbal' -e 'visual' -e 'aaker' -e 'token-architecture' -e 'ai-voice'` returns zero (brand framework/category names have no marketing analogue). The marketing registry is 17 frameworks across situation-objectives / strategy / channel-plans / content-system / campaigns / measurement.
7. **Underscored-variant anti-greps (presence is a finding).** `rg -F -e 'coverage_lenses' -e 'framework_id' -e 'framework_category' .frameworks/marketing/routes/review-questions/SKILL.md` — expect zero (init File 5 uses hyphenated keys per Requirement 11).

### Adaptation-completeness `brand` grep (plan-prescribed)

Run `rg -n 'brand' .frameworks/marketing/routes/review-questions/SKILL.md`. **Residual donor vocabulary is a finding.** This route's legitimate-`brand` set is **narrower than mf-7-1's**: review-questions reads no session appendices, so there is NO `brand-artefact:` provenance surface and NO brand soft-gate consumption reference. The ONLY legitimate `brand` occurrences are `.frameworks/brand/…` donor paths inside schema-parity pin sentences. Reconcile the live grep against the generator handoff's census: every occurrence must be a donor-path citation. Any occurrence outside that class — a stray "brand corpus", "brand session", "brand framework", "brand registry" carried from the donor — is a residual-vocabulary finding. If the live count differs from the census count, flag the drift and adjudicate each unlisted occurrence.

## Phase Po — Portability Grep (ACTIVE)

This deliverable ships across projects (marketing framework is project-portable; the plan's Evaluator Selection section states Phase Po is ACTIVE for `.frameworks/marketing/` deliverables). Run:

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|\bsek\b|tom-hopkins|wp-admin|npm run|make up|make down|make ps|docker|site/web/app' .frameworks/marketing/routes/review-questions/SKILL.md
```

Expected: zero matches. A match inside the diff is a portability leak → `iterate`. The deliverable should carry only `{framework-id}` / `{question-id}` placeholders and generic examples.

## Phase Q — Qualitative Review

Re-read the full SKILL (`Read` on iteration 1 — the file is untracked; `git diff` later). Confirm:

- **Single refusal branch** (marketing tree absent), with the three required elements (tree-does-not-exist explanation, recovery path naming `/marketing init` and the re-invocation form, "No artefact was written.") and the explicit statement that the discovery-foundation check is skipped because the route has no subject id.
- **No-subject discipline stated positively and negatively.** Philosophy names "no subject"; Boundaries/What-NOT-Do name that nothing is read from or written to `.context/marketing/subjects/` and that such writes are scope violations. (The Phase P check 5 already greps this; Phase Q confirms the prose is coherent.)
- **Four operations, four phases each**, one-operation-per-invocation, no mid-flow switch; back-to-back re-invocation named as fine and expected.
- **Retirement-is-not-deletion discipline** — retired questions stay on disk with `status: retired`; merged questions concatenate history under a provenance prefix into the surviving detail file with `status: merged-into`. The clarification-vs-drift distinction is present in the update operation.
- **Provenance marker carried verbatim from the donor** — the history-entry table uses `deliberate corpus work by user via review-questions` (the donor marker unchanged), not the retrospective's cycle-scoped marker; the contrast to the retrospective route's marker is phrased indirectly (no verbatim `retrospective session for subject …` quote surviving as prose). Every mutation carries a history entry ("No mutation without a history entry" stated).
- **Per-Operation Facilitator Notes — three paragraphs** (add / update / retire-or-merge), re-keyed with marketing examples, not brand's ai-voice/visual/system examples.
- **Boundaries + What-This-Route-Does-NOT-Do** both present with the required statements (main-thread/no-subagents; per-operation gates required; one operation per invocation; no subject scope; does not run init or read sessions; two narrow write paths, registry + preferences read-only; every mutation records history; no `.claude/`/`.frameworks/` writes; no other-skill invocation; no operation bundling).
- **Communication style** — flowing prose per `.frameworks/marketing/references/communication-style.md`.

## Verdict

Pass only if S, P, Po, Q all pass. Findings → `iterate` (iteration <3) or `fail` (iteration 3). Write the result per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md`.
