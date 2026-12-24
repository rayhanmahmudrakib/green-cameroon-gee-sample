/**
 * Sentinel-2 Monthly Deforestation Alert — Sample Workflow
 * Prepared December 2026 by Rayhan Mahmud Rakib
 *
 * Sample work only. AOI is a placeholder near Mount Cameroon.
 * Replace AOI and dates with the real project values before use.
 */

// ---------- Settings ----------
var AOI = ee.Geometry.Rectangle([9.0, 4.0, 9.4, 4.4]); // placeholder
var BASE_START = '2026-10-01';
var BASE_END   = '2026-11-01';
var CURR_START = '2026-11-01';
var CURR_END   = '2026-12-01';
var NDVI_DROP_THRESHOLD = 0.20;
var MIN_ALERT_AREA_HA = 0.5;

// ---------- Cloud mask (SCL) ----------
function maskClouds(image) {
  var scl = image.select('SCL');
  // Keep vegetation (4), bare soil (5), water (6), unclassified (7)
  var good = scl.eq(4).or(scl.eq(5)).or(scl.eq(6)).or(scl.eq(7));
  return image.updateMask(good).divide(10000)
    .copyProperties(image, ['system:time_start']);
}

// ---------- Monthly NDVI composite ----------
function monthlyNdvi(start, end) {
  var col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(AOI)
    .filterDate(start, end)
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 60))
    .map(maskClouds);
  var composite = col.median();
  var ndvi = composite.normalizedDifference(['B8', 'B4']).rename('NDVI');
  return ndvi.clip(AOI);
}

var ndviBase = monthlyNdvi(BASE_START, BASE_END);
var ndviCurr = monthlyNdvi(CURR_START, CURR_END);

// ---------- Change detection ----------
var ndviDrop = ndviBase.subtract(ndviCurr).rename('NDVI_drop');
var alertRaw = ndviDrop.gt(NDVI_DROP_THRESHOLD)
  .and(ndviBase.gt(0.5)); // was green forest before

// Remove small patches
var patchSize = alertRaw.selfMask().connectedPixelCount(256, false);
var minPixels = ee.Number(MIN_ALERT_AREA_HA).multiply(10000).divide(100);
var alert = alertRaw.updateMask(patchSize.gte(minPixels)).rename('alert');

// ---------- Map ----------
Map.centerObject(AOI, 10);
Map.addLayer(ndviBase, {min: 0, max: 0.9, palette: ['red', 'yellow', 'green']}, 'NDVI baseline');
Map.addLayer(ndviCurr, {min: 0, max: 0.9, palette: ['red', 'yellow', 'green']}, 'NDVI current');
Map.addLayer(ndviDrop, {min: 0, max: 0.5, palette: ['white', 'orange', 'red']}, 'NDVI drop');
Map.addLayer(alert.selfMask(), {palette: ['red']}, 'Deforestation alert');

// Alert area in hectares
var areaHa = alert.multiply(ee.Image.pixelArea()).divide(10000)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: AOI, scale: 10, maxPixels: 1e10});
print('Alert area (ha):', areaHa);

// ---------- Export ----------
Export.image.toDrive({
  image: alert.toByte(),
  description: 'deforestation_alert_sample',
  folder: 'GreenCameroon_GEE',
  region: AOI,
  scale: 10,
  maxPixels: 1e10
});
