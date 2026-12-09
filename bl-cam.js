'use strict';

// Share the BL Cam layout and controls, with independent playback for each star.
function createPhotometryView(id, data, band, checkStar, exposure) {
  const {samples, frequency, peakMinute, coefficients} = data;
  const period = 1440 / frequency;
  const duration = samples.at(-1)[0];
  const $ = key => document.getElementById(key.replace(/^bl/, id));
  if (id !== 'bl') {
    const panel = document.getElementById('blPanel').cloneNode(true);
    panel.id = id + 'Panel';
    panel.setAttribute('aria-label', (id === 'peg' ? 'Pegasus' : 'Eridanus') + ' photometry');
    for (const node of panel.querySelectorAll('[id]')) node.id = id + node.id.slice(2);
    for (const node of panel.querySelectorAll('[for]')) node.htmlFor.value = id + 'Time';
    document.getElementById('comparePanel').before(panel);
    const legend = panel.querySelectorAll('.bl-legend span');
    legend[0].textContent = id === 'peg' ? '● LOT r′ (162)' : '● First 131.1 min';
    legend[1].hidden = id === 'peg';
    legend[1].textContent = '● Remaining exposures';
    legend[2].hidden = true;
    $('blCheck').nextSibling.textContent = ' + Comparison ' + checkStar;
    const cards = panel.querySelectorAll('article');
    cards[0].querySelector('span').textContent = '30 Oct 2026 · UTC';
    cards[0].querySelector('p').textContent = duration.toFixed(1) + ' minutes of ' + band + ' photometry with ' + exposure + '-second exposures. Select a dot to locate it on both charts.';
    cards[1].querySelector('h2').textContent = 'Folded light curve';
    cards[1].querySelector('span').textContent = period.toFixed(2) + ' min per cycle';
    cards[1].querySelector('p').textContent = id === 'peg'
      ? 'The dashed segment fills a gap of about seven minutes. Only the solid part of the fit has observations in this run.'
      : 'The two colours overlap where the same phase was observed twice. Peak brightness sets phase zero.';
    for (const svg of panel.querySelectorAll('svg')) svg.setAttribute('aria-label', svg.getAttribute('aria-label').replace(' V ', ' ' + band + ' '));
  }
  const slider = $('blTime');
  slider.max = samples.length;
  const colours = ['#79e3cf', '#ffb28c', '#aca7ed'];
  let active = false;
  let timer = null;
  let charts = [];

  function phase(t) {
    const cycles = (t - peakMinute) / period;
    return cycles - Math.floor(cycles + .5);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    $('blPlay').textContent = 'Play animation';
  }

  function seek(distance) {
    stop();
    const index = samples.reduce((best, sample, i) =>
      distance(sample) < distance(samples[best]) ? i : best, 0);
    slider.value = index + 1;
    render();
  }

  function makeChart(svg, folded) {
    const width = svg.clientWidth, height = svg.clientHeight;
    const limit = Math.ceil(duration / 5) * 5;
    const x = t => 48 + (folded ? phase(t) + .5 : t / limit) * (width - 68);
    const step = id === 'eri' ? .05 : .1;
    const y = mag => 30 + (mag / step + 2) / (id === 'eri' ? 4 : 3.5) * (height - 82);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    let html = '<text x="9" y="18">Δ' + band + ' (mag)</text>';
    for (let i = -2; i <= (id === 'eri' ? 2 : 1); i++) {
      const py = y(i*step);
      html += `<path stroke="#32373c" d="M48 ${py}H${width-20}"/>
        <text x="40" text-anchor="end" y="${py+5}">${(i*step).toFixed(step === .05 ? 2 : 1)}</text>`;
    }
    const ticks = folded ? [-.5, -.25, 0, .25, .5] : id === 'eri' ? [0, 40, 80, 120, 160] : [0, 25, 50, 75, 100];
    for (const tick of ticks) {
      const px = folded ? 48 + (tick + .5)*(width-68) : x(tick);
      html += `<text text-anchor="middle" x="${px}" y="${height-30}">${tick}</text>`;
    }
    html += `<text text-anchor="middle" x="${width/2+10}" y="${height-8}">${folded ? 'Phase from maximum' : 'Minutes from first exposure'}</text>`;
    if ($('blFit').checked) {
      html += lightCurves.line(f => {
        const t = folded ? peakMinute + (f - .5)*period : f*limit;
        return [48 + f*(width-68), y(lightCurves.fit(coefficients, t/period)),
          folded && !lightCurves.covered(data, f-.5)];
      }, '#edf2f5');
    }
    for (const [t, mag, check] of samples) {
      html += `<circle cx="${x(t)}" cy="${y(mag)}" r="2.5" fill="${colours[Math.floor(t/period)]}"/>`;
      if ($('blCheck').checked) {
        html += `<path stroke="#b1bac2" d="M${x(t)} ${y(check)}h-2h4m-2 -2v4"/>`;
      }
    }
    svg.innerHTML = html + `<line y1="25" y2="${height-48}" stroke="white" stroke-dasharray="4 5"/>
      <circle r="6" fill="#15181c" stroke="white" stroke-width="2"/>`;
    svg.onclick = event => {
      const box = svg.getBoundingClientRect();
      const px = event.clientX - box.left, py = event.clientY - box.top;
      seek(([t, mag]) => Math.hypot(x(t)-px, y(mag)-py));
    };
    return {x, y, cursor: svg.querySelector('line'), point: svg.lastElementChild};
  }

  function render() {
    if (!active) return;
    const [time, mag] = samples[slider.valueAsNumber - 1];
    $('blIndex').value = slider.value + ' / ' + samples.length;
    $('blReadout').value = time.toFixed(1) + ' min · φ ' + phase(time).toFixed(3) + ' · Δ' + band + ' ' + mag.toFixed(3) + ' mag';
    for (const {x, y, cursor, point} of charts) {
      cursor.setAttribute('x1', x(time));
      cursor.setAttribute('x2', x(time));
      point.setAttribute('cx', x(time));
      point.setAttribute('cy', y(mag));
    }
  }

  function redraw() {
    if (!active) return;
    charts = [makeChart($('blNight'), false), makeChart($('blPhase'), true)];
    render();
  }

  $('blPlay').onclick = () => {
    if (timer !== null) return stop();
    $('blPlay').textContent = 'Pause animation';
    timer = setInterval(() => {
      slider.value = slider.valueAsNumber % samples.length + 1;
      render();
    }, 85);
  };
  $('blPeak').onclick = () => seek(([t]) => Math.abs(t - peakMinute));
  slider.oninput = () => { stop(); render(); };
  $('blFit').onchange = $('blCheck').onchange = redraw;
  new ResizeObserver(redraw).observe($('blNight'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  seek(([t]) => Math.abs(t - peakMinute));
  return {setActive(selected) {
    active = selected;
    if (active) redraw(); else stop();
  }};
}

const photometryViews = {
  peg: createPhotometryView('peg', deltaScuti.peg, 'r′', 'C2', 35),
  eri: createPhotometryView('eri', deltaScuti.eri, 'V', 'C3', 26),
  bl: createPhotometryView('bl', blCamData, 'V', 'C2', 30)
};
