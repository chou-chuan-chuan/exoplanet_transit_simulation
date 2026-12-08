'use strict';

// The reconstruction is sampled from the same cycle used by the photosphere and both LOT bands.
function createStructureView(cycle, seek) {
  const paper = {"colours":[["0.00","0.061","0.988","8608"],["0.05","0.073","1.023","8385"],["0.10","0.091","1.018","8161"],["0.15","0.117","0.968","7920"],["0.20","0.136","0.908","7770"],["0.25","0.167","0.848","7462"],["0.30","0.171","0.798","7507"],["0.35","0.176","0.768","7505"],["0.40","0.186","0.748","7428"],["0.45","0.201","0.740","7273"],["0.50","0.201","0.728","7295"],["0.55","0.211","0.723","7191"],["0.60","0.209","0.720","7219"],["0.65","0.209","0.710","7237"],["0.70","0.199","0.701","7367"],["0.75","0.196","0.688","7424"],["0.80","0.186","0.683","7544"],["0.85","0.166","0.693","7744"],["0.90","0.131","0.798","7990"],["0.95","0.071","0.918","8596"]],"velocities":[["0.242","-63.8"],["0.304","-47.5"],["0.363","-43.6"],["0.423","-35.3"],["0.483","-28.8"],["0.543","-26.9"],["0.603","-18.1"],["0.662","-6.4"],["0.801","-15.9"],["0.861","-37.3"],["0.921","-59.5"],["0.980","-67.9"],["0.040","-74.7"],["0.100","-67.2"],["0.160","-65.0"],["0.220","-55.5"],["0.334","-47.0"],["0.393","-40.3"],["0.452","-26.3"],["0.511","-27.6"],["0.571","-15.5"],["0.631","-6.5"],["0.691","-2.6"],["0.860","-30.6"],["0.919","-54.8"],["0.978","-67.5"],["0.038","-69.0"],["0.097","-64.9"],["0.157","-59.6"],["0.283","-54.3"],["0.342","-45.6"],["0.402","-37.5"],["0.461","-30.0"],["0.521","-28.1"],["0.581","-18.4"],["0.694","-8.5"],["0.754","-16.3"],["0.814","-23.5"],["0.874","-35.6"]],"fit":[-69.442331,-69.577801,-69.703679,-69.820081,-69.927131,-70.024955,-70.113687,-70.193465,-70.26443,-70.32673,-70.380517,-70.425945,-70.463173,-70.492366,-70.513688,-70.527309,-70.533402,-70.532142,-70.523707,-70.508275,-70.48603,-70.457154,-70.421833,-70.380253,-70.332603,-70.279069,-70.219843,-70.155112,-70.085067,-70.009898,-69.929793,-69.844941,-69.755531,-69.66175,-69.563783,-69.461816,-69.356031,-69.246611,-69.133734,-69.017578,-68.898318,-68.776126,-68.651173,-68.523625,-68.393646,-68.261397,-68.127036,-67.990717,-67.85259,-67.712802,-67.571495,-67.428809,-67.284879,-67.139834,-66.993801,-66.846903,-66.699255,-66.550972,-66.402161,-66.252926,-66.103364,-65.953571,-65.803635,-65.65364,-65.503666,-65.353785,-65.204069,-65.05458,-64.905379,-64.756519,-64.608051,-64.460018,-64.31246,-64.165412,-64.018904,-63.87296,-63.727602,-63.582845,-63.4387,-63.295174,-63.15227,-63.009984,-62.868311,-62.72724,-62.586757,-62.446843,-62.307475,-62.168628,-62.030273,-61.892374,-61.754897,-61.617802,-61.481045,-61.344582,-61.208362,-61.072337,-60.93645,-60.800648,-60.664871,-60.529059,-60.39315,-60.25708,-60.120784,-59.984196,-59.847246,-59.709867,-59.571987,-59.433536,-59.294444,-59.154637,-59.014044,-58.872593,-58.730212,-58.586829,-58.442373,-58.296772,-58.149955,-58.001855,-57.852402,-57.701528,-57.549168,-57.395256,-57.23973,-57.082528,-56.92359,-56.762858,-56.600276,-56.435791,-56.269351,-56.100907,-55.930411,-55.75782,-55.583093,-55.40619,-55.227075,-55.045716,-54.862082,-54.676145,-54.487882,-54.297271,-54.104295,-53.908939,-53.711192,-53.511044,-53.308492,-53.103533,-52.89617,-52.686407,-52.474253,-52.259719,-52.04282,-51.823574,-51.602003,-51.378131,-51.151987,-50.923601,-50.693007,-50.460243,-50.225348,-49.988366,-49.749342,-49.508326,-49.265368,-49.020522,-48.773846,-48.525398,-48.275239,-48.023433,-47.770045,-47.515144,-47.2588,-47.001083,-46.742066,-46.481826,-46.220437,-45.957979,-45.694528,-45.430165,-45.164972,-44.899029,-44.632419,-44.365224,-44.097529,-43.829415,-43.560968,-43.29227,-43.023406,-42.754458,-42.485508,-42.21664,-41.947934,-41.679472,-41.411332,-41.143594,-40.876335,-40.609631,-40.343556,-40.078183,-39.813583,-39.549826,-39.286979,-39.025107,-38.764273,-38.504538,-38.245961,-37.988597,-37.7325,-37.477719,-37.224304,-36.972299,-36.721747,-36.472685,-36.225151,-35.979178,-35.734795,-35.492029,-35.250903,-35.011438,-34.773649,-34.537552,-34.303155,-34.070465,-33.839485,-33.610216,-33.382653,-33.156791,-32.932618,-32.710121,-32.489283,-32.270083,-32.052499,-31.836503,-31.622066,-31.409155,-31.197734,-30.987763,-30.779201,-30.572003,-30.366123,-30.161509,-29.95811,-29.75587,-29.554733,-29.354638,-29.155524,-28.957327,-28.759983,-28.563423,-28.367579,-28.172381,-27.977757,-27.783634,-27.589939,-27.396597,-27.203532,-27.010669,-26.817932,-26.625243,-26.432526,-26.239705,-26.046703,-25.853444,-25.659853,-25.465855,-25.271377,-25.076345,-24.880689,-24.684339,-24.487226,-24.289284,-24.090449,-23.890656,-23.689848,-23.487965,-23.284952,-23.080758,-22.875332,-22.668628,-22.460602,-22.251216,-22.040431,-21.828216,-21.614542,-21.399383,-21.182718,-20.964531,-20.744808,-20.523542,-20.300729,-20.07637,-19.85047,-19.62304,-19.394095,-19.163654,-18.931745,-18.698396,-18.463644,-18.227528,-17.990095,-17.751397,-17.51149,-17.270435,-17.028301,-16.785159,-16.541089,-16.296173,-16.0505,-15.804165,-15.557268,-15.309912,-15.062209,-14.814273,-14.566225,-14.318191,-14.070302,-13.822692,-13.575502,-13.328877,-13.082968,-12.837929,-12.593917,-12.351097,-12.109636,-11.869705,-11.63148,-11.395139,-11.160865,-10.928844,-10.699265,-10.472321,-10.248208,-10.027123,-9.809267,-9.594844,-9.384057,-9.177115,-8.974226,-8.775601,-8.581451,-8.391989,-8.207429,-8.027986,-7.853873,-7.685306,-7.5225,-7.365669,-7.215027,-7.070788,-6.933164,-6.802365,-6.678602,-6.562082,-6.453011,-6.351593,-6.258028,-6.172515,-6.095249,-6.026423,-5.966226,-5.914842,-5.872452,-5.839235,-5.815363,-5.801003,-5.79632,-5.801472,-5.816611,-5.841886,-5.877439,-5.923405,-5.979915,-6.047094,-6.125058,-6.213919,-6.31378,-6.424739,-6.546887,-6.680305,-6.825071,-6.981251,-7.148907,-7.328091,-7.518848,-7.721214,-7.935218,-8.160881,-8.398216,-8.647225,-8.907905,-9.180242,-9.464216,-9.759796,-10.066943,-10.385611,-10.715744,-11.057277,-11.410137,-11.774243,-12.149504,-12.535822,-12.93309,-13.341191,-13.760003,-14.189392,-14.629218,-15.079332,-15.539577,-16.009789,-16.489795,-16.979415,-17.47846,-17.986736,-18.504039,-19.03016,-19.564883,-20.107982,-20.659229,-21.218386,-21.785211,-22.359454,-22.94086,-23.529169,-24.124114,-24.725425,-25.332825,-25.946033,-26.564764,-27.188727,-27.81763,-28.451173,-29.089057,-29.730977,-30.376625,-31.025692,-31.677865,-32.332829,-32.990267,-33.649862,-34.311293,-34.974241,-35.638383,-36.303398,-36.968963,-37.634757,-38.300457,-38.965743,-39.630294,-40.293791,-40.955917,-41.616355,-42.274792,-42.930915,-43.584417,-44.234991,-44.882333,-45.526144,-46.166128,-46.801992,-47.433447,-48.06021,-48.682001,-49.298546,-49.909575,-50.514823,-51.114032,-51.706948,-52.293323,-52.872917,-53.445494,-54.010825,-54.568688,-55.118868,-55.661156,-56.195351,-56.721258,-57.23869,-57.747468,-58.24742,-58.738382,-59.220197,-59.692717,-60.1558,-60.609316,-61.053138,-61.48715,-61.911245,-62.325323,-62.729291,-63.123067,-63.506575,-63.879749,-64.24253,-64.594867,-64.93672,-65.268054,-65.588843,-65.899071,-66.198727,-66.487811,-66.766329,-67.034295,-67.291731,-67.538668,-67.775142,-68.001199,-68.21689,-68.422274,-68.617418,-68.802396,-68.977286,-69.142176,-69.297158]};
  const card = document.createElement('section');
  card.id = 'cyStructure';
  card.className = 'plot-card';
  card.innerHTML = `
    <style>
      #cyStructure {margin-top:1rem;padding:clamp(14px,2.2vw,30px)}
      #cyStructure h2,#cyStructure h3,#cyStructure p {margin:.3em 0}
      #cyStructure .structure-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2rem;margin:.8rem 0}
      #cyStructure svg {display:block;width:100%;height:190px;background:var(--field)}
      #cyStructure svg text {font:16px var(--font-ui);fill:var(--muted)}
      #cyStructure .readout {font-size:1.1rem;color:var(--text)}
      #cyStructure .annotation {font-size:.90rem;color:var(--muted);max-width:76ch}
      #cyStructure .structure-controls {display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1rem;margin:.8rem 0}
      #cyStructure details {margin:.85em 0}
      #cyStructure .table-scroll {max-height:18rem;overflow:auto}
      #cyStructure table {border-collapse:collapse;font-variant-numeric:tabular-nums}
      #cyStructure th,#cyStructure td {padding:.2em .7em;text-align:right;border-bottom:1px solid var(--border)}
      #cyStructure a {color:#a8d6ff}
      @media(max-width:740px){#cyStructure .structure-grid {grid-template-columns:minmax(0,1fr)}}
    </style>
    <h2>Temperature and radius through the pulse</h2>
    <div class="structure-controls">
      <label class="pulse-slider">Pulsation phase <input id="structurePhase" type="range" min="0" max="1" step=".0001" value="0"><output id="structureValue" for="structurePhase"></output></label>
      <button id="structureHot" class="secondary-button" type="button">Maximum temperature</button>
      <button id="structureLarge" class="secondary-button" type="button">Maximum radius</button>
    </div>
    <div class="structure-grid">
      <div><h3>Photometric temperature</h3><p class="readout" id="structureT"></p>
        <svg id="structureTempPlot" role="img" aria-label="Reconstructed temperature and 20 temperature estimates from published colours"></svg>
        <p class="annotation">Each dot is a temperature inferred from one pair of published colours. The curve interpolates those estimates across phase.</p></div>
      <div><h3>Photospheric radius</h3><p class="readout" id="structureR"></p>
        <svg id="structureRadiusPlot" role="img" aria-label="Reconstructed radius in solar radii from the published radial velocities"></svg>
        <p class="annotation">Integrating the fitted expansion velocity gives the change in radius. The adopted mean sets the vertical scale at 1.60 R☉.</p></div>
    </div>
    <p id="structureLag"></p>
    <p class="annotation">Both curves use the animation’s maximum-light phase convention. The historical observations come from different epochs; their relative timing depends on this alignment.</p>
    <details class="equation-disclosure"><summary>Published colours and reconstructed temperatures · 20 phases</summary>
      <p>McNamara et al. (1996), Table 5 supplies the dereddened Strömgren indices. We interpolate in the digitized atmosphere grid in Fig. 3 and join the estimates with a periodic, shape-preserving cubic interpolation.</p>
      <p><a href="https://adsabs.harvard.edu/pdf/1996PASP..108.1098M#page=6">Original Table 5 and Fig. 3</a> · <a id="coloursCSV">Download published inputs (CSV)</a></p>
      <div class="table-scroll"><table id="structureColours"><thead><tr><th>Phase</th><th>(b−y)₀</th><th>(c₁)₀</th><th>Derived T (K)</th></tr></thead><tbody></tbody></table></div></details>
    <details class="equation-disclosure"><summary>Published radial velocities and fitted curve · 39 measurements</summary>
      <p>Fernley et al. (1987), Table 3 gives heliocentric radial velocities. Our three-harmonic fit removes the mean velocity γ before integration. We use dR/dt = −1.33 (vᵣ − γ), with a period of 0.061038328 d.</p>
      <p><a href="https://academic.oup.com/mnras/article/225/2/451/2896097">Original Table 3</a> · <a id="velocitiesCSV">Download published inputs (CSV)</a></p>
      <svg id="structureVelocityPlot" role="img" aria-label="Published radial velocities and their three-harmonic fit"></svg>
      <div class="table-scroll"><table id="structureVelocities"><thead><tr><th>Phase</th><th>Heliocentric velocity (km/s)</th></tr></thead><tbody></tbody></table></div></details>`;
  document.querySelector('#pulsePanel .pulse-caption').after(card);
  const get=id=>card.querySelector('#'+id);
  function sourceTable(table,download,rows,header,nColumns,file) {
    const body=get(table).tBodies[0];
    for (const values of rows) {
      const row=body.insertRow();
      for (const value of values) row.insertCell().textContent=value;
    }
    const csv=[header,...rows.map(row=>row.slice(0,nColumns).join(','))].join('\r\n')+'\r\n';
    const link=get(download);
    link.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
    link.download=file;
  }
  sourceTable('structureColours','coloursCSV',paper.colours,'phase,by0,c10',3,'McNamara1996_Table5_colours.csv');
  sourceTable('structureVelocities','velocitiesCSV',paper.velocities,'phase,rv_km_s',2,'Fernley1987_Table3_velocities.csv');
  function peak(index) {
    return cycle.reduce((best,row,i)=>row[index]>cycle[best][index]?i:best,0)/cycle.length;
  }
  const hot=peak(0), large=peak(1), lag=(large-hot+1)%1;
  get('structureLag').textContent='In this reconstruction, maximum radius follows maximum temperature by '+lag.toFixed(2)+' cycles (about '+(lag*1440/cyAquariiData.frequency).toFixed(1)+' min).';
  get('structureHot').onclick=()=>seek(hot);
  get('structureLarge').onclick=()=>seek(large);
  get('structurePhase').oninput=e=>seek(e.target.valueAsNumber);
  const variables=[
    {id:'structureTempPlot',unit:'K',ticks:[7200,7600,8000,8400,8800],range:[7100,8800],colour:'#f1b369',values:cycle.map(row=>row[0]),points:paper.colours.map(row=>[+row[0],+row[3]])},
    {id:'structureRadiusPlot',unit:'R☉',ticks:[1.55,1.58,1.61,1.64],range:[1.54,1.65],colour:'#9fbaf8',values:cycle.map(row=>row[1])},
    {id:'structureVelocityPlot',unit:'km/s',ticks:[-75,-50,-25,0],range:[-83,5],colour:'#a6ccbf',values:paper.fit,points:paper.velocities.map(row=>row.map(Number))}
  ];
  let phase=0;
  function node(svg,tag,attrs,txt) {
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    if(txt!==undefined) el.textContent=txt;
    svg.append(el);
    return el;
  }
  function updateMarker(v,p,value) {
    if(!v.marker) return;
    const xx=v.x(p);
    v.cursor.setAttribute('x1',xx);v.cursor.setAttribute('x2',xx);
    v.marker.setAttribute('cx',xx);v.marker.setAttribute('cy',v.y(value));
  }
  function interpolate(values,p) {
    const pos=(p%1)*values.length,i=Math.floor(pos),ratio=pos-i;
    return values[i]*(1-ratio)+values[(i+1)%values.length]*ratio;
  }
  function redraw(v) {
    const svg=get(v.id),w=svg.clientWidth,h=svg.clientHeight;
    if(!w || !h) return;
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.replaceChildren();
    const left=47,right=w-19,top=23,bottom=h-43;
    const x=p=>left+p*(right-left),y=val=>bottom-(val-v.range[0])/(v.range[1]-v.range[0])*(bottom-top);
    node(svg,'text',{x:8,y:16},v.unit);
    for(const val of v.ticks) {
      node(svg,'text',{x:left-8,y:y(val)+4,'text-anchor':'end'},String(val));
      node(svg,'line',{x1:left,x2:right,y1:y(val),y2:y(val),stroke:'#31373c'});
    }
    for(const p of [0,.25,.5,.75,1]) node(svg,'text',{x:x(p),y:bottom+18,'text-anchor':'middle'},String(p));
    node(svg,'text',{x:(left+right)/2,y:h-3,'text-anchor':'middle'},'Pulsation phase');
    const path=[];
    for(let i=0;i<=v.values.length;i++) path.push((i?'L':'M')+x(i/v.values.length).toFixed(2)+' '+y(v.values[i%v.values.length]).toFixed(2));
    node(svg,'path',{d:path.join(' '),fill:'none',stroke:v.colour,'stroke-width':2});
    for(const [p,val] of v.points||[]) node(svg,'circle',{cx:x(p),cy:y(val),r:3,fill:v.colour});
    v.x=x;v.y=y;
    v.cursor=node(svg,'line',{y1:top,y2:bottom,stroke:'#b5bbc2','stroke-dasharray':'3 5'});
    v.marker=node(svg,'circle',{r:4.7,fill:v.colour,stroke:'#fff','stroke-width':1.5});
    updateMarker(v,phase,interpolate(v.values,phase));
  }
  for(const v of variables) new ResizeObserver(()=>redraw(v)).observe(get(v.id));
  return function update(p,temp,radius) {
    phase=p;
    get('structurePhase').value=p; get('structureValue').value=p.toFixed(4);
    get('structureT').textContent=Math.round(temp).toLocaleString('en-US')+' K';
    get('structureR').textContent=radius.toFixed(3)+' R☉';
    updateMarker(variables[0],p,temp); updateMarker(variables[1],p,radius);
    updateMarker(variables[2],p,interpolate(paper.fit,p));
  };
}
