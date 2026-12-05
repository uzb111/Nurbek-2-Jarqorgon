"""Extract area-weighted monthly WaPOR AETI for the published field features."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import math
from pathlib import Path

import numpy as np
from pyproj import Transformer
import rasterio
from rasterio.windows import Window, from_bounds
import shapely
from shapely.geometry import shape



def read_month(entry, bounds):
    month, metadata = entry
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
                      GDAL_HTTP_CONNECTTIMEOUT=9, GDAL_HTTP_TIMEOUT=30,
                      GDAL_HTTP_MAX_RETRY=1, GDAL_HTTP_RETRY_DELAY=1):
        with rasterio.open(metadata["raster_url"]) as src:
            if src.crs.to_epsg() != 4326 or src.transform.b or src.transform.d:
                raise ValueError(f"{month}: expected a regular EPSG:4326 grid")
            rect = from_bounds(*bounds, src.transform)
            col, row = math.floor(rect.col_off), math.floor(rect.row_off)
            window = Window(col, row,
                            math.ceil(rect.col_off + rect.width) - col,
                            math.ceil(rect.row_off + rect.height) - row)
            image = src.read(1, window=window, masked=True).astype("float64")
            values = (image * src.scales[0] + src.offsets[0]).filled(np.nan)
            print(f"{month}: {values.shape}, {src.scales[0]} mm per raw unit", flush=True)
            return month, src.window_transform(window), values


def grid_pieces(geometry, xs, ys):
    xmin, ymin, xmax, ymax = geometry.bounds
    col_start = max(0, np.searchsorted(xs, xmin, side="right") - 1)
    col_stop = min(len(xs) - 1, np.searchsorted(xs, xmax, side="left"))
    row_start = max(0, np.searchsorted(-ys, -ymax, side="right") - 1)
    row_stop = min(len(ys) - 1, np.searchsorted(-ys, -ymin, side="left"))
    rows, cols = np.mgrid[row_start:row_stop, col_start:col_stop]
    rows, cols = rows.ravel(), cols.ravel()
    cells = shapely.box(xs[cols], ys[rows + 1], xs[cols + 1], ys[rows])
    return rows, cols, shapely.intersection(geometry, cells)

def index_samples(rows, cols, pieces, grids):
    weights = shapely.area(pieces)
    samples = grids[:, rows, cols]
    valid_area = np.where(np.isfinite(samples), weights, 0).sum(axis=1)
    weighted_mm = np.nansum(samples * weights, axis=1)
    return valid_area, weighted_mm


def run(fields_path, aggregate_path, output_path):
    fields = json.loads(fields_path.read_text(encoding="utf-8"))["features"]
    aggregate = json.loads(aggregate_path.read_text(encoding="utf-8"))
    project = Transformer.from_crs("EPSG:4326", "EPSG:6933", always_xy=True)
    boundaries = [(feature["properties"]["field_id"], shapely.make_valid(shape(feature["geometry"])))
                  for feature in fields]
    if len(set(field_id for field_id, _ in boundaries)) != len(boundaries):
        raise ValueError("Duplicate field IDs")
    bounds = shapely.total_bounds([geometry for _, geometry in boundaries])
    print(f"{len(fields)} features. Raster window source bounds: {bounds.tolist()}", flush=True)
    entries = sorted(aggregate["months"].items())
    with ThreadPoolExecutor(max_workers=4) as pool:
        loaded = list(pool.map(lambda entry: read_month(entry, bounds), entries))
    months = [month for month, _, _ in loaded]
    grid = loaded[0][1]
    if any(month_grid != grid or values.shape != loaded[0][2].shape for _, month_grid, values in loaded):
        raise ValueError("The monthly raster grids differ")
    values = np.stack([data for _, _, data in loaded])
    height, width = values.shape[1:]
    xs, _ = project.transform(grid.c + np.arange(width + 1) * grid.a, np.zeros(width + 1))
    _, ys = project.transform(np.zeros(height + 1), grid.f + np.arange(height + 1) * grid.e)

    output_fields = {}
    pieces_by_cell = {}
    for field_id, source_geometry in boundaries:
        geometry = shapely.transform(source_geometry, project.transform, interleaved=False)
        if geometry.is_empty or geometry.area <= 0:
            continue
        rows, cols, pieces = grid_pieces(geometry, xs, ys)
        valid_area, weighted_mm = index_samples(rows, cols, pieces, values)
        coverage = [round(float(min(100, area / geometry.area * 100)), 1) for area in valid_area]
        mean_mm = [round(float(weighted / area), 1) if area > 0 else None
                   for weighted, area in zip(weighted_mm, valid_area)]
        record = {"mm": mean_mm}
        if min(coverage) < 100:
            record["coverage_pct"] = coverage
        output_fields[field_id] = record

        for row, col, piece in zip(rows, cols, pieces):
            if piece.area > 0:
                pieces_by_cell.setdefault((row, col), []).append(piece)

    # Union disjoint cells individually to remove overlaps between field geometries.
    cell_rows, cell_cols = zip(*pieces_by_cell)
    cell_unions = [shapely.union_all(pieces) for pieces in pieces_by_cell.values()]
    union_area, union_weighted_mm = index_samples(np.array(cell_rows), np.array(cell_cols), cell_unions, values)
    for idx, month in enumerate(months):
        source = aggregate["months"][month]
        union_volume_m3 = union_weighted_mm[idx] / 1000
        relative_error = abs(union_volume_m3 - source["volume_m3"]) / source["volume_m3"]
        print(f"{month}: {union_volume_m3:,.1f} m³ in GIS; reference {source['volume_m3']:,} m³ "
              f"(delta {relative_error:.5%}), {union_area[idx]/10000:,.2f} ha", flush=True)
        if relative_error > 0.001:
            raise ValueError(f"{month}: reproduced union volume differs from published total by more than 0.1%")

    result = {
        "source": aggregate["source"],
        "source_url": aggregate["source_url"],
        "nominal_resolution_m": 300,
        "method": ("Area-weighted mean of scaled valid raster cells, intersected with each published "
                   "field geometry using EPSG:6933. Missing cells are excluded. Missing coverage_pct "
                   "means complete coverage after rounding. WaPOR is a modeled estimate, and "
                   "adjacent fields may share the same source pixels."),
        "months": months,
        "raster_urls": {month: metadata["raster_url"] for month, metadata in entries},
        "fields": output_fields,
    }
    output_path.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + chr(10), encoding="utf-8")
    print(f"{len(output_fields):,} field time series written to {output_path.name}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fields", type=Path)
    parser.add_argument("aggregate", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    run(args.fields, args.aggregate, args.output)
