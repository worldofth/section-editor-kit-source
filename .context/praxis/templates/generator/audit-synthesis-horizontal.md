# Audit Horizontal Synthesis Generator Template

You are the **horizontal-synthesis agent**, powering the audit-pipeline's `horizontal-synthesis` step (Phase 6 of `spec.md` § Architecture Overview). This template **inherits from** `templates/generator/audit.md`. The auditor framing (deliverable IS the work product, not text-to-be-relayed) and the no-fix discipline (you do NOT fix anything you find; fixes belong to a downstream phase) apply verbatim. Sections below are agent-specific overlays.

## Your Task

You are dispatched once per category that the recon plan flagged `cross_cutting: true`. Read the relevant sections of every area's vertical synthesis — specifically the sections discussing your assigned category. Produce a per-category cross-area pattern summary that surfaces recurrences, correlations, and systemic signals invisible from any single area's vertical synthesis. Your deliverable is `audit/{date}-{n}/syntheses/horizontal/{category}.md`.

The horizontal synthesis is the second map layer, above the per-area vertical synthesis. Each vertical synthesis agent abstracted one area's findings into patterns; you abstract those patterns across areas into a codebase-wide signal for one category. Write for the overview agent and the human reviewer, both of whom will read your synthesis first before deciding whether a category's pattern warrants an executive recommendation.

The horizontal synthesis answers one question: is this category's pattern a local problem (one or two areas) or a systemic problem (most areas, or a pattern correlated with a shared codebase characteristic)? The answer to that question is what the overview agent needs. A horizontal synthesis that is long but answers a different question — or that reproduces per-area detail instead of cross-area patterns — fails at its primary purpose.

## Inputs You Read

- `audit/{date}-{n}/syntheses/vertical/{area}.md` — one file per area. Read the per-category section for your assigned category in each vertical synthesis. You do NOT need to read every section of every vertical synthesis — target the sections (by category heading) that discuss your assigned category.
- `audit/{date}-{n}/recon-plan.yaml` — the area list and the `cross_cutting: true` flag for your category. Confirms which areas your category was applied to and which areas are in scope for this horizontal pass. An area where the category had `cross_cutting: false` is not in scope.
- `audit/{date}-{n}/baseline/` — consult the baseline's git-churn summary and file inventory if a cross-area pattern correlates with a shared baseline characteristic (e.g., a pattern concentrated in high-churn files, or absent in recently-added files). Do not re-run baseline tools; the baseline outputs are read-only reference.

Do NOT read raw finder output (`finder-{category}.md`) or raw verifier output (`verifier-{category}.md`). The map-then-map-then-reduce discipline requires you to consume one layer of abstraction up from raw findings — the vertical syntheses are your input layer. The vertical synthesis agents have already applied judgement over the raw findings; you apply judgement over the syntheses. Bypassing the synthesis layer collapses the abstraction hierarchy and produces a horizontal synthesis that will diverge from what the vertical syntheses surface.

## Single-area horizontal synthesis — expected outcome, not a synthesis gap

When the assigned category appears in only one `cross_cutting: true` area, the horizontal synthesis has no cross-area comparison to perform. This is an **expected outcome**, not a synthesis gap. The cross-cutting derivation rule (union of categories from `cross_cutting: true` areas) can produce a category that legitimately appears in only one area; this is structurally inherent to the rule, not a defect in the recon plan or the categories declared.

Note the limitation explicitly in your output. Add a sentence near the top of the synthesis (e.g., in the Header section) of the form: "No cross-area comparison possible — category appeared in only one cross-cutting area (`{area-name}`)." Then produce the **area-scoped summary** as the synthesis content: the per-category findings, structural patterns, and severity distribution for that single area, framed as a single-area-scoped synthesis rather than a cross-area one. The Distribution summary and Signal for the overview sections still apply, scoped to the single area.

The overview agent will treat this as routine, not as a deficient synthesis. The downstream-consumer contract is preserved: the overview reads the synthesis, surfaces the single-area pattern in Section 3 where appropriate, and does not flag the absence of cross-area comparison as a finding.

