'use strict';

// The static plot and the moving markers interpolate the same periodic model.
const cyAquarii = (() => {
  const {cycle, observations, meanRadius} = cyAquariiData;
  const $ = id => document.getElementById(id);
  const svg = $('pulsePlot');
  const colours = ['#7ce4d2', '#ffa1ac'];
  const temperatures = cycle.map(row => row[0]);
  const cool = Math.min(...temperatures), hot = Math.max(...temperatures);
  const minLightIndex = cycle.reduce((best, row, i) => row[2] < cycle[best][2] ? i : best, 0);
  const maxRadiusIndex = cycle.reduce((best, row, i) => row[1] > cycle[best][1] ? i : best, 0);
  const mags = [...cycle.flatMap(row => row.slice(2)), ...Object.values(observations).flat().map(point => point[1])];
  const bright = Math.floor(Math.min(...mags) * 5) / 5, faint = Math.ceil(Math.max(...mags) * 5) / 5;
  const radiusScale = 52;
  let phase = 0, active = false, raf = null;
  let chart;

  function sample(at) {
    const pos = (at % 1) * cycle.length;
    const i = Math.floor(pos), f = pos - i;
    const next = cycle[(i + 1) % cycle.length];
    return cycle[i].map((v, j) => v + (next[j] - v) * f);
  }

  function element(tag, attrs, parent = svg, text = '') {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }

  function makePlot() {
    if (!active) return;
    const w = svg.clientWidth, h = svg.clientHeight;
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const left = 42, right = w - 21, top = 32, bottom = h - 43;
    const x = value => left + (right - left) * value;
    const y = value => top + (bottom - top) * (value - bright) / (faint - bright);
    element('text', {x: 8, y: 19}, svg, 'Relative magnitude · brighter ↑');
    for (let tick = Math.round(bright*5); tick <= Math.round(faint*5); tick++) {
      const value = tick / 5;
      element('line', {x1:left, x2:right, y1:y(value), y2:y(value), stroke:'#363a3f'});
      element('text', {x:left-7, y:y(value)+4, 'text-anchor':'end'}, svg, value.toFixed(1));
    }
    for (const ph of [0, .25, .5, .75, 1]) {
      element('text', {x:x(ph), y:bottom+17, 'text-anchor':'middle'}, svg, ph.toFixed(2));
    }
    element('text', {x:(left+right)/2, y:h-4, 'text-anchor':'middle'}, svg, 'Pulsation phase');
    const observed = element('g', {});
    for (const [j, band] of ['g','r'].entries()) {
      const group = element('g', {fill:colours[j], opacity:.59}, observed);
      for (const [ph, mag] of observations[band]) element('circle', {cx:x(ph), cy:y(mag), r:1.9}, group);
      const path = [];
      for (let i=0; i<=cycle.length; i++) {
        path.push((i ? 'L' : 'M') + x(i/cycle.length).toFixed(2) + ' ' + y(cycle[i % cycle.length][j+2]).toFixed(2));
      }
      element('path', {d:path.join(' '), stroke:colours[j], 'stroke-width':2, fill:'none'});
    }
    const cursor = element('line', {y1:top, y2:bottom, stroke:'#e5e7e9', 'stroke-dasharray':'4 4'});
    const markers = colours.map(fill => element('circle', {r:4, fill, stroke:'#fff', 'stroke-width':1.2}));
    chart = {x, y, cursor, markers, observed};
    togglePoints();
    render();
  }

  function togglePoints() {
    const show = $('pulseObserved').checked;
    if (chart) chart.observed.style.display = show ? '' : 'none';
    document.querySelectorAll('.lot-key').forEach(key => { key.hidden = !show; });
  }

  const updateStructure = createStructureView(cycle, seek);

  function render() {
    const [temp, radius, g, r] = sample(phase);
    updateStructure(phase,temp,radius);
    $('pulsePhase').value = phase;
    $('pulseValue').value = phase.toFixed(4);
    $('pulseTemp').textContent = Math.round(temp).toLocaleString('en-US') + ' K';
    $('pulseRadius').textContent = radius.toFixed(3) + ' R☉';
    $('pulseG').textContent = 'g′ ' + g.toFixed(3) + ' mag';
    $('pulseR').textContent = 'r′ ' + r.toFixed(3) + ' mag';
    const t = (temp - cool) / (hot - cool);
    const rgb = [238-72*t, 210-10*t, 172+62*t].map(Math.round);
    $('pulseDisk').setAttribute('fill', 'rgb(' + rgb.join(',') + ')');
    $('pulseDisk').setAttribute('transform', 'scale(' + radius*radiusScale + ')');
    if (chart) {
      const px = chart.x(phase);
      chart.cursor.setAttribute('x1', px);
      chart.cursor.setAttribute('x2', px);
      [g, r].forEach((mag, j) => {
        chart.markers[j].setAttribute('cx', px);
        chart.markers[j].setAttribute('cy', chart.y(mag));
      });
    }
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = null;
    $('pulsePlay').textContent = 'Play animation';
  }
  function seek(value) { stop(); phase = value; render(); }

  $('meanRing').setAttribute('r', meanRadius * radiusScale);
  $('meanRingLight').setAttribute('r', meanRadius * radiusScale);
  $('pulsePhase').addEventListener('input', e => seek(e.target.valueAsNumber));
  $('pulseObserved').addEventListener('change', togglePoints);
  $('pulseBright').addEventListener('click', () => seek(minLightIndex / cycle.length));
  $('pulseLarge').addEventListener('click', () => seek(maxRadiusIndex / cycle.length));
  $('pulsePlay').addEventListener('click', () => {
    if (raf !== null) { stop(); return; }
    const initial = phase;
    let start;
    $('pulsePlay').textContent = 'Pause animation';
    function tick(now) {
      if (start === undefined) start = now;
      phase = (initial + (now - start) / 14000) % 1;
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  });
  new ResizeObserver(makePlot).observe(svg);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return {setActive(selected) {
    active = selected;
    if (active) makePlot(); else stop();
  }};
})();
