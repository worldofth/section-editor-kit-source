## Catalogue Philosophy

The audit category catalogue is reference material and inspiration, not a rigid selection algorithm. Each entry describes what a category looks for, how to narrow the candidate set, and what quality findings look like — it does not prescribe verdict logic. The finder agent reads the category entry and applies judgement over its candidate set; the catalogue supplies context, not a checklist.

Categories are self-contained. There are no inheritance chains: each detail file stands alone so a finder agent can load exactly one file and have everything it needs. The catalogue intentionally stays flat.

The catalogue evolves through audit-fix recommendations. After each audit cycle, the overview's Section 3 (Template Catalogue Recommendations) is the designated growth path for new categories, scope refinements, and retired entries. A well-used catalogue grows richer as real audit experience surfaces patterns worth codifying.

Project-aware categories (marked below) scope their candidate set to this project's specific artefacts — the lessons corpus and the diagram corpus — and name their checkable subset explicitly. All other categories apply to the codebase directly.

## Category Table

| id | title | applicability | has-pre-filter | project-aware |
|----|-------|---------------|----------------|---------------|
| [lessons-compliance](./lessons-compliance.md) | Lessons Compliance | project-aware | partial | yes |
| [diagram-drift](./diagram-drift.md) | Diagram Drift | project-aware | partial | yes |
| [subprocess-injection](./subprocess-injection.md) | Subprocess Injection | language: ts | yes | no |
| [barrel-files](./barrel-files.md) | Barrel Files | language: ts | yes | no |
| [dead-code](./dead-code.md) | Dead Code & Unused Exports | language: ts | yes | no |
| [premature-abstraction-and-overengineering](./premature-abstraction-and-overengineering.md) | Premature Abstraction & Overengineering | language: ts | yes | no |
| [inconsistent-patterns](./inconsistent-patterns.md) | Inconsistent Patterns | language-agnostic | yes | no |
| [comments](./comments.md) | Comments | language-agnostic | none | no |
| [error-handling-theater](./error-handling-theater.md) | Error-Handling Theater | language-agnostic | none | no |
| [test-quality](./test-quality.md) | Test Quality | scope: "**/*.test.{ts,tsx}" | partial | no |
| [documentation-code-mismatch](./documentation-code-mismatch.md) | Documentation / Code Mismatch | language-agnostic | none | no |
| [entry-point-audit](./entry-point-audit.md) | Entry-Point Audit | language-agnostic | none | no |
| [boundary-contract-drift](./boundary-contract-drift.md) | Boundary Contract Drift | language: ts | none | no |
| [config-and-environment](./config-and-environment.md) | Config & Environment | language-agnostic | none | no |

## How the catalogue grows

New categories enter through the overview's **Section 3 — Template Catalogue Recommendations**. After an audit cycle, the audit-fix review proposes additions, scope changes, or retirements; a human approves them before they land here. The table above reflects the v1 starter set (14 entries); future cycles will expand it as real audit experience surfaces patterns worth codifying.
