#!/usr/bin/env python3
"""Convert the geoBoundaries Northern Ireland outline to the 34th Dáil map.

Requires pyproj. Source and licence are documented in README.md.
"""
import json
from pathlib import Path
from urllib.request import urlopen

from pyproj import Transformer

URL = "https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/GBR/ADM1/geoBoundaries-GBR-ADM1_simplified.geojson"
with urlopen(URL, timeout=60) as response:
    data = json.load(response)
feature = next(item for item in data["features"] if item["properties"]["shapeName"] == "Northern Ireland")
geometry = feature["geometry"]
polygons = [geometry["coordinates"]] if geometry["type"] == "Polygon" else geometry["coordinates"]
project = Transformer.from_crs(4326, 2157, always_xy=True)
paths = []
for polygon in polygons:
    for ring in polygon:
        points = []
        for longitude, latitude, *_ in ring:
            x, y = project.transform(longitude, latitude)
            points.append(f"{(x - 415340) * 0.0015 + 20:.2f},{(967320 - y) * 0.0015 + 20:.2f}")
        paths.append("M" + "L".join(points) + "Z")
output = Path(__file__).resolve().parent.parent / "src/constituencies/northern-ireland-34.json"
output.write_text(json.dumps({"path": "".join(paths)}, separators=(",", ":")) + "\n", encoding="utf-8")
