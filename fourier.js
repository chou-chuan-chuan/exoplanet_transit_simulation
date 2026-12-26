/* CY Aquarii: observed frequency spectra and empirical light-curve fits. */
(() => {
  const data = cyFourierData;
  const card = document.createElement('article');
  card.className = 'plot-card';
  card.id = 'fourierAnalysis';
  card.innerHTML = `
    <style>
      #fourierAnalysis {padding:clamp(16px,3vw,32px);margin-top:16px}
      #fourierAnalysis h2 {margin:0} #fourierAnalysis h3 {margin:.4em 0;font-size:1.1em}
      #fourierAnalysis p {max-width:86ch;margin:.6em 0}
      #fourierAnalysis .fx-controls {display:flex;flex-wrap:wrap;gap:12px 28px;margin:1em 0}
      #fourierAnalysis label {display:grid;gap:4px;color:var(--muted);font-size:.88em}
      #fourierAnalysis select {padding:5px 10px;max-width:100%;color:var(--text);background:var(--field);border:1px solid var(--border-strong)}
      #fourierAnalysis canvas {display:block;width:100%;height:230px;background:var(--field)}
      #fourierAnalysis .fx-info {color:var(--muted);font-size:.9em}
      #fourierAnalysis table {border-collapse:collapse;font-size:.88em;width:100%;max-width:760px}
      #fourierAnalysis th,#fourierAnalysis td {padding:.35em .55em;text-align:right;border-bottom:1px solid var(--border)}
      #fourierAnalysis th:first-child,#fourierAnalysis td:first-child {text-align:left}
      #fourierAnalysis details {margin:1.25em 0} #fourierAnalysis summary {cursor:pointer}
      #fourierAnalysis a {color:#94ded7}
      #fourierAnalysis .fx-controls {align-items:end}
      #fourierAnalysis .fx-controls [hidden] {display:none}
      #fxSummary {display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px;padding:14px 0 6px;margin:0;font-variant-numeric:tabular-nums}
      #fxSummary dt {font-size:.83em;color:var(--muted)}
      #fxSummary dd {margin:0;font-size:1.12em}
      #fourierAnalysis {scroll-margin-top:12px;min-width:0}
    </style>
    <h2>Fourier analysis</h2>
    <p>How many sine waves does it take to reproduce CY Aquarii’s steep rise to maximum light?</p>
    <div class="fx-controls">
      <label>Light curve<select id="fxBand"><option value="g">Lulin LOT · g′</option><option value="r">Lulin LOT · r′</option><option value="tess">TESS · Sector 56</option></select></label>
      <label>Fit components<select id="fxOrder"></select></label>
      <label id="fxRangeLabel">Time range<select id="fxRange"><option value="all">Full run</option><option value="peak">Peak only</option></select></label>
    </div>
    <canvas id="fxWave" role="img" aria-label="Observed magnitudes and selected Fourier reconstruction"></canvas>
    <div id="fxLot">
      <dl id="fxSummary" aria-live="polite"></dl>
      <p class="fx-info" id="fxClock"></p>
      <details class="equation-disclosure"><summary>Why eight harmonics?</summary>
        <p class="fx-info">At the fixed 87.895-minute period, we fit each band separately using inverse-variance weights. Eight harmonics give the lowest Bayesian information criterion (BIC) in both filters over orders 1–20.</p>
        <p class="fx-info">We also omit one of 24 consecutive phase bins at a time, predict the omitted points and repeat with four bin origins. The joint RMS of the prediction errors in units of the measurement uncertainties falls from 2.270 at K = 4 to 1.357 at K = 8. Other bin widths favour K = 8–10.</p>
        <p class="fx-info">Try <strong>Peak only</strong> and switch between four and eight harmonics. The four-harmonic fit rounds the steep rise, pushing the fitted maximum past the prediction. A local polynomial independently fits the same peak in minutes 70–86. A single event cannot establish a period change.</p>
      </details>
    </div>
    <p class="fx-info" id="fxFit" aria-live="polite"></p>
    <h3>TESS frequency spectrum</h3>
    <div class="fx-controls"><label>Frequency view<select id="fxStage"><option value="raw">Original · main frequency and harmonics</option><option value="residual">Residual after removing 15 terms</option><option value="zoom">Residual close-up · 19.75–20.11 cycles/day</option></select></label></div>
    <canvas id="fxSpectrum" role="img" aria-label="Fourier semi-amplitude in millimagnitudes versus cycles per day"></canvas>
    <p class="fx-info" id="fxExplain" aria-live="polite"></p>
    <details class="equation-disclosure"><summary>22 published frequencies and our TESS fit</summary>
      <table><thead><tr><th>Term</th><th>Cycles/day</th><th>Paper (mmag)</th><th>Refit (mmag)</th></tr></thead><tbody></tbody></table>
      <p class="fx-info">Semi-amplitudes are half the peak-to-peak variation of each sinusoid. The refit uses the published frequencies and estimates the amplitudes and phases from our copy of TESS-SPOC PDCSAP photometry.</p>
    </details>
    <p class="fx-info">Harmonics at 2f₀, 3f₀ and higher multiples describe the pulse shape. Identifying a radial overtone requires additional stellar constraints. The paper considers both a fundamental-mode and a first-overtone interpretation of f₀.</p>
    <p class="fx-info"><a href="https://arxiv.org/html/2504.14189v1#S2.SS1">Lian, Niu &amp; Xue (2025), Figures 1–2 and Table 1</a> · <a href="https://doi.org/10.17909/3gqn-pz22">TESS observations at MAST</a></p>`;
  document.getElementById('pulsePanel').append(card);
  const el = id => card.querySelector('#'+id);
  const band = el('fxBand'), order = el('fxOrder'), stage = el('fxStage');
  for (const [name,f,pub,refit] of data.terms) {
    const row = card.querySelector('tbody').insertRow();
    for (const value of [name, f, pub.toFixed(2), refit.toFixed(2)]) row.insertCell().textContent = value;
  }
  function options() {
    const isTess = band.value === 'tess';
    const counts = isTess ? [1,4,22] : Array.from({length:20},(_,i)=>i+1);
    const keep = !isTess && order.value && order.value !== '22' && !el('fxLot').hidden;
    const selected = keep ? order.value : isTess ? '22' : '8';
    el('fxLot').hidden = el('fxRangeLabel').hidden = isTess;
    order.replaceChildren(...counts.map(k => new Option(k===22 ? 'Full 22-frequency fit' : (k===1 ? 'Main frequency f₀' : 'First '+k+' harmonics'),String(k))));
    order.value = selected;
    drawWave();
  }
  // Axis ranges run from bottom to top. Reversed magnitude axes put bright points above faint ones.
  function axes(canvas, xRange, yRange, xTitle, yTitle, log=false, markerRows=0) {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const scale=window.devicePixelRatio || 1;
    canvas.width=Math.round(w*scale); canvas.height=Math.round(h*scale);
    const c=canvas.getContext('2d'); c.scale(scale,scale);
    const left=46, right=w-16, top=31+20*markerRows, bottom=h-43;
    const x=v=>left+(right-left)*(v-xRange[0])/(xRange[1]-xRange[0]);
    const y=v=>bottom+(top-bottom)*(v-yRange[0])/(yRange[1]-yRange[0]);
    c.font='16px '+getComputedStyle(canvas).fontFamily; c.fillStyle='#cdd6dd'; c.fillText(yTitle,8,16);
    const divisions=w<520?3:5;
    c.textAlign='center';
    for(let i=0;i<=divisions;i++) {
      const v=xRange[0]+(xRange[1]-xRange[0])*i/divisions;
      c.fillText(String(+v.toFixed(2)),x(v),bottom+18);
    }
    c.fillText(xTitle,(left+right)/2,h-4);
    c.textAlign='right';
    const ticks=log?[-2,-1,0,1,2]:Array.from({length:5},(_,i)=>yRange[0]+(yRange[1]-yRange[0])*i/4);
    for(const tick of ticks) {
      c.fillText(String(+(log?10**tick:tick).toFixed(2)),left-6,y(tick)+4);
      c.strokeStyle='#30373c'; c.beginPath(); c.moveTo(left,y(tick)); c.lineTo(right,y(tick)); c.stroke();
    }
    c.save(); c.beginPath(); c.rect(left,top,right-left,bottom-top); c.clip();
    return {c,x,y,top,bottom,left,right};
  }
  function line(g, points, colour, log=false) {
    const {c,x,y}=g;
    c.strokeStyle=colour; c.lineWidth=1.7; c.beginPath();
    points.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](x(a),y(log?Math.log10(Math.max(b,.001)):b)));
    c.stroke();
  }
  function drawLot() {
    const {lot,frequency,duration,predictedMinute,scores} = cyAquariiData;
    const ds=lot[band.value], fit=ds.fits[order.value], peak=el('fxRange').value==='peak';
    const bandColour=band.value==='g'?'#7ce4d2':'#ffa1ac';
    const centre=peak?predictedMinute:0;
    const range=peak?[-6,6]:[0,duration];
    const points=ds.points.map(([t,m])=>[t-centre,m]).filter(([x])=>x>=range[0] && x<=range[1]);
    const wave=Array.from({length:1001},(_,i)=>{
      const x=range[0]+(range[1]-range[0])*i/1000;
      return [x, lightCurves.fit(fit.coefficients,(x+centre)*frequency/1440)];
    });
    const values=[...wave,...points].map(p=>p[1]);
    const ymin=Math.min(...values), ymax=Math.max(...values);
    const pad=Math.max(.022,(ymax-ymin)*.10);
    const graph=axes(el('fxWave'),range,[ymax+pad,ymin-pad],peak?'Minutes from prediction':'Minutes since first exposure','Magnitude · brighter ↑');
    if(graph) {
      const {c,x,y,top,bottom}=graph;
      c.fillStyle='#b6bfc6';
      for(const [t,m] of points) {
        c.beginPath();c.arc(x(t),y(m),peak?2.8:2,0,2*Math.PI);c.fill();
      }
      c.strokeStyle='#e8edf1';c.setLineDash([4,4]);c.beginPath();c.moveTo(x(predictedMinute-centre),top);c.lineTo(x(predictedMinute-centre),bottom);c.stroke();c.setLineDash([]);
      line(graph,wave,bandColour);
      const m=lightCurves.fit(fit.coefficients,fit.peakMinute*frequency/1440);
      c.beginPath();c.arc(x(fit.peakMinute-centre),y(m),4.3,0,2*Math.PI);
      c.fillStyle='#14191e';c.fill();c.strokeStyle=bandColour;c.lineWidth=2;c.stroke();
      c.restore();
    }
    const [bic,cv]=scores[order.value];
    const signed=v=>(v>0?'+':'')+v.toFixed(1).replace('-','−')+' s';
    const items=[['Amplitude',fit.amplitude.toFixed(3)+' mag'],['Residual RMS',fit.rms.toFixed(1)+' mmag'],
      ['Peak O − C',signed(fit.offset)],['Joint ΔBIC',bic.toFixed(1)],['Joint CV RMS',cv.toFixed(3)+' σ']];
    el('fxSummary').innerHTML=items.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
    el('fxClock').textContent='The open circle marks the fitted maximum. The dashed line marks the full ephemeris prediction at 13:20:42 UTC. Negative O − C means early. The local quartic gives '+signed(ds.quartic).replace(' ','\u00a0')+'\u00a0in\u00a0'+band.value+'′.';
    el('fxFit').textContent=points.length+' of '+ds.points.length+' LOT measurements shown · 16 October 2026 · '+ds.points.length+' points in the weighted fit. Joint scores combine both filters at the selected order.';
  }
  function drawWave() {
    if(band.value!=='tess') return drawLot();
    const ds=data.tess, fit=ds[order.value];
    const values=[...ds.points,...fit.line].map(p=>p[1]);
    const g=axes(el('fxWave'),[fit.line[0][0],fit.line.at(-1)[0]],[Math.ceil(Math.max(...values)*10)/10,Math.floor(Math.min(...values)*10)/10],'Days since BTJD '+data.start,'Relative magnitude · brighter ↑');
    const colour='#8fd1fb';
    if(g) {
      g.c.fillStyle='#9caab3';
      for(const [a,b] of ds.points) {g.c.beginPath();g.c.arc(g.x(a),g.y(b),2,0,2*Math.PI);g.c.fill();}
      line(g,fit.line,colour);
      g.c.restore();
    }
    const scope='First 0.5 d shown. All '+ds.count.toLocaleString()+' good cadences over '+ds.span+' d enter the fit.';
    el('fxFit').textContent='Points = observations · Line = weighted fit · Residual RMS = '+fit.rms.toFixed(1)+' mmag. '+scope;
  }
  function drawSpectrum() {
    const view=stage.value, raw=view==='raw', zoom=view==='zoom', points=data.spectra[view];
    const xr=raw?[0,215]:zoom?[19.75,20.11]:[0,120];
    const yr=raw?[-2,2.5]:[0,Math.ceil(10*Math.max(...points.map(v=>v[1])))/10*1.1];
    const g=axes(el('fxSpectrum'),xr,yr,'Frequency (cycles/day)','Semi-amplitude (mmag)'+(raw?' · log scale':''),raw,2);
    if(g) {
      line(g,points,'#99ded0',raw);
      const ids=raw?[0,1,2,3]:zoom?[18,17]:[15,16];
      const markers=ids.map(id=>({name:data.terms[id][0],px:g.x(data.terms[id][1])})).sort((a,b)=>a.px-b.px);
      g.c.setLineDash([2,5]); g.c.strokeStyle='#ab8860'; g.c.lineWidth=1;
      for(const {px} of markers) {
        g.c.beginPath(); g.c.moveTo(px,g.top); g.c.lineTo(px,g.bottom); g.c.stroke();
      }
      g.c.restore();
      g.c.fillStyle='#ffd69c'; g.c.textAlign='center';
      const rowEnd=[-Infinity,-Infinity];
      for(const {name,px} of markers) {
        const half=g.c.measureText(name).width/2;
        const row=px-half>rowEnd[0]+8 ? 0 : 1;
        rowEnd[row]=px+half;
        g.c.fillText(name,px,g.top-10-row*20);
      }
    }
    el('fxExplain').textContent=raw?'The dominant peak is f₀ = 16.383116 cycles/day (87.895 min). Peaks at integer multiples sharpen the rise to maximum. Lines mark published frequencies.':(zoom?'The markers show the published f₄ and f₃ at 19.946 and 19.994 cycles/day. Their separation is comparable to the resolution of one sector.':'Subtracting f₀ through 13f₀ plus f₁ and f₂ reveals much weaker variations. Select the close-up to inspect the pair near 20 cycles/day.')+' This is our weighted sinusoid scan of Sector 56; the paper used Period04 and a significance threshold of S/N > 5.6.';
  }
  band.addEventListener('change',options);order.addEventListener('change',drawWave);stage.addEventListener('change',drawSpectrum);
  el('fxRange').addEventListener('change',drawWave);
  document.getElementById('cyExplore').addEventListener('click',e=>{
    e.preventDefault();
    card.scrollIntoView();
    band.focus({preventScroll:true});
  });
  options();drawSpectrum();
  document.fonts.load('16px "QuanFangwei Supplement Web"').then(()=>{drawWave();drawSpectrum();});
  new ResizeObserver(()=>{drawWave();drawSpectrum();}).observe(el('fxWave'));
})();
