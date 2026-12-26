const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const {deltaScuti, cyAquariiData, lightCurves} = runInNewContext(
  ['assets/delta-scuti/lot.js', 'assets/cy-aquarii/cycle.js', 'light-curves.js'].map(file =>
    readFileSync(join(__dirname, '..', file), 'utf8')).join('\n') + '\n({deltaScuti, cyAquariiData, lightCurves})'
);

test('October 30 photometry preserves exposure count, coverage, mean and raw range', () => {
  for (const [id, count, duration, range] of [['peg',162,'109.63','0.296'], ['eri',294,'156.12','0.178']]) {
    const {samples} = deltaScuti[id];
    assert.equal(samples.length, count);
    assert.equal(samples.at(-1)[0].toFixed(2), duration);
    const mags = samples.map(row => row[1]);
    assert.equal((Math.max(...mags)-Math.min(...mags)).toFixed(3), range);
    for (const index of [1, 2]) {
      assert.ok(Math.abs(samples.reduce((sum,row) => sum+row[index],0)/count) < 1e-7);
    }
  }
});

test('Folded fits align at peak, preserve amplitude and join across the phase boundary', () => {
  for (const [id, amplitude] of Object.entries({peg:'0.277', eri:'0.149', g:'0.832', r:'0.606'})) {
    const d = deltaScuti[id] || cyAquariiData.lot[id].fits[8];
    const phase = d.peakMinute*(d.frequency || cyAquariiData.frequency)/1440;
    const fit = p => lightCurves.fit(d.coefficients, p+phase);
    const points = Array.from({length:5001}, (_,i) => fit(i/5000-.5));
    assert.ok(Math.abs(fit(0)-Math.min(...points)) < 1e-7);
    assert.equal((Math.max(...points)-Math.min(...points)).toFixed(3), amplitude);
    assert.ok(Math.abs(fit(-.5)-fit(.5)) < 1e-10);
  }
});

test('Only the missing part of the Pegasus cycle is dashed', () => {
  for (const d of [deltaScuti.peg, deltaScuti.eri]) {
    const phases = Array.from({length:10000}, (_,i) => i/10000-.5);
    const coverage = phases.filter(p => lightCurves.covered(d,p)).length / phases.length;
    assert.ok(Math.abs(coverage-Math.min(1,d.samples.at(-1)[0]*d.frequency/1440)) < .00011);
  }
});
