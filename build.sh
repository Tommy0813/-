#!/usr/bin/env bash
# 把 src/ 底下的片段組成單一檔案 index.html
set -euo pipefail
cd "$(dirname "$0")"
{
  cat src/01-head.html src/02-body.html
  printf '<script>\n(function () {\n"use strict";\n'
  cat src/03-data.js src/04-store.js src/05-art.js src/06-today.js src/07-sheet.js src/08-body-trend.js src/09-me-onb.js src/10-main.js
  printf '\n})();\n</script>\n'
} > index.html
echo "built index.html ($(wc -c < index.html) bytes, $(wc -l < index.html) lines)"
