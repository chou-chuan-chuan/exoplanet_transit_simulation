'use strict';

// Browser-native text and HTML keep equations readable from a local file.
const physicsSources = {
  pegVSX: ['AAVSO VSX · ZTF J000012.42+242608.7 (HADS)', 'https://www.aavso.org/vsx/index.php?view=detail.top&oid=1547669'],
  eriVSX: ['AAVSO VSX · CSS_J033113.2−140218 (DSCT)', 'https://www.aavso.org/vsx/index.php?view=detail.top&oid=365811'],
  dsct: ['AAVSO · δ Scuti and high-amplitude δ Scuti stars', 'https://vsx.aavso.org/index.php?view=about.vartypes'],
  blPeriod: ['Fauvaud et al. (2006) · A comprehensive study of the SX Phoenicis star BL Camelopardalis', 'https://doi.org/10.1051/0004-6361:20053841'],
  casPaper: ['Liu et al. (2016) · A precontact binary and a shallow contact binary are in the same field', 'https://doi.org/10.1093/pasj/psw023'],
  casMethod: ['Wilson &amp; Devinney (1971) · modelling the light curves of close binaries', 'https://articles.adsabs.harvard.edu/pdf/1971ApJ...166..605W'],
  casCatalog: ['WUMaCat · V1107 Cas, orbital and stellar parameters', 'https://wumacat.aob.rs/Stars/Details/521'],
  cyTiming: ['Lian, Niu &amp; Xue (2025) · Tables 1 and 3, Eqs. 6–7', 'https://doi.org/10.3847/1538-4357/adc376'],
  cyAtmosphere: ['Castelli &amp; Kurucz · ATLAS9 model atmospheres', 'https://arxiv.org/abs/astro-ph/0405087'],
  cyExtinction: ['Cardelli, Clayton &amp; Mathis (1989) · wavelength-dependent extinction', 'https://doi.org/10.1086/167900'],
  cyTemp: ['McNamara et al. (1996) · photometric temperature and gravity, Table 5 and Fig. 3', 'https://doi.org/10.1086/133840'],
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
  if (mode === 'cas') {
    add('One night at Lulin', [
      `φ = ${fraction('JD<sub>UTC</sub> − T₀', 'P')}`,
      'P = 0.273411 d ≈ 393.71 min',
      'T₀ ≈ 2461344.12804 JD<sub>UTC</sub>'
    ], 'The Lulin One-meter Telescope recorded 283 V and 282 R exposures on 30 October 2026. The shaded region spans 51% of the published orbital period P. Phase zero comes from this night’s data. We fit a quadratic to each band within ten minutes of the dip, weighting by inverse flux variance, then average the two minimum times. Negative phases precede the dip. Only one minimum falls within the observing window, so you can explore either star in front.', ['casCatalog']);
    add('Why is the mass ratio 0.56?', [
      `q = ${fraction('M<sub>hot</sub>', 'M<sub>cool</sub>')} = ${fraction('1', '1.797')} ≈ 0.556`,
      'T<sub>cool</sub> = 4657 K,   T<sub>hot</sub> = 5200 K'
    ], 'Liu et al. used complete V, R<sub>C</sub> and I<sub>C</sub> light curves to identify V1107 Cas as a W-type shallow contact binary. The less massive star is hotter. Their photometric solution gives the cooler star’s mass divided by the hotter star’s mass as 1.797 ± 0.006. WUMaCat reverses the component order. We follow its convention and use the rounded ratio 0.56. The catalogue also supplies the temperatures and inclination.', ['casPaper', 'casCatalog']);
    add('Why the stars share a surface', [
      `Ω = ${fraction('1','r₁')} + ${fraction('q','r₂')} + ${fraction('1 + q','2')}(x² + y²) − qx`,
      'Ω = Ω<sub>in</sub> − f (Ω<sub>in</sub> − Ω<sub>out</sub>)',
      'f = 0.15,   i = 72.3°'
    ], 'The stars rotate once per circular orbit. In the rotating frame their centres lie at x = 0 and x = 1, with distances r₁ and r₂ measured in units of their separation. The Roche potential Ω combines gravity and rotation. At f = 0 the lobes just touch. Liu et al. found a fill-out factor of 15.2 ± 1.8%. We use 15%, which opens the narrow neck visible at quadrature. The cross in the orbital view marks the centre of mass.', ['casPaper', 'casMethod']);
    add('How the model predicts the V and R curves', [
      `B<sub>λ</sub>(T) = ${fraction('2hc²', 'λ⁵')} ${fraction('1', `exp(${fraction('hc', 'λkT')}) − 1`)}`,
      'I<sub>b</sub>(μ) = B<sub>λ</sub>(T) [1 − u<sub>b</sub>(1 − μ)]',
      'F<sub>b</sub> ∝ ∑ I<sub>b</sub>(μ) ΔA<sub>sky</sub>'
    ], 'At each phase the nearest visible surface supplies the light in each sky pixel. The model uses a fixed temperature for each lobe and Planck intensity at one representative wavelength per band. The angle between the surface normal and our line of sight has cosine μ. Linear limb darkening makes the edges fainter. The simulator assumes 550 nm and u = 0.70 for V, and 650 nm and u = 0.60 for R. These are illustrative choices. A full passband calculation would use the measured filter and detector response.', []);
    add('Comparing the model with the LOT points', [
      `F<sub>rel</sub> = ${fraction('F', '⟨F⟩<sub>0.22–0.28</sub>')}`
    ], 'Each curve and each set of observations is divided by its own mean near quadrature. The points use AstroImageJ target flux relative to five comparison stars at exposure midpoint. The FITS headers identify filters V_319142 and R_10349. All 565 target peaks fall below 55,000 ADU. Open circles flag two R measurements above the 30,000 ADU linearity warning. Both thresholds are software settings.', []);
    add('What changes when you swap the foreground star?', [
      'φ<sub>other</sub> = φ + 0.5 cycles'
    ], 'Select Observed minimum and change the foreground star. Covering the hotter surface removes more light in this model. The observations stay fixed as the model moves by half an orbit. Below the graph, the comparison averages both predictions and observations at the same exposure times within 0.01 cycles of the dip. This simplified calculation uses published geometry and omits spots, gravity darkening and mutual heating. The depth difference alone cannot identify which effect matters most.', []);
  } else if (mode === 'peg' || mode === 'eri' || mode === 'compare') {
    const compare = mode === 'compare';
    if (compare) {
      add('What does the same phase mean?', [
        `φ = frac[${fraction('t − T₀', 'P')} + 0.5] − 0.5`,
        'Δt = φ P'
      ], 'Each star has its own period P and fitted time of maximum light T₀ in the selected band. The fractional part wraps each cycle around phase zero. At phase 0.25, BL Cam is 14.1 minutes past peak light and the Eridanus star is 32.8 minutes past peak light. Playback advances the same fraction of each cycle. The four stars were observed at different times.', ['blPeriod', 'cyTiming', 'pegVSX', 'eriVSX']);
    } else {
      const peg = mode === 'peg';
      const d = deltaScuti[mode];
      add(peg ? 'A high-amplitude δ Scuti star in Pegasus' : 'A δ Scuti star in Eridanus', [
        peg ? 'P = 0.0810688 d ≈ 116.74 min' : 'P = 0.091028 d ≈ 131.08 min',
        'T₀ ≈ ' + (d.startJD + d.peakMinute/1440).toFixed(6) + ' JD<sub>UTC</sub>',
        `φ = frac[${fraction('JD<sub>UTC</sub> − T₀', 'P')} + 0.5] − 0.5`
      ], 'The AAVSO International Variable Star Index supplies the classification and period. Lulin exposure midpoints are in JD UTC. We centre phase on the fitted light maximum for this night. The fractional part wraps earlier times to negative phases down to −0.5. Peak light selects the nearest exposure. ' + (peg ? 'The run spans 0.94 cycles. The fit bridges the missing interval, so the faintest part of the curve is less certain.' : 'The run spans 1.19 cycles. The overlapping points show how closely the next cycle follows the first.'), [peg ? 'pegVSX' : 'eriVSX', 'dsct']);
      add('From flux to relative magnitude', [
        'm = −2.5 log<sub>10</sub>(F)', 'Δm = m − ⟨m⟩'
      ], (peg ? 'Lulin recorded 162 r′ exposures of 35 seconds each. AstroImageJ measured the target flux relative to nine comparison stars. C2' : 'Lulin recorded 294 V exposures of 26 seconds each. AstroImageJ measured the target flux relative to five comparison stars. C3') + ' serves as a check against the other comparison stars. Each series uses its own mean magnitude. A single band cannot independently measure changes in radius and temperature.', []);
    }
    add('Fitting the pulse shape', [
      'm(θ) = a₀ + ∑ [aₖ cos(kθ) + bₖ sin(kθ)]',
      `θ = ${fraction('2πt', 'P')},   k = 1, …, ${compare ? "K" : "4"}`,
      'A = m<sub>faint</sub> − m<sub>bright</sub>'
    ], (compare ? 'CY Aquarii uses eight harmonics with inverse-variance weights. The other three stars use unweighted four-harmonic fits. ' : 'We fit four harmonics by unweighted least squares. ') + 'Each star has a fixed reference period. The peak-to-peak amplitude A measures the fitted range. Raw extremes can include noise. The harmonics describe the shape of the light curve and do not establish separate pulsation modes.', []);
    if (compare) add('Comparing shapes across filters', [
      'Δm = m − a₀', `S = ${fraction('m<sub>faint</sub> − m', 'A')}`
    ], 'The default chart subtracts each fit’s full-cycle mean a₀ from the curve and its measurements. Equal amplitudes maps the faintest fitted value to 0 and the brightest to 1. Measured points can fall outside that range. The rise time runs from minimum light to the next maximum. The CY Aquarii curve here uses the Lulin fit in the selected filter. Its individual simulation uses a temperature and radius model.', []);
  } else if (mode === 'bl') {
    add('What does the V band measure?', [
      'm = −2.5 log<sub>10</sub>(F)', 'ΔV = m − ⟨m⟩'
    ], 'BL Camelopardalis is an SX Phoenicis pulsator. Its dominant frequency is consistent with a radial mode. V-band brightness alone cannot separate changes in temperature and radius. AstroImageJ measured the target flux F relative to seven comparison stars. We subtract the mean magnitude of all 196 retained exposures. The export omits frames 18 and 24 of 198. Comparison star C2 uses the other six stars and its own mean. Its scatter is 0.0052 mag.', ['blPeriod']);
    add('Why do the two cycles line up?', [
      'f = 25.5769 cycles per day',
      `P = ${fraction('1', 'f')} ≈ 56.30 min`,
      'φ = frac[(JD<sub>UTC</sub> − T₀) f + 0.5] − 0.5',
      'T₀ ≈ 2461330.324066 JD<sub>UTC</sub>'
    ], 'Both plots show the same exposures from 16 October 2026. We use their midpoints in JD UTC because the exported BJD column contains zeros. The local reference T₀ is the fitted light maximum near the middle of this run. The Peak light button selects the nearest exposure. Taking the fractional part after adding half a cycle, then subtracting half a cycle, puts the peak at the centre of the folded plot. Negative phases come before maximum.', ['blPeriod']);
    add('How the curve follows the observations', [
      'ΔV = a₀ + ∑ [aₖ cos(kθ) + bₖ sin(kθ)]',
      `θ = ${fraction('2πt', 'P')},   k = 1, 2, 3, 4`
    ], 'Here t is the time since the first exposure midpoint. We fit four harmonics by unweighted least squares at the published frequency. The fitted peak-to-peak range is 0.304 mag. This short run captures the shape of the pulse but cannot resolve the nearby frequencies seen in longer studies.', ['blPeriod']);
  } else if (mode === 'pulse') {
    add('Where does phase zero come from?', [
      'T<sub>lin</sub> = BJD₀ + P₀ E',
      `T<sub>max</sub> = T<sub>lin</sub> + ${fraction('β E²', '2')} + τ<sub>A</sub> + τ<sub>B</sub>`,
      'T<sub>lin</sub> = 2461330.028267025',
      'T<sub>max</sub> = T<sub>lin</sub> + 0.036106202 + 0.004492028 − 0.007745567',
      'T<sub>max</sub> ≈ 2461330.06111969 BJD'
    ], 'Phase zero marks the predicted maximum nearest the midpoint of the Lulin observations on 16 October 2026. Lian et al. fitted pulse arrival times spanning 1934–2023. Their Table 3 gives the reference epoch BJD₀ = 2426159.50485, the period P₀ = 0.06103831875 d and the period-change coefficient β = 2.175 × 10⁻¹³ d per cycle. Both Lulin bands select cycle E = 576204. The calculation evaluates the two proposed orbital light-travel delays τ at the linear date, using it and both periastron dates on the same absolute BJD scale. All three corrections above are in days. Rounding the prediction to five decimal places gives the folding epoch 2461330.06112. The extra digits show how to reproduce the extrapolation to 2026.', ['cyTiming']);
    add('How to calculate pulsation phase', [
      'φ = frac[(BJD<sub>TDB</sub> − T₀) f]',
      'T₀ = 2461330.06112,   f = 16.383116 d⁻¹',
      'frac(3.25) = 0.25,   frac(−0.10) = 0.90'
    ], 'We convert the midpoint of each Lulin exposure from UTC to BJD on the TDB scale. Subtract the predicted maximum T₀ to get elapsed days, then multiply by the TESS frequency f (Table 1) to get elapsed cycles. The function frac takes the fractional part: subtract the greatest integer less than or equal to the cycle count. This gives a phase from 0 up to, but excluding, 1. At 3.25 cycles after T₀ the star is a quarter of the way through its current cycle. The 87.90-minute brightness cycle comes from radial pulsation. The proposed long-period companions enter the timing prediction through changes in light-travel time.', ['cyTiming']);
    add('How to calculate a phase difference', [
      `Δφ = ${fraction('t<sub>B</sub> − t<sub>A</sub>', 'P')}`,
      'Δφ = 0.3845 − 0.0045 = 0.3800 cycles',
      'Δt = Δφ × P ≈ 0.38 × 87.90 min ≈ 33.4 min'
    ], 'Phase locates one event within a cycle. A phase difference measures the interval from event A to event B in units of the pulsation period P. A positive value means B occurs later. In this model, g′ light peaks at phase 0.0045 (A) and the radius reaches its maximum at 0.3845 in the same cycle (B). The star therefore expands for another 33.4 minutes after peak light. When an interval crosses phase zero, count the cycle boundary: from 0.98 to 0.02 in the next cycle, the elapsed phase is (1 + 0.02) − 0.98 = 0.04 cycles.', []);
    add('Temperature and radius through the cycle', [
      `${fraction('dR', 'dt')} = −p (v<sub>rad</sub> − γ)`,
      'p = 1.33,   ⟨R⟩ = 1.60 R☉'
    ], 'We infer temperature and surface gravity from McNamara’s dereddened colours in Table 5 using the atmosphere grid in Fig. 3, then interpolate periodically. We fit three harmonics to Fernley’s Table 3 velocities, subtract the systemic velocity γ and integrate to recover the radius change. The reconstruction assumes a spherical photosphere, a constant projection factor p and the stated mean radius. It combines measurements from different epochs using their published pulsation phases. Disk colour illustrates temperature.', ['cyTemp', 'cyRV']);
    add('How the two filters see the pulsation', [
      'F<sub>b</sub>(φ) ∝ R(φ)² ∫ F<sub>λ</sub>(T, log g) S<sub>b</sub>(λ) λ dλ',
      'm<sub>b</sub> = −2.5 log₁₀ F<sub>b</sub> + C<sub>b</sub>'
    ], 'The model multiplies the emitting area by a photon-weighted integral of ATLAS9 surface spectra at fixed metallicity [M/H] = −1.5. The response S includes filter transmission, detector efficiency and interstellar extinction (A<sub>V</sub> = 0.246 mag, R<sub>V</sub> = 3.1). Each band is centred on its own cycle mean. The reconstructed g′ light peaks at phase 0.0045. By maximum radius at 0.3845 the surface has cooled enough to dim both bands despite the larger emitting area.', ['cyAtmosphere', 'cyExtinction']);
    add('Testing the curves with Lulin photometry', [
      'A = m<sub>faint</sub> − m<sub>bright</sub>',
      'ΔA = A<sub>g′</sub> − A<sub>r′</sub>'
    ], 'Lines show the independent model prediction. Points show Lulin differential photometry with target peak counts below 55,000 ADU (272 g′ and 270 r′). Each observed band is centred on the constant term of its inverse-variance-weighted eight-harmonic fit. The full-cycle model amplitudes are 0.763 and 0.566 mag (ΔA = 0.197 mag). Fitting the model at the actual exposure phases with the same weights gives ΔA = 0.202 mag, compared with 0.226 mag measured at Lulin. Thus the matched model accounts for about 89% of the observed difference.', []);
    add('Choosing the Fourier order for CY Aquarii', [
      'm(t) = a₀ + ∑ [aₖ cos(kθ) + bₖ sin(kθ)]',
      'θ = 2π f t,   k = 1, …, K',
      'BIC = χ² + (2K + 1) ln N'
    ], 'We fit each band separately against elapsed time at fixed frequency f. Each additional harmonic costs two parameters. Both bands have their lowest BIC at K = 8 among orders 1–20. The estimate assumes independent Gaussian errors. We also predict one withheld phase bin at a time, using inverse-variance weights. With 24 bins and four different bin origins the combined prediction error reaches its minimum at eight harmonics. Changing the bin width favours orders eight to ten.', []);
    add('Timing a single maximum', [
      'O − C = fitted peak time − predicted peak time'
    ], 'For the October 16 observations the full ephemeris predicts peak light at 13:20:42 UTC. We convert both times to BJD on the TDB scale to compute O − C. The eight-harmonic fits put the maximum 79 s early in g′ and 75 s early in r′. A local quartic fitted over minutes 70–86 gives 75 s and 63 s early. Both filters sample one event. Detector response and the extrapolated ephemeris limit the interpretation.', ['cyTiming']);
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
