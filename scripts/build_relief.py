"""Build indexed 512 px hillshade tiles from Mapzen Terrarium elevation tiles."""

import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from math import asinh, floor, pi, radians, tan
from pathlib import Path
from subprocess import CalledProcessError, run
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image


SOURCE = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
OUTPUT = Path(__file__).resolve().parents[1] / "assets/terrain"
BOUNDS = -45, 24, 85, 78
DEM_SIZE = 256
TILE_SIZE = 2 * DEM_SIZE
LEVELS = (4, 5, 6)


def projected_bounds():
    west, south, east, north = BOUNDS

    def x(longitude):
        return (longitude + 180) / 360

    def y(latitude):
        return (1 - asinh(tan(radians(latitude))) / pi) / 2

    return x(west), y(north), x(east), y(south)


def cache_dem(cache, zoom, x, y):
    folder = cache / str(zoom)
    path = folder / f"{x}_{y}.png"
    if not path.exists():
        temporary = path.with_suffix(".part")
        url = f"{SOURCE}/{zoom}/{x}/{y}.png"
        try:
            run(
                [
                    "curl", "-fsSL", "--retry", "4", "--retry-all-errors", "--retry-delay", "1",
                    "--connect-timeout", "12", "--max-time", "40",
                    url, "-o", str(temporary),
                ],
                check=True,
            )
        except CalledProcessError as error:
            temporary.unlink(missing_ok=True)
            raise RuntimeError(f"Could not download {url}") from error
        temporary.replace(path)


def load_dem(cache, zoom, x, y):
    with Image.open(cache / str(zoom) / f"{x}_{y}.png") as tile:
        pixels = np.asarray(tile.convert("RGB"), dtype=np.float32)
    red, green, blue = pixels.transpose(2, 0, 1)
    return red * 256 + green + blue / 256 - 32768


def hillshade(elevation, zoom, x, y):
    size = DEM_SIZE * 2**zoom
    rows = (y * TILE_SIZE + np.arange(-1, TILE_SIZE + 1) + 0.5) / size
    columns = (x * TILE_SIZE + np.arange(-1, TILE_SIZE + 1) + 0.5) / size
    latitudes = np.arctan(np.sinh(pi * (1 - 2 * rows)))
    meters_per_pixel = (2 * pi * 6_378_137 / size) * np.cos(latitudes[:, None])

    # Clamp bathymetry before estimating slopes so it cannot cast coastal shadows.
    land = np.maximum(elevation, 0)
    down, right = np.gradient(land)
    scale = 5 * 0.8 ** (zoom - 5) / meters_per_pixel
    down *= scale
    right *= scale

    flat = 1 / np.sqrt(2)
    illumination = (flat + (down + right) / 2) / np.sqrt(1 + down**2 + right**2)
    shade = (flat - illumination) * 160
    tint = np.minimum(land / 22, 62)
    alpha = np.clip(tint + shade, 0, 112) * np.clip(land / 28, 0, 1)

    # Use the same regional fade at every level so the coverage edge stays put.
    west, north, east, south = projected_bounds()
    alpha *= np.clip(np.minimum(columns - west, east - columns) * 128, 0, 1)
    alpha *= np.clip(np.minimum(rows - north, south - rows) * 128, 0, 1)[:, None]
    return alpha.round().astype(np.uint8)[1:-1, 1:-1]


def render_tile(load, destination, zoom, x, y):
    # Include one pixel from neighboring DEM tiles so tile edges share gradients.
    x0, y0 = 2 * x - 1, 2 * y - 1
    mosaic = np.empty((TILE_SIZE + 2, TILE_SIZE + 2), dtype=np.float32)
    edges = (0, 1, DEM_SIZE + 1, TILE_SIZE + 1, TILE_SIZE + 2)
    target = [slice(start, stop) for start, stop in zip(edges, edges[1:])]
    source = (slice(-1, None), slice(None), slice(None), slice(0, 1))
    for j in range(4):
        for i in range(4):
            mosaic[target[j], target[i]] = load(x0 + i, y0 + j)[source[j], source[i]]

    alpha = hillshade(mosaic, zoom + 1, x, y)
    if not alpha.any():
        return None

    image = Image.new("RGB", (TILE_SIZE, TILE_SIZE), "#27322d")
    image.putalpha(Image.fromarray(alpha))
    path = destination / str(x) / f"{y}.webp"
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, lossless=True, method=3)
    return f"{x}_{y}"


def build_level(cache, output, zoom, jobs):
    west, north, east, south = (floor(edge * 2**zoom) for edge in projected_bounds())
    dem_zoom = zoom + 1
    (cache / str(dem_zoom)).mkdir(parents=True, exist_ok=True)
    output.mkdir(parents=True, exist_ok=True)
    destination = output / str(zoom)
    coords = [(x, y) for y in range(north, south + 1) for x in range(west, east + 1)]
    dem_coords = [
        (x, y)
        for y in range(2 * north - 1, 2 * south + 3)
        for x in range(2 * west - 1, 2 * east + 3)
    ]
    print(f"z{zoom}: fetching {len(dem_coords)} DEM tiles", flush=True)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        list(pool.map(lambda xy: cache_dem(cache, dem_zoom, *xy), dem_coords))

        @lru_cache(maxsize=96)
        def load(x, y):
            return load_dem(cache, dem_zoom, x, y)

        rendered = list(pool.map(lambda xy: render_tile(load, destination, zoom, *xy), coords))
    tiles = sorted(tile for tile in rendered if tile is not None)
    print(f"z{zoom}: {len(tiles)} hillshade tiles", flush=True)
    return tiles


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, help="Keep downloaded DEM tiles in this directory")
    parser.add_argument("--output", type=Path, default=OUTPUT)
    parser.add_argument("--jobs", type=int, default=16)
    args = parser.parse_args()

    args.output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".europe-terrain-", dir=args.output.parent) as temporary:
        work = Path(temporary)
        staging = work / "terrain"
        cache = args.cache or work / "dem"
        levels = {
            zoom: build_level(cache, staging, zoom, args.jobs)
            for zoom in LEVELS
        }
        index = {"tileSize": TILE_SIZE, "levels": levels}
        (staging / "index.json").write_text(json.dumps(index, separators=(",", ":")) + "\n")
        if args.output.exists():
            previous = work / "previous"
            args.output.rename(previous)
            try:
                staging.rename(args.output)
            except OSError:
                previous.rename(args.output)
                raise
        else:
            staging.rename(args.output)


if __name__ == "__main__":
    main()
