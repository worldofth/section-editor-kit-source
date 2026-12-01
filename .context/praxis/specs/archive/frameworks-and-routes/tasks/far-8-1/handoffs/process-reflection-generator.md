```yaml
agent_step: generator
tool_friction:
  - pattern: "Evaluator-result handoff missing on iteration 1 — pipeline order inversion"
    detail: "The generator prompt assumes an evaluator-result handoff already exists (evaluator runs first). But far-8-1/index.yaml places the generator as step 1 and the evaluator as step 2. The handoffs directory had only task-creation-result.md. The generator had to discover this by reading the handoffs index and directory listing, then pivot from 'read evaluator output' to 'run the sub-phases directly'. This required re-reading the evaluator prompt to understand what the four sub-phases entailed before proceeding."
    count: 1
  - pattern: "Large rg output required file save + Read roundtrip"
    detail: "The slash-command decay audit command returned 40.7KB of output, exceeding the inline preview limit. Output was auto-saved to a temp file; had to use Read to get the full classification-relevant text. Adding head_limit to the Grep tool call in advance would avoid the roundtrip."
    count: 1
  - pattern: "Bootstrap cycle creates files that git checkout HEAD immediately replaces — system-reminder noise"
    detail: "When the generator executed init (writing 13 scaffold files) and then ran git checkout HEAD -- context/praxis, the system-reminder system fired 8 notifications describing each file as 'modified'. These notifications are accurate (git restored richer content), but they interrupted the bootstrap cycle verification step. They are not errors but add noise when the generator is trying to confirm the restore succeeded."
    count: 1
clean_runs:
  - "rg --pcre2 sweep ran on first attempt; --pcre2 flag was included from the start per instructions"
  - "git checkout HEAD -- context/praxis && git clean -fd context/praxis succeeded on first try and left clean working tree"
  - "Reading prior Phase 1 handoffs to resolve the skill-implementation.md sweep hit was a single Read call that immediately provided the needed classification evidence"
  - "The four routing-chain files (CLAUDE.md, frameworks/README.md, routes.md, create-spec/SKILL.md) were all reachable on first attempt with correct paths"
suggestions:
  - "The generator prompt states 'Read the evaluator-result handoff from the current iteration' without a fallback path for iteration 1 when the pipeline places the generator first. A one-sentence addition like 'If no evaluator-result handoff exists yet (iteration 1 in a generator-first pipeline), run the four sub-phases directly as described in the evaluator prompt' would prevent the discovery loop."
  - "The decay audit command returns large output on projects with many archived specs. Adding | head -100 to the rg command (or noting 'output may be large; redirect to a file with > /tmp/decay-audit.txt if needed') in phase-8-expected-surface.md would prevent the tool-save roundtrip."
```
