```yaml
# Evaluator Result: disc-final

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

# Phase Results
phases:

  S1_yaml_parse: passed
  # Both .context/praxis/specs/active.yaml and .context/praxis/specs/completed.yaml
  # parse as valid YAML. python3 yaml.safe_load returned OK with exit code 0.

  S2_entry_absent_from_active: passed
  # Grep for "discovery-framework" in active.yaml returned 0 matches. Entry was
  # successfully removed.

  S3_entry_present_in_completed: passed
  # Grep for "name: discovery-framework" in completed.yaml returned exactly 1 match.
  # Entry was appended once. No duplicates.

  S4_required_fields: passed
  # The new entry in completed.yaml contains all required fields:
  #   name: discovery-framework
  #   path: .context/praxis/specs/discovery-framework
  #   status: completed
  #   completed: 2026-04-27
  #   summary: <non-empty — full verbatim text present>

  S5_diff_bounded_to_two_files: failed
  # git diff --name-only returns THREE files, not two:
  #   .context/praxis/specs/active.yaml
  #   .context/praxis/specs/completed.yaml
  #   .context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/index.yaml
  # The third file is an out-of-scope edit. The generator modified
  # disc-final/handoffs/index.yaml (registering its own generator-result-1.md entry
  # in the handoffs index), which was not declared in the handoff as a deliverable
  # and is outside the stated two-file scope of this task.
  # Note: The generator's own process-reflection incorrectly states "git diff confirmed
  # exactly two files changed" — that assertion was wrong.

  P1_shape_matches_recent_entries: passed
  # The new entry follows the field order of the most recent completed entries
  # (config-editor-v2, config-editor-fixes, frameworks-and-routes):
  #   name → path → status → completed → summary
  # Two-space indentation is correct. No extra fields beyond the established set.

  P2_summary_preserved_verbatim: passed
  # The summary in the new completed.yaml entry matches the original active.yaml
  # summary character-for-character. The full text was transferred without
  # paraphrase, truncation, or rewrite.

  Q1_diff_reading: failed
  # active.yaml diff: removal block is clean — only the five-line discovery-framework
  # entry (name, path, status, summary) and the blank separator line that followed it
  # were deleted. The comment block at the top is untouched.
  # completed.yaml diff: addition block is clean — new entry appended at end of file
  # after a blank separator line, matching the convention of prior entries. No
  # incidental edits to other entries.
  # HOWEVER: disc-final/handoffs/index.yaml was also modified. The diff shows the
  # generator added its own generator-result-1.md entry to the handoffs index. This
  # is the same out-of-scope edit found in S5. It is an incidental change outside the
  # declared scope and was not disclosed in the generator's handoff.

  Q2_whitespace_convention: passed
  # active.yaml post-edit: no orphan blank lines. The file ends cleanly after the
  # three-line comment block with a single trailing newline.
  # completed.yaml post-edit: blank line between the prior entry (frameworks-and-routes)
  # and the new entry, consistent with the file's existing convention. File ends with
  # a single trailing newline (POSIX-compliant).

  Q3_completion_date_sanity: passed
  # completed: 2026-04-27 is a valid ISO 8601 date (YYYY-MM-DD format). It matches
  # today's date (2026-04-27) and is not in the future.

  Q4_no_source_tree_modifications: failed
  # .context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/index.yaml
  # was modified. This file is under .context/praxis/specs/discovery-framework/ —
  # the spec's own directory tree. While this modification is not a spec.md edit and
  # is not substantive in content (it merely registers the generator's own handoff),
  # it is an out-of-scope edit that was not declared in the generator's handoff.
  # The generator's handoff "Files changed" section lists only active.yaml and
  # completed.yaml; the index.yaml modification is an undisclosed third change.
  # The change itself is small and non-destructive, but it violates the scope boundary
  # and the generator's own process-reflection made an incorrect claim about the diff.

# Qualitative Feedback
feedback:
  - issue: "Generator modified disc-final/handoffs/index.yaml outside declared scope"
    why: >
      The task's deliverable is the two-file YAML registry move. The handoffs/index.yaml
      modification registered the generator's own result file in the task's index, which
      is a documentation/bookkeeping action that belongs to a separate pipeline step
      (or to the orchestrator), not to the generator. The generator's handoff also
      incorrectly stated that git diff showed exactly two files changed — the false
      claim about the diff was not caught because the generator asserted, rather than
      verified, the diff count.
    suggestion: >
      Revert the modification to .context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/index.yaml
      (restore it to `entries: []`). The generator's sole deliverable is the two-file
      YAML registry move; handoff index population is not within scope. After reverting,
      re-run git diff --name-only to confirm exactly two files appear before submitting
      the handoff.
    files:
      - ".context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/index.yaml"

# Verdict
verdict: iterate
iteration: 1
```
