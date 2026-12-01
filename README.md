# Section Editor Kit: source

Section Editor Kit (SEK) is a section system for classic WordPress themes. A developer defines each section type in the theme's YAML config, editors compose pages from those sections in the WordPress admin with a live preview, and the theme's own templates render the result. The product has a [website](https://www.sectioneditorkit.com) and [documentation](https://docs.sectioneditorkit.com). Releases of the free plugin, and the copy that updates itself inside WordPress, live in [`worldofth/section-editor-kit`](https://github.com/worldofth/section-editor-kit).

This repository is the other half of the story: the source, and the record of how it was built.

## The story

SEK was built over about a year by one developer working with an AI-driven workflow called praxis. Praxis turns a rough idea into a written spec, a phased plan, and a task pipeline in which one agent builds, a second agent evaluates the result against the spec, and a third documents what happened. Every step leaves a file behind. Findings from each phase review become lessons, and the lessons change the templates the next task is built from.

This repository holds:

- the free plugin's source, including the editor (`src/`, `site/`);
- the build tools, the Vitest suites, the PHPUnit suites and the Playwright tests (`scripts/`, `tests/`);
- the marketing site and the docs site sources (`marketing-site/`, `docs-site/`);
- the frameworks that drive the workflow (`.frameworks/`), and everything they produced (`.context/`, `plans/`).

## The records are the history

This repository has no git history from the project. The monorepo it is exported from stays private and stays the source of truth. Its git history also carries the paid Pro plugin and personal data, so it cannot be published as it is.

The history is in the praxis records instead. Under `.context/praxis/` every change has a spec, a plan, task folders with the prompts each agent received and the handoffs each wrote back, phase reviews, progress sessions, and the lessons learned. They record how each change was decided and what was found while building it, which a commit log cannot.

[`.context/praxis/specs/completed.yaml`](.context/praxis/specs/completed.yaml) lists the finished specs and [`.context/praxis/specs/active.yaml`](.context/praxis/specs/active.yaml) lists the work in progress. [`.frameworks/README.md`](.frameworks/README.md) describes each framework, and [`.frameworks/praxis/routes.md`](.frameworks/praxis/routes.md) lists the praxis routes that run the pipeline.

Each time the source is published again, it arrives as one new snapshot commit on top of the last.

## What is left out, and why

The snapshot holds everything that is safe and useful to read, and leaves out four kinds of material:

- **The paid Pro plugin**, its build, its tests, and the Docker stack that runs it. It is a separate product.
- **Personal material**: a personal job-search framework and its plans, and personal narrative in some discovery records.
- **The live-operations handbook and launch specs**: accounts, DNS, release runbooks, and the specs that launched the two sites. They name private accounts and repositories.
- **Generated output and export tooling**: build output, and the script and manifest that produce this snapshot, which name the excluded paths. The `export:source` entry in `package.json` therefore points at a script this repository does not have.

Links inside the records sometimes point at excluded material. They are left as written. At the first snapshot, about 2,000 references pointed at 37 excluded paths, and they appear as broken relative links.

Bundled third-party assets keep their own licences. [`THIRD-PARTY.md`](THIRD-PARTY.md) lists each one.

## A guided tour: the live preview lifecycle

The best single path through the records is the `live-preview-lifecycle` spec. It moved live preview into the free plugin and replaced the wrapper element the preview put around every section with a marker the theme author places. It is small enough to read in an hour, and it has everything: a spec, a plan, tasks, an evaluator that caught a real defect, a phase review, and the lessons that came out of it.

1. **The spec.** Read the Epistemic Humility section of [`spec.md`](.context/praxis/specs/archive/live-preview-lifecycle/spec.md). It separates what was known from what was assumed and what was unknown, and the Assumption Validation Log after it gives each assumption a status, the phase that tested it, the method and the outcome. Look at A8, which ended as "Refined": the diagnostic found a degraded outcome that fails silently, which was neither a clean pass nor a clean failure.
2. **The plan.** [`project-plan.md`](.context/praxis/specs/archive/live-preview-lifecycle/project-plan.md) turns the spec into phases. Its Alternatives Considered section records what was rejected and why, for example folding the A8 diagnostic into the client rewrite.
3. **One task folder.** Open task `lpl-3-1`, the client rewrite. [`generator/prompt.md`](.context/praxis/specs/archive/live-preview-lifecycle/tasks/lpl-3-1/generator/prompt.md) is the brief the building agent received, and [`evaluator/prompt.md`](.context/praxis/specs/archive/live-preview-lifecycle/tasks/lpl-3-1/evaluator/prompt.md) is the separate brief the checking agent received. The first generator result is [`generator-result-1.md`](.context/praxis/specs/archive/live-preview-lifecycle/tasks/lpl-3-1/handoffs/generator-result-1.md).
4. **An evaluator catches a defect.** In [`evaluator-result-1.md`](.context/praxis/specs/archive/live-preview-lifecycle/tasks/lpl-3-1/handoffs/evaluator-result-1.md) every mechanical check was green, and the verdict was still `iterate`: dragging two sections into a new order fired destroy and init hooks that should not have fired. Read how it traced the cause to a file outside the task's scope. Then read [`generator-result-2.md`](.context/praxis/specs/archive/live-preview-lifecycle/tasks/lpl-3-1/handoffs/generator-result-2.md), where a human widened the scope and the fix landed, and [`evaluator-result-2.md`](.context/praxis/specs/archive/live-preview-lifecycle/tasks/lpl-3-1/handoffs/evaluator-result-2.md), which passes it.
5. **A phase review.** [`phase-3-review.md`](.context/praxis/specs/archive/live-preview-lifecycle/reviews/phase-3-review.md) reviews the whole phase with a second, independent browser run. Its finding M2 shows the fix from the last stop turning a Refresh control into a dead button, a side effect the phase's own diagnostic surfaced and the review recorded.
6. **The lessons.** That finding became the lesson [`content-equality-dirty-tracking-neuters-force-refresh.md`](.context/praxis/lessons/content-equality-dirty-tracking-neuters-force-refresh.md). The same phase raised the weight of [`three-outcome-diagnostic-framework.md`](.context/praxis/lessons/three-outcome-diagnostic-framework.md), after the A8 diagnostic applied it cleanly. And the mid-task scope change in `lpl-3-1` is now a section of a template: see "Surface-amendment authoring" in [`.context/praxis/templates/documentation/deviation.md`](.context/praxis/templates/documentation/deviation.md).

## Build and test it

The free plugin builds and its JavaScript tests run from a clean clone, with no Docker.

Use the Node version in [`.nvmrc`](.nvmrc), for example with `nvm use`. From the repository root:

```bash
npm ci
npm run build:free
npm run type-check
npm run lint
npm run test -- --run
```

`npm run build:free` writes the free plugin's `dist/`. `npm run test -- --run` runs the Vitest suites once. A few tests have cases that read the paid plugin, which this repository does not carry. They log a skip line and pass.

### PHPUnit and end-to-end tests

The PHP tests and the Playwright tests need the free WordPress site in Docker. The [`Makefile`](Makefile) defaults `SITE` to `premium`, a stack this repository does not carry, so pass `SITE=free` to every `make` target.

You need:

- Docker with the Compose plugin, GNU make, Node as above, and Composer only inside the containers.
- A Docker network named `traefik`, and a Docker volume named `shared_composer_cache`. Create them once with `docker network create traefik` and `docker volume create shared_composer_cache`.
- A Traefik proxy on the `traefik` network that routes HTTPS for the host you choose as `APP_URL`, and a name for that host that resolves to the machine running Docker (an `/etc/hosts` line works). The nginx container publishes no port, so the proxy is the only way in. The compose file asks Traefik for a certificate through a resolver named `cloudflare`: if your Traefik names its resolver differently, change the `traefik.http.routers.sek-free-rt.tls.certresolver` label in [`docker/free-site/docker-compose.yml`](docker/free-site/docker-compose.yml). The tests accept a self-signed certificate.

**1. Create the two env files.** Neither is committed.

`docker/free-site/.env` is read by Compose, and `APP_URL`, `DB_NAME`, `WP_HOME` and `WP_SITEURL` have no defaults:

```
APP_URL=free.sek.example.test
DB_NAME=wordpress_free
WP_HOME=https://free.sek.example.test
WP_SITEURL=https://free.sek.example.test/wp
MYSQL_DATABASE=wordpress_free
MYSQL_ROOT_PASSWORD=local-only-password
```

`APP_URL` is the host the proxy routes. `DB_NAME` and `MYSQL_DATABASE` should match. `WP_HOME` is the site's public address, and `WP_SITEURL` is the same address followed by `/wp`. `MYSQL_DATABASE` and `MYSQL_ROOT_PASSWORD` default to `wordpress_free` and `mysql8` when left out. The end-to-end tests take their base address from `WP_HOME` in this file. To point them elsewhere, set `WP_BASE_URL_FREE` in the environment instead.

`site/.env` is the WordPress config. Copy [`site/.env.example`](site/.env.example) to `site/.env` and set `DB_NAME` to the same database name, `DB_USER` to `root`, `DB_PASSWORD` to the `MYSQL_ROOT_PASSWORD` you chose, `DB_HOST` to `mysql` (the database container; remove the comment marker on that line), `WP_HOME` and `WP_SITEURL` as above, and a fresh value for each key and salt (generate them at <https://roots.io/salts.html>).

**2. Start the stack and install the PHP dependencies.**

```bash
make up SITE=free
make composer SITE=free install
make composer-theme SITE=free install
make test-setup SITE=free
```

`make composer` installs WordPress and the third-party plugins the tests use, `make composer-theme` installs the Sage theme's packages, and `make test-setup` installs the free plugin's PHPUnit.

The Sage theme renders the editor's preview, and the Playwright tests need its built assets. The php containers carry no Node, so build them on the host:

```bash
cd site/web/app/themes/sage
npm ci
npm run build
cd ../../../../..
```

**3. Install WordPress and activate what the tests need.** Run these once per fresh database:

```bash
make wp-cli SITE=free CMD='core install --url=https://free.sek.example.test --title=SEK --admin_user=admin --admin_password=admin --admin_email=admin@example.test --skip-email'
make permalinks SITE=free
make wp-cli SITE=free CMD='theme activate sage'
make wp-cli SITE=free CMD='plugin activate section-editor-kit contact-form-7 wordpress-seo'
make isAccessible SITE=free
```

Use your own `APP_URL` host in the `--url` option. A fresh database container needs a short time before it accepts connections, so if `core install` reports that it cannot connect to the database, wait a minute and run it again. The last command should print `OK` with an HTTP status below 400.

**4. Run the tests.**

```bash
make test SITE=free
npx playwright install chromium
npx playwright test --project=spot-check-free
```

`make test SITE=free` runs the free plugin's PHPUnit suite and prints a skip line for the paid plugin's suite, which is absent. The Playwright project `spot-check-free` depends on the project `setup-free`, which signs in as the admin user first, so naming the one project runs both. [`playwright.config.ts`](playwright.config.ts) defines no paid-plugin projects when the paid plugin is absent.

## Licence

GPL-2.0-or-later. The full text is in [`LICENSE`](LICENSE). Third-party items keep their own licences, listed in [`THIRD-PARTY.md`](THIRD-PARTY.md).