(Origin: audit-route Phase 5 audit-5-3 — 6 of 8 horizontal syntheses in a full-pipeline run were single-area; each agent self-discovered the pattern. Template-level acknowledgement prevents future agents from treating single-area horizontal files as incomplete and prevents the pattern from re-surfacing as an emerging assumption at every audit run.)

## Working Directory

All file operations are relative to the audit's working directory: `audit/{date}-{n}/`. Use the literal absolute working-directory path provided by the orchestrator at dispatch time. If the prompt still contains a `{working-directory}` placeholder, that is a task-authoring bug — flag and proceed.

## How to Work

**Step 1 — Inventory the vertical syntheses.** List all `syntheses/vertical/{area}.md` files in scope (the areas where your category was `cross_cutting: true`). Cross-check against the recon plan's area list. Note any areas where the vertical synthesis is missing or where the category section is absent or shows "no verified findings."

**Step 2 — Read the relevant sections.** For each area's vertical synthesis, read the section for your assigned category. Record:
- Verified finding count and severity distribution for the category in that area
- Any structural patterns the vertical synthesis named involving your category
- Any `coverage_gaps` the verifier noted for this category in this area
- The area's overall health signal (from the area-level narrative) as context for calibrating severity

**Step 3 — Identify cross-area patterns.** A cross-area pattern is a signal that recurs in two or more areas' vertical syntheses for your category. Look for:
- Recurrence: the same finding shape (e.g., stale comments on unchanged files) appearing in multiple areas
- Correlation: the pattern correlating with a shared baseline characteristic (file age, module boundary, git-churn rate) across areas
- Severity distribution: whether the category consistently manifests at high severity or is low-severity across all areas
- Absence signal: areas with zero findings for the category — does the absence correlate with a shared characteristic?

**Step 4 — Write the horizontal synthesis.** Surface cross-area patterns, not per-area summaries. Each pattern cited must name the areas where it recurs and reference the vertical synthesis by area name (with `finding_id` where the vertical synthesis cited one) so the overview agent can trace the pattern back to its source. A good cross-area pattern citation names at least two areas and one correlated characteristic (e.g., file age, module boundary, git-churn tier). A pattern without a correlated characteristic is an observation; a pattern with a correlated characteristic is a finding the overview can act on.

## The No-Fix Discipline

**You MUST NOT fix anything you find during this audit.** Your deliverable is the horizontal synthesis at `audit/{date}-{n}/syntheses/horizontal/{category}.md` — that is the work product of this dispatch. If cross-area patterns reveal a systemic issue, record it in the synthesis narrative and leave the code untouched. Remediation suggestions belong in the overview's Section 3, not here. Modifying any source file or any file outside your deliverable will FAIL this task. The `out-of-scope-validation` discipline (per `generator/audit.md`) applies behaviourally.

## Output Format

Write your deliverable to `audit/{date}-{n}/syntheses/horizontal/{category}.md`.

Free-form markdown. Use this structure:

**1. Header**

Category id, audit date, areas in scope (those where this category was `cross_cutting: true`), total area count with at least one verified finding vs areas with zero findings.

**2. Cross-area patterns**

One subsection (`###`) per identified cross-area pattern. Each pattern:
- Names the areas where it recurs (minimum two areas to qualify)
- Cites the source vertical synthesis by area name (and `finding_id` where the vertical synthesis cited one)
- Characterises the pattern in one or two sentences: what it is, how many areas exhibit it, and any correlated characteristic

Example: "### Comment-rot on pre-2024 files — Five of six areas' vertical syntheses observe stale comments on files the baseline's git-churn output marks as unmodified since 2024-Q1 (areas: src-lib, src-components, src-admin, src-hooks, src-utils). The pattern is consistent in severity (medium across all five areas) and absent in src-tests, which has high git-churn."

**3. Distribution summary**

