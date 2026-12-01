# Implementation Plan: [Feature Name]

**Spec**: `.context/praxis/specs/[feature-name]/spec.md`
**Created**: [ISO timestamp]
**Complexity**: [15min | 30min | 1hr | 2hr | 4hr | 8hr | 16hr]

## Approach

[High-level implementation strategy]

We're using [pattern/approach] because:
- [Reason 1 based on codebase analysis]
- [Reason 2 based on requirements]
- [Reason 3 based on existing patterns]

### Alternatives Considered

- **[Alternative 1]**: [Why rejected - pros/cons]
- **[Alternative 2]**: [Why rejected - pros/cons]

## Implementation Phases

Break down work into sequential phases with clear dependencies.

### Phase 1: [Phase Name]

**Goal**: [What this phase accomplishes]
**Complexity**: [estimate]
**Dependencies**: None

**Tasks**:
1. **[task-id]**: [Task description]
   - Files: [specific files with line references if possible]
   - Pattern: Follow [existing-file.ts:lines] pattern
   - Validation: `[specific command]`
   - Generator template: `coding/[variant].md` -- [rationale for selection]
   - Evaluator template: `validation/[variant].md` -- [rationale for selection]
   - Context files:
     - `[path/to/file]` -- [why this file is needed as context]
     - `[path/to/file]` -- [why this file is needed as context]

2. **[task-id]**: [Task description]
   - Files: [specific files]
   - Pattern: [reference]
   - Validation: `[command]`
   - Generator template: `coding/[variant].md` -- [rationale]
   - Evaluator template: `validation/[variant].md` -- [rationale]
   - Context files:
     - `[path/to/file]` -- [why needed]

**Gotchas**:
- [Known issue and mitigation strategy]

### Phase 2: [Phase Name]

**Goal**: [What this phase accomplishes]
**Complexity**: [estimate]
**Dependencies**: Phase 1

**Tasks**:
[Same structure as Phase 1, including template suggestions and context files for each task]

## Diagram Impact

[List diagrams affected by this plan and which tasks touch them]

- `[diagram-path]`: affected by [task-id(s)] -- [what changes]

## Lesson Suggestions

[Lessons prescribed per phase, with rationale for each]

- **Phase 1**: `[lesson-id]` -- [why this lesson applies to this phase's risk patterns]
- **Phase 2**: None -- [no matching risk patterns]

## NO_PRIOR_KNOWLEDGE_TEST Checklist

Verify this plan could be executed by an agent unfamiliar with this codebase:

- [ ] All patterns have file:line references from actual codebase (not invented)
  - Example: "Follow pattern in src/auth/middleware.ts:45-67"

- [ ] No placeholders or TODOs in implementation steps
  - Bad: "Implement authentication (TBD)"
  - Good: "Create AuthService class following UserService pattern (src/services/user.ts:12)"

- [ ] Every task has executable validation command (not generic)
  - Bad: "Run tests"
  - Good: "Run `npm test src/auth/auth.test.ts`"

- [ ] Integration points mapped to specific files
  - Example: "Register route in src/app/routes.ts:34, add to middleware chain at line 56"

- [ ] Gotchas documented with mitigation strategies
  - Example: "Auth tokens expire after 1hr - handle refresh in interceptor (see api.ts:89)"

- [ ] External dependencies have versions specified
  - Example: "Install bcrypt@5.1.0 (matches existing crypto deps)"

- [ ] Edge cases listed with test approaches
  - Example: "Handle expired token: verify 401 response triggers re-auth flow"

- [ ] Template selections have rationale
  - Bad: "Generator: general.md"
  - Good: "Generator: react-component.md -- creates new DateRangePicker component (.tsx with JSX)"

- [ ] Context files reference actual codebase paths
  - Bad: "Include relevant architecture docs"
  - Good: "`src/components/fields/CalendarField.tsx` -- pattern example for field component structure"

## Codebase Patterns Identified

Document patterns found during exploration that inform this plan:

- **API Routes**: [Pattern observed, file references]
- **Error Handling**: [Pattern observed, file references]
- **Data Access**: [Pattern observed, file references]
- **Testing**: [Pattern observed, file references]

## Deviation Budget

**Expected deviations**: [2-4 per 10 implementation tasks; N implementation tasks → band X–Y]
**Reasoning**: [Why this feature might deviate more/less than average]

Count only **implementation** tasks (exclude phase reviews, the full-spec review and closure tasks). The budget counts **runtime** divergences only. A path this plan or a task prompt pre-sanctions (`pre_approved: true`) is tallied separately as `sanctioned_count`, and a gate-mandated in-scope fix (voice gate, lint) is not a deviation at all (`templates/documentation/deviation.md` Step 4).

## Dependencies & Integration Points

**External dependencies**:
- [Library@version]: [Why needed, what it does]

**Integration points**:
- [File:line]: [How this feature connects]
- [File:line]: [How this feature connects]

## Risk Assessment

**High risk areas**:
- [What could go wrong, mitigation strategy]

**Unknown complexity**:
- [What we're unsure about, how we'll learn]

## Success Criteria

- [ ] [Acceptance criterion from spec]
- [ ] [Acceptance criterion from spec]
- [ ] All validations passing
- [ ] No regression in existing functionality
