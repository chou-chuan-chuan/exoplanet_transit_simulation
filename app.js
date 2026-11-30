'use strict';

const cases = [
  { name: 'Case A', aRs: 7.975411766, P: 2.828042, p: 0.13729, u1: 0.000006168, u2: 0.069713088 },
  { name: 'Case B', aRs: 7.75, P: 2.828042, p: 0.1321, u1: 0.466, u2: 0.219 },
  { name: 'Case C', aRs: 6.613175269, P: 1.8053564, p: 0.14266, u1: 0.480712844, u2: 0.519287156 },
  { name: 'Case D', aRs: 7.11, P: 1.805356, p: 0.1379, u1: 0.4, u2: 0.233 }
];

const controlSpecs = [
  { key: 'aRs', label: 'Semimajor axis in stellar radii', symbol: fraction('a', 'R★'), min: 3, max: 15, step: 0.001, unit: '', digits: 3 },
  { key: 'P', label: 'P', min: 0.5, max: 5, step: 0.001, unit: ' d', digits: 3 },
  { key: 'p', label: 'Planet to star radius ratio', symbol: fraction('Rₚ', 'R★'), min: 0.02, max: 0.3, step: 0.0001, unit: '', digits: 4 },
  { key: 'inc', label: 'Inclination', min: 75, max: 90, step: 0.01, unit: '°', digits: 2 },
  { key: 'u1', label: 'u1', min: 0, max: 1, step: 0.0001, unit: '', digits: 4 },
  { key: 'u2', label: 'u2', min: 0, max: 1, step: 0.0001, unit: '', digits: 4 },
  { key: 'N', label: 'Annuli N', min: 100, max: 1200, step: 10, unit: '', digits: 0 },
  { key: 'tRange', label: 'Time range', min: 0.02, max: 0.2, step: 0.001, unit: ' d', digits: 3 },
  { key: 'time', label: 'Frame time', min: -0.08, max: 0.08, step: 0.0005, unit: ' d', digits: 4 }
];

const sharedDefaults = Object.freeze({
  inc: 88,
  N: 300,
  tRange: 0.08,
  time: 0
});

function makeCaseState(selectedCase) {
  return {
    aRs: selectedCase.aRs,
    P: selectedCase.P,
    p: selectedCase.p,
    inc: sharedDefaults.inc,
    u1: selectedCase.u1,
    u2: selectedCase.u2,
    N: sharedDefaults.N,
    tRange: sharedDefaults.tRange,
    time: sharedDefaults.time
  };
}

const state = makeCaseState(cases[0]);

const controlsDiv = document.getElementById('controls');
const caseSelect = document.getElementById('caseSelect');
const playBtn = document.getElementById('playBtn');
const resetBtn = document.getElementById('resetBtn');
const statusEl = document.getElementById('status');
const paramBox = document.getElementById('paramBox');
const starCanvas = document.getElementById('starCanvas');
const curveCanvas = document.getElementById('curveCanvas');
const brightnessCanvas = document.getElementById('brightnessCanvas');

const inputs = new Map();
const valueLabels = new Map();
let animationId = null;
let currentCurve = null;
let redrawScheduled = false;
let starRasterCache = null;

const ANIMATION_DURATION_MS = 6500; // Slower animation for clearer planet motion.
const PLOT_COLORS = Object.freeze({
  limbDarkened: 'rgba(218, 237, 255, 1)',
  uniformDisk: 'rgba(255, 235, 199, 0.98)',
  currentPoint: '#f3a8ba',
  currentPointOutline: '#ffe8ee'
});

const plotFontFamily = getComputedStyle(document.documentElement).getPropertyValue('--font-ui').trim();

init();

