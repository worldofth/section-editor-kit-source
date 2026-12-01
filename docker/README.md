# Docker — Two-Site Setup

This directory contains independent Docker Compose stacks for the **free** and **premium** WordPress sites used in Section Editor Kit development.

For architecture rationale see `.context/praxis/specs/premium-architecture-and-section-tools/spec.md`.

---

## Two-Site Architecture

| Site | Purpose |
|---|---|
| **premium** | Primary development environment. Full plugin tree visible: both `section-editor-kit` and `section-editor-kit-pro` are loaded. Used for the test pipeline and all active development. |
| **free** | Regression backstop. The premium plugin directory is masked via tmpfs — PHP cannot read premium files at runtime. Proves licence-bypass is impossible at the filesystem level, not just a runtime check. |

Each site owns its own compose stack (`docker/free-site/`, `docker/premium-site/`), its own MySQL volume, and its own WP test suite volume.

---

## Prerequisites

- **Docker Engine 20.10+** — required for the `docker compose` subcommand (not `docker-compose`).
- **GNU make** — all operations go through the `Makefile` at the project root.
- **External `traefik` Docker network** — must exist on the host before any site can start. Create it once with:

  ```bash
  docker network create traefik
  ```

  This project assumes Traefik is already running on the host and routing HTTPS to containers on that network. Traefik provisioning is out of scope here.

---

## Bringing Sites Up

All commands are run from the **project root** (where `Makefile` lives).

| Command | Effect |
|---|---|
| `make up SITE=free` | Bring up free site only |
| `make up SITE=premium` | Bring up premium site only |
| `make up` | Same as `make up SITE=premium` (default) |
| `make up-all` | Bring up both sites sequentially (free first, then premium) |
| `make down SITE=<site>` | Stop and remove containers for a site |
| `make down-all` | Stop both sites |
| `make ps SITE=<site>` | Container status for a site |
| `make restart SITE=<site>` | Restart all containers for a site |
| `make logs SITE=<site>` | Tail logs for a site |

`make up-all` runs sequentially. Do not use `make -j2 up-all` — concurrent attachment to the external `traefik` network and races on shared composer-cache state can fail intermittently.

---

## Per-Site URLs and Databases

| Site | URL | MySQL database |
|---|---|---|
| free | https://free.sek.dev.tom-hopkins.com | `wordpress_free` |
| premium | https://sek.dev.tom-hopkins.com | `wordpress_premium` |

Credentials (both sites): username `admin`, password `admin`.

---

## First-Time Database Bootstrap

Each site starts with an **empty MySQL database**. After `make up SITE=<site>` succeeds, bootstrap WordPress manually.

### Per-site env overrides (no manual `site/.env` flip needed)

`DB_NAME`, `WP_HOME`, and `WP_SITEURL` are sourced from each per-site `docker/<site>-site/.env` file and injected into the PHP containers (php-fpm + php-cli) via compose `environment:` blocks plus `env[VAR]` lines in `php/yz-custom-pool.conf`. Bedrock's immutable Dotenv loader treats container env vars as authoritative, so the per-site values override the shared `site/.env`.

This means **both sites can run concurrently** against their own databases. There is no longer a need to manually flip `DB_NAME` in `site/.env` between runs — the shared `site/.env` only carries the fields both sites agree on (DB credentials, WP_ENV, salts).

`make isAccessible SITE=<site>` remains the smoke test for confirming a site can serve requests.

### Free site

```bash
make wp SITE=free core install \
  --url=https://free.sek.dev.tom-hopkins.com \
  --title="SEK Free" \
  --admin_user=admin \
  --admin_password=admin \
  --admin_email=admin@example.test

make wp SITE=free plugin activate section-editor-kit
```

### Premium site

```bash
make wp SITE=premium core install \
  --url=https://sek.dev.tom-hopkins.com \
  --title="SEK Premium" \
  --admin_user=admin \
  --admin_password=admin \
  --admin_email=admin@example.test

make wp SITE=premium plugin activate section-editor-kit
make wp SITE=premium plugin activate section-editor-kit-pro
```

These are **one-time steps per fresh database volume**. If a volume is destroyed (`docker compose down -v` from inside `docker/<site>-site/`), repeat them.

---

## Permanent Plugin Installs (Composer + WP-CLI)

Two third-party WordPress plugins — Contact Form 7 and Yoast SEO — are permanently declared in `site/composer.json`'s `require` block:

```json
"wpackagist-plugin/contact-form-7": "^6.1",
"wpackagist-plugin/wordpress-seo": "^27.6"
```

Bedrock's `installer-paths` configuration routes wpackagist plugins to `site/web/app/plugins/{name}/`, so composer extracts Contact Form 7 to `site/web/app/plugins/contact-form-7/` and Yoast SEO to `site/web/app/plugins/wordpress-seo/`. Both directories are gitignored; the plugin payloads are never committed. Only `site/composer.json` and `site/composer.lock` are committed.

Do not install these plugins through the WordPress admin's Plugins page. The admin installer would write files to a different location and would not be tracked by the lock file.

### Installing on a fresh clone

After cloning the repository, run `composer install` from inside `site/`:

```bash
cd site/ && composer install
```

Composer reads `site/composer.lock` (the committed lock file) and extracts all packages including CF7 and Yoast SEO to their `site/web/app/plugins/` destinations. The lock file guarantees reproducibility: CF7 resolves to `6.1.6` and Yoast SEO to `27.6`, the versions resolved and committed by the initial install.

CF7 is pinned to `^6.1` because CF7 6.2 (H1 2026) requires PHP 8.3+ and the Docker PHP image is currently 8.2. Yoast SEO is pinned to `^27.6` matching the minimum the spec's Yoast integration phase expects.

