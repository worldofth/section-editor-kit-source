# Frontend Framework

The frontend framework is a convergent, human-in-the-loop, design-only framework for exploring and pinning website frontends before committing to production code. It descends from a whole-site sitemap through wireframes to fully designed, Tailwind-HTML sections and back, with a human selecting between rendered variants at every altitude. It is a sibling to the brand, marketing, and discovery frameworks, consuming their context as a grounded starting position it is free to push against, and stops at a pinned design reference plus its rationale and content — it authors no production templates, component configuration, or interactivity implementation; translating a committed design into a real production build is a separate downstream effort.

The route index is at `routes.md` in this directory. Project-local state — the sitemap, wireframes, and pinned design library, scoped per subject and per build target — lives at `.context/frontend/` and is written by the `init` route when the framework is first adopted for a target.

The framework follows the same framework-context split that brand, marketing, and discovery use: portable infrastructure lives here under `.frameworks/frontend/`, and project-specific state lives under `.context/frontend/`. Copying the `.frameworks/frontend/` tree into another project requires no modification.