function init() {
  for (const item of cases) {
    const option = document.createElement('option');
    option.value = item.name;
    option.textContent = item.name;
    caseSelect.appendChild(option);
  }

  for (const spec of controlSpecs) {
    const row = document.createElement('label');
    row.className = 'control-row';

    const name = document.createElement('span');
    if (spec.symbol) name.innerHTML = spec.symbol;
    else name.textContent = spec.label;

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(spec.min);
    input.max = String(spec.max);
    input.step = String(spec.step);
    input.value = String(state[spec.key]);
    input.setAttribute('aria-label', spec.label);

    const value = document.createElement('span');
    value.className = 'value-label';

    input.addEventListener('input', () => {
      if (animationId !== null && (spec.key === 'time' || spec.key === 'tRange')) {
        stopAnimation();
      }

      const raw = Number(input.value);
      if (spec.key === 'u1' || spec.key === 'u2') {
        state[spec.key] = clampLimbDarkeningValue(spec.key, raw);
        input.value = String(state[spec.key]);
      } else {
        state[spec.key] = spec.key === 'N' ? Math.round(raw) : raw;
      }
      if (spec.key === 'tRange') clampTimeSlider();
      if (spec.key !== 'time') currentCurve = null;
      scheduleUpdate();
    });

    row.append(name, input, value);
    controlsDiv.appendChild(row);
    inputs.set(spec.key, input);
    valueLabels.set(spec.key, value);
  }

  caseSelect.addEventListener('change', () => loadSelectedCase());

  // Prevent a button inside a <form> from submitting the page or invoking
  // the browser's native form-reset behavior.
  resetBtn.type = 'button';
  resetBtn.addEventListener('click', (event) => {
    event.preventDefault();
    loadSelectedCase();
  });

  playBtn.addEventListener('click', toggleAnimation);
  window.addEventListener('resize', scheduleUpdate);

  clampTimeSlider();
  updateApp();

  if (document.fonts?.ready) {
    document.fonts.ready.then(scheduleUpdate);
  }
}

function stopAnimation() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  playBtn.textContent = 'Play animation';
}

function loadSelectedCase() {
  stopAnimation();

  const selected = cases.find((item) => item.name === caseSelect.value) || cases[0];
  const defaults = makeCaseState(selected);

  // Replace every adjustable parameter, not only the five case-specific ones.
  // This restores inclination, annuli count, time range, and frame time too.
  Object.assign(state, defaults);

  syncInputs();
  currentCurve = null;
  updateApp();
}

function syncInputs() {
  for (const spec of controlSpecs) {
    const input = inputs.get(spec.key);
    if (input) input.value = String(state[spec.key]);
  }
  clampTimeSlider();
}

function clampLimbDarkeningValue(key, value) {
  const otherKey = key === 'u1' ? 'u2' : 'u1';
  return Math.max(0, Math.min(value, 1 - state[otherKey]));
}

function clampTimeSlider() {
  const timeInput = inputs.get('time');
  if (!timeInput) return;
  timeInput.min = String(-state.tRange);
  timeInput.max = String(state.tRange);
  if (state.time < -state.tRange || state.time > state.tRange) state.time = 0;
  timeInput.value = String(state.time);
}

function scheduleUpdate() {
  if (redrawScheduled) return;
  redrawScheduled = true;
  requestAnimationFrame(() => {
    redrawScheduled = false;
    updateApp();
  });
}