### Activating on each site (one-time per fresh database volume)

Each Docker site has its own MySQL database. `composer install` places the plugin payloads on disk for both sites (they share the same `site/` directory), but the activation flag is stored per-site in the database. Activate on both sites after the core install and section-editor-kit activation steps documented in "First-Time Database Bootstrap":

```bash
make wp SITE=free plugin activate contact-form-7 wordpress-seo
make wp SITE=premium plugin activate contact-form-7 wordpress-seo
```

WP-CLI accepts multiple plugin slugs in a single invocation. After running these commands, both plugins appear in the active plugin list for each site. As of the initial install (2026-05-21), the confirmed active state on the free site was:

```
name                     version    status
contact-form-7           6.1.6      active
section-editor-kit       1.0.0      active
wordpress-seo            27.6       active
```

And on the premium site:

```
name                     version    status
contact-form-7           6.1.6      active
section-editor-kit       1.0.0      active
section-editor-kit-pro   1.0.0      active
wordpress-seo            27.6       active
```

To verify the current state on a running site, use the direct `docker exec` form — `make wp SITE=<site> plugin list --status=active` fails because `make` interprets `--status` as one of its own flags:

```bash
docker exec sek_free_php_cli wp plugin list --status=active --fields=name,version,status --allow-root --path=/var/www/html/web/wp
docker exec sek_premium_php_cli wp plugin list --status=active --fields=name,version,status --allow-root --path=/var/www/html/web/wp
```

### Persistence across container restarts

Activation persists across `make down` / `make up` cycles as long as the MySQL volume for that site is preserved. A `docker compose down -v` from inside `docker/free-site/` or `docker/premium-site/` destroys the MySQL volume; on the next bringup the database is empty and all one-time-per-fresh-volume steps must be repeated — both the core WordPress install and the plugin activation calls documented in "First-Time Database Bootstrap" and in this section.

Both CF7 (Phase 3 shortcode pass-through) and Yoast SEO (Phase 4 content-analysis integration, Phase 6 premium shortcode field) must be active in the development environment for subsequent phases of the WordPress integrations spec to validate correctly.

---

## Test Invocations

Tests run against the **premium site** containers:

```bash
# Free-plugin test suite (332 tests)
make test SITE=premium

# Free + premium test suites (335 tests)
WP_TESTS_LOAD_SEK_PRO=1 make test SITE=premium
```

The free site is not used for the test pipeline — it is the runtime regression backstop only.

---

## Free-Site tmpfs Explanation

On the free site, `/var/www/html/web/app/plugins/section-editor-kit-pro/` is mounted as a **tmpfs** inside the `nginx`, `php-fpm`, and `php-cli` containers. This makes the directory appear as an always-empty in-container filesystem regardless of what the host has on disk.

A PHP `require` of `section-editor-kit-pro.php` from the free site will fail with file-not-found — not silently skip or fall through to a runtime check. This is what makes the free site a **hard** licence-bypass barrier.

Verify with:

```bash
make php-shell SITE=free
# inside the container:
ls /var/www/html/web/app/plugins/section-editor-kit-pro/
```

The `ls` should produce **empty output**. Any file listing means the tmpfs mount is not in effect.

---

## Render-Time Trust Model (`sekeditor_text`)

The free plugin's `sekeditor_text()` helper (in `site/web/app/plugins/section-editor-kit/includes/helpers.php`) renders text / textarea / wysiwyg / shortcode field values with shortcode expansion and **no render-time `wp_kses_post` sanitisation**. This matches WordPress core's `the_content` filter chain semantics: `do_shortcode` runs at priority 11 with NO render-time kses. Render-time kses sanitisation was removed in phase 6 of the `wordpress-integrations` spec (wpi-6-4) because it stripped Contact Form 7's `<form>` and `<input>` markup, breaking forms emitted via the shortcode field type.

The security boundary is **save-time**, not render-time:

- WordPress runs `content_save_pre → wp_filter_post_kses` for users without the `unfiltered_html` capability. By the time `sekeditor_text()` receives the value, the storage layer has already decided what to allow.
- The field is trusted-editor-content: editors with `edit_posts` are explicitly trusted with HTML (the canonical WP convention).

Themes or operators that require stricter render-time sanitisation can opt in via the `sekeditor_text_value` filter:

```php
// Example: apply wp_kses with a permissive allowlist that still allows <form>/<input>.
add_filter('sekeditor_text_value', function (string $html, mixed $original): string {
    $allowlist = wp_kses_allowed_html('post');
    $allowlist['form']   = ['action' => true, 'method' => true, 'class' => true];
    $allowlist['input']  = ['type' => true, 'name' => true, 'value' => true, 'class' => true];
    $allowlist['button'] = ['type' => true, 'class' => true];
    return wp_kses($html, $allowlist);
}, 10, 2);
```

Reference: `wordpress-integrations` spec, Phase 6 review (`Appendix F — Trust-Model Disposition`).

---

## Worktree Development

Worktree routing is available on the **premium site only**. The `sek-premium-wt-rt` Traefik HostRegexp router routes `*.sek.dev.tom-hopkins.com` to the premium editor service, allowing parallel worktrees to be accessed via subdomains.

Free-site worktrees are out of scope for v1.

---

## Shell and WP-CLI Access

```bash
# PHP shell
make php-shell SITE=<site>

# WP-CLI (any wp subcommand)
make wp SITE=<site> <wp-cli-args>

# MySQL CLI
make mysql-cli SITE=<site>
```
