```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "ftc-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "load-bearing for finding-id-to-target-file mapping (M1/M2/M3/M4/L2 carry-forward fix targets named explicitly)"
  - task_id: "ftc-review-full"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "load-bearing for per-finding scoping decisions (M1 Path A, M3 Path B, M5 process-observation-only, L1 accept-as-is); the canonical scope for the step"
  - task_id: "ftc-review-full"
    handoff: "reviews/full-spec-review.md (via Read)"
    notes: "load-bearing for suggested-fix language verbatim on M2 and M4; the human-decision pointed at this file's specific finding paragraphs as the source for the fix wording"
  - task_id: "ftc-6-1"
    handoff: "generator/prompt.md (the task's authoring prompt body)"
    notes: "load-bearing for M1 — Path A authorisation specifically said 'lift content from ftc-6-1's prompt body with light editing'; the FieldTypeConfig shape checklist, canonical category list, common-fields-block pattern were all sourced from this prompt"
  - task_id: "ftc-10-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for M2 — read the existing Pass 1 structure before inserting the new ftc-7-1 subsection at the correct insertion point (between ftc-6-1 and ftc-7.5-1 subsections)"
  - task_id: "ftc-8-1"
    handoff: "generator/field-type-yaml-recipes.md"
    notes: "load-bearing for M3a — read the original prose to identify the three specific drifts (checkbox/range/children) the replacement shim must reference; documented the drifts in the shim itself"
  - task_id: "ftc-8-2"
    handoff: "generator/fixture-instance-registration.md"
    notes: "load-bearing for M3b — verified the file carries the equivalent global-section REST shape drift (the file itself flagged the {uuid: string} shape as needing live verification); confirmed the human-decision's 'if it carries equivalent shape-prose drift' conditional applied"
  - task_id: "ftc-9-1"
    handoff: "generator/predecessor-output.md"
    notes: "load-bearing for M4 — read the existing 'What's NOT in scope for this task' section to identify the boundary statements being amended and choose Shape B (appendix) over Shape A (inline strikethrough)"
tool_friction:
  - pattern: "Handoff parsing across three decision gates + a sidebar required cross-referencing four files"
    detail: "The human-decision handoff records per-finding scope but cites M1/M2/M3/M4/L2 by name without inlining the suggested-fix language; the review handoff records the targets but not the per-finding scoping verdict; the full-spec-review report records the suggested-fix language verbatim but at ~14k words requires offset/limit reading. Resolution: read review-result-1.md first to get the target file paths, then human-decision-result-1.md to get the scoping verdicts, then full-spec-review.md offset+limit-read the Medium findings section (lines 91–155) to get the suggested-fix language verbatim. Three reads instead of one is the cost of the three-handoff handshake; no friction beyond the cost itself."
    count: 1
  - pattern: "Full-spec-review.md exceeded 25k token Read limit on first attempt"
    detail: "Initial Read with no offset/limit returned an error at 46318 tokens. Resolution: used Grep first (against ^M[1-5] heading pattern) to locate the Medium-finding line ranges, then Read with offset=91 limit=160 to pull only the Medium section. Same pattern applied for any large markdown deliverable in this spec (the ftc-9-review review-fix-result is ~180 lines, manageable in one Read)."
    count: 1
  - pattern: "Identifying scope-of-M3 — recipe-file drift across one OR two files"
    detail: "The human-decision-result said 'apply the same shim-pointer pattern to fixture-instance-registration.md if it carries equivalent shape-prose drift'. Required reading fixture-instance-registration.md to verify the drift; the file itself flagged the {uuid: string} REST response shape as needing live verification (line 173 contains 'MUST be verified against the live pro plugin's RestController.php'), which IS the equivalent shape-prose drift the conditional named. Resolved by replacing both files."
    count: 1
  - pattern: "Multi-file edit sequencing across five remediations"
    detail: "Five inline remediations across six target files (M1: 1 new, M2: 1 modified, M3: 2 modified, M4: 1 modified, L2: 1 modified). No write-after-read failures occurred because each file was Read first and then Edited (or Written for the new template); the discipline of one-Read-per-target-before-Edit held cleanly."
    count: 0
clean_runs:
  - "Edit calls for M2/M4/L2 each succeeded first attempt — old_string + new_string unique-in-file, single Edit per target"
  - "Write calls for M1 (new template) and M3a/M3b (full replacements) succeeded first attempt — Write tool's overwrite semantics handled the M3 prose-to-pointer reduction cleanly without needing per-section Edit chains"
  - "Index update (handoffs/index.yaml) succeeded first attempt — appended one entry per the two-step pattern (Write detail file first, then Edit index.yaml to register)"
  - "git status confirmation showed exactly the expected six files modified + one new template + one new handoff result + one new process reflection, matching the planned edit set"
suggestions:
  - "When a review-fix step has scope spanning ≥4 inline remediations across ≥3 documentation areas (templates, lessons, task handoffs, generator briefings), the human-decision handoff could include a 'target files' summary table at its head (one row per finding, columns: finding ID, target file, path-A-vs-path-B choice, ~line count). This would consolidate the three-handoff handshake into a single read for the file enumeration, without losing the per-finding rationale below."
  - "The full-spec-review's Medium-findings section structure (each M-finding's 'Suggested fix' bullet inlines two paths A/B with cost estimates) is ideal for the review-fix step's needs. Recommend that pattern propagate to phase-review reports too — currently some phase-review reports inline only the recommended path without naming the alternative."
  - "For the M3 conditional ('if fixture-instance-registration.md carries equivalent drift'), the human-decision handoff could pre-resolve the conditional by either including the verification result inline ('it does carry equivalent drift') or by naming both files unconditionally with the rationale. The verification cost is small (one Read) but the conditional language adds parsing friction; better to either include or exclude up-front."
```
