#!/usr/bin/env bash
# Builds MuseumFrame.wgt (a .wgt is just a zip of the web app, with config.xml at the root).
# Uses the `zip` tool if available, otherwise Python 3.
set -euo pipefail
cd "$(dirname "$0")"
rm -f MuseumFrame.wgt
if command -v zip >/dev/null 2>&1; then
  (cd src && zip -q -r -X ../MuseumFrame.wgt config.xml index.html icon.png css js)
else
  python3 - <<'PY'
import os, zipfile
with zipfile.ZipFile("MuseumFrame.wgt", "w", zipfile.ZIP_DEFLATED) as z:
    for root in ["config.xml", "index.html", "icon.png", "css", "js"]:
        p = os.path.join("src", root)
        if os.path.isdir(p):
            for d, _, files in os.walk(p):
                for f in sorted(files):
                    full = os.path.join(d, f)
                    z.write(full, os.path.relpath(full, "src"))
        else:
            z.write(p, root)
PY
fi
echo "Built $(pwd)/MuseumFrame.wgt"
