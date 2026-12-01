# release-mirror

This folder holds the GitHub-only files for the public plugin repository `worldofth/section-editor-kit`: `.github/README.md`, `.github/SECURITY.md`, and `.github/CONTRIBUTING.md`.

## How it is used

The free release procedure copies `release-mirror/.github/` into the mirror's working copy, beside the contents of `build/github/section-editor-kit/` (the github channel's build, which `npm run release:free` produces). These files never enter the plugin ZIP, because the ZIP is built from `build/`, not from the mirror. Dot-files in the ZIP would also fail Plugin Check's `hidden_files` rule.

This `README.md` is not copied to the mirror.

## Editing rule

Change the template here and let the next release copy it. Never edit the mirror's copy directly.
