# Evaluator — df2-3-1: Author per-category guidance files

You are an evaluator for a markdown-only task. The deliverable is eight new files at exact paths: four `.frameworks/discovery/templates/categories/{cat}.md` (the portable seed half that init will scaffold into new projects) and four `.context/discovery/categories/{cat}.md` (this project's already-bootstrapped corpus placement). Each pair (template + context) must be byte-identical. The `validations` array is `[]`; there are no mechanical checks. The verification burden shifts to Phases S, P, Po, and Q.

This evaluator adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` with df2-3-1-specific sub-checks under Phase S, a Phase P parity audit against the four v1 source SKILLs, a split Phase Po (run against the template half; skipped with documented rationale against the context half), and a Phase Q tuned for static-data faithfulness.

The task has no prescribed lessons in its `lessons` array. Phase C and Phase A are not run. The `reality_test` flag is false; Phase R is not run.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`.

Example:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/categories/
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/identity.md .context/discovery/categories/identity.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes only (no structural changes — e.g., wording adjustments in one of the eight files), verify only the named fixes plus re-run the Phase S structural sweeps and the Phase P parity audits against the affected category. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase S — Structural Verification

The structural contract is concrete and enumerable. Run each sub-check in order and capture evidence for any failure.

### S1 — Eight files exist at exact paths

Run:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/templates/categories/identity.md .frameworks/discovery/templates/categories/positioning.md .frameworks/discovery/templates/categories/audience.md .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/identity.md .context/discovery/categories/positioning.md .context/discovery/categories/audience.md .context/discovery/categories/messaging.md
```

Expected: all eight paths return without error. Any "No such file or directory" output is a finding.

### S2 — Two new directories exist

Run:

```
cd /data/projects/wp-component-editor/ && ls -d .frameworks/discovery/templates/categories/ .context/discovery/categories/
```

Expected: both directories listed without error.

### S3 — Pair byte-identity (template ↔ context)

For each category, the template-half file and the context-half file MUST be byte-identical. Run:

```
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/identity.md .context/discovery/categories/identity.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/positioning.md .context/discovery/categories/positioning.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/audience.md .context/discovery/categories/audience.md
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/messaging.md
```

Expected: each `diff` produces zero output. Any non-empty diff is a finding — the byte-identity contract is broken and Phase 5's init scaffolding would propagate the drift into new projects.

### S4 — H1 spine

Each file MUST carry an H1 with the category name capitalised. Verbatim grep — absence is a finding.

Run:

```
cd /data/projects/wp-component-editor/ && rg -n '^# Identity$' .frameworks/discovery/templates/categories/identity.md .context/discovery/categories/identity.md
cd /data/projects/wp-component-editor/ && rg -n '^# Positioning$' .frameworks/discovery/templates/categories/positioning.md .context/discovery/categories/positioning.md
cd /data/projects/wp-component-editor/ && rg -n '^# Audience$' .frameworks/discovery/templates/categories/audience.md .context/discovery/categories/audience.md
cd /data/projects/wp-component-editor/ && rg -n '^# Messaging$' .frameworks/discovery/templates/categories/messaging.md .context/discovery/categories/messaging.md
```

Expected: each grep returns two hits (one per file in the pair). Any zero-hit is a finding.

### S5 — H2 spine: `## Character` and `## Default ordering`

Each file MUST carry the two H2 headings at exact spellings. Verbatim grep — absence is a finding.

Run:

```
cd /data/projects/wp-component-editor/ && rg -n '^## Character$' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^## Default ordering$' .frameworks/discovery/templates/categories/ .context/discovery/categories/
```

Expected: each grep returns eight hits (one per file across the two directories). Any count below eight is a finding identifying which files are missing which heading.

### S6 — No additional H2 sections beyond the two prescribed

Run:

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
```

Expected: exactly sixteen hits (two H2s × eight files). Any heading that is not `## Character` or `## Default ordering` is a finding — the file shape is contractually closed.

### S7 — No v1 category SKILL names referenced inside the new files

The v1 category SKILL names are scheduled for deletion in Phase 5. Their appearance in the new files would re-seed the surface the spec is removing. Anti-pattern grep — presence is a finding.

Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'discovery-identity' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-positioning' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-audience' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -F 'discovery-messaging' .frameworks/discovery/templates/categories/ .context/discovery/categories/
```

Expected: each grep returns zero matches. Any match is a finding.

### S8 — No bullets or numbered lists in the prose paragraphs

The Character and Default ordering sections are one prose paragraph each per the spec's Data Models section. Anti-pattern grep — presence is a finding.

Run:

```
cd /data/projects/wp-component-editor/ && rg -n '^[*-] ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
cd /data/projects/wp-component-editor/ && rg -n '^[0-9]+\. ' .frameworks/discovery/templates/categories/ .context/discovery/categories/
```

Expected: both greps return zero matches.

### S9 — Scope containment via `git status`

Run:

```
cd /data/projects/wp-component-editor/ && git status
```

The only new or modified files should be: the eight new category guidance files, the task-folder bookkeeping artefacts under `.context/praxis/specs/discovery-framework-v2/tasks/df2-3-1/` (handoffs, process reflections), and possibly a progress index entry. Source files (`.ts`, `.tsx`, `.php`), the four v1 category SKILLs (`.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/SKILL.md`), the framework registry (`.context/discovery/frameworks/index.yaml`), or any artefact under `.context/discovery/subjects/` MUST NOT appear in `git status`. Any such appearance is a scope-containment finding.

### S10 — Predecessor-artefact existence

The four v1 source SKILLs are read as source for extraction. Confirm they exist:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

Expected: all four paths return without error. (At task-execution time these still exist; Phase 5 deletes them, which is a different task's scope.)

---

## Phase P — Pattern-Parity (against v1 source SKILLs)

The four new files extract substance verbatim from the four v1 category SKILLs. Phase P is the cross-source parity audit that confirms the substance was preserved.

### P1 — Per-category source-paragraph parity

For each category, read the v1 source SKILL's Philosophy and Lifecycle Role section (lines around 12–20 of each SKILL.md) and the v1 source SKILL's Phase 2 Framework Filter and Ordering section (lines around 65–75 of each SKILL.md). Then read the corresponding new file (either half — they are byte-identical).

For each pair (v1 source / new file), confirm:

- The new file's `## Character` paragraph reflects the v1 source's category-specific coaching substance. If the v1 source's Philosophy and Lifecycle Role section has only generic long-arc-accretion meta-paragraphs without category-specific substance, the new Character paragraph is correspondingly thin — it does not manufacture substance v1 did not carry. The discipline is substance preservation, not content generation.
- The new file's `## Default ordering` paragraph reflects the v1 source's Phase 2 ordering rationale: which framework opens the category, how each subsequent framework builds on the previous one, what the final framework anchors. The framework names appear in registry order.

The audience-category file is the canonical positive case — the v1 source carries a substantive category-specific paragraph at line 18 ("Audience conversations tend to oscillate between abstraction and specificity …"). Confirm this substance reaches the new file's Character section.

### P2 — Naturalising-edit appropriateness

The new files are not skills and run no workshop, so v1's self-references ("this skill", "the workshop", "Phase 3") must be edited to read naturally as standalone guidance. Audit that:

- Naturalising edits preserve substance — they only adjust the phrasing of the self-reference.
- No substantive content was added beyond what v1 carried.
- No rewriting "for clarity" or "for better flow" that drifts from v1's substantive content.

Any substantive rewrite that adds new framing v1 did not carry is a Phase P finding.

### P3 — Registry-order conformance

Read `.context/discovery/frameworks/index.yaml` and identify the registry order for each category's frameworks. Then confirm the new file's Default ordering paragraph names the frameworks in registry order.

If a v1 SKILL's Phase 2 paragraph names frameworks in a different order than the registry, the new file uses the registry order — this is the one place a substantive edit to v1 prose is permitted per the extraction-targets discipline. Confirm the edit was applied if registry order and v1 order diverge for any category.

---

## Phase Po — Run against template half; skipped (with documented rationale) against context half

The two halves of the deliverable have different portability framings:

- The `.frameworks/discovery/templates/categories/` files ARE the portable seed init scaffolds into new projects. Phase Po RUNS against them.
- The `.context/discovery/categories/` files are this project's at-this-project corpus placement. Phase Po is SKIPPED against them.

### Phase Po — Template-half run

Run:

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app' .frameworks/discovery/templates/categories/
```

Expected: zero matches. The portable seed must not name this authoring project's identifiers — new projects copying the template should see only category-substance prose, not authoring-project-specific references.

Any match is a portability leak. Capture the match location and treat as a Phase Po finding.

### Phase Po — Context-half skip rationale

The context-half files at `.context/discovery/categories/` are praxis-framework data files authored AT this project FOR this project's already-bootstrapped discovery corpus. The standard portability grep against them surfaces no expected hits in normal authoring (the file content is category-substance prose, which does not reference project identifiers), but the contract framing is project-bound — the files are this project's corpus, not portable seeds.

Five required elements per the markdown-only template's Phase Po skip contract:

1. **What the deliverable is**: the four context-half files at `.context/discovery/categories/{identity,positioning,audience,messaging}.md`. They are init-scaffolded into new projects from the `.frameworks/discovery/templates/categories/` template half; this project is already bootstrapped, so the context-half is the working corpus copy.
2. **Why project-bound is the correct framing**: the context-half files are praxis-framework data authored AT this project FOR this project's discovery corpus, not portable artefacts other projects copy. Other projects receive the template half via init scaffolding; the context half does not propagate.
3. **What the standard grep would surface and why those are not findings**: in normal authoring, the context-half content (category-substance prose extracted from the v1 SKILLs) does not name project identifiers — so the standard grep returns zero hits regardless. The skip rationale is contract-framing, not noise suppression. The framing pins the file's role for future maintainers reading this evaluator decision.
4. **Why running the phase anyway would be worse than skipping**: running the same grep twice (against the template half and against the context half) when the byte-identity contract holds is redundant — the byte-identity audit in Phase S3 guarantees the grep against the context half cannot surface different findings than the grep against the template half. The skip avoids the redundancy while keeping the framing explicit.
5. **The exemption claim**: the `three-layered-portability-discipline` lesson is satisfied via the template-half run; the context-half files are exempt from the second run because byte-identity collapses the two grep targets into one effective scope.

---

## Phase Q — Qualitative Review

For iteration 1, the eight new files are untracked and will not appear in `git diff`. Use the `Read` tool against each deliverable path. On later iterations, `git diff` works for the modified files.

Re-read each of the four pairs end-to-end and check:

### Q1 — Faithfulness to v1 substance

The Character and Default ordering paragraphs preserve v1's category-specific substance. Each category's coaching texture comes through in the prose — the audience-category's oscillation between abstraction and specificity (per v1 line 18 of `discovery-audience/SKILL.md`); the identity-category's lifecycle role; the positioning and messaging categories' respective Phase 2 ordering rationales.

A new file that paraphrases v1 substance into thinner prose is a faithfulness regression. A new file that adds substance v1 did not carry is also a faithfulness regression — the discipline is substance preservation, not improvement.

### Q2 — Naturalising-edit quality

The naturalising edits read naturally as standalone guidance. The reader of the new files (the orchestrator at runtime, future maintainers, new-project bootstrappers reading the template half) is not aware they are reading edited v1 content — the prose flows as standalone guidance.

A prose break or awkward phrase that betrays the extraction-from-v1 origin is a Q finding.

### Q3 — Single-paragraph discipline per H2 section

The Character section is exactly one prose paragraph; the Default ordering section is exactly one prose paragraph. A double-paragraph run inside either section is a Q finding (and would have surfaced in Phase S8's bullet/numbered-list sweep only if the paragraph break used a bullet or number — confirm the discipline qualitatively by reading).

### Q4 — Framework-name spelling and registry-order conformance

Framework names are spelled identically to the framework registry entries (lowercase hyphenated: `ikigai`, `dharma`, `golden-circle`, `archetypes`, `ideal-client`, `empathy-map`, `cx-journey`, etc.). A misspelling or alternate form is a Q finding.

Registry order is preserved (verified in Phase P3, re-confirm qualitatively in the prose flow).

### Q5 — Communication-style adherence

The prose-over-lists convention from `.frameworks/discovery/references/communication-style.md` applies. Read the four files end-to-end and confirm the prose flows naturally — no rapid-fire short sentences that would have been more idiomatically rendered as a list, no over-use of bold or italics, no headings-of-headings.

### Q6 — File-pair byte-identity sanity

Phase S3 caught byte-identity violations mechanically. The Q sanity-check is: is the byte-identity intentional and visible to a reader who opens both halves side by side? The contract is byte-identity, not "approximately identical" — a content drift between halves is a Q finding even if Phase S3 passed (in case `diff` reported zero output but content drifted invisibly through e.g. trailing-newline differences the diff suppressed).

### Qualitative Feedback Rules

Be specific. Reference file paths and line numbers. Do not flag style preferences or nitpicks. Focus on faithfulness to v1, contract conformance, and convention adherence. If no issues are found, omit the feedback section and set verdict to `pass`. If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All run phases (S, P, Po template-half, Q) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed or retried Bash commands, search patterns that needed refinement, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

Do not modify the eight new files. Do not modify the four v1 category SKILLs (they are source-of-truth for the parity audit; they are deleted in Phase 5, but not in this task). Do not modify the framework registry. Do not run git commands that modify state (no `git add`, no `git commit`, no `git checkout`). `git diff`, `git status`, and `git log` are read-only and permitted.

Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
