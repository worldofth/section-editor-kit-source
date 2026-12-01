# Docker Layout Reality

This document is the runtime-grounding reference for your reshape work. The existing `worktree-*.sh` scripts in `.frameworks/praxis/scripts/` predate the current docker layout — their hardcoded container names (`wce_mysql`, `wce_nginx`, `wce_php_cli`) and config paths (`docker/.env`, `docker/nginx/worktrees/`) do not match the on-disk reality you must work against. Read this file before writing your new scripts and confirm every fact below by reading the named source.

## The docker tree

The project ships two side-by-side WordPress sites under `docker/`:

```
docker/
├── README.md
├── premium-site/
│   ├── docker-compose.yml
│   ├── .env
│   ├── mysql/
│   ├── nginx/
│   │   ├── default.conf
│   │   ├── nginx.conf
│   │   └── worktrees/      # currently empty; the new nginx.sh writes here
│   └── php/
└── free-site/
    ├── docker-compose.yml
    ├── .env
    ├── mysql/
    ├── nginx/
    │   ├── default.conf
    │   ├── nginx.conf
    │   └── worktrees/      # currently empty
    └── php/
```

Each site is a fully independent Compose project. They do not share databases, containers, or volumes — they share only the host `traefik` external network.

## Container names — actual, per-site

Read `docker/premium-site/docker-compose.yml` and `docker/free-site/docker-compose.yml` and confirm:

| Service | premium-site container | free-site container |
|---------|------------------------|---------------------|
| nginx   | `wce_premium_nginx`    | `wce_free_nginx`    |
| php-fpm | `wce_premium_php_fpm`  | `wce_free_php_fpm`  |
| php-cli | `wce_premium_php_cli`  | `wce_free_php_cli`  |
| mysql   | `wce_premium_mysql`    | `wce_free_mysql`    |

The existing scripts in `.frameworks/praxis/scripts/` hardcode `wce_mysql`, `wce_nginx`, `wce_php_cli` — those names do not exist anywhere in the current layout. Every `docker exec` line you carry forward must be re-targeted at the correct per-site container.

## .env files — keys and authority

Each site's `.env` carries that site's WordPress configuration:

- `docker/premium-site/.env`:
  ```
  APP_URL=wp-component-editor.dev.tom-hopkins.com
  DB_NAME=wordpress_premium
  WP_HOME=https://wp-component-editor.dev.tom-hopkins.com
  WP_SITEURL=https://wp-component-editor.dev.tom-hopkins.com/wp
  ```

- `docker/free-site/.env`:
  ```
  APP_URL=free.wp-component-editor.dev.tom-hopkins.com
  DB_NAME=wordpress_free
  WP_HOME=https://free.wp-component-editor.dev.tom-hopkins.com
  WP_SITEURL=https://free.wp-component-editor.dev.tom-hopkins.com/wp
  ```

Note: **no DB credentials are in these `.env` files.** MySQL credentials come from the per-site MySQL service environment in docker-compose.yml: root user with password `${MYSQL_ROOT_PASSWORD:-mysql8}`. The existing scripts read `DB_USER` / `DB_PASSWORD` from `site/.env` (the WordPress Bedrock `.env`, which is a different file at `site/.env` in the project root). For your reshape, prefer reading DB credentials from `site/.env` for the main site (the existing pattern) and fall back to `root` / `mysql8` if not present.

## Traefik routing

Read `docker/premium-site/docker-compose.yml` lines 18–29:

```yaml
- traefik.http.routers.wce-premium-rt.rule=Host(`${APP_URL}`)
...
- traefik.http.routers.wce-premium-wt-rt.entrypoints=web
- traefik.http.routers.wce-premium-wt-rt.rule=HostRegexp(`^.+\.wp-component-editor\.dev\.tom-hopkins\.com$`)
- traefik.http.routers.wce-premium-wt-rt.service=wce-premium-service
```

The premium site's Traefik labels define **two** routers:
1. `wce-premium-rt` — TLS, matches exact `APP_URL` (`wp-component-editor.dev.tom-hopkins.com`).
2. `wce-premium-wt-rt` — port 80 / `web` entrypoint, **HostRegexp** matching `^.+\.wp-component-editor\.dev\.tom-hopkins\.com$`.

The wildcard router catches anything ending in `.wp-component-editor.dev.tom-hopkins.com`, including:
- `wt-foo.wp-component-editor.dev.tom-hopkins.com` (intended worktree route)
- `wt-foo.free.wp-component-editor.dev.tom-hopkins.com` (free APP_URL prefixed with `wt-foo.` — still matches the regex)

This means `wt-<id>.${APP_URL}` works for the premium case but routes free-site worktrees **into the premium nginx**, which is the wrong service. The free site has no `HostRegexp` router — only the exact `Host(${APP_URL})` rule.

**This is a known gotcha that your reshape must address.** Options:

