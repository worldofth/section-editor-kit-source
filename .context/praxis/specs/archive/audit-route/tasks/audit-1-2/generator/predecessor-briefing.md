# Predecessor Briefing — audit-1-2

This is **Layer 2** of the Cross-Source Schema Parity defence. Layer 1 = the directive table in `generator/prompt.md`; Layer 3 = the Acceptance Reasoning Enumeration in your `handoffs/generator-result-1.md`. The quotes below name what to verify against the live sources before drafting.

**Live files win.** If a quoted block here disagrees with the live source when you Read it, the live source is authoritative and this briefing has drifted. Note divergences in your handoff's Deviations section.

## Predecessor: audit-1-1

audit-1-1 is the immediate predecessor. It established the catalogue schema and authored three files. The runtime-read protocol you MUST run before drafting:

1. **Read audit-1-1's latest passed generator-result handoff**: find the highest-N file at `.context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/generator-result-*.md` and Read it. The handoff names the canonical schema audit-1-1 actually produced (which may differ from the spec.md ideal in small ways — generator adaptation is expected).

2. **`ls` the deliverable directory**:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
   ```
   Expected files (audit-1-1's output): `index.md`, `lessons-compliance.md`, `diagram-drift.md`. A missing file means audit-1-1 has not passed; stop and flag.

3. **Read both detail files in full**:
   - `.frameworks/praxis/routes/audit/categories/lessons-compliance.md`
   - `.frameworks/praxis/routes/audit/categories/diagram-drift.md`

   These are your canonical schema reference. Your five new files mirror their structure verbatim.

4. **Predecessor wins over spec on shape**. If audit-1-1's deliverables show a different field order, an added subsection, or a refined wording compared to spec.md Data Models, the live deliverable wins. Flag the divergence so the phase review can decide whether to backport.

## Canonical Source 1 — Spec § Starter category set (rows 3–7)

Verbatim quote from `.context/praxis/specs/audit-route/spec.md` § Data Models > Starter category set, the five deterministic-pre-filter rows audit-1-2 owns:

```markdown
Deterministic-pre-filter strong:
3. `subprocess-injection` — Pre-filter: `rg -F 'exec(' && rg -F 'shell:true'`
4. `barrel-files` — Pre-filter: `glob '**/index.{ts,tsx}'` plus re-export-only pattern check
5. `dead-code` — Pre-filter: `npx ts-prune` plus `tsc --noUnusedLocals`
6. `premature-abstraction-and-overengineering` — Pre-filter: AST query for "interface with one impl", "factory of one", "generic used in one place"
7. `inconsistent-patterns` — Pre-filter: file-grouped grep for repeated structural patterns (error handling, async, naming)
```

Note: the spec uses shorthand. Your `## Deterministic pre-filter` sections render the executable Bash forms (see project-plan.md audit-1-2 § Each category's deterministic pre-filter declared verbatim for the expanded forms).

## Canonical Source 2 — Project-Plan § audit-1-2 expansion notes

Verbatim quote from `.context/praxis/specs/audit-route/project-plan.md` § Phase 1 > audit-1-2:

```markdown
   - Each category's deterministic pre-filter declared verbatim:
     - `subprocess-injection`: `rg -F 'exec(' && rg -F 'execSync(' && rg -F 'shell:true'`
     - `barrel-files`: `glob '**/index.{ts,tsx}'` plus a re-export-only check
     - `dead-code`: `npx ts-prune` plus `tsc --noUnusedLocals`
     - `premature-abstraction-and-overengineering`: AST query for "interface with one impl" via ts-morph
     - `inconsistent-patterns`: file-grouped grep for repeated structural patterns
```

The plan extends spec row 3 from `rg -F 'exec(' && rg -F 'shell:true'` to include `rg -F 'execSync('`. Honour the plan's extension — the additional `execSync(` grep is what catches the synchronous-subprocess pattern the lesson `subprocess-injection-via-args-array` calls out.

## Canonical Source 3 — Lesson files (path verification)

Five lesson IDs are referenced from the new category files. Verify each path exists before claiming a reference:

```
.context/praxis/lessons/subprocess-injection-via-args-array.md
.context/praxis/lessons/barrel-files.md
.context/praxis/lessons/premature-abstraction.md
.context/praxis/lessons/refactors-replace.md
```

(`inconsistent-patterns` has no direct matching lesson; the `## Lesson references` section can be `(none — inconsistent-patterns is a multi-file structural audit, not a discipline-lesson application)` or cite a cross-cutting source like `cross-source-schema-parity.md` if you find a genuine connection.)

Verify with a single batch:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/{subprocess-injection-via-args-array,barrel-files,premature-abstraction,refactors-replace}.md
```

All four should list cleanly.

## Canonical Source 4 — Research 04 § Patterns to adopt + § Anti-patterns

The category files' `## Prompt fragment` and `## Do NOT flag` sections inherit from research 04's anti-noise framing. Verbatim relevant quotes from `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md`:

```markdown
**Deterministic-first scope narrowing.** Semgrep/IRIS/CodeQL hybrid pipelines: cheap deterministic tool finds candidates; LLM only judges intent over the candidate set. Reported precision: 61% hybrid vs 22% LLM-only. The LLM never hunts.

**Negative-instruction lists.** Cloudflare's specialists carry explicit "do NOT flag" lists per category. The single highest-leverage anti-noise mitigation in the prior art.
```

And anti-patterns:

```markdown
**Free-form "find anything wrong" prompts.** Triggers null-finding anxiety: *"if the job is to find a bug and success depends on finding it, the model will find something, even if it's pretty obscure and isn't really a bug."*

**Mandating a fix step in audit prompts.** Over-correction bias: *"the model develops a bias toward assuming defects exist even when the implementation is already correct."* Audit and remediation must be separate phases.

**Whole-repo or whole-area context dumps.** RepoAudit's explicit warning. Prompt one unit at a time.

**Speculative "what if someone later..." findings.** Discard at the verifier — only findings grounded in concrete cited code paths survive.
```

For each of your five categories, the `## Prompt fragment` should:

- Frame the finder as "given the deterministic pre-filter's candidate set, judge intent over each candidate"
- NOT say "find anything that looks like a problem" (null-finding anxiety trigger)
- NOT prescribe a fix (audit ≠ remediation)
- NOT request whole-area context (one candidate at a time)

The `## Do NOT flag` list should embed at least one anti-noise item drawn from these anti-patterns, e.g., "do not flag candidates the pre-filter produced as an artefact (false-positive matches in comments or strings)", or "do not flag speculatively against future maintainers".

## Canonical Source 5 — Approved-exception list for barrel-files

From `.claude/CLAUDE.md` (project memory) and the `barrel-files` lesson:

```markdown
- **No barrel exports** (index.ts re-exporting from other modules) — use direct import paths
- Only approved barrel: lucide icon registry (`src/lib/iconRegistry.ts`)
- When shadcn CLI generates `from "@/lib"`, change to `from "@/lib/utils"`
```

The `barrel-files.md` category's `## Do NOT flag` list MUST include the approved exception `src/lib/iconRegistry.ts` — flagging it would be a false positive against project policy.

## Canonical Source 6 — Pre-filter executable-syntax verification

Run **at least one** of the five pre-filter commands manually during authoring to confirm executable syntax. Recommended (cheap, fast, side-effect-free): `subprocess-injection`'s primary grep:

```
cd /data/projects/wp-component-editor/ && rg -F 'exec(' src/ tests/ vite-plugins/
```

Report the candidate count returned in your handoff's Acceptance Reasoning. A zero-candidate result is fine — the codebase may be clean of that pattern. A non-zero result is also fine — the pre-filter is doing its job by enumerating candidates the finder agent would then judge. The point of the check is that the **command parses and runs without error**, not that it finds something.

Do NOT run the other four pre-filters as part of authoring (each has side effects or install dependencies: `npx ts-prune` may not be installed; `tsc --noEmit` may take 10+ seconds; the barrel-files two-step needs per-file judgement). Declare them in the entries; the finder agent runs them at audit time.