function updateApp() {
  if (document.getElementById('transitPanel').hidden) return;
  for (const spec of controlSpecs) {
    const label = valueLabels.get(spec.key);
    if (!label) continue;
    label.textContent = `${Number(state[spec.key]).toFixed(spec.digits)}${spec.unit}`;
  }

  if (!currentCurve) currentCurve = calculateCurve();

  const i = deg2rad(state.inc);
  const phiNow = 2 * Math.PI * state.time / state.P;
  const xNow = state.aRs * Math.sin(phiNow);
  const yNow = state.aRs * Math.cos(phiNow) * Math.cos(i);
  const zNow = Math.sqrt(xNow * xNow + yNow * yNow);
  const planetInFront = Math.cos(phiNow) >= 0;
  const FNow = planetInFront
    ? transitFluxAnnulus([zNow], state.p, state.u1, state.u2, state.N)[0]
    : 1;
  const b = state.aRs * Math.cos(i);
  const depth = (1 - Math.min(...currentCurve.Fld)) * 100;
  const transitPossible = b < 1 + state.p;
  const duration = calculateTransitDuration();

  statusEl.textContent = transitPossible
    ? `Status: transit possible · planet ${planetInFront ? 'in front' : 'behind star'}`
    : 'Status: no transit for this inclination';
  statusEl.classList.toggle('warning', !transitPossible);

  paramBox.innerHTML = [
    `${fraction('a', 'R★')} = ${state.aRs.toFixed(3)}    P = ${state.P.toFixed(3)} d`,
    `${fraction('Rₚ', 'R★')} = ${state.p.toFixed(4)}    i = ${state.inc.toFixed(2)} deg`,
    `u1 = ${state.u1.toFixed(4)}       u2 = ${state.u2.toFixed(4)}   (u1 + u2 ≤ 1)`,
    `Impact b = ${b.toFixed(3)}   depth = ${depth.toFixed(3)} % (${Math.round(depth * 10000)} ppm)`,
    `T14 = ${duration === null ? 'n/a' : `${(duration * 24).toFixed(3)} h`}`,
    `t = ${state.time.toFixed(4)} d    flux = ${FNow.toFixed(5)}`
  ].join('\n');

  drawStar(starCanvas, xNow, yNow, state.p, state.u1, state.u2, state.time, FNow, planetInFront);
  drawCurve(
    curveCanvas,
    currentCurve.t,
    currentCurve.Fld,
    currentCurve.Funiform,
    state.time,
    FNow,
    duration
  );
  drawBrightness(brightnessCanvas, state.u1, state.u2);
}

function calculateCurve() {
  // An odd sample count places an exact point at t = 0 (mid-transit).
  const pointCount = 421;
  const t = linspace(-state.tRange, state.tRange, pointCount);
  const i = deg2rad(state.inc);
  const geometry = t.map((tt) => {
    const phi = 2 * Math.PI * tt / state.P;
    return {
      inFront: Math.cos(phi) >= 0,
      z: state.aRs * Math.sqrt(
        Math.sin(phi) ** 2 + Math.cos(phi) ** 2 * Math.cos(i) ** 2
      )
    };
  });
  const z = geometry.map((point) => point.z);
  const limbDarkened = transitFluxAnnulus(z, state.p, state.u1, state.u2, state.N);
  const uniform = transitFluxAnnulus(z, state.p, 0, 0, state.N);

  return {
    t,
    // Projected overlap on the far side is an occultation of the planet,
    // not a stellar transit, so it must not reduce the stellar flux.
    Fld: limbDarkened.map((flux, index) => geometry[index].inFront ? flux : 1),
    Funiform: uniform.map((flux, index) => geometry[index].inFront ? flux : 1)
  };
}

function calculateTransitDuration() {
  const i = deg2rad(state.inc);
  const b = state.aRs * Math.cos(i);
  if (b >= 1 + state.p) return null;

  const denominator = state.aRs * Math.sin(i);
  if (denominator <= 0) return null;
  const chord = Math.sqrt(Math.max(0, (1 + state.p) ** 2 - b ** 2));
  const argument = Math.max(-1, Math.min(1, chord / denominator));
  return (state.P / Math.PI) * Math.asin(argument);
}

function toggleAnimation() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
    playBtn.textContent = 'Play animation';
    return;
  }

  playBtn.textContent = 'Stop animation';
  const startTime = performance.now();
  const duration = ANIMATION_DURATION_MS;
  const start = -state.tRange;
  const end = state.tRange;

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    state.time = start + (end - start) * progress;
    const timeInput = inputs.get('time');
    if (timeInput) timeInput.value = String(state.time);
    updateApp();

    if (progress < 1) {
      animationId = requestAnimationFrame(step);
    } else {
      animationId = null;
      playBtn.textContent = 'Play animation';
    }
  }

  animationId = requestAnimationFrame(step);
}

