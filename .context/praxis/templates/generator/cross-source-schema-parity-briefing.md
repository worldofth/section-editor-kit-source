# Cross-Source Schema Parity Briefing — Template

Per `cross-source-schema-parity` (weight 5): when N≥2 sources describe the same on-disk schema shape, the generator deliverable must mirror the canonical source key-for-key, anchor a pin sentence to the canonical source, and the evaluator must re-grep both sources at acceptance time.

This template captures the canonical shape of the **briefing block** that a task's static `context-references.md` carries when its deliverable's schema must mirror a canonical-source schema verbatim. It is consumed by tasks whose generator writes a YAML appendix, JSON Schema, or other structured-data fragment that another spec / SKILL / template already documents canonically.

Related but distinct: `generator/cross-source-parity-table.md` covers the parity-table briefing format for tasks whose deliverable carries 5+ verbatim identifiers (free-form, multi-cluster, identifier-list shape). This template covers the schema-mirroring briefing inside `context-references.md` — a single canonical-source axis, a verbatim key enumeration, a pin sentence, and a paired-grep self-check at pre-publish.

## When to use this template

Use a cross-source schema parity briefing block in `context-references.md` when:

- The task's deliverable embeds a YAML / JSON / structured-data fragment whose key set must agree byte-for-byte with a canonical source (spec.md Data Models section, an earlier-authored SKILL's schema, a base-pipeline template).
- The deliverable will live alongside the canonical source at runtime (both files are loaded by downstream consumers; drift between them produces inconsistent runtime behaviour).
- The schema's keys are individually grep-able as verbatim strings.

Do NOT use this template when:

- The task's deliverable IS the canonical source — there is nothing to mirror, so no parity briefing applies.
- The deliverable's schema is reasoning-derived (the generator decides the key set at authoring time based on requirements) — use a freeform briefing instead.
- The deliverable is a prose document that paraphrases a schema rather than embedding the schema verbatim.

## Briefing block shape

The briefing block belongs in `context-references.md` under a heading named after the deliverable's load-bearing schema location (e.g., `## File 2 schema parity — Session artefact`). Each block contains four sub-sections in order:

### 1. Canonical source citation

```markdown
**Canonical source**: `.context/praxis/specs/<spec-id>/spec.md` § Data Models / <Section name>

The canonical source is the section that downstream consumers treat as authoritative. The generator's deliverable mirrors it; any drift is a finding.
```

If the canonical source is itself a SKILL or template (not a spec section), name the file path and the load-bearing block inside it (e.g., line range, header anchor).

### 2. Verbatim quote of the canonical schema

Quote the canonical-source schema verbatim inside a fenced code block. The quote must be byte-identical to the source — including comments, defaults, and `null`-vs-empty-string conventions. Re-verify the quote against the live source at briefing-authoring time; if the canonical source has drifted since the briefing was last written, update the briefing before publishing.

```markdown
**Verbatim quote** (from the canonical source named above):

```yaml
# {paste the canonical schema verbatim, including comments, defaults, etc.}
key-1: <value-shape>
key-2: <value-shape>
# ... etc ...
```
```

### 3. Key enumeration

List every key the deliverable must carry, in the order it appears in the canonical source. Each entry pairs the verbatim key string with its expected presence locus in the deliverable (which file, which YAML node, which section).

```markdown
**Keys the deliverable must carry, verbatim**:

| # | Verbatim key | Deliverable locus |
|---|---|---|
| 1 | `key-1` | `<deliverable-path>` § <node-or-section> |
| 2 | `key-2` | `<deliverable-path>` § <node-or-section> |
| ... |
```

