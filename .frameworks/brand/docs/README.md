# Brand Framework

The brand framework facilitates brand-creation work end-to-end across three categories — verbal, visual, and system — and 24 sub-frameworks, producing artefacts a designer, copywriter, and AI agent can consume without ambiguity. It is a sibling to the discovery framework and is designed for reuse across projects and client work; the first real use is on WPCE, not the only one.

The route index is at `routes.md` in this directory. Project-local state — the populated question corpus, framework registry, subject sessions, category syntheses, and generated bundle — lives at `.context/brand/` and is written by the `init` route when the framework is first adopted.

The framework follows the same framework-context split that discovery and praxis use: portable infrastructure lives here under `.frameworks/brand/`, and project-specific state lives under `.context/brand/`. Copying the `.frameworks/brand/` tree into another project requires no modification.
