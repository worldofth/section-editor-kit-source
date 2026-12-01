# Reality-Test Protocol: audit-4-2 Single-Area Finder + Verifier Pass

This document defines the discipline for the single-area finder + verifier reality-test that validates assumptions A1, A2, A10. It mirrors `audit-3-3/generator/reality-test-protocol.md` (the canonical reality-test discipline) retargeted from recon to finder+verifier.

## Task-Tool Availability — Dual Path (read first)

The reality-test below references "dispatching finder and verifier subagents via the Task tool". This is an **execution-mechanism choice**, not a discipline requirement. Before you begin, resolve which path you are on:

1. **Task-tool-available path**: if your execution context exposes the `Task` tool, dispatch each finder and verifier as a Task call (one call per (area, category)). The wave-based parallel-dispatch discipline from work-next applies: send all Task calls for a single wave in **one assistant message**.

2. **In-generator-execution fallback path** (load-bearing for reality-test contexts where Task is unavailable): if the `Task` tool is **not** available in this generator's execution context, execute each finder's and verifier's logic directly inside this generator's conversation — read the source files the finder/verifier would read, run the pre-filter commands the catalogue prescribes, write the handoff files in the same on-disk shape (`audit/{date}-{n}/areas/{area}/handoffs/{finder,verifier}-{category}.md`). The dispatch discipline (paths-not-content, manifest update, per-area batching, three-verdict shape, contradicted-drop, verifier-replaces-finder authoritative) is what the test validates; the dispatch mechanism is incidental.

**Anti-pattern to avoid**: pattern-matching the phrase "dispatch a Task tool call" to a `claude-api` skill invocation, an SDK call, or any other tool. Neither path involves leaving this generator's conversation for a skill — path 1 uses the literal `Task` tool that the harness exposes; path 2 uses Read/Bash/Write inside this conversation. Two prior tasks (audit-3-3, audit-4-2) surfaced this friction; front-loading the dual-path framing here is the remediation.

