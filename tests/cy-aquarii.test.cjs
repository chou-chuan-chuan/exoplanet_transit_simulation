const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const data = runInNewContext(readFileSync(join(__dirname, '../assets/cy-aquarii/cycle.js'), 'utf8') + '\ncyAquariiData');
const {cycle, observations, fitted} = data;

test('published-input cycle retains the photometric amplitudes and delayed radius maximum', () => {
  assert.equal(cycle.length, 2000);
  assert.equal((1440/data.frequency).toFixed(2), '87.90');
  const amps = [2, 3].map(i => {
    const mags = cycle.map(row => row[i]);
    return Math.max(...mags) - Math.min(...mags);
  });
  assert.deepEqual(amps.map(a => a.toFixed(3)), ['0.763', '0.566']);
  assert.equal((amps[0]-amps[1]).toFixed(3), '0.197');
  const radius = cycle.map(row => row[1]);
  assert.ok(Math.abs(radius.reduce((a,b) => a+b, 0)/radius.length - data.meanRadius) < 1e-7);
  const max = radius.indexOf(Math.max(...radius));
  assert.equal(max/cycle.length, 0.3845);
  for (const i of [2,3]) {
    const mag = cycle.map(row => row[i]);
    const peak = mag.indexOf(Math.min(...mag));
    assert.ok(peak/cycle.length < 0.01 && mag[max] > mag[peak]);
    assert.ok(radius[max] > radius[peak] && cycle[max][0] < cycle[peak][0]);
  }
});

test('LOT quality cut and cadence-matched eight-harmonic amplitudes', () => {
  assert.equal(observations.g.length, 272);
  assert.equal(observations.r.length, 270);
  for (const series of Object.values(observations)) {
    assert.ok(series.every(([phase, mag]) => phase >= 0 && phase < 1 && Number.isFinite(mag)));
  }
  assert.equal((fitted.g[0]-fitted.r[0]).toFixed(3), '0.226');
  assert.equal((fitted.g[1]-fitted.r[1]).toFixed(3), '0.202');
});

test('LOT orders 1–20 recover the published report fits and full-model offsets',()=>{
  for(const [b,rms,early,late] of [['g',20.6,-79,45],['r',12.3,-75,48]]) {
    const {fits,points}=data.lot[b];
    assert.equal(points.length,observations[b].length);
    assert.equal(Object.keys(fits).length,20);
    for(const [order,{coefficients}] of Object.entries(fits)) {
      assert.equal(coefficients.length,2*order+1);
      assert.ok(coefficients.every(Number.isFinite));
    }
    assert.equal(Number(fits[8].rms.toFixed(1)),rms);
    assert.equal(Math.round(fits[8].offset),early);
    assert.equal(Math.round(fits[4].offset),late);
    assert.ok(Math.abs(fits[8].offset-data.lot[b].quartic)<13);
  }
  for(const index of [0,1]){
    const ranked=Object.entries(data.scores).sort((a,b)=>a[1][index]-b[1][index]);
    assert.equal(ranked[0][0],'8');
  }
});
