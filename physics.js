'use strict';

// Browser-native text and HTML keep equations readable from a local file.
const physicsSources = {
  cyTemp: ['McNamara et al. (1996) · photometric temperature and gravity, Table 5 and Fig. 3', 'https://doi.org/10.1086/133841'],
  cyRV: ['Fernley et al. (1987) · radial velocities, Table 3', 'https://doi.org/10.1093/mnras/225.2.451'],
  dynamics: ['NASA · binary orbits and the barycenter', 'https://imagine.gsfc.nasa.gov/features/yba/CygX1_mass/binary/equation_derive.html'],
  kepler: ['NASA/JPL · Kepler’s equation and orbital coordinates', 'https://ssd.jpl.nasa.gov/planets/approx_pos.html'],
  binary: ['Hilditch (2001) · An Introduction to Close Binary Stars', 'https://www.cambridge.org/core/books/an-introduction-to-close-binary-stars/29390D667C7BF531876FC96D5BCD1E17'],
  transit: ['Winn (2010) · Transits and Occultations', 'https://arxiv.org/abs/1001.2010'],
  overlap: ['Mandel & Agol (2002) · uniform disks, §2, Eq. 1, and quadratic limb darkening, §4', 'https://faculty.washington.edu/agol/MandelAgol2002.pdf'],
  rings: ['Kreidberg (2015) · numerical integration over stellar annuli', 'https://arxiv.org/abs/1507.08285'],
  constants: ['IAU Resolution B3 (2015) · nominal solar units', 'https://arxiv.org/abs/1510.07674'],
  roche: ['Eggleton (1983) · Roche-lobe radius, Eq. 2', 'https://articles.adsabs.harvard.edu/pdf/1983ApJ...268..368E'],
  exposure: ['Kipping (2010) · finite integration time', 'https://arxiv.org/abs/1004.3741']
};

// The SVG text uses the bundled radical glyph. Its 490-unit advance ends at
// the rule junction (y = 735 in a 1024-unit em). The bar fits its contents.
function squareRoot(term) {
  return `<span class="math-root"><svg aria-hidden="true" width="490" height="920" viewBox="0 0 490 920" preserveAspectRatio="none"><text x="0" y="735">√</text></svg><span class="sr-math">square root of (</span><span class="radicand">${term}</span><span class="sr-math">)</span></span>`;
}

// The spoken boundaries also distinguish nested numerators and denominators.
function fraction(numerator, denominator) {
  return `<span class="math-frac"><span class="numerator"><span class="sr-math">fraction, </span>${numerator}</span><span class="denominator"><span class="sr-math"> over </span>${denominator}<span class="sr-math">, end fraction</span></span></span>`;
}

function inverseTrig(name, argument) {
  return `<span class="inverse-trig"><span aria-hidden="true">${name}<sup>−1</sup></span><span class="sr-math">inverse ${name} of </span></span><span class="math-brackets"><span class="sr-math">[</span>${argument}<span class="sr-math">]</span></span>`;
}

