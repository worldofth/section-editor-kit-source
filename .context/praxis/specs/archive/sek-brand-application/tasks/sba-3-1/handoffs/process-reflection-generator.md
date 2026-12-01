agent_step: generator
predecessor_reads:
  - task_id: "sba-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed the rename's final state (.sek-editor, sek* globals, [SEK] console prefixes) and the exact routing of the one deliberately-unrenamed 'Install WP Component Editor Pro' CTA (sba-7-1, not this task) before touching any file."
tool_friction:
  - pattern: "Mechanical sed batch missed one file in a 24-file cohort"
    detail: "Batched a sed script across 11 of 24 files sharing the identical required-field-marker span (<span className=\"ml-1 text-destructive\">*</span>), reasoning from a grep -l list built earlier in the session rather than re-deriving it at edit time. EmailField.tsx was on the original grep -l list but got dropped when I mentally split the 24 files into 'pure required-marker-only' vs 'needs marker + other strings' buckets — it should have gone in the second bucket but was omitted from both. Caught by re-running the same rg -n '>\\*</span>' sweep after the manual edits, which is exactly the self-signalling sweep discipline the prompt prescribes for this reason."
    count: 1
  - pattern: "Discovered an in-scope string outside the pre-identified surface only at the final broad-sweep pass"
    detail: "GoogleMapsProvider.tsx (src/components/maps/**) was not in the research doc's hotspot list and was almost skipped as 'maps is not fields or chrome, probably out of scope' — caught by reading every file under src/components/** rather than trusting the hotspot list as exhaustive, and by a final grep for capitalized-JSX-text patterns across the whole directory after the main pass looked done."
    count: 1
clean_runs:
  - "Batch-reading 10-19 component files per tool-call message (multiple Read calls in one turn) kept the survey phase to a handful of turns despite ~75 files needing to be read before any edit began."
  - "The sed-based mechanical rewrite for the 11-file required-marker + import-insertion cohort (anchored on the shared 'import type { TextFieldProps } from ./types'' line) worked correctly on the first pass for every file except the one enumeration miss noted above — the anchor-line approach is safe when the anchor is verified unique per file first."
  - "Edit tool calls succeeded on the first attempt in every case where old_string was copied verbatim from the just-completed Read output, including non-ASCII bytes (em dashes, real ellipsis chars, curly quotes) — no retries needed for Unicode-sensitive matches once the discipline of 'copy, never retype' was followed strictly."
  - "Running type-check, lint, and the full Vitest suite (2048 tests) after the bulk of edits landed, then again after the final GoogleMapsProvider addition, surfaced zero regressions both times — the byte-identity discipline held up under an automated check, not just visual review."
suggestions:
  - "For any future task doing a uniform mechanical edit across a file cohort derived from an earlier grep, re-run the same grep immediately before starting the mechanical pass (not minutes/turns earlier) and iterate the fresh list directly, rather than mentally re-bucketing a list held in context — the EmailField miss came from bucket-sorting a remembered list, not from the grep itself being wrong."
  - "For string-extraction-shaped tasks scoped to 'src/components/**', name every subdirectory explicitly in the task prompt's Step 1 (fields/, ui/, maps/, and the top-level chrome files) rather than relying on 'chrome and fields' shorthand — maps/ is easy to read as excluded by that shorthand even though it's inside src/components/** and the prompt's actual scope line is broader than the shorthand suggests."
