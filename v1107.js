'use strict';

const v1107Cas = (() => {
  const $ = id => document.getElementById(id);
  const plot = $('casPlot');
  const slider = $('casPhase');
  const colours = ['#7ce4d2', '#ffa1ac'];
  const {curves, observations} = lotCas;
  const first = Math.min(...observations.map(band => band[0][0]));
  const last = Math.max(...observations.map(band => band.at(-1)[0]));
  let active = false, phase = .25, frame = null;
  let sky, top, chart;

  function createView(canvas, inclination) {
    const size = 400;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(size,size);
    const project = ContactModel.camera(surface, size);
    const palette = [[255,190,123],[184,216,255]];
    return angle => {
      const {owner,mu} = project(angle, inclination);
      const pixels = image.data;
      for (let i=0; i<owner.length; i++) {
        const component = owner[i];
        if (component < 0) { pixels[4*i+3] = 0; continue; }
        const rgb = palette[component], shade = .35+.65*mu[i];
        pixels[4*i] = rgb[0]*shade;
        pixels[4*i+1] = rgb[1]*shade;
        pixels[4*i+2] = rgb[2]*shade;
        pixels[4*i+3] = 255;
      }
      ctx.putImageData(image,0,0);
      if (inclination === 0) {
        ctx.strokeStyle = '#8294a9';
        ctx.setLineDash([6,6]);
        for (const r of [ContactModel.barycentre,1-ContactModel.barycentre]) {
          ctx.beginPath();
          ctx.arc(size/2,size/2,size*.47*r,0,Math.PI*2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.strokeStyle = '#343638';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(190,200); ctx.lineTo(210,200);
        ctx.moveTo(200,190); ctx.lineTo(200,210);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
    };
  }

  function predicted(band, at) {
    const samples = curves[band];
    const index = ((at+Number($('casFront').value)+1)%1)*samples.length;
    const i = Math.floor(index);
    return samples[i]+(index-i)*(samples[(i+1)%samples.length]-samples[i]);
  }

  function shape(tag, attrs, label = '') {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    if (label) el.textContent = label;
    plot.append(el);
    return el;
  }

  function compareMinimum(show) {
    const table = $('casComparison');
    table.hidden = !show;
    if (!show) return;
    const body = table.tBodies[0];
    body.replaceChildren();
    observations.forEach((band, j) => {
      const near = band.filter(([ph]) => Math.abs(ph) <= .01);
      const measured = near.reduce((sum, [,flux]) => sum + flux, 0) / near.length;
      const model = near.reduce((sum, [ph]) => sum + predicted(j, ph), 0) / near.length;
      const difference = measured - model;
      const row = body.insertRow();
      const header = document.createElement('th');
      header.scope = 'row';
      header.textContent = j === 0 ? 'V' : 'R';
      header.className = j === 0 ? 'g-band' : 'r-band';
      row.append(header);
      row.insertCell().textContent = measured.toFixed(3);
      row.insertCell().textContent = model.toFixed(3);
      row.insertCell().textContent = (difference > 0 ? '+' : '') + difference.toFixed(3);
    });
  }

  function drawChart() {
    if (!active) return;
    const w = plot.clientWidth, h = plot.clientHeight;
    const left = 43, right = w-15, bottom = h-45;
    const zoom = $('casZoom').checked;
    const lo = zoom ? first : -.125, hi = zoom ? last : .875;
    const x = p => left+(right-left)*(p-lo)/(hi-lo);
    const y = f => 34+(bottom-34)*(1.055-f)/.555;
    plot.replaceChildren();
    plot.setAttribute('viewBox', '0 0 '+w+' '+h);
    shape('rect', {x:x(first),y:34,width:x(last)-x(first),height:bottom-34,fill:'#192631'});
    shape('text',{x:10,y:20},'Relative flux');
    shape('text',{x:right,y:20,'text-anchor':'end'},'LOT coverage · 51%');
    for (let i=5; i<=10; i++) {
      const pos = y(i/10);
      shape('line',{x1:left,x2:right,y1:pos,y2:pos,stroke:'#343b44'});
      shape('text',{x:left-8,y:pos+4,'text-anchor':'end'},(i/10).toFixed(1));
    }
    const ticks = zoom ? [0,.1,.2,.3,.4] : [0,.25,.5,.75];
    for (const tick of ticks) {
      shape('text',{x:x(tick),y:bottom+18,'text-anchor':'middle'},tick.toFixed(2));
    }
    shape('text',{x:(left+right)/2,y:h-6,'text-anchor':'middle'},'Phase from LOT minimum');
    const show = $('casObservations').checked;
    compareMinimum(show);
    document.querySelectorAll('.cas-point').forEach(key => { key.hidden = !show; });
    for (const [j,colour] of colours.entries()) {
      if (show) {
        for (const [ph,flux,,peak] of observations[j]) {
          const flagged = peak >= 30000;
          shape('circle',{cx:x(ph),cy:y(flux),r:flagged?3:2,fill:flagged?'none':colour,
            stroke:flagged?colour:'none',opacity:flagged?1:.64});
        }
      }
      const points = Array.from({length:801},(_,k)=>{
        const p = lo+(hi-lo)*k/800;
        return x(p)+','+y(predicted(j,p));
      });
      shape('polyline',{points:points.join(' '),stroke:colour,'stroke-width':2.2,fill:'none'});
    }
    const guide = shape('line',{y1:34,y2:bottom,stroke:'#f4f7fb','stroke-dasharray':'4 4'});
    const dots = colours.map(fill => shape('circle',{fill,r:4,stroke:'white'}));
    chart = {x,y,guide,dots};
    render();
  }

  function render() {
    const angle = phase+Number($('casFront').value);
    sky(angle);
    top(angle);
    slider.value = phase;
    $('casValue').value = phase.toFixed(4);
    const px = chart.x(phase);
    chart.guide.setAttribute('x1',px);
    chart.guide.setAttribute('x2',px);
    const flux = chart.dots.map((dot,j) => {
      const f = predicted(j,phase);
      dot.setAttribute('cx',px);
      dot.setAttribute('cy',chart.y(f));
      return f.toFixed(3);
    });
    const time = (phase*ContactModel.period*1440).toFixed(1);
    $('casReadout').textContent = 'Model V '+flux[0]+' · R '+flux[1]+'  |  '+time+' min from minimum';
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    $('casPlay').textContent = 'Play animation';
  }
  function seek(value) { stop(); phase = value; render(); }
  $('casPlay').onclick = () => {
    if (frame !== null) { stop(); return; }
    const startPhase = phase, lo = +slider.min, span = +slider.max-lo;
    let start;
    $('casPlay').textContent = 'Pause animation';
    function tick(now) {
      if (start === undefined) start = now;
      phase = lo + (startPhase-lo+(now-start)/18000)%span;
      render();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  };
  slider.oninput = () => seek(slider.valueAsNumber);
  $('casMin').onclick = () => seek(0);
  $('casSide').onclick = () => seek(.25);
  $('casObservations').onchange = drawChart;
  $('casFront').onchange = drawChart;
  $('casZoom').onchange = () => {
    stop();
    slider.min = $('casZoom').checked ? first : -.125;
    slider.max = $('casZoom').checked ? last : .875;
    if (phase < +slider.min || phase > +slider.max) phase = 0;
    drawChart();
  };
  new ResizeObserver(drawChart).observe(plot);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  let surface;
  return {setActive(selected) {
    active = selected;
    if (!active) { stop(); return; }
    if (!surface) {
      surface = ContactModel.mesh();
      sky = createView($('casSky'),ContactModel.inclination);
      top = createView($('casTop'),0);
    }
    drawChart();
  }};
})();
