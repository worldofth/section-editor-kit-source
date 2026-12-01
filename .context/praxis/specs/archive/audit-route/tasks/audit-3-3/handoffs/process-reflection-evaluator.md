```yaml
agent_step: evaluator
iteration: 2
tool_friction:
  - pattern: "rg -Fc with backtick-containing strings requires quoting care"
    detail: >
      Running `rg -Fc 'Full procedure: see \`audit-3-3\`'` in bash produced an
      exit-1 that looked like a grep-failure but was a quoting issue (the backtick
      inside single quotes plus the shell escape). Had to use the simpler form
      `rg -c 'Full procedure: see'` to confirm the count, then manually read the
      output lines to verify none referenced audit-3-3. The Phase S command in the
      prompt as written does work when run correctly; the shell quoting environment
      in the Bash tool sometimes trips on nested quotes.
    count: 1

  - pattern: "git diff between HEAD and working-directory changes needed two approaches"
    detail: >
      `git diff 4845b438..HEAD -- .frameworks/praxis/routes/audit/SKILL.md` produced
      no output because the changes are unstaged (working tree, not committed). Had
      to use `git diff HEAD -- .frameworks/praxis/routes/audit/SKILL.md` to see the
      diff. The distinction between committed diff and working-tree diff is not
      addressed in the Phase S instructions, which say "git diff <sha>..HEAD". The
      evaluator should be aware that generator work may be uncommitted.
    count: 1

clean_runs:
  - "Lint check: green on first run, no errors."
  - "Structural file-existence check: all seven paths resolved cleanly."
  - "All Phase Q grep commands returned expected non-zero counts on first invocation."
  - "Manifest structure exactly met all five Phase R §5 criteria."
  - "Phase 0 content byte-for-byte match confirmed by comparing committed vs working file at the same line range."

phase_r_friction:
  - >
    The Phase R §6 sensibility check instructs the evaluator to check whether
    "categories include ones not in the catalogue." This is the exact trigger for
    the dependency-direction finding. However, the check required reading the full
    categories/index.md to build the reference list — the prompt does not provide
    the canonical list inline. If future evaluator prompts pre-supply the 14
    category IDs, this step would be faster.

  - >
    Phase R §6's "bias toward generator's verdict" instruction created tension when
    the generator's acceptance claim was not merely a judgement call but a factual
    misstatement. The applicability mismatch (language:ts categories in PHP areas)
    is objectively verifiable from categories/index.md. The bias instruction is
    appropriate for subjective quality calls (e.g., "is the reasoning legible enough?")
    but should not override a verifiable contradiction between the generator's claim
    and the artefact content. Resolved by treating it as a Phase A finding rather
    than a Phase R sensibility finding.

acceptance_criteria_ambiguity:
  - >
    Phase A Pass 1 checks 17 named claims. One of those claims is "all 14 category
    IDs referenced are valid entries." The evaluator's Pass 2 verification must
    independently enumerate the catalogue — not rely on the generator's assertion.
    This is the right protocol, but the prompt's Pass 1 description says "find the
    Acceptance Reasoning section and confirm it contains [list]" — it reads as
    "confirm presence" not "verify correctness." The Pass 2 independent verification
    is where the factual check happens; the prompts are correctly ordered but the
    distinction between "confirm presence" (Pass 1) and "verify correctness" (Pass 2)
    could be made more explicit.

suggestions:
  - >
    Add the 14 category IDs inline in the Phase R §6 prompt text (or a pointer to
    the catalogue path). Evaluators should not need to discover the list independently.

  - >
    The Phase S prompt's `git diff <sha>..HEAD` command should note that if changes
    are unstaged, `git diff HEAD` (working tree) is the correct variant. Or instruct
    the evaluator to check `git status` first to determine whether changes are staged
    or unstaged.

  - >
    Consider explicitly distinguishing "bias toward generator's verdict" from "accept
    factually contradicted claims." The sensibility check bias is appropriate for
    quality judgements; it should not suppress Phase A Pass 2 contradictions.

iteration_2_notes:
  - >
    Fast-path for iteration 2 was smooth. The generator's targeted fixes were
    precisely scoped: only recon-plan.yaml and recon-plan.md were modified; SKILL.md
    was untouched. The carry-forward pattern in the Acceptance Reasoning section
    (referencing generator-result-1.md line numbers) is efficient but requires the
    evaluator to hold two documents in context simultaneously. The corrected claims
    (category validity and applicability) were clearly rewritten rather than patched.

  - >
    Using a Python YAML parse to enumerate category_set arrays was more reliable than
    pattern-matching with rg — the category_set values are indented list items and
    rg without context lines only shows line-by-line hits, making it easy to miss
    whether a given occurrence is inside category_set vs reasoning prose. The Python
    approach is definitive and should be the primary Phase R §6 verification method.

  - >
    The generator's three new out_of_scope_observations entries are well-formed and
    match the spec's catalogue-growth path (Section 3 of the overview). This is an
    example of in-scope quality work (documenting catalogue gaps) that improves the
    artefact beyond minimum compliance.
```
