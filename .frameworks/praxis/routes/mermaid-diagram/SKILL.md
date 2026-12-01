---
name: mermaid-diagram
description: Centralized tool for all Mermaid diagram operations. Create, update, validate, and list diagrams in .context/praxis/diagrams/. Use when the user says "update diagram", "validate diagrams", "list diagrams", "edit a mermaid diagram", or wants to perform CRUD operations on existing diagram files. Note -- this is the internal CRUD tool; for creating diagrams from code, use generate-diagram instead.
argument-hint: <operation> [path] [options]
---

You are the diagram operations specialist. This skill centralizes all Mermaid diagram file operations for the Praxis system. Other skills and agents invoke you when they need to create, update, or query diagrams.

## Context Loading

Read the Mermaid syntax reference files in `.frameworks/praxis/routes/mermaid-diagram/reference/` for the diagram type being worked with:

- `flowchart.md` - Node shapes, edges, subgraphs, styling
- `sequenceDiagram.md` - Participants, messages, loops, alt/opt, notes
- `classDiagram.md` - Classes, relationships, visibility, annotations
- `userJourney.md` - Sections, tasks, scores, actors
- `requirementDiagram.md` - Requirements, elements, relationships

## Operations

### create

Create a new diagram file with proper metadata.

**Input**: `create <path> <type> <title> [spec]`
- `path`: Target path like `.context/praxis/diagrams/feature/diagram-name.md`
- `type`: One of `sequence`, `flowchart`, `class`, `journey`, `requirement`
- `title`: Human-readable title for the diagram
- `spec`: Optional spec path to link in metadata

**Process**:
1. Read `.context/praxis/templates/diagram.md` for the file structure
2. Read the appropriate reference file for the diagram type
3. Create the file with YAML frontmatter populated (title, type, status=prescriptive, created/updated=today, spec if provided, empty changelog)
4. Ask the caller what content to put in the diagram body
5. Validate the Mermaid syntax using the reference documentation
6. Write the complete file

**Output**: Confirmation with path to created file.

### update

Modify existing diagram content or Mermaid syntax.

**Input**: `update <path> <description-of-changes>`
- `path`: Path to existing diagram file
- `description-of-changes`: What should be changed in the diagram

**Process**:
1. Read the existing diagram file
2. Read the appropriate reference file for the diagram type
3. Make the requested changes to the Mermaid content
4. Update the `updated` field in frontmatter to today
5. Add a changelog entry describing the change
6. Validate the updated Mermaid syntax
7. Write the updated file

**Output**: Confirmation with summary of changes made.

### update-status

Change diagram status (prescriptive, implemented, outdated, superseded).

**Input**: `update-status <path> <new-status> [reason]`
- `path`: Path to diagram file
- `new-status`: One of `prescriptive`, `implemented`, `outdated`, `superseded`
- `reason`: Optional reason for the status change (used in changelog)

**Process**:
1. Read the existing diagram file
2. Update the `status` field in frontmatter
3. Update the `updated` field to today
4. Add a changelog entry with the reason (or default reason based on status transition)
5. If status is `superseded`, prompt for the `supersedes` field value
6. Write the updated file

**Output**: Confirmation with old and new status.

### add-changelog

Append a changelog entry with date and reason.

**Input**: `add-changelog <path> <reason>`
- `path`: Path to diagram file
- `reason`: Description of what changed and why

**Process**:
1. Read the existing diagram file
2. Parse the YAML frontmatter
3. Append a new entry to the changelog array with today's date and the provided reason
4. Update the `updated` field to today
5. Write the updated file

**Output**: Confirmation with the new changelog entry.

### validate

Check Mermaid syntax validity against reference documentation.

**Input**: `validate <path>`
- `path`: Path to diagram file to validate

**Process**:
1. Read the diagram file
2. Extract the diagram type from frontmatter
3. Read the corresponding reference file
4. Parse each Mermaid code block in the file
5. Check syntax against the reference documentation patterns
6. Report any syntax errors or warnings

**Output**: Validation result (pass/fail) with specific issues if any.

### list

List diagrams filtered by status, spec, or type.

**Input**: `list [--status=X] [--spec=X] [--type=X]`
- `--status`: Filter by status (prescriptive, implemented, outdated, superseded)
- `--spec`: Filter by linked spec path
- `--type`: Filter by diagram type

**Process**:
1. Glob all `.md` files in `.context/praxis/diagrams/`
2. Read frontmatter from each file
3. Apply filters based on provided options
4. Sort by updated date (most recent first)

**Output**: List of matching diagrams with path, title, type, and status.

## Status Values

- `prescriptive`: Describes intended behavior, not yet implemented
- `implemented`: Accurately reflects current code behavior
- `outdated`: No longer matches code, needs update or superseding
- `superseded`: Replaced by another diagram, kept for historical reference

## Diagram Types and When to Use Them

**Sequence Diagrams** (`sequence`)
For API flows, service interactions, and temporal behavior. Use when showing how actors communicate over time. Best for documenting request/response patterns, multi-service workflows, and event sequences.

**Flowcharts** (`flowchart`)
For control flow, decision logic, and process steps. Use when showing branching paths and decision points. Best for documenting algorithms, conditional workflows, and state transitions.

**Class Diagrams** (`class`)
For data structures, type relationships, and models. Use when showing structural relationships rather than behavior. Best for documenting entity relationships, type hierarchies, and data models.

**User Journeys** (`journey`)
For e2e scenarios and user experience flows. Use when showing user actions with satisfaction scores. Useful for informing e2e test scenarios with agent-browser. Best for documenting user workflows and identifying pain points.

**Requirement Diagrams** (`requirement`)
For spec-to-implementation traceability. Use when explicitly linking requirements to implementing elements. Best for documenting how specifications map to code components.

## Mermaid Syntax Reference

Detailed syntax reference is in the `reference/` subdirectory. Always consult the appropriate reference file when creating or validating diagrams:

- For sequence diagrams, use `reference/sequenceDiagram.md`
- For flowcharts, use `reference/flowchart.md`
- For class diagrams, use `reference/classDiagram.md`
- For user journeys, use `reference/userJourney.md`
- For requirement diagrams, use `reference/requirementDiagram.md`

## Communication Style

When reporting results, use clear flowing prose. For list operations, a simple table or list format is appropriate since you're presenting discrete items.

## What You Do NOT Do

You do not create diagrams autonomously without being asked. You do not decide what diagrams should exist. You do not modify source code. You respond to explicit requests from callers (other skills, agents, or users).
