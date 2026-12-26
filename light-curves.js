'use strict';

const lightCurves = {
  fit(coefficients, cycles) {
    let mag = coefficients[0];
    for (let k = 1; 2*k < coefficients.length; k++) {
      const angle = 2 * Math.PI * k * cycles;
      mag += coefficients[2*k-1] * Math.cos(angle) + coefficients[2*k] * Math.sin(angle);
    }
    return mag;
  },

  // Phase is measured from peak. Map it to the first cycle after the first frame.
  covered(data, phase) {
    const period = 1440 / data.frequency;
    const t = data.peakMinute + phase * period;
    return t - period * Math.floor(t / period) <= data.samples.at(-1)[0];
  },

  line(sample, colour) {
    let html = '', points = [], dashed = false;
    function flush() {
      html += `<polyline fill="none" stroke="${colour}" stroke-width="2" ${dashed ? 'stroke-dasharray="5 5"' : ''} points="${points.join(' ')}"/>`;
    }
    for (let i = 0; i <= 500; i++) {
      const [x, y, gap] = sample(i/500);
      if (i && dashed !== gap) {
        flush();
        points = [points.at(-1)];
      }
      dashed = gap;
      points.push(x.toFixed(2) + ',' + y.toFixed(2));
    }
    flush();
    return html;
  }
};
