'use strict';

const compareStars = (() => {
  const $ = id => document.getElementById('compare' + id);
  const svg = $('Plot'), slider = $('Phase');
  let active = false, raf = null, drawCursor;
  const stars = [
    {id:'bl', name:'BL Cam', colour:'#78e2ce', band:'V', data:blCamData},
    {id:'cy', name:'CY Aquarii', colour:'#ff9da9'},
    {id:'peg', name:'ZTF · Pegasus', colour:'#ffc678', band:'r′', data:deltaScuti.peg},
    {id:'eri', name:'CSS · Eridanus', colour:'#aaaaff', band:'V', data:deltaScuti.eri}
  ];

  function prepare(star) {
    const cy = star.id === 'cy';
    const band = $('Band').value;
    const data = cy ? deltaScuti[band] : star.data;
    const period = 1440 / (cy ? cyAquariiData.frequency : data.frequency);
    const peak = cy ? data.peakPhase : data.peakMinute / period;
    const fit = p => lightCurves.fit(data.coefficients, p + peak) - data.coefficients[0];
    const samples = cy ? cyAquariiData.observations[band] : data.samples;
    const points = samples.map(([time, mag]) => {
      const p = (cy ? time : time/period) - peak;
      return [p - Math.floor(p + .5), mag - data.coefficients[0]];
    });
    const cycle = Array.from({length:5000}, (_, i) => fit(i/5000));
    const faint = Math.max(...cycle), amplitude = faint - Math.min(...cycle);
    const rise = (1 - cycle.indexOf(faint)/cycle.length) * period;
    Object.assign(star, {fit, points, faint, amplitude});
    star.row.querySelector('strong').textContent = star.name + ' · ' + (cy ? band+'′' : star.band);
    star.row.querySelector('small').textContent = period.toFixed(2) + ' min · ' + amplitude.toFixed(3) + ' mag · ' + rise.toFixed(1) + ' min rise';
  }

  function render() {
    if (!active) return;
    const phase = slider.valueAsNumber;
    $('Value').value = phase.toFixed(3);
    drawCursor(phase);
  }

  function redraw() {
    if (!active) return;
    const w = svg.clientWidth, h = svg.clientHeight;
    const shape = $('Shape').checked;
    const visible = stars.filter(s => s.toggle.checked);
    const x = p => 48 + (p+.5)*(w-70);
    const scale = (s, m) => shape ? (s.faint-m)/s.amplitude : m;
    const values = visible.flatMap(s => s.points.map(([,m]) => scale(s,m)));
    const step = shape ? .25 : .1;
    const top = shape ? Math.max(1.05, ...values) : Math.min(-.6, ...values);
    const bottom = shape ? Math.min(-.05, ...values) : Math.max(.3, ...values);
    const y = v => 36 + (v-top)/(bottom-top)*(h-94);
    svg.setAttribute('viewBox', '0 0 '+w+' '+h);
    let html = '<text x="10" y="20">'+(shape ? 'Scaled brightness' : 'Relative magnitude · brighter ↑')+'</text>';
    for (let i = shape ? 0 : -6; i <= (shape ? 4 : 3); i++) {
      const v = i*step;
      html += `<path stroke="#30363c" d="M48 ${y(v)}H${w-22}"/><text text-anchor="end" x="40" y="${y(v)+5}">${v.toFixed(shape?2:1)}</text>`;
    }
    for (const p of [-.5,-.25,0,.25,.5]) {
      html += `<path stroke="#292f35" d="M${x(p)} 36V${h-58}"/><text x="${x(p)}" y="${h-34}" text-anchor="middle">${p}</text>`;
    }
    html += `<text x="${w/2+12}" y="${h-10}" text-anchor="middle">Phase from peak light</text>`;
    for (const s of stars) {
      s.toggle.disabled = s.toggle.checked && visible.length === 1;
      s.row.classList.toggle('muted', !s.toggle.checked);
      if (!s.toggle.checked) continue;
      const py = m => y(scale(s,m));
      if ($('Points').checked) {
        for (const [p, m] of s.points) html += `<circle cx="${x(p)}" cy="${py(m)}" r="2" fill="${s.colour}" opacity=".55"/>`;
      }
      html += lightCurves.line(f => [x(f-.5), py(s.fit(f-.5)), s.id==='peg' && !lightCurves.covered(s.data,f-.5)], s.colour);
    }
    svg.innerHTML = html + `<line stroke="#ddd" stroke-dasharray="4 4" y1="30" y2="${h-58}"/>` +
      visible.map(s => `<circle r="4" fill="#101214" stroke="${s.colour}" stroke-width="2.5"/>`).join('');
    const cursor = svg.querySelector('line');
    drawCursor = phase => {
      cursor.setAttribute('x1', x(phase));
      cursor.setAttribute('x2', x(phase));
      let point = cursor.nextElementSibling;
      for (const s of visible) {
        const m = s.fit(phase);
        point.setAttribute('cx', x(phase));
        point.setAttribute('cy', y(scale(s,m)));
        point = point.nextElementSibling;
        s.row.querySelector('output').value = (m>0?'+':'') + m.toFixed(3) + ' mag';
      }
    };
    render();
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = null;
    $('Play').textContent = 'Play phase';
  }
  for (const s of stars) {
    s.row = document.createElement('label');
    s.row.style.setProperty('--series', s.colour);
    s.row.innerHTML = '<input type="checkbox" checked><strong></strong><output></output><small></small>';
    s.toggle = s.row.querySelector('input');
    s.toggle.onchange = redraw;
    $('Rows').append(s.row);
    prepare(s);
  }
  $('Band').onchange = () => { prepare(stars[1]); redraw(); };
  $('Points').onchange = $('Shape').onchange = redraw;
  $('Play').onclick = () => {
    if (raf !== null) return stop();
    const start = performance.now(), initial = slider.valueAsNumber;
    $('Play').textContent = 'Pause phase';
    function tick(now) {
      slider.value = (initial + .5 + (now-start)/15000)%1 - .5;
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  };
  slider.oninput = () => { stop(); render(); };
  $('Peak').onclick = () => { stop(); slider.value = 0; render(); };
  svg.onclick = e => {
    stop();
    slider.value = (e.clientX-svg.getBoundingClientRect().left-48)/(svg.clientWidth-70)-.5;
    render();
  };
  new ResizeObserver(redraw).observe(svg);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return {setActive(selected) {
    active = selected;
    if (active) redraw(); else stop();
  }};
})();
