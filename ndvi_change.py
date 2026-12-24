"""
NDVI change outline — same logic as the GEE script.
Sample workflow prepared December 2026 by Rayhan Mahmud Rakib.

Use this to check exported NDVI rasters locally.
Needs: numpy, rasterio
"""

import numpy as np


def ndvi(nir, red):
    """NDVI from NIR (B8) and Red (B4) arrays."""
    nir = nir.astype("float32")
    red = red.astype("float32")
    denom = nir + red
    return np.where(denom != 0, (nir - red) / denom, np.nan)


def deforestation_alert(ndvi_base, ndvi_curr, drop_threshold=0.20, forest_min=0.5):
    """
    Alert where NDVI was high (forest) and dropped strongly.
    Returns a boolean array.
    """
    drop = ndvi_base - ndvi_curr
    return (drop > drop_threshold) & (ndvi_base > forest_min)


def alert_area_ha(alert, pixel_size_m=10):
    """Alert area in hectares. Sentinel-2 pixel = 10 m x 10 m."""
    return alert.sum() * pixel_size_m * pixel_size_m / 10_000


if __name__ == "__main__":
    # Small demo with fake data, only to show the logic runs.
    rng = np.random.default_rng(42)
    base = rng.uniform(0.6, 0.9, size=(100, 100))
    curr = base.copy()
    curr[10:20, 10:20] -= 0.4  # simulated forest loss patch
    alert = deforestation_alert(base, curr)
    print("Alert pixels:", int(alert.sum()))
    print("Alert area (ha):", round(alert_area_ha(alert), 2))