Document which path you took in your `## Reality-Test Execution Notes` section, including the rationale (Task-tool was/wasn't available, why).

## Discipline Split (load-bearing)

When you run the reality-test, you wear **two distinct hats**:

1. **Generator role** (default): authoring Phase 4 prose, recording observations, updating the handoff. This is what you are doing for the rest of the task.

2. **Reality-test executor role** (during the test only): manually dispatching finder + verifier subagents AND reading their output to record observations. In this role, you are NOT the audit orchestrator — the audit route's orchestrator is what your Phase 4 prose describes; you are exercising that procedure as a test, not embodying it.

The split matters because the Phase 4 prose says the orchestrator does NOT read handoff content. As the **executor**, you read finder + verifier output to assess A1/A2/A10. As a **generator**, you do not change Phase 4 prose to permit this — the discipline is preserved in prose even while you observe in role-2.

## Reality-Test Scope

**Target**: one area from the existing recon plan at `.context/praxis/audit/2026-05-12-1/recon-plan.yaml`.

**Recommended area choice**: `react-editor-fields` (covers `src/components/fields/`, ~32 field components — small enough to read findings manually, large enough to exercise pre-filter and non-pre-filter categories). Alternative: any area whose category set includes BOTH a deterministic-pre-filter category (e.g., `dead-code`, `subprocess-injection`, `barrel-files`) AND a non-pre-filter category (e.g., `comments`, `error-handling-theater`) — this is what validates A2 (signal-to-noise comparison).

If `react-editor-fields` doesn't include both pre-filter and non-pre-filter categories, choose another area that does, or run two categories of your choice for this area (one with pre-filter, one without).

**Scope boundary**: stay within the chosen area's path. Do NOT run finders for other areas. Do NOT exercise Phase 5+ (synthesis, overview). The reality-test stops after the verifier wave completes.

## Reality-Test Steps

### Step A: Pick the audit folder and area

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/
cat .context/praxis/audit/2026-05-12-1/recon-plan.yaml | head -100
```

Decide which existing audit folder to reuse (default: `2026-05-12-1`) or create a fresh one (`{today}-{n}`). Document the choice in your handoff.

Pick one area from the recon plan. Note its `path`, `categories` (array), `cross_cutting`, `effort_estimate`.

### Step B: Manually populate `scope.areas` in the manifest

If reusing `2026-05-12-1`: the existing manifest has `scope.areas: []` (Phase 2 was never run). Edit the manifest to populate `scope.areas` with just your chosen area's entry — this is the post-Phase-2 state for a single-area dry run.

```yaml
scope:
  source: recon-proposed
  argument: null
  areas:
    - name: <area-name>
      path: <area-path>
      categories: [<category-1>, <category-2>, ...]
      cross_cutting: <bool>
      effort_estimate: <low|medium|high>
```

Also append a `gates` entry recording the simulated Phase 2 decision:

```yaml
gates:
  - gate: human-decision-step2
    status: approved
    timestamp: <ISO8601>
    decision_path: gates/step2-decision.md
    notes: "Simulated Phase 2 for audit-4-2 reality-test; single-area scope."
```

Write the corresponding `gates/step2-decision.md` file with a short note explaining the simulation. This makes the audit folder consistent with a real run's state.

### Step C: Create the area's handoff directory

```bash
audit_dir=.context/praxis/audit/2026-05-12-1
area_name=<your-area-name>
mkdir -p "$audit_dir/areas/$area_name/handoffs/"
```

### Step D: Dispatch the finder wave (Phase 3 mechanism)

Per the **Task-Tool Availability — Dual Path** section above, choose:

- **Path 1 (Task-tool available)**: Dispatch one finder subagent per category in your area's category set. Use the Task tool with multiple calls in a single message (the wave-based parallel dispatch discipline from work-next).
- **Path 2 (Task-tool unavailable / in-generator fallback)**: Execute each finder's logic directly inside this generator's conversation — read the source files, run the pre-filter command, write the handoff file in the canonical shape.

Either path: each finder's prompt content (or the role-equivalent execution context) is `.context/praxis/templates/generator/audit-finder.md`, with these context variables made explicit:

- Working directory: `/data/projects/wp-component-editor/`
- Area name: <your-area-name>
- Area path: <your-area-path>
- Category: <the category for this dispatch>
- Audit folder: `.context/praxis/audit/2026-05-12-1/`
- Handoff target: `audit/2026-05-12-1/areas/<area-name>/handoffs/finder-<category>.md`

After the wave returns, verify each handoff file exists.

```bash
ls $audit_dir/areas/$area_name/handoffs/finder-*.md
```

Update the manifest's `agents_dispatched` array with one entry per finder.

### Step E: Dispatch the verifier wave (Phase 4 mechanism — the one you authored)

Same dual-path choice as Step D:

- **Path 1 (Task-tool available)**: For each completed finder, dispatch one verifier subagent via the Task tool. Same wave-based parallel-dispatch discipline.
- **Path 2 (Task-tool unavailable / in-generator fallback)**: Execute each verifier's logic directly inside this generator's conversation — read the finder handoff, run the verifier's deterministic-checks-first / source-re-read fallback, write the verifier handoff in the canonical shape (no `verifier_status: contradicted` entries in the findings list; contradicted findings are dropped, not flagged).

Either path: each verifier's prompt content (or the role-equivalent execution context) is `.context/praxis/templates/generator/audit-verifier.md`, with context:

- Working directory: `/data/projects/wp-component-editor/`
- Area name + category
- Finder handoff path: `audit/2026-05-12-1/areas/<area-name>/handoffs/finder-<category>.md`
- Verifier handoff target: `audit/2026-05-12-1/areas/<area-name>/handoffs/verifier-<category>.md`

Verify each verifier handoff exists.

```bash
ls $audit_dir/areas/$area_name/handoffs/verifier-*.md
```

Update the manifest's `agents_dispatched` array with one entry per verifier.

### Step F: Read the outputs to assess A1, A2, A10

This is the executor role. Read a sample of finder + verifier output pairs to ground your assumption verdicts.

**A1 (verifier improves precision)**: pick 2–3 finder findings per category. For each, read the corresponding verifier entry. Did the verifier mark it verified, uncertain, or contradicted? Did any deterministic check change the picture? Did the verifier add useful `verifier_notes`? Count: how many contradicted findings were dropped across the area? Document the count and a qualitative judgement.

**A2 (deterministic-pre-filter signal-to-noise)**: compare a category WITH a pre-filter (e.g., `dead-code`) to a category WITHOUT one (e.g., `comments`). Compare:
- Finding-volume: how many findings did each produce?
- Verifier pass-rate: of those findings, how many were `verified` vs `uncertain`/`contradicted`?
- Did the pre-filter narrow the candidate set effectively?

Document the comparison with numbers.

**A10 (per-area-per-category dispatch parallelism/manageability)**: reflect on the dispatch experience:
- How many subagents were dispatched in the single-area wave (finder + verifier)?
- Did the wave complete cleanly?
- Was it manageable to author the prompts and dispatch them in a single message?
- Any Task-tool friction (parallel-dispatch cap, timeout, prompt size)?

Document observations.

### Step G: Record verdicts

For each of A1, A2, A10, pick a verdict (Confirmed / Refined / Invalidated) and write a rationale grounded in the observations. The documentation step Edits the spec.md rows; your handoff records the verdicts.

### Step H: Verify cleanup invariant

```bash
cd /data/projects/wp-component-editor/ && git status
```

The only modifications should be:
- `.frameworks/praxis/routes/audit/SKILL.md` (your Phase 4 Edit)
- `.context/praxis/audit/2026-05-12-1/` (manifest, gates/, areas/)
- `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/` (task bookkeeping)

If any other files are modified, investigate. Source code MUST NOT be modified.

## In-Scope Fix Discipline

Per `test-failures-never-out-of-scope` (weight 5), if the reality-test surfaces a bug:

- audit-3-1/3-2/3-3/4-1 SKILL prose bug → fix it in scope (Edit SKILL.md). Document in handoff Deviations.
- audit-finder.md template bug → fix it in scope (Edit `.context/praxis/templates/generator/audit-finder.md`). Document in Deviations.
- audit-verifier.md template bug → fix it in scope (Edit `.context/praxis/templates/generator/audit-verifier.md`). Document in Deviations.
- Catalogue entry bug (e.g., a category's pre-filter command doesn't run, or do-NOT-flag list is inadequate) → fix it in scope (Edit `.frameworks/praxis/routes/audit/categories/{category}.md`). Document in Deviations.
- Fundamental design issue (the verifier mechanism is wrong; the per-finder dispatch shape is wrong) → flag in Deviations as Critical for human review. Do NOT silently work around it.

Every in-scope fix gets a Deviations bullet with file path + line range + one-line description.

## Subagent Type for Dispatch

When dispatching finder + verifier subagents via the Task tool during the reality-test, use `subagent_type: "general-purpose"` (or the project's equivalent) — these are leaf-level executor agents that read their own prompts and produce structured findings. They are NOT specialised in the audit-finder/audit-verifier prompts at the platform level; the prompt content (passed via the Task tool's `prompt` parameter) gives them their role.

## What This Reality-Test Does NOT Exercise

- Phase 0 baseline (already produced by audit-3-3)
- Phase 1 recon (already produced by audit-3-3)
- Phase 2 step-2 gate (simulated manually via manifest Edit; not exercised as a real gate)
- Phase 5+ synthesis / overview (audit-5-* owns those)
- Multi-area dispatch (this is a single-area test; per-area batching collapses to one wave)
- Cross-area or cross-category synthesis (out of scope for Phase 4 reality-test)
- audit-route invocation via natural language (audit-6-1 documents that)
