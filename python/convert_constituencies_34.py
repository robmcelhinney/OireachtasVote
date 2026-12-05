#!/usr/bin/env python3
"""Download Tailte Éireann's 2023 constituencies and convert them to SVG paths.

The service generalises geometry to 30 metres for display. This is not a
replacement for the statutory descriptions. See README for attribution.
"""
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

URL = "https://services-eu1.arcgis.com/FH5XCsx8rYXqnjF5/arcgis/rest/services/ConstituencyBoundariesUngeneralised_National_Electoral_Boundaries_2023/FeatureServer/0/query"
params = urlencode({"where": "1=1", "outFields": "ENG_NAME_VALUE", "outSR": 2157,
                    "maxAllowableOffset": 30, "f": "json"})
with urlopen(URL + "?" + params) as response:
    data = json.load(response)
if data.get("error") or data.get("exceededTransferLimit"):
    raise RuntimeError(f"Incomplete boundary response: {data}")

# Irish Transverse Mercator metres, uniformly scaled and flipped for SVG.
def point(coordinate):
    x, y = coordinate[:2]
    return round((x - 415340) * 0.0015 + 20, 2), round((967320 - y) * 0.0015 + 20, 2)

paths = defaultdict(list)
dublin_points = []
for feature in data["features"]:
    name = re.sub(r"\s+\(\d+\)$", "", feature["attributes"]["ENG_NAME_VALUE"])
    for ring in feature["geometry"]["rings"]:
        points = [point(p) for p in ring]
        if len(points) < 3:
            continue
        paths[name].append("M" + "L".join(f"{x:g},{y:g}" for x, y in points) + "Z")
        if name.startswith("Dublin ") or name == "Dún Laoghaire":
            dublin_points.extend(points)
if len(paths) != 43:
    raise RuntimeError(f"Expected 43 constituencies, got {len(paths)}")
x0 = min(x for x, y in dublin_points) - 5
y0 = min(y for x, y in dublin_points) - 5
x1 = max(x for x, y in dublin_points) + 5
y1 = max(y for x, y in dublin_points) + 5
result = {"viewBox": "0 0 520 720", "dublinViewBox": f"{x0:g} {y0:g} {x1-x0:g} {y1-y0:g}",
          "constituencies": [{"id": name, "path": "".join(rings)} for name, rings in sorted(paths.items())]}
out = Path(__file__).resolve().parent.parent / "src/constituencies/34.json"
out.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
