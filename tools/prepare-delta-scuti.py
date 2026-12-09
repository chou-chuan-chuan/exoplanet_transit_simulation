"""Pass the Pegasus r′ and Eridanus V AstroImageJ exports, in that order."""
import csv
import json
import sys
from pathlib import Path

import numpy as np

assets = Path(__file__).resolve().parents[1] / "assets"


def fit(phase, mag):
    def design(p):
        return np.column_stack([np.ones_like(p)] + [
            fun(2 * np.pi * k * p) for k in range(1, 5) for fun in (np.cos, np.sin)
        ])
    coeff = np.linalg.lstsq(design(phase), mag, rcond=None)[0]
    grid = np.arange(50000) / 50000
    curve = design(grid) @ coeff
    return dict(coefficients=coeff.tolist(), peakPhase=grid[curve.argmin()])


def prepare(path, period, check, expected):
    with open(path, encoding='utf-8-sig') as source:
        rows = list(csv.DictReader(source, delimiter='\t'))

    def col(key):
        return np.array([float(row[key]) for row in rows])

    def mag(key):
        values = -2.5 * np.log10(col('rel_flux_' + key))
        return values - values.mean()

    jd = col('JD_UTC')
    if (len(rows) != expected or not np.all(np.diff(jd) > 0)
            or np.any(col('Saturated')) or np.max(col('Peak_T1')) >= 30000):
        raise ValueError('Check frame order, count and target linearity')
    t = (jd - jd[0]) * 1440
    y = mag('T1')
    model = fit(t / (period * 1440), y)
    peak = model.pop('peakPhase') * period * 1440
    return dict(**model, frequency=1 / period, peakMinute=peak, startJD=jd[0],
                samples=np.column_stack([t, y, mag(check)]).round(7).tolist())


# VSX 1547669 and 365811. Use the published period, even for the partial cycle.
data = dict(peg=prepare(sys.argv[1], .0810688, 'C2', 162),
            eri=prepare(sys.argv[2], .091028, 'C3', 294))
cy = (assets / 'cy-aquarii/cycle.js').read_text().split('const cyAquariiData = ')[1]
for band, samples in json.loads(cy.strip().rstrip(';'))['observations'].items():
    phase, mag = np.array(samples).T[:2]
    data[band] = fit(phase, mag)
out = assets / 'delta-scuti/lot.js'
out.parent.mkdir(exist_ok=True)
out.write_text('// LOT rows: elapsed minutes, relative magnitude, check magnitude.\n'
               'const deltaScuti = ' + json.dumps(data, allow_nan=False) + ';\n')