Nested subfields belong in their own rows (e.g., `parent.child` or `parent: { child }` per the source's convention) so the paired-grep self-check covers every load-bearing key.

### 4. Pin sentence + paired-grep self-check

The deliverable carries a single-line pin sentence anchoring its schema to the canonical source. The pin sentence is verbatim across the deliverable and (if the pattern is two-sided) the canonical source. Example:

```markdown
**Pin sentence** (embed verbatim in the deliverable, on a single line):

> This schema mirrors the spec's Data Models / <Section name> section; any drift is a finding.

**Paired-grep self-check** (run before publishing the deliverable):

```bash
cd <working-directory>/
echo "=== Cross-source schema parity self-check ==="
rg -F 'key-1' <deliverable-path> <canonical-source-path>
rg -F 'key-2' <deliverable-path> <canonical-source-path>
# ... one paired-grep per row ...
rg -F 'This schema mirrors' <deliverable-path>
```

Every paired-grep should return ≥1 hit in EACH file. A key present in the canonical source but absent in the deliverable is a Critical finding; a key present in the deliverable but absent in the canonical source is a High finding. The pin sentence grep should return ≥1 hit in the deliverable.
```

## Authoring discipline (briefing-time, before publishing the static-context file)

The briefing must be **live-verified** at briefing-authoring time, not just at generator-runtime:

1. **Re-grep the canonical source for every named key** before publishing the briefing. If any key the briefing names does not produce ≥1 hit when grepped against the live canonical source, the briefing is defective — fix the briefing (correct the key string to match the live source, or fix the canonical source if it has drifted) before publishing.

2. **Re-fetch the verbatim quote from the live canonical source** every time the briefing is updated. Stale verbatim quotes silently misdirect the generator; the deliverable then ships a schema that mirrors the briefing's stale quote rather than the live canonical source, and the evaluator's paired-grep flags the resulting drift as a finding against the deliverable.

3. **Live-files-win override clause**. The briefing must explicitly tell the generator: "if the canonical source has changed since this briefing was written, the live canonical source wins; treat the verbatim quote above as a snapshot, not a contract." This is the runtime safety net that lets the generator recover from briefing staleness without iterating; the alternative is a forced iter-2 every time the canonical source drifts mid-spec.

4. **Single-line pin discipline**. The pin sentence must be on a single physical line in the deliverable, regardless of surrounding prose-readability conventions, so the evaluator's `rg -F` grep produces a literal single-line match without `--multiline` flags. The pattern parallels the `generator/cross-source-parity-table.md` single-line pin discipline; both originate in the inactive-fields-and-migrations Phase 5 friction.

5. **N-sided pin discipline** (when applicable). If the canonical source itself carries a complementary pin sentence pointing back at the deliverable's schema (a two-sided pin, characteristic of mature parity surfaces), the briefing must name the complementary pin and the generator must verify both pins land in their respective files at pre-publish. The two-sided pin is the strongest auditable form of the discipline.

## Acceptance Reasoning enumeration shape

The generator's `handoffs/generator-result-N.md` Acceptance Reasoning section enumerates the parity check as a single cluster (the briefing block is one canonical-source axis):

- The cluster label (`Cluster S — Cross-source schema parity (<N> keys)`)
- The verbatim keys covered
- For each key, the paired-grep output (deliverable hit count + canonical-source hit count)
- The pin sentence grep output (deliverable hit count)

Boilerplate ("all keys parity verified") is a Phase A finding. Enumerate explicitly with the paired-grep output.

## Evaluator-time re-grep

The evaluator re-runs the paired-grep self-check at Phase S (Structural) or Phase P (Pattern-Parity), depending on the manifest's customisations. Each paired-grep is reported as two hit counts (deliverable + canonical source); any zero-hit half is a finding tied to the corresponding severity (Critical if missing from the deliverable but present in canonical; High if present in the deliverable but missing from canonical).

## Pattern Variants

- **Multi-schema briefings** — when one task authors several deliverable schemas mirroring several canonical-source sections (e.g., a SKILL.md authoring Files 2, 5, and 7 each anchored to a distinct spec Data Models section), publish one briefing block per schema, each with its own pin sentence. The pin sentences differ by section name; the discipline is otherwise identical per block.
- **Spec-quote anchors in the briefing** — when the canonical source is long (>200 lines) and the relevant section sits at a non-obvious offset, the briefing can carry a grep-content anchor (`rg -n '<exact sentence>' <canonical-source>`) that the generator uses to locate the section without reading the whole file. The grep-content anchor live-verification sub-discipline from `generator/cross-source-parity-table.md` § 3 applies — verify each anchor resolves against the live source at briefing-authoring time, not just at generator-runtime.
- **Project-plan token-count hint** — when the canonical source or any briefing-referenced source exceeds the 25,000-token Read limit (most commonly `project-plan.md`), the briefing should carry an explicit offset+limit hint for the relevant section (e.g., "Read with `offset: 0, limit: 200` — the load-bearing block is in the first ~150 lines"). See `generator/context-references-conventions.md` § 4 for the full discipline.
- **Multi-source bi-directional pinning** (origin: bcf-5-3's first brand-spec application, Phase 5 close) — when a single SKILL's elements span N parity surfaces simultaneously (one element reads from two canonical sources at once; another element mirrors a third source; another mutates against three more sources), the briefing carries one block per parity surface. Each block has its own canonical-source citation + verbatim quote + key enumeration + pin sentence; some pin sentences are themselves multi-source, naming N canonical sources in a single line (e.g., "The session-artefact appendix shapes read here mirror `<source-1>` (canonical for X) and `<source-2>` (canonical for Y); any drift is a finding."). The discipline composes with the standard single-source briefing block: each parity surface is independently auditable; the evaluator runs one paired-grep per surface. The pattern reaches Phase 6's synthesise-system as its anticipated second clean application (synthesise-system will read across bcf-5-3 synthesis outputs and bcf-5-2 session artefacts, then write a multi-file bundle — the N-source briefing shape composes against that surface unchanged). Pending a third-instance threshold for promotion to a dedicated sub-template; until then, name the variant in the briefing's preamble and document each parity surface as a labelled block (e.g., `## Surface 1 — Session schema parity (Element 1 ↔ canonical A + canonical B)`, `## Surface 2 — Synthesis schema parity (Element 3 ↔ canonical C)`, `## Surface 3 — Mutation schema parity (Element 2 ↔ canonical D + E + F)`).

## Origin

The pattern was first authored in brand-creation-framework Phase 1 (bcf-1-3 init-route SKILL) as a bespoke `context-references.md` customisation. The briefing carried a verbatim quote of the spec's Data Models / Session artefact section, an enumeration of six top-level keys + four nested subfields, a verbatim pin sentence anchoring the deliverable's File 2 schema to the spec section, and a paired-grep example for pre-publish verification. The pattern recurs across four scheduled downstream tasks (bcf-5-2 runner authoring the schema in earnest; bcf-5-3 category-retrospective consuming it; bcf-6-1 synthesise-system reading the citations; bcf-6-3 foundation-impact comparing against citations). The bcf-1-review template-catalogue recommendation promoted the briefing shape from bespoke customisation to a named template pattern; this template codifies it.
