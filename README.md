# Sentinel-2 Deforestation Alert — Sample Workflow

Sample workflow prepared in December 2026 by Rayhan Mahmud Rakib.

This is sample work. It shows how I would build a monthly deforestation
alert system with Google Earth Engine (GEE) and Sentinel-2 imagery.
It is not an old project and it is not yet run on a final study area.

## What it does

- Takes Sentinel-2 surface reflectance images for two months.
- Masks clouds with the Scene Classification Layer (SCL).
- Makes a monthly median composite for each month.
- Calculates NDVI for each month.
- Finds pixels where NDVI drops by more than a threshold (default 0.20).
- Keeps only alert patches larger than a minimum area (default 0.5 ha).
- Exports the alert layer for checking in QGIS.

## Files

- `gee/sentinel2_deforestation_alert.js` — GEE JavaScript code.
  Paste it into the GEE Code Editor and run it.
- `python/ndvi_change.py` — the same logic in Python outline form,
  for local checking of exported rasters.
- `docs/method.md` — method notes, limits, and validation plan.

## How to run the GEE script

1. Open the GEE Code Editor: https://code.earthengine.google.com
2. Paste `gee/sentinel2_deforestation_alert.js`.
3. Change the AOI, baseline month, and current month at the top.
4. Run. Check the map layers.
5. Start the export task to save the alert raster to Google Drive.

## Notes

- The AOI in the script is a placeholder box near Mount Cameroon.
  It must be replaced with the real project boundary.
- NDVI drop is an alert, not proof of deforestation. Every alert
  needs visual checking with high-resolution imagery or field data.
- Thresholds should be tested on known forest-loss areas first.

## Author

Rayhan Mahmud Rakib
Civil Engineering student, Sylhet Engineering College, Bangladesh
Environmental Engineering: water quality, air quality, flood, GIS
