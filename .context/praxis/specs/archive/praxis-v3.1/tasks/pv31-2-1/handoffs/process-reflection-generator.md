```yaml
agent_step: generator
went_well:
  - "Task description was precise — it specified exact line numbers, field names, and replacement content, leaving nothing ambiguous"
  - "The acceptance-criteria lesson applied directly and visibly improved the output: explicit per-field instructions make evaluation unambiguous"
  - "Both templates had structurally identical Step 3 sections, so the same replacement content worked verbatim for both without adaptation"
went_wrong:
  - "The task said 'replace the current instructions (~lines 87-105)' for standard.md and '(~lines 89-107)' for deviation.md — these line ranges are approximate and shift as files change. Using unique string anchors (the section heading) is more reliable for Edit tool operations"
suggestions:
  - "When task briefs reference line numbers for replacements in template files, also include the section heading text as a stable anchor. Line numbers drift; headings are stable."
```
