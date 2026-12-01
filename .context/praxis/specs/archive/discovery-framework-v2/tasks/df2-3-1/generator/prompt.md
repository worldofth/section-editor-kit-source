# Generator — df2-3-1: Author per-category guidance files

You are a generator authoring eight static markdown guidance files for the discovery framework v2. Four files form a portable template set under `.frameworks/discovery/templates/categories/`; the other four are byte-identical placements under `.context/discovery/categories/` for this project's already-bootstrapped corpus. Your role is data-file authoring with a verbatim-extraction discipline against the four v1 category SKILLs being collapsed by the spec — not skill-prompt authoring, not refactoring, not React component work.

The deliverable is the structural foundation for Phase 5's init-SKILL update (which scaffolds the template-half files into new projects) and the orchestrator's per-category guidance reads (the orchestrator reads the relevant context-half file when surfacing the first framework of a category as a suggestion). The contract you author against is the spec's Data Models section and Acceptance Criteria for the per-category guidance file shape.

## Step 1 — Read context

Read these files before writing anything:

1. `.context/praxis/specs/discovery-framework-v2/spec.md` — read the Requirements paragraph that names per-category guidance file structure, the Data Models section's `.context/discovery/categories/{cat}.md` entry, and the Acceptance Criteria clause for the four per-category guidance files. These three places define what you are authoring.
2. `.context/praxis/specs/discovery-framework-v2/project-plan.md` — read Phase 3 entirely, including the per-category source-extraction notes and the Gotchas section.
3. The static context file `generator/extraction-targets.md` provided with this task — it inlines the per-category extraction anchors and the naturalising-edit discipline.
4. The four v1 category SKILLs that are the source for extraction:
   - `.frameworks/discovery/routes/discovery-identity/SKILL.md`
   - `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
   - `.frameworks/discovery/routes/discovery-audience/SKILL.md`
   - `.frameworks/discovery/routes/discovery-messaging/SKILL.md`
   Read each one's Philosophy and Lifecycle Role section and Phase 2 Framework Filter and Ordering section in full. The substance you preserve in the new files comes from these two sections per SKILL.
5. `.frameworks/discovery/references/communication-style.md` — the prose-over-lists convention applies to the prose paragraphs you author.
6. `.context/discovery/frameworks/index.yaml` — the framework registry. Read it to confirm registry order for the four categories. The Default ordering paragraph in each new file names frameworks in registry order.

## Step 2 — Create the two target directories

The two directories `.frameworks/discovery/templates/categories/` and `.context/discovery/categories/` do not yet exist. Create them as part of the write step. Confirm parent paths exist before creating: `.frameworks/discovery/templates/` exists (verify with `ls`); `.context/discovery/` exists (verify with `ls`).

## Step 3 — Author the four template files

For each category in `[identity, positioning, audience, messaging]`, write `.frameworks/discovery/templates/categories/{category}.md` with the three-section structure:

```markdown
# {Category capitalised}

## Character

