# Documentation Result: disc-2-2

## Handoff to Orchestrator

```yaml
session_file: .context/praxis/specs/discovery-framework/progress/session-005.md
session_number: 5
commit_message: |
  [disc-2-2]: chore - Seed Category 2 question corpus for discovery framework

  Author seed question pools for three positioning-and-differentiation
  frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) under
  .frameworks/discovery/templates/questions/{framework-id}/. Every question
  traces to named primary sources (Dunford, Neumeier/Luntz/Handley,
  Christensen/Moesta/Klement/Ulwick as applicable) with source citations in
  each detail file's History section. Each framework carries a definition file
  at .frameworks/discovery/templates/frameworks/{framework-id}.md with coverage
  map and primary-source reading list. Schema matches Category 1's shape (same
  top-level fields, same entry fields, identical weight_scale literal). All
  seed questions weighted at 2 with status active.

  Iteration 2: Fixed generic attribution language in jtbd-statement-draft.md
  (now draft-the-jtbd-statement.md) Purpose section; removed "JTBD community"
  phrase and replaced with named-author attribution to Moesta and Klement with
  specific works. Renamed file to follow question-oriented kebab-case naming
  convention consistent with 18 other question files. Portability and
  generic-attribution greps both return zero hits.

  Deviation: three-word-brief uses convergent-practice synthesis (Neumeier/
  Luntz/Handley, 5 questions) rather than single canonical text. Matthew Luhn
  and Ze Frank researched via web search; Luhn focuses on narrative
  storytelling (not brand positioning), Ze Frank has no retrievable written
  primary source for three-word brand positioning. Framework definition
  documents this synthesis for disc-2-4 human-review gate.

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 1
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: framework_source_synthesis
    description: three-word-brief framework uses convergent-practice synthesis grounded in three specific works (Neumeier/Luntz/Handley) rather than a single canonical text. Matthew Luhn and Ze Frank were actively researched via web search; Luhn confirmed to focus on narrative storytelling for business (not brand-filter-word selection), Ze Frank confirmed to have no citeable written primary source for three-word brand positioning. 5 questions authored (within 4–7 spec range). This multi-source approach is documented in the framework definition file for disc-2-4's human-review gate.

diagram_updates: null
```

## Process Reflection

**Tool friction and mitigation:**

The iteration cycle (evaluator → generator → evaluator) required careful handoff coordination across three agent steps. No tool friction observed. The generic-attribution grep pattern in the evaluator prompt was precise enough to catch "JTBD community" in the Purpose section (not just in History), and the generator was able to respond with a targeted, one-file fix in iteration 2 without requiring clarification.

**Key decision points:**

1. **Multi-source synthesis vs. source completeness**: The spec named four candidate sources for three-word-brief (Neumeier, Luntz, Luhn, Ze Frank). Web research revealed that Luhn and Ze Frank did not yield viable primary-source material for the brand-filter-words lens. Rather than deferring the framework or forcing non-applicable sources, the generator synthesized from three verified sources and documented this deviation explicitly. This is a reasonable trade-off between spec fidelity (pursuing all named sources) and practical delivery (authoring viable questions from sources that actually contain relevant material).

2. **Generic attribution in explanatory prose**: The evaluator's identification of "JTBD community" as generic attribution in the Purpose section (not just in a dedicated citation spot) revealed that consistency enforcement requires checking all prose, not just dedicated fields. This shaped the generator's iteration-2 approach to remove the problematic phrase entirely rather than attempting a minimal rewrite.

3. **Naming convention breaks are self-signaling**: The 18-file consistency made the 19th outlier immediately obvious. This teaches that establishing a pattern early (question-based kebab-case filenames in the first 18 files) is more effective than documenting the rule up front; the pattern becomes self-enforcing.

**Lessons for future tasks:**

- Multi-source synthesis frameworks are legitimate when they represent a convergent practice grounded in multiple named sources, provided the synthesis is documented explicitly for human-review gates.
- Generic-attribution detection requires checking all prose sections, not just dedicated citation fields.
- Consistency in a corpus is self-enforcing once the pattern is established in the first N-1 files; the Nth file that breaks the pattern will be caught.
