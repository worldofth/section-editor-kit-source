# Distinguish Conversational from Autonomous Workflows

**What we learned**: Not all specialized instructions require subagent spawning. Conversational workflows need direct dialogue with the user; autonomous workflows benefit from independent execution in forked contexts. Additionally, even autonomous workflows must respect agent depth constraints: sub-agents must be first-level Task tool calls. A dedicated orchestrator agent that itself spawns sub-agents creates unsupported 2nd-level depth (skill -> orchestrator-agent -> sub-agents), causing tool call failures. The solution is to embed orchestration logic in the skill itself and spawn sub-agents directly.

**Origin story**: v1.0.0 (2026-01-23) used subagents for all skills. Real-world usage testing (2026-01-26) revealed this broke natural dialogue flow for conversational skills like `/create-spec`, `/create-plan`, and `/create-tasks`. The 4-phase contemplative dialogue became awkward when happening through an intermediary. v1.1.0 refined the architecture to embed instructions directly in conversational skills while keeping autonomous agents for `/work-next` and `/review`. v1.2.0 introduced a dedicated orchestrator-agent spawned by `/work-next` that delegated to coding, validation, and documentation sub-agents. v1.3.0 discovered that this 2nd-level agent depth caused tool call failures in sub-agents, so the orchestrator logic was absorbed into the `/work-next` skill itself, making sub-agents first-level Task tool calls.

**When it applies**:
- Use direct instructions (no subagent) when workflow requires back-and-forth dialogue with user
- Use subagent spawning when workflow is autonomous and doesn't need continuous human interaction
- When a workflow needs to orchestrate multiple sub-agents, embed the orchestration logic in the skill (conversational) and spawn sub-agents directly as first-level Task tool calls -- do not create an intermediary orchestrator agent

**Counter-examples**:
- `/work-next` is conversational (orchestration logic embedded in the skill) but spawns autonomous sub-agents (coding, validation, documentation) directly as first-level Task tool calls. It does not use an intermediary orchestrator agent.
- `/review` correctly uses a single forked subagent (review-agent) because it is a single-agent workflow with no sub-agent spawning, so agent depth stays at one level.

**Validation**: 3 validations - v1.0.0 revealed conversational vs autonomous distinction, v1.1.0 confirmed the fix, v1.3.0 flatten-orchestrator confirmed that agent depth must stay at one level.
