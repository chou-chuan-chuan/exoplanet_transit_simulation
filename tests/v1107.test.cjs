const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const model = require('../contact-model.js');
const data = runInNewContext(readFileSync(join(__dirname,'../assets/v1107-cas/lot.js'),'utf8')+'\nlotCas');

test('LOT coverage, quality flags and local eclipse reference', () => {
  assert.equal(data.observations[0].length,283);
  assert.equal(data.observations[1].length,282);
  assert.ok(Math.abs(data.epoch-2461344.12804)<.000005);
  const points = data.observations.flat();
  assert.equal(points.filter(p=>p[3]>=30000).length,2);
  assert.ok(points.every(([phase,flux,error,peak]) => phase>-.125 && phase<.5 && flux>0 && error>0 && peak<55000));
  const phases = points.map(p=>p[0]);
  const minutes = (Math.max(...phases)-Math.min(...phases))*model.period*1440;
  assert.equal(minutes.toFixed(1),'200.1');
  for (const band of data.observations) {
    const reference = band.filter(p=>p[0]>=.22 && p[0]<=.28);
    assert.ok(Math.abs(reference.reduce((sum,p)=>sum+p[1],0)/reference.length-1)<1e-7);
  }
});

test('shared surface matches the Roche potential and stays inside the frame', () => {
  const {vertices} = model.mesh();
  for (const [x,y,z] of vertices) {
    const u=x+model.barycentre;
    const omega=1/Math.hypot(u,y,z)+model.q/Math.hypot(u-1,y,z)
      +.5*(1+model.q)*(u*u+y*y)-model.q*u;
    assert.ok(Math.abs(omega-model.level)<1e-7);
    assert.ok(Math.hypot(x,y,z)*.47<.5);
  }
});

test('projected flux and packaged model agree through both conjunctions', () => {
  const project = model.camera(model.mesh(),400);
  const quadrature = model.flux(project(.25));
  for (const k of [0,25,100,200,300,400]) {
    const flux = model.flux(project(k/400));
    data.curves.forEach((series,j) => {
      assert.ok(Math.abs(flux[j]/quadrature[j] - series[k%400]/series[100]) < .006);
      assert.ok(series[0]<series[200] && series[200]<series[100]);
    });
  }
});
