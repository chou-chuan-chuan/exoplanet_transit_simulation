Transit & Binary Star Visual Simulator
=====================================

Static HTML/JavaScript educational simulator. Open index.html directly in a browser. The
simulator and typeset equation text work offline. Linked publications open online.
No backend, telemetry, accounts, or build step.

Planetary Transit retains the original circular transit model and controls.
Binary Stars opens an edge-on eclipsing system. Use Illustrative preset to switch
between eclipsing and non-eclipsing examples, or adjust the inclination under
Advanced Physics. Switching back to Planetary Transit preserves the binary setup.

Binary model
------------
Masses and period determine the semimajor axis through Kepler's third law.
Spherical stars follow barycentric circular or eccentric Keplerian trajectories.
Sky-plane positions, foreground ordering, light curves and receding-positive
radial velocities use the same orbit. Phase zero is periastron; omega belongs
to the relative vector from star 1 to star 2. Eclipse centers and contacts are
computed from projected separation, rather than fixed quarter-period phases.
Primary is the deeper instantaneous eclipse; equal-depth events are labeled.

Advanced Physics (Binary Stars)
-------------------------------
Independent controls: eccentricity/omega, inclination, third light, Gaussian
photometric noise, exposure integration, and uniform/linear/quadratic limb
profiles separately for both stars. Default: circular, uniform, no third
light, noise or finite exposure. Presets: unequal brightness, equal-mass twins,
grazing, eccentric, and non-eclipsing.

Bolometric luminosity is R^2(T/5772 K)^4 in solar units. Limb profiles preserve
this total luminosity. Uniform occultation uses analytic disk overlap; limb
profiles use 256 midpoint-intensity annuli with exact occulted annulus areas.
Exposure integration uses 32 midpoint samples per segment, splitting at
contacts and centers; contact-aware curve sampling resolves narrow eclipses.
Noise is fixed-seed Gaussian synthetic observations, not a physical variability
model. The orbit and RV display the exposure midpoint, not integrated RV.

Radii that collide at periastron invalidate photometry. Roche-overflow warnings
use Eggleton's formula, with periastron separation as a heuristic for eccentric
systems. No Roche geometry, ellipsoidal variations, reflection, Doppler beaming,
spots, stellar evolution constraints, relativity or light-travel time is modeled.
Colors identify stars. Disk shading and photometry use the selected limb law. This is not a calibrated observational fitting tool.

Physics & Equations is visible above the simulator and expands to show the
active equations, definitions, numerical methods, assumptions and source links:
Hilditch (2001), NASA/JPL, Winn (2010), Mandel & Agol (2002), Kreidberg (2015),
IAU Resolution B3, Eggleton (1983), and Kipping (2010).

Validation
----------
Run with Node.js:
  node tests/binary-model.test.cjs
  node tests/advanced.test.cjs

20 tests cover circular regressions, overlap, barycenter, scaling, eclipse
classification, narrow events, Kepler residuals, RV finite differences,
eccentric contacts, dilution, linear analytic occultation, quadratic convergence,
exposure convergence/wrapping, collision guards, validation, and noise moments.
Quadratic 256-ring versus 4096-ring comparisons: absolute fraction tolerance
6e-5; exposure 32 versus 256 samples per segment: flux tolerance 2e-5 on tested
cases. These are tested examples, not a global accuracy guarantee.

The original planetary app.js is unchanged. Browser QA includes mode switching,
eccentric presets, optional effects, and the equation panel.
Deployment is intentionally separate: do not merge or deploy without review.

CY Aquarii · Radial Pulsation
-----------------------------
Open index.html and select the CY Aquarii tab, or open index.html#cy-aquarii.
Play or scrub phase, compare g′ light maximum with maximum radius, and toggle
the Lulin points. Playback compresses one 87.90-minute cycle into 14 seconds.
Both curves use one inverted magnitude scale. Each band has its own magnitude
zero point, so the graph compares variations rather than the star’s mean colour.

The browser linearly interpolates 2,000 equally spaced phases from the verified
model_cycle.csv and wraps the final interval to phase zero. A single phase
drives the disk, temperature, radius, curve markers and magnitude readouts.
Physics & Equations links the temperature and radial-velocity sources.

Select Explore the Fourier fits in CY Aquarii. Choose Lulin LOT g′ or r′ and
choose Peak only to zoom in on the fitted maximum. Compare orders 4 and 8.
The empirical fits use weighted differential photometry at a fixed 87.8953674
minute period. The full prediction and the fitted maximum use barycentric
timing for the O minus C calculation. The horizontal axis uses elapsed UTC
minutes. Eight harmonics describe the light curve of this single maximum.
The independent temperature and radius model retains its three-harmonic
radial velocity input. The TESS frequency spectrum retains its own fits.

Regenerate the data using the unzipped eight-harmonic paper tables with
NumPy installed. Run the following command in the simulator directory.

  python tools/prepare-cy-aquarii.py REPORT_DIRECTORY

The generator reads the model cycle, folded LOT data, report
fit and timing tables, and order comparisons. It writes the simulator data
in assets/cy-aquarii/cycle.js. All observational inputs remain unchanged.
Run node --test tests/*.cjs to check the browser data and physical models.
