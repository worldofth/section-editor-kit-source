# Discovery Framework

The discovery framework provides structured brand and business discovery across four categories: identity and direction, positioning and differentiation, audience and customer, and messaging and communication. It facilitates long-arc accretion of understanding across multiple sessions — weeks or months apart — rather than converging on a deliverable in a single pass.

The framework is organised around twelve discovery lenses drawn from established disciplines. Sessions are conversational, deploying questions from a framework-scoped corpus against coverage maps, and producing artefacts that combine a prose reasoning trail with a structured appendix. Those artefacts feed category retrospectives, which in turn refine the corpus and feed a final foundation synthesis.

The route index is at `routes.md` in this directory. Project-local state — the populated question corpus, framework registry, subject sessions, category syntheses, and brand foundation — lives at `.context/discovery/` and is written by the `init` route when the framework is first adopted.

The framework follows the same framework-context split that praxis uses: portable infrastructure lives here under `.frameworks/discovery/`, and project-specific state lives under `.context/discovery/`. Copying the `.frameworks/discovery/` tree into another project requires no modification.
