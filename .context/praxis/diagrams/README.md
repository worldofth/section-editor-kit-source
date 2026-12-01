# Diagrams

This directory contains Mermaid diagrams that serve as both visual documentation for humans and terse context for AI agents.

## Structure

```
.context/praxis/diagrams/
  [feature-or-domain]/
    [diagram-name].md
```

Diagrams are centralized here rather than colocated with specs. This enables cross-spec visibility and allows discussion about the application without drilling into specific feature folders.

## Diagram File Format

Each diagram file contains YAML frontmatter with metadata, optional prose description, and one or more Mermaid code blocks.

### Metadata Schema

```yaml
---
title: Human-readable diagram title
type: sequence | flowchart | class | journey | requirement
status: prescriptive | implemented | outdated | superseded
created: YYYY-MM-DD
updated: YYYY-MM-DD
spec: .context/praxis/specs/[feature-name]  # optional
tasks: [task-id-1, task-id-2]       # optional
supersedes: path/to/old-diagram.md  # optional
changelog:
  - date: YYYY-MM-DD
    reason: Description of why this changed
---
```

### Status Values

- **prescriptive**: Diagram describes intended behavior, not yet implemented
- **implemented**: Diagram accurately reflects current code behavior
- **outdated**: Diagram no longer matches code, needs update or superseding
- **superseded**: Diagram replaced by another, kept for historical reference

## Supported Diagram Types

- **Sequence Diagrams**: API flows, service interactions, temporal behavior
- **Flowcharts**: Control flow, decision logic, process steps
- **Class Diagrams**: Data structures, type relationships, models
- **User Journeys**: E2E scenarios, user experience flows with satisfaction scores
- **Requirement Diagrams**: Spec-to-implementation traceability

## Working with Diagrams

Use `/mermaid-diagram` for all diagram operations (create, update, validate, list). Use `/generate-diagram` to analyze existing code and create diagrams from it.

The diagrams-agent automatically maintains diagrams during implementation, updating them when code changes or flagging them as outdated when changes are complex.
