#!/bin/bash
# Builds index.html (the Claude artifact) and dist/v1/ (the earlier hosted iPhone version), then the v2 app at the dist/ root.
cd "$(dirname "$0")"
JS="src/2.js src/3.js src/4.js src/5.js src/6.js src/7.js src/8.js src/9.js src/10.js src/11.js src/12.js"
{ cat src/1.html; echo '<script>'; cat $JS; echo '</script>'; } > index.html
V=$(date -u +%Y%m%d%H%M%S)
mkdir -p dist/v1/assets; cp assets/* dist/v1/assets/; cp host/manifest.json dist/v1/; cp host/icon-*.png dist/v1/assets/
{ cat host/head.html; sed -n '1,/<\/style>/p' src/1.html; cat host/host.css; echo '</head><body>'; sed '1,/<\/style>/d' src/1.html; echo "<script>window.__BUILD='$V';"; cat $JS host/pwa.js; echo '</script></body></html>'; } > dist/v1/index.html
echo "$V" > dist/v1/version.txt
python3 v2/build.py
echo "built $V"
