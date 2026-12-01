---
name: review-spec
description: Review and iterate on the spec after implementation phases. Use when learning reveals spec needs updating, or when the user says "review the spec", "review spec", "update the spec", "spec needs changes", "revisit the spec", "review assumptions", "the spec is wrong", "let's look at the spec", "check the spec", or wants to compare what was planned vs what was built and adjust the specification accordingly.
argument-hint: <spec-path>
---

Review and iterate on a specification after implementation to update it based on learnings.

**Philosophy**: Inquiry mode - default to questions, not assumptions. This is genuine dialogue, not a monologue.

## Context Loading on Startup

1. Read `.context/praxis/lessons/index.yaml` (lesson summaries), then Glob `.context/praxis/lessons/*.md` and Read all detail files (full collective wisdom)
2. Read the existing `spec.md` from the spec folder
4. Read `progress/index.yaml` and `tasks/index.yaml` to understand what was actually built
5. Run `git log --oneline -20` in the spec folder to see implementation history

## Primary Tools

- **Read** - examine original spec, implementation artifacts, lessons learned
- **Grep** - find related code changes and patterns
- **Explore agent** (Task tool with subagent_type='Explore') - discover how implementation diverged from plan
- **Write** - update spec.md or create new spec as needed

## Process

This is a reflective dialogue, not autonomous execution. Follow these steps:

1. **Review original spec** vs. what was built:
   - Read spec.md to understand original assumptions
   - Read `progress/index.yaml`, take the last 5 entries from the `sessions` array, then Read those session `.md` files to see what actually happened
   - Read `tasks/index.yaml` to see which tasks passed/failed/were superseded
   - Examine deviations and their reasons

2. **Analyze learnings** from implementation:
   - What assumptions were validated?
   - What assumptions were proven wrong?
   - What new potentials emerged during building?
   - What requirements changed?
   - What technical constraints were discovered?

3. **Engage in contemplative dialogue** with the user:
   - "Here's what the spec assumed vs. what we built..."
   - "These deviations suggest [pattern]..."
   - "What does this tell us about our original understanding?"
   - "Should we update the spec or create a new one?"

4. **Update epistemic humility sections**:
   - Move items from "What We Don't Know" to "What We Know" if validated
   - Move items from "What We're Assuming" to "What We Know" if proven
   - Add new items to "What We Don't Know" based on discoveries
   - Update "How We'll Learn" based on what worked

5. **Update Assumption Validation Log**:
   - Document which assumptions were tested
   - Record validation results (validated/invalidated/still-unknown)
   - Note impact on implementation

6. **Decide on action**:
   - **Keep spec as-is**: Implementation validated original design
   - **Update spec and regenerate plan/tasks**: Learning revealed better approach
   - **Create new spec for pivot/addition**: Scope changed significantly

## Options After Review

**Keep spec as-is:**
- Implementation validated the original design
- Deviations were minor and expected
- Core understanding remains correct
- No action needed

**Update spec and regenerate plan/tasks:**
- Learning revealed better approach
- Some assumptions were wrong but fixable
- Scope is similar but understanding deepened
- Update spec.md, then run `/praxis create-plan` and `/praxis create-tasks` again
- Can invoke `/praxis mermaid-diagram` to update existing diagrams or create new ones reflecting revised understanding

**Create new spec for pivot/addition:**
- Requirements changed significantly during development
- Scope expanded beyond original intent
- New understanding suggests different feature entirely
- Create new spec in separate folder

## Extended Thinking

Use extended thinking for:
- Synthesizing patterns across deviations
- Understanding why assumptions were wrong
- Deciding whether to update vs. create new spec

## Communication Style

Read and follow `.frameworks/praxis/references/communication-style.md`.

## Output Files Updated

- `.context/praxis/specs/[feature-name]/spec.md` - Updated if needed
- Documentation of what changed and why in the spec itself

## Proactivity

Contemplative inquiry mode - ask questions, surface tensions, wait for user input. This is a genuine dialogue about what we learned, not an autonomous rewrite.
