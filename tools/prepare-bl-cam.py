"""Run with the BL Cam AstroImageJ tab-separated Measurements.xls as argument."""
import csv
import json
import sys
from pathlib import Path

import numpy as np

with open(sys.argv[1], encoding="utf-8-sig") as table:
    rows = list(csv.DictReader(table, delimiter="\t"))


def column(key):
    return np.array([float(row[key]) for row in rows])


def magnitude(key):
    values = -2.5 * np.log10(column(key))
    return values - values.mean()


# JD_UTC already records mid-exposure times. BJD_TDB is empty (zero).
jd = column("JD_UTC")
if len(jd) != 196 or not np.all(np.diff(jd) > 0) or not np.all(column("EXPTIME") == 30):
    raise ValueError("Expected the 196 retained 30-second exposures in time order")
minutes = (jd - jd[0]) * 1440
frequency = 25.5769  # Fauvaud et al. (2006), cycles/day
period = 1440 / frequency
target = magnitude("rel_flux_T1")
comparison = magnitude("rel_flux_C2")


def design(t):
    angle = 2 * np.pi * t / period
    return np.column_stack([np.ones_like(t)] + [
        fun(k * angle) for k in range(1, 5) for fun in (np.cos, np.sin)
    ])


coefficients = np.linalg.lstsq(design(minutes), target, rcond=None)[0]
# Choose the peak closest to the middle of this run.
grid = np.linspace(period / 2, 1.5 * period, 50001)
fit = design(grid) @ coefficients
data = dict(frequency=frequency, startJD=jd[0], peakMinute=grid[fit.argmin()],
            coefficients=coefficients.tolist(),
            samples=np.column_stack([minutes, target, comparison]).round(7).tolist())
path = Path(__file__).resolve().parents[1] / "assets/bl-cam/lot.js"
path.parent.mkdir(exist_ok=True)
path.write_text("// Minutes from first midpoint, relative V, relative C2 (mag)\n"
                "const blCamData = " + json.dumps(data, allow_nan=False) + ";\n")
