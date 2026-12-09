const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const {frequency, startJD, peakMinute, coefficients, samples} = runInNewContext(
  readFileSync(join(__dirname, '../assets/bl-cam/lot.js'), 'utf8') + '\nblCamData'
);

test('BL Cam retained V exposures and comparison scatter', () => {
  assert.equal(samples.length, 196);
  assert.equal(samples.at(-1)[0].toFixed(1), '114.5');
  assert.ok(samples.every(([t], i) => !i || t > samples[i-1][0]));
  const scatter = Math.sqrt(samples.reduce((sum, row) => sum + row[2]**2, 0)/samples.length);
  assert.equal(scatter.toFixed(4), '0.0052');
});

test('BL Cam harmonic fit has the displayed amplitude and local peak', () => {
  const period = 1440/frequency;
  assert.equal(period.toFixed(2), '56.30');
  assert.equal((startJD + peakMinute/1440).toFixed(6), '2461330.324066');
  const curve = Array.from({length: 5000}, (_, i) => {
    const angle = 2*Math.PI*(peakMinute/period + i/5000);
    return coefficients.reduce((sum, value, j) => sum + value *
      (j%2 ? Math.cos(angle*(j+1)/2) : Math.sin(angle*j/2)), 0);
  });
  assert.equal(Math.min(...curve), curve[0]);
  assert.equal((Math.max(...curve)-curve[0]).toFixed(3), '0.304');
});