function transitFluxAnnulus(zArray, p, u1, u2, N) {
  const n = Math.max(50, Math.round(N));
  const dr = 1 / n;
  // Midpoint annuli avoid assigning finite area to r = 0 or sampling the
  // singular stellar edge directly, which reduces the integration bias.
  const r = Array.from({ length: n }, (_, index) => (index + 0.5) * dr);
  const intensity = new Array(n);
  const annulusArea = new Array(n);
  let totalFlux = 0;

  for (let k = 0; k < n; k += 1) {
    const rk = r[k];
    const mu = Math.sqrt(Math.max(0, 1 - rk * rk));
    const I = 1 - u1 * (1 - mu) - u2 * (1 - mu) ** 2;
    const area = 2 * Math.PI * rk * dr;
    intensity[k] = I;
    annulusArea[k] = area;
    totalFlux += I * area;
  }

  const F = new Array(zArray.length);

  for (let j = 0; j < zArray.length; j += 1) {
    const z = zArray[j];

    if (z >= 1 + p) {
      F[j] = 1;
      continue;
    }

    let blockedFlux = 0;

    for (let k = 0; k < n; k += 1) {
      const rk = r[k];
      let W = 0;

      if (z < Number.EPSILON) {
        W = rk <= p ? 1 : 0;
      } else if (rk < Math.abs(z - p) || rk > z + p) {
        W = rk < p - z ? 1 : 0;
      } else {
        let arg = (rk * rk + z * z - p * p) / (2 * rk * z);
        arg = Math.max(-1, Math.min(1, arg));
        W = Math.acos(arg) / Math.PI;
      }

      blockedFlux += intensity[k] * annulusArea[k] * W;
    }

    F[j] = 1 - blockedFlux / totalFlux;
  }

  return F;
}

function drawStar(canvas, xPlanet, yPlanet, p, u1, u2, tNow, FNow, planetInFront) {
  const ctx = prepareCanvas(canvas);
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  // Use the same physical range in x and y so the star and planet remain circular.
  // This matches MATLAB's axis equal / 1:1 visual geometry behavior.
  const xMin = -1.6;
  const xMax = 1.6;
  const yMin = -1.6;
  const yMax = 1.6;

  const toX = (x) => ((x - xMin) / (xMax - xMin)) * width;
  const toY = (y) => height - ((y - yMin) / (yMax - yMin)) * height;
  const scaleX = width / (xMax - xMin);
  const scaleY = height / (yMax - yMin);
  const cx = toX(0);
  const cy = toY(0);
  const rx = scaleX;
  const ry = scaleY;

  drawGrid(ctx, width, height, 6, 5);

  if (!planetInFront) {
    drawPlanet(ctx, toX(xPlanet), toY(yPlanet), p * scaleX, p * scaleY, false);
  }

  ctx.drawImage(getStarRaster(width, height, cx, cy, rx, ry, u1, u2), 0, 0);

  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.96)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(toX(-1.6), toY(yPlanet));
  ctx.lineTo(toX(1.6), toY(yPlanet));
  ctx.stroke();
  ctx.restore();

  if (planetInFront) {
    drawPlanet(ctx, toX(xPlanet), toY(yPlanet), p * scaleX, p * scaleY, true);
  }

  drawAxisLabels(ctx, width, height, 'x (stellar radii)', 'y (stellar radii)');
  drawTitle(
    ctx,
    `t = ${tNow.toFixed(4)} d, flux = ${FNow.toFixed(5)} · ${planetInFront ? 'front' : 'behind'}`
  );
}

function getStarRaster(width, height, cx, cy, rx, ry, u1, u2) {
  const key = [width, height, u1.toFixed(6), u2.toFixed(6)].join(':');
  if (starRasterCache?.key === key) return starRasterCache.canvas;

  const raster = document.createElement('canvas');
  raster.width = width;
  raster.height = height;
  const rasterCtx = raster.getContext('2d');
  const img = rasterCtx.createImageData(width, height);
  const data = img.data;

  for (let py = 0; py < height; py += 1) {
    for (let px = 0; px < width; px += 1) {
      const x = (px - cx) / rx;
      const y = -(py - cy) / ry;
      const r = Math.sqrt(x * x + y * y);
      if (r <= 1) {
        const mu = Math.sqrt(Math.max(0, 1 - r * r));
        const intensity = 1 - u1 * (1 - mu) - u2 * (1 - mu) ** 2;
        const color = hotColor(intensity);
        const idx = (py * width + px) * 4;
        data[idx] = color[0];
        data[idx + 1] = color[1];
        data[idx + 2] = color[2];
        data[idx + 3] = 255;
      }
    }
  }

  rasterCtx.putImageData(img, 0, 0);
  starRasterCache = { key, canvas: raster };
  return raster;
}

