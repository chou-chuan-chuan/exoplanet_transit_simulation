'use strict';

// Circular, synchronously rotating contact binary. Lengths are in units of
// separation, with the component centres at x = 0 and x = 1.
const ContactModel = (() => {
  const q = 0.56, fill = 0.15, inclination = 72.3;
  const barycentre = q / (1 + q);
  const period = 0.273411;
  const temperatures = [4657, 5200];
  const bands = [{nm: 550, limb: 0.70}, {nm: 650, limb: 0.60}];

  function potential(x, y, z) {
    return 1 / Math.hypot(x, y, z) + q / Math.hypot(x - 1, y, z)
      + (1 + q) * (x*x + y*y) / 2 - q*x;
  }

  function root(fn, lo, hi) {
    const sign = Math.sign(fn(lo));
    if (sign === Math.sign(fn(hi))) throw Error('Unbracketed Roche surface');
    for (let i = 0; i < 36; i++) {
      const mid = (lo + hi) / 2;
      if (Math.sign(fn(mid)) === sign) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function axialDerivative(x) {
    return -x / Math.abs(x)**3 - q*(x-1) / Math.abs(x-1)**3 + (1+q)*x - q;
  }
  const neck = root(axialDerivative, .01, .99);
  const outer = root(axialDerivative, 1.01, 2);
  const level = (1-fill)*potential(neck,0,0) + fill*potential(outer,0,0);

  function mesh(slices = 104, sides = 64) {
    const along = x => potential(x,0,0) - level;
    const start = root(along, -.65, -.01), end = root(along, 1.01, outer);
    const vertices = [], faces = [];
    for (let i = 0; i <= slices; i++) {
      const x = start + (end-start) * (1-Math.cos(Math.PI*i/slices))/2;
      for (let j = 0; j < sides; j++) {
        const a = 2*Math.PI*j/sides, cy = Math.cos(a), sz = Math.sin(a);
        const r = (i === 0 || i === slices) ? 0 : root(t => potential(x,t*cy,t*sz)-level, 0, .57);
        const y = r*cy, z = r*sz;
        // Outward normal is the negative gradient of the Roche potential.
        const u = 1/Math.hypot(x,r)**3, v = q/Math.hypot(x-1,r)**3;
        const nx = x*u+(x-1)*v-(1+q)*x+q, ny = y*(u+v-1-q), nz = z*(u+v);
        const length = Math.hypot(nx,ny,nz);
        vertices.push([x-barycentre,y,z,nx/length,ny/length,nz/length]);
        if (i === 0) continue;
        const k = i*sides+j, next = i*sides+(j+1)%sides;
        const component = (x-barycentre+vertices[k-sides][0])/2 < neck-barycentre ? 0 : 1;
        faces.push([k-sides, next-sides, k, component], [next-sides, next, k, component]);
      }
    }
    return {vertices, faces};
  }

  // Orthographic depth buffer shared by the light-curve generator and the
  // interactive view. Each visible pixel contributes to the flux only once.
  function camera(surface, size) {
    const depth = new Float32Array(size*size);
    const mu = new Float32Array(size*size);
    const owner = new Int8Array(size*size);
    const projected = surface.vertices.map(() => new Float64Array(4));
    function project(phase, tilt = inclination) {
      const angle = 2*Math.PI*phase, c = Math.cos(angle), s = Math.sin(angle);
      const sinI = Math.sin(tilt*Math.PI/180), cosI = Math.cos(tilt*Math.PI/180);
      depth.fill(-Infinity);
      owner.fill(-1);
      surface.vertices.forEach(([x,y,z,nx,ny,nz], j) => {
        const point = projected[j], radial = c*x-s*y;
        point[0] = size*(.5 + .47*(s*x+c*y));
        point[1] = size*(.5 - .47*(cosI*radial+sinI*z));
        point[2] = -sinI*radial+cosI*z;
        point[3] = -sinI*(c*nx-s*ny)+cosI*nz;
      });
      for (const [a,b,d,star] of surface.faces) {
        const A = projected[a], B = projected[b], D = projected[d];
        const bx=B[0]-A[0], by=B[1]-A[1], dx=D[0]-A[0], dy=D[1]-A[1];
        const det=bx*dy-by*dx;
        if (Math.abs(det)<1e-9) continue;
        const left=Math.ceil(Math.min(A[0],B[0],D[0])), right=Math.floor(Math.max(A[0],B[0],D[0]));
        const top=Math.ceil(Math.min(A[1],B[1],D[1])), bottom=Math.floor(Math.max(A[1],B[1],D[1]));
        for (let y=top; y<=bottom; y++) {
          for (let x=left; x<=right; x++) {
            const u=((x-A[0])*dy-(y-A[1])*dx)/det;
            const v=((y-A[1])*bx-(x-A[0])*by)/det;
            if (u<0 || v<0 || u+v>1) continue;
            const z=(1-u-v)*A[2]+u*B[2]+v*D[2], k=y*size+x;
            if (z<=depth[k]) continue;
            depth[k]=z;
            owner[k]=star;
            mu[k]=Math.max(0,(1-u-v)*A[3]+u*B[3]+v*D[3]);
          }
        }
      }
      return {owner,mu};
    }
    return project;
  }

  function flux({owner,mu}) {
    const area=[0,0], cosine=[0,0];
    for (let k=0; k<owner.length; k++) {
      const j=owner[k];
      if (j>=0) { area[j]++; cosine[j]+=mu[k]; }
    }
    return bands.map(({nm,limb}) => temperatures.reduce((sum,temp,j) =>
      sum + ((1-limb)*area[j]+limb*cosine[j])/Math.expm1(14387769/(nm*temp)), 0));
  }
  return {mesh,camera,flux,period,q,fill,inclination,temperatures,bands,level,barycentre};
})();
if (typeof module !== 'undefined') module.exports = ContactModel;
