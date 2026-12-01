# Research: Prior Art on Multi-Agent LLM Codebase Audit

Conducted during create-spec Phase 2 for the `audit-route` spec via WebSearch and WebFetch. Investigates established patterns and anti-patterns from the wider field.

## Key sources

- RepoAudit (ICML 2025) — https://arxiv.org/html/2501.18160v1
- Cloudflare "Orchestrating AI Code Review at scale" — https://blog.cloudflare.com/ai-code-review/
- Semgrep AI-Powered Detection — https://semgrep.dev/blog/2025/ai-powered-detection-with-semgrep/
- IRIS (CodeQL + LLM) — arXiv 2405.17238
- Google Cloud "Long Document Summarization with Workflows and Gemini" — https://cloud.google.com/blog/products/ai-machine-learning/long-document-summarization-with-workflows-and-gemini-models
- CritiCal (arXiv 2510.24505) — https://arxiv.org/html/2510.24505
- Jet Xu's signal-vs-noise framework — https://jetxu-llm.github.io/posts/low-noise-code-review/
- PhotoStructure "Most AI code reviews are noise" — https://photostructure.com/coding/claude-code-review/

## Patterns to adopt

**Three roles, never two.** RepoAudit's initiator/explorer/validator and Cloudflare's specialist/coordinator both confirm: finders who hunt, verifiers who check, synthesisers who consolidate. Self-rating doesn't work; cross-role agreement does.

**Deterministic-first scope narrowing.** Semgrep/IRIS/CodeQL hybrid pipelines: cheap deterministic tool finds candidates; LLM only judges intent over the candidate set. Reported precision: 61% hybrid vs 22% LLM-only. The LLM never hunts.

**Risk-tiered fan-out.** Cloudflare: trivial diffs get one generalist; complex diffs get up to 7 specialists. *"Don't send the dream team to review a typo fix."* Match dispatch cost to actual risk.

**Map-then-map-then-reduce synthesis.** Google Cloud's long-document workflow plus the multi-document synthesis literature: parallelise summary creation (map per area, then map per category), reduce only at the very end. Synthesis on raw findings introduces order-dependence and composition-sensitivity; synthesis on structured outputs preserves signal.

**Critique-based confidence.** CritiCal: numerical self-confidence is unreliable; critique-based agreement-rate calibrates better. Verifier role consumes evidence (not the original prompt) and produces a binary verified/contradicted/uncertain verdict.

**Negative-instruction lists.** Cloudflare's specialists carry explicit "do NOT flag" lists per category. The single highest-leverage anti-noise mitigation in the prior art.

**Structured artifacts between layers.** Synthesis must consume JSON/YAML/structured-markdown, never prose. Otherwise ordering and composition effects degrade output.

**Cached shared context.** Cloudflare warns about 7x token-cost multiplication when the same context is read by multiple specialists. Compute the deterministic baseline once; share it across all agents.

## Anti-patterns to avoid

**Free-form "find anything wrong" prompts.** Triggers null-finding anxiety: *"if the job is to find a bug and success depends on finding it, the model will find something, even if it's pretty obscure and isn't really a bug."* (PhotoStructure)

**Self-reported numerical confidence.** *"LLMs can deliver both correct and incorrect answers with the same level of confidence."* (CritiCal) Use verifier agreement, not self-rating.

**Mandating a fix step in audit prompts.** Over-correction bias: *"the model develops a bias toward assuming defects exist even when the implementation is already correct."* Audit and remediation must be separate phases.

**Whole-repo or whole-area context dumps.** RepoAudit's explicit warning. Prompt one unit at a time.

**Speculative "what if someone later..." findings.** Discard at the verifier — only findings grounded in concrete cited code paths survive.

**Treating recall as the optimisation target.** Real-world tools achieve only 19–21% F1 when chasing recall. Precision and signal ratio matter more for human review.

**Putting synthesis on raw findings.** Causes ordering and composition sensitivity. Always synthesise structured outputs.

**Reviewing generated/vendored/lock files.** Filter at dispatch, not at agent.

**Letting prompt complexity grow unbounded.** Counterintuitively *worsens* misjudgment rate. Each agent has one narrow lens.

**Skipping deduplication in horizontal synthesis.** Same root issue surfaces from multiple specialists. Cloudflare's coordinator step exists specifically because findings overlap.

## Implication for the audit spec

The audit's design absorbs all "patterns to adopt" directly:
- Three roles (finder, verifier, synthesiser) — phases 3, 4, 5–6
- Deterministic-first narrowing — Phase 0 baseline + per-category pre-filter
- Risk-tiered fan-out — recon proposes which categories run on which areas
- Map-then-map-then-reduce — vertical (per-area) → horizontal (per-cross-cutting-category) → overview
- Critique-based confidence — verifier role with deterministic-evidence preference
- Negative-instruction lists — required field on every catalogue entry
- Structured artifacts — finding format is YAML, syntheses produce structured markdown
- Cached shared context — Phase 0 baseline read by all agents

The audit's design rejects every "anti-pattern to avoid" — read-only-on-source separates audit from remediation, finder prompts are narrow per category, every category has a do-NOT-flag list, synthesis consumes structured artifacts, deduplication is a verifier and synthesiser concern, generated/vendored files filtered at recon.