- **Option A (consistent with the existing plan):** write nginx configs into the matching site's `docker/<site>-site/nginx/worktrees/` directory. The premium site's wildcard router already routes anything matching `*.wp-component-editor.dev.tom-hopkins.com` to its own nginx; once a wt-<id>.conf is in `docker/premium-site/nginx/worktrees/` and that nginx is reloaded, the route resolves. For `--from free`, write the config into `docker/free-site/nginx/worktrees/` AND add a matching Traefik wildcard router for free. The Traefik router is a substantive scope expansion — flag this as a deviation and ask if you should do it or skip.

- **Option B (simpler, accepts the asymmetry):** treat `--from premium` as the only docker-routable variant. `--from free` still creates the worktree, clones the free DB, and runs `build:free`, but does not provision an nginx config — the user accesses the free worktree by directly hitting the free site's nginx via curl with a Host header override, or by adding a `server_name` override locally. Document this asymmetry in the cleanup.sh's filesystem-state-as-truth detection.

You do not need to choose between these now. The mwpr-2-1 task is the SCRIPT reshape, not the runtime smoke-test. Choose the option that matches the spec's stated intent (Option A is implied by the plan's "make worktree-docker mk-test-free from=free" smoke test), record the choice and any Traefik-router scope expansion as a deviation, and let the human review during evaluator/documentation pass.

## Nginx worktrees mount

Read `docker/premium-site/docker-compose.yml` line 11 and `docker/free-site/docker-compose.yml` line 11:

```yaml
- ./nginx/worktrees/:/etc/nginx/conf.d/worktrees/:ro
```

Both sites already mount their per-site `nginx/worktrees/` directory into the nginx container at `/etc/nginx/conf.d/worktrees/`. Both directories currently exist but are empty.

The site's `nginx/default.conf` is what determines whether worktree configs are picked up. Inspect `docker/premium-site/nginx/default.conf` (and the free equivalent) and confirm there is an `include /etc/nginx/conf.d/worktrees/*.conf;` directive — if not, that is a Phase 2 dependency to surface as a deviation. The plan assumes nginx already includes the worktrees dir.

## Existing wt-discovery worktree

The existing manual worktree at `.claude/parallel-worktrees/wt-discovery/` is on branch `praxis/task-discovery`. It was created under the old script's naming convention (`wt-` directory prefix, `praxis/task-` branch prefix) and **must remain functional throughout your reshape**. This is acceptance criterion #13.

Concretely:
- Do not touch the existing wt-discovery directory or branch.
- Do not delete any nginx config that refers to `wt-discovery` (there isn't one in the current empty worktrees dirs, so this is a no-op — verify).
- Your new cleanup.sh's signature is `cleanup.sh <id>` and it operates on `.claude/parallel-worktrees/<id>/` — passing `discovery` to it would look for `.claude/parallel-worktrees/discovery/` (without `wt-` prefix) and find nothing. That is correct behaviour: the new scripts work with the new convention; the old wt-discovery is legacy and stays untouched.

## Bedrock .env at the project root

`site/.env` (Roots Bedrock conventions) exists in the main worktree. The existing `worktree-wp-setup.sh` reads it for DB credentials. Your reshape can keep this pattern. The plan's gotcha 1 ("docker compose layout in the existing scripts predates the free/premium split") refers to `docker/.env` not existing in the current layout — there is no project-root `docker/.env`; each site has its own under `docker/<site>-site/.env`. The Bedrock `site/.env` is a different file and is still present.

## Package.json build scripts

`package.json` defines:

```
"build:free":    "WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build"
"build:premium": "WCE_BUILD_PROFILE=build-profiles/premium.yaml npm run build"
```

Your `wp-setup.sh` should invoke `npm run build:premium` for `--from premium` and `npm run build:free` for `--from free`, from within the worktree directory. The existing script hardcodes `npm run build` which defaults to the premium profile in development but is not explicit about it.

## Reading-order summary

Before writing a single shell script, read in this order:

1. This file (you have it).
2. `docker/premium-site/docker-compose.yml` and `docker/free-site/docker-compose.yml` — confirm container names, env keys, mount paths.
3. `docker/premium-site/.env` and `docker/free-site/.env` — confirm APP_URL, DB_NAME shape, that no DB creds are in these files.
4. `docker/premium-site/nginx/default.conf` (and free equivalent) — confirm the `include /etc/nginx/conf.d/worktrees/*.conf;` line is present.
5. `site/.env` — confirm DB_USER, DB_PASSWORD shape for the main site's Bedrock config.
6. The nine existing scripts under `.frameworks/praxis/scripts/` — these are your reshape source. Read them and recognise that their hardcoded values must be substituted, not preserved.

Carry forward only the patterns that are still correct (shebang + set, args validation block, `[script-name]` log prefix, the `WORKTREE_REL` derivation idiom from the parent script). Replace every hardcoded container name and config path.
