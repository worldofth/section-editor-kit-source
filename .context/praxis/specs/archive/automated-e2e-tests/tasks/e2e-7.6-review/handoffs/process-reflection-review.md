```yaml
agent_step: review
tool_friction:
  - pattern: "Read of large review file (phase-7.5-review.md) exceeded 25000 token limit"
    detail: "Initial Read of phase-7.5-review.md without offset/limit failed with token-limit error (32774 tokens). Switched to offset+limit reads (lines 1–200) and supplemented with targeted Grep where C3/C4 mechanism details were needed."
    count: 1
clean_runs:
  - "Parallel Read of prompt + progress index + Phase 7.5 review (with offset/limit on the largest) returned all needed context in one round."
  - "Parallel Bash sweep verifications (rg for Chain 4.4, ## Preconditions, npm run build:free && npm run build:premium, --output orphans) all returned in one round; all four checks empirically clean."
  - "Independent C5 finding verification via two targeted Reads (ConfigLoader.php:156–185, sectionsDataLayer.ts:260–294) produced empirical confirmation in two parallel calls."
  - "Validation pass (type-check + lint + test + build:free + build:premium + kitchen-sink-free + kitchen-sink-premium) executed sequentially without retries; counts matched expected exactly (13+2 free, 15+0 premium)."
  - "All Phase 7.6 implementation handoffs (3 generator + 3 evaluator + 3 documentation + 3 process-reflection-generator + audit deliverable) read in three task-folder batches without rediscovery."
  - "Final report write to reviews/ + cp to handoffs/ for review-result-1.md captured both required output paths in two operations (no Phase 7.5 review-fix retroactive-copy mistake repeated)."
suggestions:
  - "The phase-review template's `## Read first` list could note that prior phase reviews may exceed the Read tool's 25000-token limit and recommend offset/limit reads (or targeted Grep for specific findings) by default. The friction was minor (one corrective read) but durable across reviewer agents."
  - "The Phase 7.6-specific appendix in this prompt was a good adaptation pattern — it kept the canonical three-section spine intact while focusing the reviewer's attention on the load-bearing closure verifications (A10, C3+C4, --output sweep, predecessor-pattern reuse). Future review prompts following this structure (template + appendix) should be encouraged where review scope is non-standard."
```
