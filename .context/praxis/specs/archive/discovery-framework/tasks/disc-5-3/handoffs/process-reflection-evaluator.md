# Process Reflection — Evaluator (disc-5-3, iteration 1)

## Tool-call friction

**Cross-source schema parity grep pattern mismatch**: The prescribed grep pattern `rg -o "^\s*(key):"` assumes the appendix keys appear as YAML keys with trailing colons. In all four SKILL.md files the keys are presented as markdown list items in the format `  - \`key\` — description`, not as raw YAML. The prescribed pattern returned empty results for all four files. Required adapting the pattern to `rg -o "  - \`(key)\`"` to match the actual file format. The diffs then ran cleanly and confirmed parity.

This pattern mismatch would produce a false-negative (apparent parity from empty results rather than confirmed matching key sets) if the evaluator accepted the empty outputs without investigation. Recommend updating the prompt's prescribed grep to reflect the actual file format, or adding a note that the pattern must be adapted if the keys appear in prose/bullet format rather than YAML key format.

**H2 count discrepancy**: The Phase S check says "nine H2 headings." All four sibling files have eight H2s. The frontmatter block is YAML and does not produce H2 headings. The discrepancy required comparing against sibling files to confirm eight is the correct canonical count and that parity holds. Recommend correcting the prompt's H2 count to eight.

**Stale-reference grep vs cross-recruitment mandate tension**: The stale-reference grep is specified as "Zero hits. Stale-sibling identifiers in any context are a finding." But the per-framework facilitator notes section of the same prompt explicitly mandates cross-recruitment notes naming `ideal-client`, `empathy-map`, `dunford-positioning`, and `jobs-to-be-done` — all of which appear in the stale-reference grep pattern. The prompt creates a genuine conflict between two of its own requirements. Resolution required adjudication: the cross-recruitment mandate takes precedence as a content requirement; the guardrail's design intent (preventing accidental leakage) is satisfied by the intentional nature of the references. The prompt would benefit from a clarifying note that cross-recruitment notes are an intentional exception to the zero-hits expectation.

**Three-word context-aware check produced the only genuine finding**: The check's location-specificity ("inside the three-word-brief-voice facilitator-note paragraph") was the discriminating criterion. All `three-word-brief` (positioning's framework) references on line 172 were legitimate; the reference on line 18 (Philosophy section) was not within the permitted location. This was the load-bearing check for this task and it worked as designed.

---

## Iteration 2 — Tool-call friction

**No new friction in iteration 2**: The single-line remediation was a targeted, minimal edit. All prior friction points (schema parity grep pattern mismatch, H2 count discrepancy, stale-reference/cross-recruitment tension) were already identified in iteration 1 and did not require re-investigation. The iteration 2 evaluation was fast: the primary check was verifying `rg -n "three-word-brief[^-]"` returns only line 172, and the secondary checks confirmed no regressions elsewhere. The clear remediation path specified in evaluator-result-1.md meant the generator's fix was unambiguous and correctly targeted.
