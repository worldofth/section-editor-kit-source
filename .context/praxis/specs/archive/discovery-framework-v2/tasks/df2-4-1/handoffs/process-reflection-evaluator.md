```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "df2-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing read — consumed to understand deviations, confounder table, pair-symmetry claims, and the sweep table before running independent verifications."
tool_friction:
  - pattern: "Grep output volume for Sw1/Sw2 phase"
    detail: "The four bare-form rg -F commands against the full .frameworks/discovery/ tree return very long outputs because the four category-SKILL files each contain many hits per token. For question-ledger and skip-log in particular, each category-SKILL file contributes four or more full-sentence hits, producing hundreds of output lines across the four greps. The evaluator prompt requires pasting all four outputs verbatim, which consumes significant handoff space but is correct per the independence contract."
    count: 1
  - pattern: "Deviation 2 adjudication required careful catalogue re-read"
    detail: "The skipped-frameworks hit in category-retrospective/SKILL.md line 151 required re-reading the frozen catalogue's rewrite semantics section to confirm the two-surface limitation before adjudicating. The generator's Deviation 2 surfaced the hit correctly, but the evaluator had to independently confirm the catalogue text ('in-scope rewrites are limited to two surfaces') before concluding the hit was a documented residual rather than a real miss. This was one additional read pass — not a tool failure, but a disambiguation step that required explicit catalogue cross-reference."
    count: 1
clean_runs:
  - "All four Sw1 greps ran first-time without command errors; the rg -F literal-form syntax worked correctly for all four token shapes."
  - "S3 arithmetic checks were verifiable with a single rg -n heading enumeration command plus targeted file reads at known line offsets; no multi-pass search required."
  - "Pair-symmetry verification for both surfaces (session.md and preferences.yaml) was clean: targeted reads of specific line ranges confirmed byte-identical content without diff tool friction."
  - "Q3 code-fence count check (rg -c) returned a clean even count on first run."
  - "Sw5 excluded-scope completeness check ran clean; the historical artefact hits in sessions/ were immediately identifiable as the expected historical record."
suggestions:
  - "For Deviation 2 style inventory-gap hits: the evaluator prompt's Phase Sw verdict rule ('a hit outside those four directories is a real miss') is technically correct but creates friction when the catalogue has an explicit limited-surfaces declaration for a token. The prompt could add a clause: 'If the catalogue explicitly declares a limited rewrite surface for a token and the hit is outside that declared surface, the hit is a documented residual rather than a real miss — record in Phase Sw4 as a confounder extension with the catalogue-semantics rationale.' This would prevent evaluators from having to derive this distinction from first principles."
  - "The Sw1/Sw2 verbatim-paste requirement produces very long handoffs when the four category-SKILL files generate many hits. Consider allowing file-level summarisation ('all hits in discovery-{identity,positioning,audience,messaging}/SKILL.md; zero hits outside those directories') with a note that verbatim is available on request. The independence contract is preserved by the re-run itself, not by pasting every hit line."
```