function updateEquations(mode = 'transit', p = {}) {
  const sections = [];
  function add(title, lines, explanation, sources) {
    const links = sources.map(key => {
      const [label, url] = physicsSources[key];
      return `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
    });
    sections.push(`<section><h3>${title}</h3><div class="equation">${lines.map(line => `<div>${line}</div>`).join('')}</div><p>${explanation}</p><p class="equation-sources">${links.join('<br>')}</p></section>`);
  }
  const phaseAngle = fraction('2πt', 'P');
  const intensityRatio = fraction('I(μ)', 'I(1)');
  if (mode === 'pulse') {
    add('Folding the Lulin exposures', ['φ = frac[(BJD<sub>TDB</sub> − T₀) f]', 'T₀ = 2461330.06112,   f = 16.383116 d⁻¹'],
      'The zero point is the adopted maximum-light ephemeris. The AstroImageJ time stamps were converted from JD UTC at Lulin to barycentric dynamical time. One phase unit spans 87.90 minutes.', []);
    add('Temperature, area and light', ['F<sub>b</sub>(φ) ∝ R(φ)² ∫ F<sub>λ</sub>(T, log g) S<sub>b</sub>(λ) λ dλ', 'm<sub>b</sub> = −2.5 log₁₀ F<sub>b</sub> + C<sub>b</sub>'],
      'McNamara’s colours and atmosphere grid constrain temperature and gravity. The photon-weighted integral uses atmosphere spectra, extinction, filter transmission and detector efficiency for each band. Each model curve is centred on its cycle mean. Cooling after peak light reduces the surface flux even as the emitting area grows.', ['cyTemp']);
    add('Radius from stellar motion', [`${fraction('dR', 'dt')} = −p (v<sub>rad</sub> − γ)`, 'p = 1.33,   ⟨R⟩ = 1.60 R☉'],
      'A three-harmonic fit to Fernley’s velocities is integrated over phase. Positive velocity relative to the systemic velocity γ corresponds to contraction on the visible hemisphere. The main star’s radial pulsation produces the 88-minute light variation. Proposed long-period companions concern slow changes in pulse arrival times.', ['cyRV']);
    add('Comparing peak-to-peak amplitudes', ['A = m<sub>faint</sub> − m<sub>bright</sub>', 'ΔA = A<sub>g′</sub> − A<sub>r′</sub>'],
      'The full-cycle model gives 0.763 mag in g′ and 0.566 mag in r′, a difference of 0.197 mag. Lulin exposures with target peak below 55,000 ADU are centred on the constant term of each uncertainty-weighted four-harmonic fit. The fitted amplitude difference is 0.220 mag for Lulin and 0.202 mag for the model sampled at the same exposure phases and fitted with the same weights.', []);
  } else if (mode === 'binary') {
    add('Mass, period and the barycenter', [`a³ = ${fraction('G(M₁ + M₂)P²', '4π²')}`, `a₁ = ${fraction('a M₂', 'M₁ + M₂')}`, `a₂ = ${fraction('a M₁', 'M₁ + M₂')}`], 'The period P and total mass set the relative semimajor axis a. The stars lie on opposite sides of the barycenter, with the more massive star following the smaller orbit.', ['dynamics', 'binary']);
    add(p.e ? 'Eccentric orbit' : 'Circular orbit', [`M = ${phaseAngle} = E − e sin E`, `X = a(cos E − e),   Y = a${squareRoot('1 − e²')} sin E`], 'M is mean anomaly and E is eccentric anomaly. Time is measured from periastron for an eccentric orbit. For the default circular orbit, E = M and phase zero lies along +x.', ['kepler']);
    add('Sky position and eclipse contacts', ['x = X cos ω − Y sin ω,   v = X sin ω + Y cos ω', `y = v cos i,   z = v sin i,   d = ${squareRoot('x² + y²')}`, 'First and last contact: d = R₁ + R₂'], 'The vector points from star 1 toward star 2. Positive z puts star 2 in front. The code finds the closest projected approach in each half-orbit and solves for first and last contact. The deepest instantaneous dip defines the primary eclipse.', ['binary', 'transit']);
    add('Light from both stars', [`${fraction('Lⱼ', 'L<sub>☉</sub>')} = ${fraction('Rⱼ²', 'R<sub>☉</sub>²')} ${fraction('Tⱼ⁴', '(5772 K)⁴')}`, `F = 1 − ${fraction('b L<sub>rear</sub>', '(L₁ + L₂)(1 + ℓ₃)')}`], 'The Stefan–Boltzmann law sets each star’s bolometric luminosity. The blocked fraction b applies to the rear star alone. Third light ℓ₃ is additional constant flux divided by unobscured binary flux. The combined out-of-eclipse flux is one.', ['binary', 'constants']);
    add('Projected disk overlap', [`α = ${inverseTrig('cos', fraction('d² + R² − r²', '2dR'))}`, `β = ${inverseTrig('cos', fraction('d² + r² − R²', '2dr'))}`, 'A = R²α + r²β − dR sin α', `Uniform disk: b = ${fraction('A', 'πR²')}`], 'R is the rear radius and r the foreground radius. These angles apply during partial overlap. Separate disks have A = 0. For full containment A equals the area of the smaller disk. Mandel & Agol give the equivalent normalized area in Eq. 1. Here both disks emit light.', ['overlap']);
    add('Stellar limb darkening', [`μ = ${squareRoot(`1 − ${fraction('ρ²', 'R²')}`)}`, `${intensityRatio} = 1 − u(1 − μ) − v(1 − μ)²`, `b ≈ ${fraction('∑ Iₖ ΔAₖ', '∑ Iₖ ΔSₖ')}`], `Star 1 uses the ${p.ld1} law and star 2 uses the ${p.ld2} law. Uniform sets u = v = 0. Linear sets v = 0. For a darkened disk, 256 radial rings sample the intensity at their midpoints. ΔAₖ is the occulted area of a ring and ΔSₖ its full area. Dividing by total light preserves each star’s assigned luminosity.`, ['overlap', 'rings']);
    add('Radial velocity', [`${fraction('dE', 'dt')} = ${fraction('2π', 'P(1 − e cos E)')}`, `RVⱼ = −${fraction('dzⱼ', 'dt')}`], 'The velocities come from differentiating the same barycentric positions shown in the orbit views. Positive RV means motion away from the observer. The system’s center-of-mass velocity is zero.', ['binary', 'kepler']);
    if (p.exposure) add('Finite exposure', [`F̄(t) = ${fraction('1', 'Δt')} ∫ F(t′) dt′`, `Integration interval: t − ${fraction('Δt', '2')} to t + ${fraction('Δt', '2')}`], 'Each plotted flux averages over the exposure. The code splits the interval at eclipse contacts and centers, using 32 midpoint samples per segment. The orbit and velocity markers show the exposure midpoint.', ['exposure']);
    if (p.noise) add('Synthetic photometry', ['Fobs = F̄ + 10⁻⁶ σppm Z,   Z ∼ Normal(0, 1)'], 'Amber points add repeatable Gaussian draws to the model. The noise amplitude is expressed in parts per million of normalized flux.', []);
    const qOneThird = `q<sup>${fraction('1', '3')}</sup>`;
    const qTwoThirds = `q<sup>${fraction('2', '3')}</sup>`;
    add('Spherical-star limit', ['rₚ = a(1 − e) > R₁ + R₂', `${fraction('R<sub>L</sub>', 'rₚ')} ≈ ${fraction(`0.49 ${qTwoThirds}`, `0.6 ${qTwoThirds} + ln(1 + ${qOneThird})`)}`], 'At periastron the spheres must remain separate. Eggleton’s volume-equivalent Roche radius uses the mass ratio q of the star to its companion. Using periastron separation for an eccentric orbit is a warning estimate. Both stars are drawn as spheres.', ['roche']);
  } else {
    const scaledAxis = fraction('a', 'R★');
    add('Projected circular transit', [`φ = ${phaseAngle}`, `x = ${scaledAxis} sin φ,   y = ${scaledAxis} cos φ cos i`, `d = ${squareRoot('x² + y²')}`], 'All distances are in stellar radii. Phase angle φ is zero at mid-transit. A planet in front of the star blocks light only when the disks overlap.', ['transit']);
    add('Quadratic limb darkening and blocked light', [`μ = ${squareRoot('1 − r²')}`, `${intensityRatio} = 1 − u₁(1 − μ) − u₂(1 − μ)²`, `F ≈ 1 − ${fraction('∑ Iₖ rₖ Wₖ', '∑ Iₖ rₖ')}`, `W = ${fraction('1', 'π')} ${inverseTrig('cos', fraction('r² + d² − p²', '2rd'))}`], `The simulator sums equally spaced radial rings. W is the fraction of a ring covered by the planet, with radius ratio p = ${fraction('Rₚ', 'R★')}. The inverse cosine applies to partially covered rings. Full and uncovered rings use one and zero. The comparison curve sets both coefficients to zero.`, ['overlap', 'transit']);
    add('First to last contact', [`b = ${scaledAxis} cos i`, `T₁₄ = ${fraction('P', 'π')} ${inverseTrig('sin', fraction(squareRoot('(1 + p)² − b²'), `${scaledAxis} sin i`))}`], 'A transit occurs when b < 1 + p. The reported duration runs from the first overlap to the last. The curve shows time in days relative to mid-transit.', ['transit']);
  }
  document.getElementById('equations').innerHTML = sections.join('');
}
document.addEventListener('DOMContentLoaded', () => updateEquations());