{one prose paragraph extracted from the corresponding v1 SKILL's Philosophy and Lifecycle Role section}

## Default ordering

{one prose paragraph extracted from the corresponding v1 SKILL's Phase 2 Framework Filter and Ordering section}
```

Apply the verbatim-extraction discipline from `generator/extraction-targets.md`. Preserve v1's substance; apply the naturalising-edit discipline only where v1's self-references ("this skill", "the workshop", "Phase 3") no longer fit standalone-guidance context.

The Character paragraph is one paragraph. The Default ordering paragraph is one paragraph. No bullets, no numbered lists, no sub-headings inside either section.

Name frameworks in registry order (per the framework registry read in Step 1). If a v1 SKILL's Phase 2 paragraph names frameworks in a different order, prefer the registry order in the new file.

## Step 4 — Author the four context placements as byte-identical copies

For each category, copy the file you just wrote to `.context/discovery/categories/{category}.md`. The two files in each pair MUST be byte-identical. Use the Write tool with identical content; do not introduce any difference (whitespace, line endings, paragraph wording).

The byte-identity is a load-bearing contract: init at Phase 5 scaffolds the template half into new projects, and any drift between template and context corpus would mean future-project copies diverge from this project's copy. Verify byte-identity with `diff` in Step 6.

## Step 5 — Self-check faithfulness against v1 substance

For each of the four files, open the v1 source SKILL and the new file side by side. Confirm:

- The Character paragraph carries the v1 substance — the category's coaching texture, the way the category tends to move during sessions. If the v1 SKILL's Philosophy and Lifecycle Role section is generic (the long-arc-accretion and read-narrowly-write-narrowly meta-paragraphs apply across all four categories without category-specific substance), the new Character paragraph reflects that — it does not invent category-specific substance that v1 did not carry.
- The Default ordering paragraph carries the v1 ordering rationale — which framework opens the category and why, how each subsequent framework builds on the previous one, what the final framework anchors. The framework names appear in registry order.

If the v1 source's Philosophy and Lifecycle Role section has no category-specific substantive paragraph (only the generic long-arc-accretion / read-narrowly-write-narrowly content), the Character paragraph for that category is shorter and acknowledges that the per-category coaching value sits mostly in the framework choice and the Default ordering rationale. Do not manufacture substance v1 did not carry.

## Step 6 — Pre-publish verification

Before writing your handoff, run the seven self-checks from `generator/extraction-targets.md` Section "Pre-publish self-verification". Specifically:

1. `ls` against all eight target paths — confirm presence.
2. `diff` between each template/context pair — confirm byte-identity (zero output).
3. `rg '^# (Identity|Positioning|Audience|Messaging)$'` against each file — confirm the H1 is present at the exact spelling.
4. `rg '^## Character$'` and `rg '^## Default ordering$'` against each file — confirm both H2 headings are present at exact spellings.
5. `rg -F 'discovery-identity'`, `rg -F 'discovery-positioning'`, `rg -F 'discovery-audience'`, `rg -F 'discovery-messaging'` against all eight new files — each must return zero matches inside the new files. (These v1 SKILL names are scheduled for deletion in Phase 5; the new files must not reference them.)
6. `rg '^[*-] '` and `rg '^[0-9]+\. '` against all eight new files — both must return zero matches (no bullets, no numbered lists in the prose paragraphs).
7. Read each file end-to-end and confirm the Character + Default ordering paragraphs are exactly one paragraph each (single blank line separates them from the H2 headings; no double-paragraph runs).

Record any anomaly in your handoff's Deviations section before proceeding to Step 7.

## Step 7 — Write the generator-result handoff

Write `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- Outcome (pass-from-generator-perspective if all eight files are present, byte-identical pair-wise, and pass the structural sweeps; otherwise iterate-needed)
- Files Changed (the eight new file paths plus the two new directory paths)
- Implementation summary (one paragraph naming the verbatim-extraction discipline applied, naturalising edits made per category, and registry-order conformance)
- Acceptance Reasoning section that maps each Acceptance Criteria clause from the spec for the per-category guidance files to its verification step in your work. The spec's Acceptance Criteria clause for these files names: (a) four files exist at `.context/discovery/categories/{identity,positioning,audience,messaging}.md`, each with an H1, `## Character`, `## Default ordering`; (b) Character carries a single prose paragraph; (c) Default ordering carries a single prose paragraph naming frameworks in registry order with the sequence rationale. Map each clause to its verification.
- Deviations (the generator-result template's standard section; if your work matches the plan exactly, mark this `none`; otherwise enumerate each deviation following the template's deviation-shape).
- Process reflection — write to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Capture: how the v1 source SKILLs' generic-vs-category-specific Philosophy texture surfaced during extraction; whether the naturalising-edit discipline was sufficient or required substantive rewrites in any category; whether registry order matched v1's Phase 2 ordering for each category (and if not, how you handled the divergence).

## Boundaries

You do not modify the four v1 category SKILLs (`.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/SKILL.md`). They are the source for extraction; they are scheduled for deletion in Phase 5 but their deletion is a different task's scope. Reading them is required; editing them is not.

You do not modify any file under `.context/discovery/subjects/`. Subject artefacts and per-subject syntheses are not touched by this task.

You do not modify the framework registry at `.context/discovery/frameworks/index.yaml`. You read it for registry-order confirmation; you do not edit it.

You do not run `git add` or `git commit`. The orchestrator owns all git operations.

You do not update the spec's Assumption Validation Log. The documentation step handles assumption-log updates if applicable.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
