#!/usr/bin/env bash
# 把 src/ 底下的片段組成兩個版本：
#   dist/artifact.html  給 claude.ai Artifact（只有內容，外框由平台提供）
#   index.html          給 GitHub Pages（完整網頁，含加到主畫面與離線用的設定）
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
script() {
  printf '<script>\n(function () {\n"use strict";\n'
  cat src/03-data.js src/04-store.js src/05-art.js src/06-today.js src/07-sheet.js src/08-body-trend.js src/09-me-onb.js src/10-main.js
  printf '\n})();\n</script>\n'
}
{ cat src/01-head.html src/02-body.html; script; } > dist/artifact.html
{
  cat <<'HEAD'
<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#EC7A2E">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="柴柴手帳">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
HEAD
  cat src/01-head.html
  printf '</head>\n<body>\n'
  cat src/02-body.html
  script
  printf '<script>if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js").catch(function () {});</script>\n</body>\n</html>\n'
} > index.html
touch .nojekyll
echo "built dist/artifact.html ($(wc -c < dist/artifact.html) bytes) and index.html ($(wc -c < index.html) bytes)"