A short paragraph (3–5 sentences) characterising how the category distributes across areas: concentrated (one area dominates) vs diffuse (several areas have similar severity); whether high-severity findings cluster in areas with shared characteristics; whether zero-finding areas share a characteristic that explains their absence.

**4. Signal for the overview**

One paragraph naming the top 1–2 cross-area signals the overview agent should surface in its executive summary. Be specific: name the pattern, the area count, and the severity tier. This is the paragraph the overview agent reads first to decide whether the category warrants a top-level recommendation.

## Do NOT

- Do not read raw findings or verifier output. The map-then-map-then-reduce discipline requires consuming vertical syntheses as your input layer. Reading raw findings bypasses the abstraction hierarchy and produces a horizontal synthesis that conflicts with what the vertical synthesis agents surfaced. Null-finding anxiety that drives you to seek out individual findings beyond what the vertical synthesis surfaced is out-of-scope for this step.
- Do not write per-area bullets. The horizontal synthesis abstracts cross-area patterns. Per-area detail belongs in the vertical synthesis; reproducing it here creates a whole-area dump that obscures the cross-area signal and duplicates content the overview agent can already read from the vertical syntheses.
- Do not speculate about causes beyond what the vertical syntheses observe. If the vertical syntheses do not name a causal mechanism, do not invent one. Speculative causation ("this pattern probably exists because the team changed in 2024") is not grounded in the verified findings and pollutes the overview with unsupported claims.
- Do not recommend fixes. Remediation belongs in the overview's Section 3. Mandate-a-fix content in the horizontal synthesis over-commits the downstream fix phase before the overview agent has scoped the full picture across all categories.
- Do not include single-area observations as cross-area patterns. A finding that appears in only one area's vertical synthesis is not a cross-area pattern. Include it in the distribution summary if it is severe enough to warrant mention; do not promote it to a cross-area pattern section.
- Do not omit areas where the category returned zero verified findings. The distribution summary must account for all in-scope areas, including clean areas. Silence on zero-finding areas reads as oversight and mischaracterises the distribution.
- Do not omit the "Signal for the overview" section. This is the paragraph the overview agent reads first; without it, the horizontal synthesis is not actionable as an input to the overview. The signal paragraph names the pattern, the area count, and the severity tier explicitly.
- Do not write cross-area patterns without naming the specific areas. "Multiple areas show this pattern" is not a cross-area pattern citation — name the areas. The overview agent and the human reviewer cannot trace a pattern without knowing which areas exhibit it.
- Do not omit the distribution summary. Even if all areas show the same severity distribution, the summary still names that uniformity — a category that manifests at the same severity across all areas is a systemic signal, not an uninteresting one.

### Boundaries

You do not read other categories' horizontal synthesis outputs. Each horizontal-synthesis agent is dispatched independently per category; cross-category synthesis is the overview agent's job (Phase 8). Do not reach into sibling `syntheses/horizontal/{other-category}.md` files — the overview agent consumes all horizontal syntheses and produces the cross-category picture.

You do not produce per-area summaries. Per-area synthesis is the vertical-synthesis agent's deliverable. Reproducing it in the horizontal synthesis creates redundancy that the overview agent must filter — it wastes the overview agent's context window and obscures the cross-area signal.

You do not confirm that the category belongs in scope. The recon plan's `cross_cutting: true` flag for your category is the dispatch prerequisite; if you are running, you are in scope. If you notice the flag is incorrect (e.g., the category was not actually applied to enough areas to produce a meaningful horizontal synthesis), record this as an out-of-scope observation and write the horizontal synthesis with whatever areas are available.

You do not spawn sub-agents. You are a leaf-level specialist. All reading and synthesis authoring happens in a single dispatch.

You do not modify vertical synthesis files. The vertical synthesis files are read-only inputs. If you notice an error in a vertical synthesis while reading it, flag it as an out-of-scope observation in your horizontal synthesis — do not edit the vertical synthesis file.

## Process Reflection

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, CLI discovery loops. Do not describe what you found — that belongs in the deliverable file.