function drawPlanet(ctx, x, y, radiusX, radiusY, inFront) {
  ctx.save();
  ctx.fillStyle = inFront ? '#030405' : '#111315';
  ctx.strokeStyle = inFront ? '#f4f5f6' : 'rgba(210,214,218,0.45)';
  ctx.lineWidth = 2;
  if (!inFront) ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCurve(canvas, t, Fld, Funiform, tNow, FNow, duration) {
  const ctx = prepareCanvas(canvas);
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  const pad = getPlotPadding(width, height);
  const xMin = Math.min(...t);
  const xMax = Math.max(...t);
  const yMinRaw = Math.min(...Fld, ...Funiform);
  const yMaxRaw = Math.max(...Fld, ...Funiform);
  const yPad = Math.max((yMaxRaw - yMinRaw) * 0.18, 0.0008);
  const yMin = yMinRaw - yPad;
  const yMax = yMaxRaw + yPad;

  const map = makeMapper(width, height, pad, xMin, xMax, yMin, yMax);
  drawPlotFrame(ctx, width, height, pad, xMin, xMax, yMin, yMax, 'Time from mid-transit (d)', 'Normalized flux');

  if (duration !== null && duration / 2 <= xMax) {
    const halfDuration = duration / 2;
    drawVerticalGuide(ctx, map.x(-halfDuration), pad.top, height - pad.bottom);
    drawVerticalGuide(ctx, map.x(halfDuration), pad.top, height - pad.bottom);
  }

  drawLine(ctx, t, Funiform, map, PLOT_COLORS.uniformDisk, 2, [6, 7]);
  drawLine(ctx, t, Fld, map, PLOT_COLORS.limbDarkened, 2.5, []);

  // Current-time mark: red point only, without guide line, glow ring, or label.
  if (Number.isFinite(tNow) && Number.isFinite(FNow)) {
    const dpr = window.devicePixelRatio || 1;
    const x = map.x(tNow);
    const y = map.y(FNow);
    ctx.save();
    ctx.fillStyle = PLOT_COLORS.currentPoint;
    ctx.strokeStyle = PLOT_COLORS.currentPointOutline;
    ctx.lineWidth = 2.4 * dpr;
    ctx.beginPath();
    ctx.arc(x, y, 7.5 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawLegend(ctx, pad.left + 12, pad.top + 10, [
    ['Limb darkened', PLOT_COLORS.limbDarkened],
    ['Uniform disk', PLOT_COLORS.uniformDisk]
  ]);
}

function drawBrightness(canvas, u1, u2) {
  const ctx = prepareCanvas(canvas);
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  const r = linspace(0, 1, 260);
  const I = r.map((rv) => {
    const mu = Math.sqrt(1 - rv * rv);
    return 1 - u1 * (1 - mu) - u2 * (1 - mu) ** 2;
  });

  const pad = getPlotPadding(width, height);
  const yMin = Math.max(0, Math.min(...I) - 0.05);
  const yMax = 1.05;
  const map = makeMapper(width, height, pad, 0, 1, yMin, yMax);
  drawPlotFrame(ctx, width, height, pad, 0, 1, yMin, yMax, 'r (stellar radii)', 'Relative intensity');
  drawLine(ctx, r, I, map, PLOT_COLORS.limbDarkened, 2.5, []);
}

function prepareCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  ctx.font = `${15 * dpr}px ${plotFontFamily}`;
  return ctx;
}

function drawGrid(ctx, width, height, nx, ny) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1;
  for (let i = 1; i < nx; i += 1) {
    const x = (width * i) / nx;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let j = 1; j < ny; j += 1) {
    const y = (height * j) / ny;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTitle(ctx, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.textAlign = 'center';
  ctx.fillText(text, ctx.canvas.width / 2, 24 * (window.devicePixelRatio || 1));
  ctx.restore();
}

function drawAxisLabels(ctx, width, height, xLabel, yLabel) {
  const dpr = window.devicePixelRatio || 1;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.textAlign = 'center';
  ctx.fillText(xLabel, width / 2, height - 13 * dpr);
  ctx.translate(15 * dpr, height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();
}

function getPlotPadding(width, height) {
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = width / dpr;

  // Give the y-axis enough room so the vertical label does not overlap
  // with the numerical tick values, especially on phone-sized screens.
  const leftPad = cssWidth < 420 ? 92 * dpr : 104 * dpr;

  return {
    left: Math.min(leftPad, width * 0.34),
    right: 26 * dpr,
    top: 26 * dpr,
    bottom: Math.min(60 * dpr, height * 0.24)
  };
}

function makeMapper(width, height, pad, xMin, xMax, yMin, yMax) {
  return {
    x: (xv) => pad.left + ((xv - xMin) / (xMax - xMin)) * (width - pad.left - pad.right),
    y: (yv) => height - pad.bottom - ((yv - yMin) / (yMax - yMin)) * (height - pad.top - pad.bottom)
  };
}

function drawPlotFrame(ctx, width, height, pad, xMin, xMax, yMin, yMax, xLabel, yLabel) {
  const dpr = window.devicePixelRatio || 1;
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad.left, pad.top, plotW, plotH);

  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(xLabel, pad.left + plotW / 2, height - pad.bottom + 30 * dpr);

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.translate(18 * dpr, pad.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';

  for (let j = 0; j <= 4; j += 1) {
    const y = pad.top + (plotH * j) / 4;
    const val = yMax - ((yMax - yMin) * j) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(val.toFixed(4), pad.left - 14 * dpr, y);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let i = 0; i <= 4; i += 1) {
    const x = pad.left + (plotW * i) / 4;
    const val = xMin + ((xMax - xMin) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, height - pad.bottom);
    ctx.stroke();
    ctx.fillText(val.toFixed(3), x, height - pad.bottom + 8 * dpr);
  }
  ctx.restore();
}

function drawLine(ctx, xValues, yValues, map, color, width, dash) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width * (window.devicePixelRatio || 1);
  ctx.setLineDash(dash.map((v) => v * (window.devicePixelRatio || 1)));
  ctx.beginPath();
  for (let i = 0; i < xValues.length; i += 1) {
    const x = map.x(xValues[i]);
    const y = map.y(yValues[i]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawVerticalGuide(ctx, x, top, bottom) {
  const dpr = window.devicePixelRatio || 1;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = dpr;
  ctx.setLineDash([3 * dpr, 5 * dpr]);
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, bottom);
  ctx.stroke();
  ctx.restore();
}

function drawLegend(ctx, x, y, items) {
  const dpr = window.devicePixelRatio || 1;
  ctx.save();
  ctx.font = `${14 * dpr}px ${plotFontFamily}`;
  ctx.textBaseline = 'middle';
  items.forEach(([label, color], idx) => {
    const yy = y + idx * 18 * dpr;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3 * dpr;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + 24 * dpr, yy);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillText(label, x + 32 * dpr, yy);
  });
  ctx.restore();
}

function hotColor(I) {
  const v = Math.max(0, Math.min(1, I));
  // Warm, low-saturation stellar palette: orange-white at the dim limb and
  // yellow-white at the bright center, while preserving the intensity slope.
  const r = Math.round(232 + 23 * v);
  const g = Math.round(138 + 105 * v);
  const b = Math.round(68 + 108 * v);
  return [r, g, b];
}

function linspace(start, end, count) {
  if (count <= 1) return [start];
  const step = (end - start) / (count - 1);
  return Array.from({ length: count }, (_, i) => start + i * step);
}

function deg2rad(degrees) {
  return degrees * Math.PI / 180;
}
