'use strict';

const blCam = (() => {
  const {samples, frequency, peakMinute, coefficients} = blCamData;
  const period = 1440 / frequency;
  const $ = id => document.getElementById(id);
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

  function fit(t) {
    const angle = 2 * Math.PI * t / period;
    let mag = coefficients[0];
    for (let k = 1; k <= 4; k++) {
      mag += coefficients[2*k-1] * Math.cos(k*angle) + coefficients[2*k] * Math.sin(k*angle);
    }
    return mag;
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
    const x = t => 48 + (folded ? phase(t) + .5 : t / 115) * (width - 68);
    const y = mag => 30 + (mag + .20) / .35 * (height - 82);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    let html = '<text x="9" y="18">ΔV (mag)</text>';
    for (let i = -2; i <= 1; i++) {
      const py = y(i/10);
      html += `<path stroke="#32373c" d="M48 ${py}H${width-20}"/>
        <text x="40" text-anchor="end" y="${py+5}">${(i/10).toFixed(1)}</text>`;
    }
    const ticks = folded ? [-.5, -.25, 0, .25, .5] : [0, 25, 50, 75, 100];
    for (const tick of ticks) {
      const px = folded ? 48 + (tick + .5)*(width-68) : x(tick);
      html += `<text text-anchor="middle" x="${px}" y="${height-30}">${tick}</text>`;
    }
    html += `<text text-anchor="middle" x="${width/2+10}" y="${height-8}">${folded ? 'Phase from maximum' : 'Minutes from first exposure'}</text>`;
    if ($('blFit').checked) {
      const points = Array.from({length: 481}, (_, i) => {
        const t = folded ? peakMinute + (i/480 - .5)*period : i/480*115;
        return (48 + i/480*(width-68)) + ',' + y(fit(t));
      });
      html += `<polyline fill="none" stroke="#edf2f5" stroke-width="1.6" points="${points.join(' ')}"/>`;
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
    $('blReadout').value = time.toFixed(1) + ' min · φ ' + phase(time).toFixed(3) + ' · ΔV ' + mag.toFixed(3) + ' mag';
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
  $('blPeak').click();
  return {setActive(selected) {
    active = selected;
    if (active) redraw(); else stop();
  }};
})();
