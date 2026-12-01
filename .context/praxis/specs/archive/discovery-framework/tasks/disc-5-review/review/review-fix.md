# Review Fix: Phase 5

You are remediating findings from the Phase 5 review. Read `.context/praxis/templates/review/review-fix.md` end-to-end first; everything below adapts it to Phase 5's specific shape.

## Working directory

`/data/projects/wp-component-editor/`. Prefix bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

- **Review report**: `.context/praxis/specs/discovery-framework/reviews/phase-5-review.md`
- **Spec**: `discovery-framework`
- **Spec path**: `.context/praxis/specs/discovery-framework`

## Context loading

1. Read the review report. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse the Lesson Recommendations and Template Catalogue Recommendations sections.
2. Read the human-decision handoff at `.context/praxis/specs/discovery-framework/tasks/disc-5-review/handoffs/human-decision-result.md`. The human's scoping decisions across the three decision points define your work scope. **Honour the human-decision scoping over the review-fix template's Step 1-2 dialogue** — the human-decision step has already happened in the main thread. Do not re-ask scoping questions.
3. Read `.context/praxis/lessons/index.yaml` for current lesson state.
4. Read `.context/praxis/specs/discovery-framework/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Phase 5-specific remediation patterns

### Cross-source schema parity violations (HIGH precedent)

If the review surfaced any divergence between the four sibling SKILL.md files' Element 4 schemas, the canonical source is `discovery-identity` (per Phase 4 review-fix outcome). Realign the divergent file(s) to discovery-identity verbatim. Do not change discovery-identity unless the human explicitly directs otherwise — discovery-identity is the canonical source by review-fix decision and changing it would propagate the change to every consumer.

### Stale-identity-reference leaks

For each leak finding, the fix is the substitution the disc-5-1/2/3 generator missed. Use the SKILL.md's category context to determine the correct replacement (e.g., a stale `identity` reference in discovery-positioning's Boundaries section becomes `positioning`). For leaks in generic prose where the original word was meant in a dictionary sense, no fix needed — but record the observation.

### Per-framework facilitator-note genericism

For each generic facilitator-note finding, re-read the framework's definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md` and rewrite the paragraph to surface a framework-specific failure mode + facilitation move. The substitution must remain faithful to the framework's discipline; do not invent novel framework guidance, draw from the definition file.

### IS-vs-SOUNDS-split discipline

If the review surfaced that discovery-messaging's three-word-brief-voice paragraph misses the IS-vs-SOUNDS-split discipline, rewrite the paragraph to include all four required elements (split reference, consistency-or-tension as diagnostic, warning against collapsing, IS/SOUNDS register distinction). Read both `.frameworks/discovery/templates/frameworks/three-word-brief.md` (positioning) and `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` (messaging) to ground the prose.

### routes.md Status paragraph or trigger-phrase misalignment

If the review surfaced a stale Status paragraph or misaligned trigger phrases, re-run the disc-5-4 procedure: update the Status paragraph to reflect current state and align each Workshop-section route entry's trigger phrases with its SKILL.md frontmatter description.

## Inline Execution Path

The standard review-fix template's Step 4 onward applies. Implement fixes directly:

1. For each in-scope finding, read the affected files.
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic content, not add workarounds alongside it. When the review identifies pattern divergence (schema drift, stale reference, generic prose, missing IS-vs-SOUNDS-split), replace the divergent content with the correct content. Do not preserve the old prose as a fallback.
4. After applying fixes, re-run the relevant evaluator-style greps to confirm the fix landed:
   - Cross-source schema parity grep across all four siblings
   - Stale-identity-reference grep against the affected file
   - Portability grep against the affected file

## Apply Lesson Changes

If Decision 2 approved any lesson changes, apply per `review-fix.md`'s Apply Lesson Changes section:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field. The most likely Phase 5 change is `cross-source-schema-parity` weight 2 → 3 (it earned the promotion if Phase 5's three-skill replication landed clean schema parity).
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` and the corresponding detail file.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`.

## Apply Template Catalogue Changes

If Decision 3 approved any template changes, apply per `review-fix.md`'s Apply Template Catalogue Changes section. The most likely Phase 5 changes:

- Document the predecessor-output / category-context static-context pattern in `composition-diagram.md` if the three Phase 5 tasks all benefited from it (this is the pattern that concentrates the cross-source schema parity load-bearing signal in re-readable static files rather than in long prompt prose).
- Sharpen `generator/session-skill.md` if the three task-creation-result handoffs reported repeated customisations of the same kind.

For any template change, also update `composition-diagram.md` per `review-fix.md`'s "Update composition-diagram.md for any template file change" section.

## Validation

Phase 5 deliverables are markdown-only; validation commands from `commands.json` (type-check, lint, test, build) are not applicable. Validation here is the post-fix grep set:

```
cd /data/projects/wp-component-editor/ && rg -n "^\s*(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers):" .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/
```

The first should produce parallel five-key results across all four files. The second and third should produce zero hits.

## Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, and the post-fix grep outcomes. Use `type: review-fix` for the session entry. The disc-5-review documentation step (later in the pipeline) will write the progress session; your handoff feeds it.

## Recommend Re-Review

After fixes are complete, recommend whether a re-review is warranted. For Phase 5, re-review is warranted if:
- Any HIGH finding required substantial rework (not just a one-line substitution)
- Cross-source schema parity required realigning more than one sibling
- The IS-vs-SOUNDS-split discipline required rewriting an entire facilitator-note paragraph

Trivial fixes (one-line substitutions, prose tightening) generally do not warrant re-review.

## What you do NOT do

- Do not modify discovery-identity's SKILL.md unless the human explicitly directs (it is the canonical source by Phase 4 review-fix decision).
- Do not modify init's session template unless the human explicitly directs (any Phase 5 schema parity issue should be resolved by aligning the new sibling to discovery-identity, not by changing init).
- Do not stage or commit (the orchestrator handles commits).
- Do not write the progress session yourself (the documentation step does that).

## Output format

Write `handoffs/review-fix-result.md` per `review-fix.md`'s Output Format section. List findings addressed, deferred findings, lesson changes applied, template catalogue changes applied (with composition-diagram sync note), and validation outcome.
