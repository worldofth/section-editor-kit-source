# L7: Mermaid render check (orchestrator, main thread)

Run on 2026-11-25T16:18:38Z at HEAD 860b16ab, before the review-fix landed, with
`npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/<diagram>.md -o <scratchpad>/<name>.svg`.

| Diagram | Exit | SVGs written |
|---|---|---|
| architecture/first-run-install-flow.md | 0 | 2 (two fences) |
| architecture/release-pipeline.md | 0 | 1 |
| preview/initial-load-sequence.md | 0 | 1 |
| preview/live-update-cycle.md | 0 | 1 |

All four fence-edited diagrams parse and render. L7 is closed. The SVGs are scratch output and are not committed.
