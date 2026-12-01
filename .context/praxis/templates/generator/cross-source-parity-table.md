# Cross-Source Schema-Parity Table — Template

Per `cross-source-schema-parity` (weight 5): when N≥2 sources describe the same on-disk shape, cross-check parity at authoring time and re-grep at evaluator time.

This template captures the canonical shape of the per-task `cross-source-parity-table.md` static-context briefing. It is consumed by tasks whose generator deliverable must agree on a set of identifiers with one or more canonical sources (pipeline YAML, spec.md Data Models, sibling templates, catalogue entries, etc.).

The pattern has been validated across audit-3-1, audit-3-2, audit-3-3, audit-4-1, audit-4-2 (audit-route spec, Phases 3 and 4) — five instances, all clean parity at evaluator Pass 2. The template codifies the recurring shape.

## When to use this template

Use a per-task `cross-source-parity-table.md` static-context briefing when:

- The task's deliverable contains 5+ verbatim identifiers that must agree with one or more canonical sources elsewhere in the repo (pipeline YAML, spec.md, sibling templates).
- The deliverable is markdown or YAML, and the identifiers are individually grep-able as verbatim strings.
- The generator's Acceptance Reasoning section is expected to enumerate parity claims per-cluster (rather than a flat list).

Do NOT use this template when:

- The deliverable's contract is reasoning-based (prose adherence to a style guide) rather than identifier-based.
- The deliverable is code (TypeScript / PHP / shell), where the canonical-parity check is type-system-driven rather than grep-driven.
- The identifier surface is fewer than 3 — a flat enumeration in the prompt suffices.

## Authoring discipline (briefing-time, before publishing the static-context file)

The canonical-sources briefing must be **live-verified** before it is handed to a generator:

1. **Enumerate every identifier** the deliverable must carry as a verbatim string. Place each in the parity table below with its canonical source location and verbatim string.

2. **Grep each identifier against its canonical source** at briefing-authoring time. Every row's "Verbatim string" must produce ≥1 hit when grepped against the named "Canonical source" file. A zero-hit row is a briefing defect — fix the briefing (change the verbatim string to match the live file, or fix the canonical source if it has drifted).

3. **Grep-content anchor discipline** (load-bearing — origin: audit-route Phase 4 audit-4-1 friction): when a briefing cites a grep-content anchor (typically `rg -n '<exact sentence>' <source-file>` used to pin a verbatim sentence in a long prose source), **verify each anchor resolves against the live source file at briefing-authoring time, not just at generator-runtime**. An anchor that does not resolve forces the generator to either fail or improvise the override ("the live file says X, not Y; treat X as canonical"). The live-file-wins override is the correct runtime safety net, but each unresolved anchor is preventable authoring friction. **Re-verify all anchors after every edit to the cited source file** — anchors drift when source files are reworded, and silent drift converts a fix into friction downstream.

4. **Single-line pin discipline** (load-bearing — origin: inactive-fields-and-migrations Phase 5 friction across both generators): **the canonical-source pin sentence must be on a single physical line, regardless of surrounding docblock or comment-block line-length convention**, so the evaluator's `rg -F` grep produces a literal single-line match without `--multiline` flags. The pin sentence (typically of the form `<canonical-source-path> is the canonical source of truth for <contract>; any drift is a finding.`) carries a verbatim string that the evaluator audits across N locations; splitting it across two lines for prose readability defeats the grep. Both ifm-5-1 and ifm-5-2 generators initially wrote the pin sentence across two lines for docblock readability, requiring iter-2 fixes; the discipline closes the recurring friction. The single-line requirement also applies to any Unicode characters in the pin (e.g., `↔` U+2194) — the character must appear literally in the source, not as a multi-character ASCII approximation like `<->` or `<->`. The evaluator's `rg -F` audit will report zero hits for any ASCII-fallback variant.

