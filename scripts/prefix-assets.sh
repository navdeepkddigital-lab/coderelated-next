#!/usr/bin/env bash
# Adds the base path to /img/ and /video/ links in the static export (for hosting under a sub-folder).
set -euo pipefail
BP="${1:?base path, e.g. /coderelated-next}"
find out -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.txt' \) -print0 |
  xargs -0 sed -i -E "s#([\"'(\`])/(img|video)/#\1${BP}/\2/#g"
