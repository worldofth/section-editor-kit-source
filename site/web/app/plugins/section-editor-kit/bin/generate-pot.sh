#!/usr/bin/env bash
# Shared .pot generation + normalisation recipe.
#
# Both `make make-pot` (writes to the committed languages/*.pot path) and
# `make check-pot` (writes to a throwaway temp path and diffs against the
# committed baseline) invoke this script so the extraction invocation and
# header normalisation can never drift apart between the two targets.
# Edit ONLY here — do not copy this invocation into the Makefile a second time.
#
# usage: bin/generate-pot.sh <plugin-dir> <domain> <out-file>
#   plugin-dir  absolute path to the plugin root (the WP i18n source tree)
#   domain      text-domain passed to `wp i18n make-pot --domain=`
#   out-file    output .pot path; relative paths resolve against plugin-dir

set -euo pipefail

if [ $# -ne 3 ]; then
    echo "usage: $0 <plugin-dir> <domain> <out-file>" >&2
    exit 1
fi

PLUGIN_DIR=$1
DOMAIN=$2
OUT_FILE=$3

case "$OUT_FILE" in
    /*) OUT_PATH="$OUT_FILE" ;;
    *)  OUT_PATH="$PLUGIN_DIR/$OUT_FILE" ;;
esac

mkdir -p "$(dirname "$OUT_PATH")"

(cd "$PLUGIN_DIR" && wp i18n make-pot . "$OUT_PATH" --domain="$DOMAIN" --ignore-domain --exclude=dist --skip-audit)

# Normalise the POT-Creation-Date header so regeneration is byte-identical
# across runs/machines/timezones. make-pot and check-pot MUST share this
# normalisation or a clean tree will never regenerate byte-identically.
sed -i "s/^\"POT-Creation-Date:.*/\"POT-Creation-Date: 1970-01-01T00:00:00+00:00\\\\n\"/" "$OUT_PATH"