5. **Container-path anchor live-verification sub-discipline** (load-bearing — origin: inactive-fields-and-migrations Phase 5 ifm-5-2 container-path deviation): when a briefing names a container-internal absolute path as load-bearing for the deliverable (e.g., a PHP test reading a fixture from a Docker bind mount), **live-verify the path inside the running container at briefing-authoring time**, not just at generator-runtime. The verification step:

   ```bash
   docker exec <container-name> ls -la <briefed-container-path>
   # or, when checking the mount topology more broadly:
   docker inspect <container-name> --format '{{json .Mounts}}' | jq .
   ```

   A "no such file or directory" failure is a briefing defect — fix the briefing (correct the path, add a missing mount to `docker-compose.yml`, or reframe the claim) before publishing. The discipline parallels the Grep-content anchor live-verification rule (point 3): same shape (verify the anchor against the live source at authoring time), different anchor type (filesystem path vs verbatim string). The cost is bounded (one shell command per anchor); the alternative is runtime cost compounding across every generator that consumes the briefing. See lesson `host-vs-container-path-discipline` (weight 3) for the full discipline including the briefing-side-verification sub-section.

6. **`rg -Fc` line-vs-occurrence discipline**. `rg -Fc <pattern> <file>` counts matching **lines**, not occurrences. Two hits on the same line count as 1. When verifying a multi-occurrence identifier, prefer `rg -F | wc -l` or inspect output directly. If your parity claim is phrased as an occurrence count and the self-check uses `rg -Fc`, the two numbers can legitimately disagree without the claim being wrong — surface this in the discipline note so the evaluator does not flag a bookkeeping artefact as a content defect.

## Parity table shape

```markdown
## Parity surface — N identifiers

| # | Identifier | Canonical source | Verbatim string |
|---|---|---|---|
| 1 | <short description> | <source file or section> | `<verbatim string>` |
| 2 | ... | ... | ... |
```

Group identifiers into clusters (A, B, C, …) when there are ≥5 — each cluster corresponds to a canonical source axis (e.g., Cluster A: audit-pipeline.yaml; Cluster B: spec.md § Data Models; Cluster C: sibling template). The Acceptance Reasoning enumeration shape below mirrors the clustering.

## Self-check grep block (run before publishing the deliverable)

After authoring the deliverable, run a self-check grep block of the form:

```bash
cd <working-directory>/
echo "=== Parity self-check ==="
rg -F '<verbatim-1>' <deliverable-path>
rg -F '<verbatim-2>' <deliverable-path>
# ... one rg per row ...
```

Every command should return ≥1 line. Zero hits on any row = parity violation; fix the deliverable before publishing.

For common-word identifiers (`path`, `categories`, `status`, etc. that appear throughout the deliverable as noise), use `rg -wF` (whole-word match) or inspect the prose directly to confirm the identifier appears in the load-bearing section, not just incidentally.

## Acceptance Reasoning enumeration shape

The generator's `handoffs/generator-result-N.md` Acceptance Reasoning section enumerates parity claims per-cluster (not flat), with each cluster naming:

- The cluster letter and label (`Cluster A — <canonical source> parity (<N> claims)`)
- The verbatim identifiers covered by the cluster
- For each identifier, a grep count or location citation

Boilerplate ("all parity verified") is a Phase A finding. Enumerate explicitly with quoted evidence.

## Evaluator-time re-grep

The evaluator re-runs the self-check grep block at Phase P (Pattern-Parity) or Phase A (Two-Pass Acceptance Audit, when prescribed). Any zero-hit row is a finding; the generator's Acceptance Reasoning claim is checked against the live grep output for byte-for-byte parity.

## Pattern Variants

Per-task instances of this template may add:

- **Reality-test artefact clusters** (R1, R2, R3, …) — when the task's deliverable includes a reality-test, the parity table extends to cover the artefact files produced by the test (existence + schema shape). See audit-3-3 and audit-4-2 for examples.
- **Per-cluster discipline citations** — when the deliverable cites work-next anchors or similar cross-route disciplines, those identifiers belong in their own cluster with explicit grep-content anchors.
- **Stub-replacement clusters** — when the task replaces a forward-reference stub (e.g., "Full procedure: see `task-id`") with the real procedure, add a cluster confirming the stub's forward reference is GONE (not duplicated).

## Origin

The pattern was first authored in audit-route Phase 3 (audit-3-1, audit-3-2, audit-3-3) and reused in Phase 4 (audit-4-1, audit-4-2). Five clean instances established the shape; the grep-anchor live-verification discipline note was added at the Phase 4 review based on audit-4-1's documented authoring-time friction.
