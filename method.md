# Method Notes

Sample workflow prepared in December 2026. Not yet validated on a
real project boundary.

## Data

- Sentinel-2 Surface Reflectance Harmonized (`COPERNICUS/S2_SR_HARMONIZED`)
- Bands: B8 (NIR, 10 m), B4 (Red, 10 m), SCL (scene classification)
- Monthly median composite to reduce cloud and shadow effects

## Steps

1. Filter images by AOI, month, and cloud cover below 60%.
2. Mask clouds, cloud shadow, and snow with the SCL band.
   Keep classes 4 (vegetation), 5 (bare soil), 6 (water), 7 (unclassified).
3. Monthly median composite, then NDVI = (B8 − B4) / (B8 + B4).
4. NDVI drop = baseline NDVI − current NDVI.
5. Alert pixel: drop > 0.20 and baseline NDVI > 0.5.
6. Remove patches smaller than 0.5 ha to cut noise.
7. Export alert raster at 10 m for checking in QGIS.

## Limits

- NDVI drop can also come from harvest, fire, drought, or cloud shadow.
  An alert is a signal to check, not final proof.
- In the rainy season, few clear images may make a month weak.
  A 2-month window may be needed then.
- Threshold 0.20 is a starting value. It must be tested locally.

## Validation plan

- Test on known forest-loss areas and known stable forest.
- Check alerts on high-resolution imagery (Google Earth / Planet).
- Report commission and omission errors before monthly use.
- Compare with Global Forest Change (Hansen) loss data for the year.

## Next improvements

- Use a fixed forest mask from the baseline year.
- Add NBR or NDMI to separate fire and moisture change.
- Automatic monthly run with Earth Engine Apps or scheduled export.
- Alert polygons with area, date, and confidence for field teams.
