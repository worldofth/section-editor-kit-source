```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: ifm-3-review
    handoff: handoffs/review-result-1.md
    notes: "Full review report with the M1/M2/M3 findings and L-1..L-5 / N1..N5 catalogue recommendations."
  - task_id: ifm-3-review
    handoff: handoffs/human-decision-result-1.md
    notes: "Authoritative scoping — decided which findings/lessons/templates to action vs defer vs skip."
  - task_id: ifm-3-review
    handoff: reviews/phase-3-review.md
    notes: "Full review report (alternate path under reviews/, not handoffs/) — read for the per-finding rationale beyond the result-1 summary."
tool_friction:
  - pattern: "Template-file existence check before applying N1/N2"
    detail: "The human-decision handoff referenced 'templates/generator/wiring-sites.md' as the destination for N1 and N2, but a Glob search confirmed no such template file exists in the catalogue. The only wiring-sites file is the ifm-3-2 per-task instance under tasks/ifm-3-2/generator/wiring-sites.md. Resolved by adding to architectural-decision-context.md (the parent reference shape that the human-decision handoff named as the fallback target — 'or wherever the architectural-decision-context reference shape lives')."
    count: 1
  - pattern: "Read-before-edit on lessons/index.yaml for non-unique anchor strings"
    detail: "The lessons/index.yaml file has many similarly-shaped entries (id/weight/category/summary/file). Initial Edit attempts on summary strings would have been ambiguous; mitigated by anchoring the Edit's old_string on the full multi-line block (including id + weight + summary + file) so the match is guaranteed unique."
    count: 1
clean_runs:
  - "Phase 1 validations (type-check, lint, test) ran cleanly first-attempt after each batch of code edits. 1834 tests pass under 21s."
  - "Edit tool calls on the spec.md FR-5 section, the Playwright spec selector, and each template addition succeeded first-attempt by anchoring on full distinctive surrounding context."
  - "Write tool calls (new lesson detail file, review-fix-result handoff, process reflection) succeeded first-attempt — destinations were absolute paths under existing directories."
suggestions:
  - "Where the human-decision handoff names a template-file destination that doesn't exist (e.g., 'templates/generator/wiring-sites.md'), prefer naming the canonical parent shape directly ('templates/generator/architectural-decision-context.md') with an explicit 'or per-task instances of this shape' clause. This avoids the existence check + fallback resolution cycle."
  - "For lessons/index.yaml edits, document the multi-line anchor convention (anchor on the full id/weight/category/summary/file block, not on the summary text alone) so future review-fix steps don't risk an ambiguous old_string match."
```
