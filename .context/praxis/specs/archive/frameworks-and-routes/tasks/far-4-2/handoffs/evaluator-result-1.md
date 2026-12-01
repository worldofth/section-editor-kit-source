# Evaluator Result: far-4-2 (Iteration 1)

```yaml
# Evaluator Result: far-4-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 1
```

---

## Phase A: Diff Scope

**Diff contents**: The change set is exactly two edits to the Bootstrap section of `frameworks/praxis/routes.md`:

1. The init placeholder line (`- [init](routes/init/SKILL.md) — Placeholder — authored in Phase 4 (far-4-2). Scaffolds a fresh \`context/praxis/\` tree.`) was removed.
2. A one-line group preamble was inserted after the `## Bootstrap` heading (with a blank line separating it from the heading, and a blank line separating it from the init entry).
3. The substantive init entry was inserted in place of the placeholder.

No other lines in the file were touched. The five other group headings, their preambles, and all 13 existing route entries are unchanged. The file preamble paragraph is unchanged.

**git status**: Two files are modified — `frameworks/praxis/routes.md` (the deliverable) and `.claude/specs/frameworks-and-routes/tasks/far-4-2/handoffs/index.yaml` (handoff bookkeeping, excluded per scope). Two untracked files (`generator-result-1.md`, `process-reflection-generator.md`) are both under `tasks/far-4-2/handoffs/` (handoff bookkeeping, excluded per scope).

**Finding**: None. Scope is clean.

---

## Phase B: Entry Quality

### B.1 — Init entry shape

The init entry is a single list item:

```
- [init](routes/init/SKILL.md) — Scaffolds a fresh `context/praxis/` directory with the complete seed set of schema files, template stubs, and config placeholders. Use when a project is adopting praxis for the first time and no context tree exists, or when deliberately regenerating the scaffold during framework iteration. Refuses if `context/praxis/` is already non-empty, so it is safe to invoke without risk of overwriting existing work. Trigger phrases: "init", "bootstrap praxis", "scaffold context", "set up praxis in this project", "create context/praxis", "initialise praxis", "initialize praxis", "run init".
```

Shape checks:
- **Format**: Single `- [name](path) — description.` line. Matches the pattern of all 13 other entries. Pass.
- **Link path**: `routes/init/SKILL.md`. Matches the relative-path format used throughout (e.g., `routes/create-spec/SKILL.md`, `routes/work-next/SKILL.md`). Pass.
- **Opening verb**: "Scaffolds" — strong, concrete, describes the output (a directory with schema files, template stubs, config placeholders). Pass.
- **Lifecycle context**: Both lifecycle moments covered — first adoption ("no context tree exists") and deliberate regeneration ("during framework iteration"). Pass.
- **Trigger phrases**: Explicit `Trigger phrases:` label present, eight phrases listed. Pass.

**Finding**: None.

### B.2 — Bootstrap group preamble

The preamble is: "Routes for establishing the `context/praxis/` tree — either when a project first adopts praxis, or when regenerating the scaffold during framework iteration."

Checks:
- **Single line of prose**: Yes. Matches the pattern of the other five group preambles (Authoring, Execution, Maintenance, Reflection, Diagrams), which are all single-sentence descriptions.
- **Describes what Bootstrap routes are for**: Covers both lifecycle moments (first adoption, regeneration). Pass.
- **Does not claim multiple routes**: Uses "Routes for establishing" (plural form matching the other headings' convention without implying count) — consistent with Diagrams ("Routes for creating and managing"), Reflection ("Routes for stepping back"), etc. The phrase "Routes for" is the standard opener used by all five other preambles; using it here for a single-route group is the right call for consistency. Pass.
- **Voice consistency**: The wording matches the register and style of the other five group preambles. Pass.

**Finding**: None.

### B.3 — Description fidelity to far-4-1's SKILL.md

Comparing the SKILL.md frontmatter description and lifecycle preamble against the routes.md entry:

**SKILL.md frontmatter description**: "Scaffold a fresh context/praxis/ directory for a new project adopting praxis, or regenerate it during framework iteration. Triggers on "init", "bootstrap praxis", "scaffold context", "set up praxis in this project", "create context/praxis", "initialise praxis", "initialize praxis", "run init", or any phrasing that signals starting the praxis context tree from scratch."

**SKILL.md lifecycle preamble**: Describes two lifecycle moments (adoption: a project picks up praxis for the first time; iteration: wiping and regenerating the skeleton during active framework development). States that both produce the same documented seed set — a minimal, project-agnostic scaffold. Notes that init does not populate the scaffold with project-specific content.

**routes.md entry coverage**:
- Purpose: "Scaffolds a fresh `context/praxis/` directory with the complete seed set of schema files, template stubs, and config placeholders" — matches SKILL.md's description of what it produces.
- Lifecycle role: "adopting praxis for the first time and no context tree exists, or when deliberately regenerating the scaffold during framework iteration" — covers both SKILL.md lifecycle moments accurately.
- Idempotence guard: "Refuses if `context/praxis/` is already non-empty, so it is safe to invoke without risk of overwriting existing work" — sourced from SKILL.md Step 1; provides the cross-route disambiguation signal that routes.md's outside-view perspective needs.
- Trigger phrases: Eight phrases — identical set to the SKILL.md frontmatter. None reduced or added.

No claims in the routes.md entry contradict or exceed what the SKILL.md supports. The omission of "does not populate scaffold with project-specific content" from the routes.md entry is correct — that is an inside-view detail (what the route does next) rather than an outside-view discriminator (when to invoke it vs. another route). The entry's purpose is disambiguation, and it achieves that without adding unsupported claims.

**Finding**: None.

---

## Phase C: Stale-Path Sweep

```
rg "\.claude/" frameworks/praxis/routes.md
```

Result: Zero hits. No `.claude/` references were introduced into routes.md.

**Finding**: None.

---

## Summary

All three phases pass with no findings. The edit is narrow in scope, the init entry is well-formed and faithful to the SKILL.md, the Bootstrap group preamble matches the voice and pattern of the other five group preambles, and no stale paths were introduced.
