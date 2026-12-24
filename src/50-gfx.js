/* ───────────── engine: three.js, matte figures in weather ───────────── */
THREE.ColorManagement.enabled = false;
const cGL = $('gl'),
  cFX = $('fx'),
  g = cFX.getContext('2d');
let R3 = null;
try {
  R3 = new THREE.WebGLRenderer({ canvas: cGL, antialias: false, powerPreference: 'high-performance' });
  R3.outputColorSpace = THREE.LinearSRGBColorSpace;
  R3.info.autoReset = false;
} catch (e) {
  $('nogl').hidden = false;
}
const col = (h) => new THREE.Color(h);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// one weather per act. f fog, w water, sky, d sun, lt light, sd shade, hud, pool of moonlight (never red: red is danger)
const PK = ['f', 'w', 'sky', 'd', 'lt', 'sd', 'hud', 'pool'];
const PALS = [
  ['#d3dbdf', '#94a7b1', '#a9bac3', '#ffffff', '#ffffff', '#6f8294', '#14171c', '#ffffff'], // mist
  ['#7f86aa', '#4b5279', '#3d4367', '#f1e8dc', '#e4e4f6', '#5a5f8c', '#ffffff', '#c9cbe6'], // rain at dusk
  ['#dfd9dc', '#b8b0b8', '#cbc3ca', '#dc2a2f', '#fffaf8', '#867a88', '#14171c', '#ffffff'], // red sun
  ['#f6dfd6', '#d9a7a2', '#9cbcd2', '#fff8e8', '#fffaf2', '#a5828e', '#2a1c22', '#fff6e6'], // dawn
].map((p) => p.map(col));
const GU = {
  uT: { value: 0 },
  uRes: { value: new THREE.Vector2(1, 1) },
  uLd: { value: V3(-0.5, 0.78, 0.36).normalize() },
  uMoon: { value: V3(0, 0, 200) },
  uCalm: { value: 0 },
  uInk: { value: 0 }, // 1: the world falls away to white and silhouettes
  uR: { value: pool(24, () => new THREE.Vector4()) },
  uSun: { value: new THREE.Vector4(0, 0.17, 0.115, 1) }, // azimuth, elevation, radius, strength
  uFog: { value: new THREE.Vector2(1500, 3300) },
  uArena: { value: 1 },
};
PK.forEach((k, i) => (GU['c_' + k] = { value: PALS[0][i].clone() }));
function palTo(i, q) {
  PK.forEach((k, j) => GU['c_' + k].value.lerp(PALS[i][j], q));
}
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
// sky and lake share one description, so the horizon is never a line
const LAKE =
  NOISE +
  `
uniform vec3 c_f,c_w,c_sky,c_d,c_pool,uMoon;uniform vec4 uSun,uR[24];uniform vec2 uFog;uniform float uT,uCalm,uInk,uArena;
float hill(float a,float s,float k){return .5+.27*sin(a*s+k)+.15*sin(a*(s*2.+1.)+k*1.7)+.07*sin(a*(s*4.+3.)+k*3.1);}
vec3 skyc(vec3 d){
 float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z);
 vec3 c=mix(c_f,c_sky,smoothstep(.0,.75,el));
 vec3 s=vec3(sin(uSun.x)*cos(uSun.y),sin(uSun.y),-cos(uSun.x)*cos(uSun.y));
 float a=acos(clamp(dot(d,s),-1.,1.))/uSun.z,w=fwidth(a);
 c=mix(c,c_d,(1.-smoothstep(1.-w,1.+w,a))*uSun.w);
 c=mix(c,c_d,.3*exp(-max(a-1.,0.)*1.5)*step(1.,a)*uSun.w);
 float m1=hill(az,3.,1.)*.085-.012,m2=hill(az,5.,4.)*.055-.012;
 c=mix(c,mix(c_f,c_sky,.35),1.-smoothstep(m1-.002,m1+.002,el));
 c=mix(c,mix(c_f,c_sky*.86,.55),1.-smoothstep(m2-.002,m2+.002,el));
 c=mix(c,c_f,(1.-smoothstep(.0,.075,el))*.86);
 return mix(c,vec3(1.),uInk);
}
float beyond(vec2 p){return uArena>.5?smoothstep(0.,420.,max(abs(p.x)-1010.,max(-p.y-600.,p.y-610.))):0.;}
vec3 lake(vec2 p){
 vec3 P=vec3(p.x,0.,p.y),v=P-cameraPosition;float D=length(v);v/=D;
 float a=1.-uCalm*.9,t=uT;
 float n=vn(p*vec2(.0026,.0088)+vec2(t*.05,t*.03)),n2=vn(p*vec2(.0048,.034)+vec2(-t*.07,t*.05)+9.);
 float near=1.-smoothstep(900.,3200.,D);
 vec2 sl=vec2(n2-.5,n-.5)*.05*a;
 float ring=0.;
 for(int i=0;i<24;i++){vec4 r=uR[i];if(r.w>.02){float x=(length(p-r.xy)-r.z)/7.;ring+=sin(x*1.4)*exp(-x*x*.28)*r.w;}}
 sl.y+=ring*.05;
 float F=.1+.9*pow(1.-clamp(-v.y,0.,1.),3.4);
 vec3 r=normalize(vec3(v.x+sl.x,-v.y+abs(sl.y)*.0+sl.y*.5,v.z));r.y=max(r.y,.002);
 vec3 c=mix(c_w,skyc(r),F*.94);
 c=mix(c,c_f,(n*.6+n2*.4-.5)*.2*near*a);
 c+=(c_f-c)*smoothstep(.7,.86,n2*.62+n*.38)*.15*near*a;
 if(uMoon.z>1.){vec2 q=p-uMoon.xy;float l=length(q)+(vn(p*.014+t*.3)-.5)*2.*a,w=fwidth(l)+1.2;
  float e=1.-smoothstep(uMoon.z-w,uMoon.z+w,l);c=mix(c,c_pool,e*.72);
  c=mix(c,c_pool,.16*exp(-max(l-uMoon.z,0.)/90.)*(1.-e));}
 c=mix(c,vec3(1.),clamp(ring,0.,1.)*.55);c*=1.-clamp(-ring,0.,1.)*.16;
 c=mix(c,c_f,beyond(p)*.92);
 c=mix(c,c_f,smoothstep(uFog.x,uFog.y,D));
 return mix(c,vec3(1.),uInk*.97);
}
float dith(vec2 f){return (h1(f)-.5)/160.;}
`;

/* ── figures ── */
const SKIN = `
attribute float bone;attribute vec3 col;attribute vec2 aux;
uniform mat4 uB[16];uniform vec3 uDr,uOff;uniform float uT;
varying vec3 vN,vC,vW,vO;varying float vE;
vec4 stand(){mat4 b=uB[int(bone+.5)];vec4 w=b*vec4(position,1.);vO=w.xyz;w.xyz+=uOff;
 w.xyz+=uDr*aux.x;w.x+=sin(uT*1.7+w.y*.06+w.z*.05)*aux.x*1.6;w.z+=cos(uT*1.3+w.y*.05+w.x*.05)*aux.x*1.4;
 vN=mat3(b)*normal;vC=col;vE=aux.y;vW=w.xyz;return w;}
`;
const FIGV = SKIN + `void main(){vec4 w=stand();gl_Position=projectionMatrix*viewMatrix*w;}`;
const FIGF =
  NOISE +
  `
uniform vec3 uLd,c_f,c_lt,c_sd,uCap;uniform vec4 uFl,uGl,uCl;uniform float uClipOn,uWl,uInk,uGone,uArena;uniform vec2 uFog;
varying vec3 vN,vC,vW,vO;varying float vE;
void main(){
 if(uWl>.5&&vW.y<0.)discard;
 bool cut=false;
 if(uClipOn>.5){if(dot(vO,uCl.xyz)<uCl.w)discard;cut=!gl_FrontFacing;}
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
 float l=dot(N,uLd)*.5+.5,rim=pow(1.-clamp(dot(N,V),0.,1.),2.6);
 vec3 c=vC*mix(c_sd,c_lt,smoothstep(.2,.94,l));
 c+=c_f*(.05+.1*(N.y*.5+.5))*(1.-.5*vC);
 c+=c_f*rim*.26;
 c=mix(c,vC,vE);
 c=mix(c,mix(vC*.14+vec3(.05,.055,.07),vC,vE*.6),uInk*.96);
 c=mix(c,uGl.rgb,uGl.a*(.22+.78*rim));
 if(cut)c=uCap;
 c=mix(c,uFl.rgb,uFl.a);
 float D=distance(cameraPosition,vW);
 c=mix(c,mix(c_f,vec3(1.),uInk),max(smoothstep(uFog.x,uFog.y,D)*(1.-vE*.7),.34*(1.-smoothstep(0.,26.,vW.y))*uWl));
 if(uArena>.5)c=mix(c,mix(c_f,vec3(1.),uInk),smoothstep(0.,460.,max(abs(vW.x)-1010.,max(-vW.z-600.,vW.z-610.)))*.9);
 c=mix(c,mix(c_f,vec3(1.),uInk),uGone);
 gl_FragColor=vec4(c+(h1(gl_FragCoord.xy)-.5)/160.,1.);}`;
// a true mirror image, dissolving into the lake with depth
const REFV =
  SKIN +
  `void main(){vec4 w=stand();w.x+=sin(w.y*.12+uT*1.6)*min(3.2,w.y*.045);w.y=-w.y;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const REFF =
  LAKE +
  `uniform vec3 c_lt,c_sd;uniform float uGone;varying vec3 vN,vC,vW;varying float vE;
void main(){if(vW.y>0.)discard;vec3 v=vW-cameraPosition;vec2 p=(cameraPosition+v*(cameraPosition.y/max(.01,-v.y))).xz;
 vec3 c=mix(vC*mix(c_sd,c_lt,.45),vC,vE);float D=distance(cameraPosition,vW);c=mix(c,c_f,smoothstep(uFog.x,uFog.y,D));
 vec3 L=lake(p);gl_FragColor=vec4(mix(L,c,.62*exp(vW.y/95.)*(1.-uInk*.85)*(1.-uGone)*(1.-beyond(vW.xz)*.92))+dith(gl_FragCoord.xy),1.);}`;
// long soft shadow, laid flat. the stencil keeps overlaps from doubling
const SHDV =
  SKIN +
  `uniform vec3 uLd;varying float vH;void main(){vec4 w=stand();vH=w.y;w.xz-=uLd.xz/uLd.y*max(w.y,0.)*1.05;w.y=.3;gl_Position=projectionMatrix*viewMatrix*w;}`;
const SHDF = `uniform vec3 c_sd;uniform float uInk,uGone;varying float vH;void main(){if(vH<0.)discard;gl_FragColor=vec4(c_sd*.55,.3*(1.-smoothstep(10.,150.,vH))*(1.-uInk)*(1.-uGone));}`;
const ownU = () => ({
  uDr: { value: V3(0, 0, 0) },
  uOff: { value: V3(0, 0, 0) },
  uFl: { value: new THREE.Vector4(1, 1, 1, 0) },
  uGl: { value: new THREE.Vector4(0.88, 0.16, 0.18, 0) },
  uCl: { value: new THREE.Vector4(0, 1, 0, 0) },
  uClipOn: { value: 0 },
  uCap: { value: col(RED) },
  uWl: { value: 1 },
  uGone: { value: 0 },
});
function figSet(own) {
  const u = Object.assign({}, GU, own);
  return {
    fill: new THREE.ShaderMaterial({ uniforms: u, vertexShader: FIGV, fragmentShader: FIGF }),
    refl: new THREE.ShaderMaterial({ uniforms: u, vertexShader: REFV, fragmentShader: REFF, side: THREE.BackSide }),
    shade: new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: SHDV,
      fragmentShader: SHDF,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      stencilWrite: true,
      stencilFunc: THREE.EqualStencilFunc,
      stencilRef: 0,
      stencilZPass: THREE.IncrementStencilOp,
    }),
  };
}

/* ── geometry builder: many smooth solids become one draw call ── */
const _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _n = new THREE.Matrix3(),
  _v = V3(0, 0, 0);
const D2R = Math.PI / 180;
class Build {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.b = [];
    this.a = [];
    this.i = [];
  }
  // o: p place, r turn, s scale, cloth [hem y, held y], em glow 0..1
  add(geo, bone, color, o = {}) {
    const r = o.r || [0, 0, 0],
      s = o.s || [1, 1, 1],
      p = o.p || [0, 0, 0];
    _m.compose(V3(...p), _q.setFromEuler(_e.set(r[0] * D2R, r[1] * D2R, r[2] * D2R, 'YXZ')), V3(...s));
    _n.getNormalMatrix(_m);
    const P = geo.attributes.position,
      N = geo.attributes.normal,
      base = this.p.length / 3,
      c = col(color);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m);
      this.p.push(_v.x, _v.y, _v.z);
      const k = o.cloth ? clamp((o.cloth[1] - _v.y) / (o.cloth[1] - o.cloth[0]), 0, 1) : 0;
      this.a.push(k * k, o.em || 0);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize();
      this.n.push(_v.x, _v.y, _v.z);
      this.c.push(c.r, c.g, c.b);
      this.b.push(bone);
    }
    const I = geo.index ? geo.index.array : [...Array(P.count).keys()],
      flip = _m.determinant() < 0;
    for (let i = 0; i < I.length; i += 3) this.i.push(base + I[i], base + I[i + (flip ? 2 : 1)], base + I[i + (flip ? 1 : 2)]);
    return this;
  }
  sph(b, c, r, o = {}) {
    return this.add(new THREE.SphereGeometry(r, o.seg || 20, o.seg2 || 13), b, c, o);
  }
  cyl(b, c, rt, rb, h, o = {}) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg || 18, 1), b, c, o);
  }
  box(b, c, w, h, d, o = {}) {
    return this.add(new THREE.BoxGeometry(w, h, d), b, c, o);
  }
  tor(b, c, R, r, o = {}) {
    return this.add(new THREE.TorusGeometry(R, r, o.rs || 8, o.seg || 40, o.arc || TAU), b, c, o);
  }
  // a turned profile, smoothed through its points
  lat(b, c, pts, o = {}) {
    // which way the profile runs, measured against the axis it spins on
    let ar = 0;
    const loop = pts.concat([
      [0, pts[pts.length - 1][1]],
      [0, pts[0][1]],
    ]);
    loop.forEach((p, i) => {
      const q = loop[(i + 1) % loop.length];
      ar += p[0] * q[1] - q[0] * p[1];
    });
    // o.in: an inner face, seen from below or inside
    if (ar < 0 !== !!o.in) pts = pts.slice().reverse();
    let v = pts.map((p) => new THREE.Vector2(p[0], p[1]));
    if (o.smooth) v = new THREE.SplineCurve(v).getPoints(Math.round(o.smooth * 0.7)).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y));
    return this.add(new THREE.LatheGeometry(v, Math.max(14, Math.round((o.seg || 36) * 0.75))), b, c, o);
  }
  tube(b, c, pts, r, o = {}) {
    const cv = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))),
      ge = new THREE.TubeGeometry(cv, o.n || 20, 1, o.seg || 8, false),
      P = ge.attributes.position,
      m = (o.seg || 8) + 1,
      N = (o.n || 20) + 1;
    // taper: r is [start, middle, end]
    const R = Array.isArray(r) ? r : [r, r, r];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1),
        k = u < 0.5 ? lerp(R[0], R[1], u * 2) : lerp(R[1], R[2], u * 2 - 1),
        q = cv.getPointAt(u);
      for (let j = 0; j < m; j++) {
        const x = i * m + j;
        P.setXYZ(x, q.x + (P.getX(x) - q.x) * k, q.y + (P.getY(x) - q.y) * k, q.z + (P.getZ(x) - q.z) * k);
      }
    }
    return this.add(ge, b, c, o);
  }
  ext(b, c, pts, d, o = {}) {
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))),
      k = o.bevel || 0,
      ge = new THREE.ExtrudeGeometry(s, {
        depth: d,
        bevelEnabled: k > 0,
        bevelSize: k,
        bevelThickness: k,
        bevelSegments: 3,
        steps: 1,
        curveSegments: 16,
      });
    ge.translate(0, 0, -d / 2);
    return this.add(ge, b, c, o);
  }
  // a sword along +z, edge down, gently curved
  blade(b, c, L, w, o = {}) {
    const up = [],
      dn = [],
      k = o.k === undefined ? 0.06 : o.k;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10,
        y = k * L * u * u;
      up.push([L * u, y + w * 0.5 * (1 - u * u * 0.4)]);
      dn.push([L * u * 0.97, y - w * 0.5]);
    }
    return this.ext(b, c, dn.concat(up.reverse()), o.d || 0.9, { p: o.p, r: [0, -90, 0], em: o.em });
  }
  geo() {
    const ge = new THREE.BufferGeometry(),
      f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    ge.setAttribute('position', f(this.p, 3));
    ge.setAttribute('normal', f(this.n, 3));
    ge.setAttribute('col', f(this.c, 3));
    ge.setAttribute('aux', f(this.a, 2));
    ge.setAttribute('bone', f(this.b, 1));
    ge.setIndex(this.i);
    return ge;
  }
}

/* ── sky and lake ── */
const quadG = new THREE.PlaneGeometry(2, 2);
function skyMesh() {
  const m = new THREE.Mesh(
    quadG,
    new THREE.ShaderMaterial({
      uniforms: Object.assign({ uIP: { value: new THREE.Matrix4() } }, GU),
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec3 vD;uniform mat4 uIP;void main(){vec4 a=uIP*vec4(position.xy,1.,1.);vD=a.xyz/a.w-cameraPosition;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: LAKE + `varying vec3 vD;void main(){gl_FragColor=vec4(skyc(normalize(vD))+dith(gl_FragCoord.xy),1.);}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -10;
  m.onBeforeRender = (r, s, cam) => {
    m.material.uniforms.uIP.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
  };
  return m;
}
function waterMesh() {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(24000, 24000, 1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: GU,
      depthWrite: false,
      vertexShader: `varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: LAKE + `varying vec3 vP;void main(){gl_FragColor=vec4(lake(vP.xz)+dith(gl_FragCoord.xy),1.);}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -5;
  return m;
}

/* ── batches: lines in the air, marks on the water, drops ── */
class Batch {
  constructor(n, attrs, vs, fs, opt = {}) {
    this.n = n;
    this.k = 0;
    this.a = {};
    this.at = attrs;
    const ge = new THREE.InstancedBufferGeometry();
    ge.setAttribute('position', quadG.attributes.position);
    ge.setIndex(quadG.index);
    for (const k in attrs) {
      const b = new THREE.InstancedBufferAttribute(new Float32Array(n * attrs[k]), attrs[k]);
      b.setUsage(THREE.DynamicDrawUsage);
      ge.setAttribute(k, b);
      this.a[k] = b;
    }
    ge.instanceCount = 0;
    this.mesh = new THREE.Mesh(
      ge,
      new THREE.ShaderMaterial(
        Object.assign(
          { uniforms: GU, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: THREE.DoubleSide },
          opt,
        ),
      ),
    );
    this.mesh.frustumCulled = false;
  }
  set(k, ...v) {
    this.a[k].array.set(v, this.k * this.at[k]);
    return this;
  }
  next() {
    if (this.k < this.n - 1) this.k++;
  }
  flush() {
    this.mesh.geometry.instanceCount = this.k;
    for (const k in this.a) {
      this.a[k].clearUpdateRanges();
      this.a[k].addUpdateRange(0, this.k * this.at[k]);
      this.a[k].needsUpdate = true;
    }
    this.k = 0;
  }
}
const CC = Object.create(null),
  C3 = (h) => (h === 'hud' ? GU.c_hud.value : CC[h] || (CC[h] = col(h)));
// lines. type 0 a tapered cut, 1 its glow, 2 an even line
const strokeVS = `attribute vec3 a,b,c;attribute vec4 k;varying vec2 vU;varying vec3 vC;varying vec4 vK;uniform vec2 uRes;
void main(){vU=position.xy;vC=c;vK=k;vec4 p=projectionMatrix*viewMatrix*vec4(a,1.),q=projectionMatrix*viewMatrix*vec4(b,1.);
 vec2 d=q.xy/q.w*uRes-p.xy/p.w*uRes;float l=length(d);d=l>.001?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x);
 vec4 o=mix(p,q,position.x*.5+.5);float w=max(1.1,k.x*projectionMatrix[1][1]*uRes.y*.5/max(1.,o.w));
 o.xy+=n*position.y*w*2./uRes*o.w;gl_Position=o;}`;
const strokeFS = `varying vec2 vU;varying vec3 vC;varying vec4 vK;
void main(){float u=vU.x*.5+.5,v=abs(vU.y),a;
 if(vK.y>1.5)a=1.-smoothstep(1.-fwidth(vU.y)*1.5,1.,v);
 else{float pr=pow(max(0.,sin(3.1416*pow(u,.7))),.75);
  if(vK.y>.5)a=exp(-v*v*5.)*pr*.5;else a=1.-smoothstep(pr-fwidth(vU.y)*1.5,pr+.001,v);}
 gl_FragColor=vec4(vC,a*vK.w);}`;
const strokes = new Batch(520, { a: 3, b: 3, c: 3, k: 4 }, strokeVS, strokeFS, { depthTest: false });
strokes.mesh.renderOrder = 20;
function stroke(x0, y0, z0, x1, y1, z1, w, c, type = 0, al = 1) {
  const q = C3(c);
  strokes.set('a', x0, y0, z0).set('b', x1, y1, z1).set('c', q.r, q.g, q.b).set('k', w, type, 0, al).next();
}
// marks. 0 lane 1 disc 2 ring 5 arc 6 dial 7 dot 9 dashed ring
const decalVS = `attribute vec3 p;attribute vec3 s;attribute vec3 c;attribute vec4 k;varying vec2 vQ;varying vec3 vC,vS;varying vec4 vK;
void main(){vC=c;vK=k;vS=s;vec2 q=position.xy*(s.xy+4.);vQ=q;float a=s.z;vec2 r=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));gl_Position=projectionMatrix*viewMatrix*vec4(p.x+r.x,p.y,p.z+r.y,1.);}`;
const decalFS = `varying vec2 vQ;varying vec3 vC,vS;varying vec4 vK;uniform float uT,uInk;
float ln(float e,float t){float w=fwidth(e)*1.1;return 1.-smoothstep(t-w*.5,t+w,abs(e));}
void main(){int t=int(vK.x+.5);vec2 q=vQ;float u=vK.y,r=length(q),R=vS.x,a=0.,w=fwidth(r)*1.1;
 if(t==0){float x=q.x+R,e=min(vS.y-abs(q.y),min(x,2.*R-x));float in_=smoothstep(0.,fwidth(e)*1.2,e);
  float end=1.-smoothstep(1.2,2.,x/R);a=in_*(.14+.3*(1.-smoothstep(2.*R*u-3.,2.*R*u,x)));a=max(a,ln(e-1.2,1.1)*.85);a*=mix(1.,end,vK.w);}
 else if(t==1){float in_=1.-smoothstep(R-w,R,r);a=in_*(.14+.3*(1.-smoothstep(R*u-w,R*u,r)));a=max(a,ln(r-R+1.6,1.3)*.9);}
 else if(t==2)a=ln(r-R+vK.w*.5,vK.w*.5);
 else if(t==5){float g=abs(atan(q.y,q.x));a=ln(r-R+2.,1.5)*(1.-smoothstep(vK.w-.06,vK.w,g));}
 else if(t==6){float g=atan(q.x,-q.y)/6.2832;if(g<0.)g+=1.;a=ln(r-R+vK.w*.5,vK.w*.5)*(g<u?1.:.22);}
 else if(t==7)a=1.-smoothstep(R-w,R,r);
 else if(t==9){float g=atan(q.y,q.x);a=ln(r-R+1.5,1.2)*smoothstep(.0,.12,abs(fract(g*1.9099+uT*.12)-.5)-.12);}
 a*=vK.z*(1.-uInk);if(a<.004)discard;gl_FragColor=vec4(vC,a);}`;
const decals = new Batch(420, { p: 3, s: 3, c: 3, k: 4 }, decalVS, decalFS);
decals.mesh.renderOrder = -2;
let decalY = 0;
function decal(type, x, z, sx, sy, rot, c, u = 0, al = 1, w = 0) {
  const q = C3(c);
  decals
    .set('p', x, 0.5 + (decalY += 0.003), z)
    .set('s', sx, sy, rot)
    .set('c', q.r, q.g, q.b)
    .set('k', type, u, al, w)
    .next();
}
// drops: 0 a bead of water, 1 a thin fleck
const scrapVS = `attribute vec3 p;attribute vec3 s;attribute vec3 c;attribute vec4 k;varying vec2 vU;varying vec3 vC;varying vec4 vK;uniform vec2 uRes;
void main(){vU=position.xy;vC=c;vK=k;vec4 o=projectionMatrix*viewMatrix*vec4(p,1.);vec2 q=position.xy*s.xy;float a=s.z;q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));o.xy+=q*projectionMatrix[1][1]*vec2(uRes.y/uRes.x,1.);gl_Position=o;}`;
const scrapFS = `varying vec2 vU;varying vec3 vC;varying vec4 vK;void main(){float l=length(vU);float w=fwidth(l);float a=(1.-smoothstep(1.-w*1.5,1.,l))*vK.z;if(a<.01)discard;gl_FragColor=vec4(vC,a);}`;
const scraps = new Batch(900, { p: 3, s: 3, c: 3, k: 4 }, scrapVS, scrapFS);
scraps.mesh.renderOrder = 15;
function scrap(x, y, z, sx, sy, rot, c, al = 1) {
  const q = C3(c);
  scraps.set('p', x, y, z).set('s', sx, sy, rot).set('c', q.r, q.g, q.b).set('k', 0, 0, al, 0).next();
}
// one continuous length of cloth
class Ribbon {
  constructor(n, c) {
    n = this.n = (n - 1) * 3 + 1;
    const ge = new THREE.BufferGeometry(),
      I = [];
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 6), 3);
    this.nor = new THREE.BufferAttribute(new Float32Array(n * 6), 3);
    ge.setAttribute('position', this.pos);
    ge.setAttribute('normal', this.nor);
    for (let i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    ge.setIndex(I);
    this.mesh = new THREE.Mesh(
      ge,
      new THREE.ShaderMaterial({
        uniforms: Object.assign({ uC: { value: col(c) } }, GU),
        side: THREE.DoubleSide,
        vertexShader: `varying vec3 vN,vW;void main(){vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform vec3 uC,uLd,c_lt,c_sd,c_f;uniform vec2 uFog;uniform float uInk;varying vec3 vN,vW;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float l=dot(N,uLd)*.5+.5;vec3 c=uC*mix(mix(c_sd,vec3(1.),.45),vec3(1.),smoothstep(.2,.8,l));c=mix(c,c_f,smoothstep(uFog.x,uFog.y,distance(cameraPosition,vW)));gl_FragColor=vec4(c,1.);}`,
      }),
    );
    this.mesh.frustumCulled = false;
  }
  // pts: {x, y, z} with y up; w half width at the neck
  lay(src, w, cam) {
    // smooth the chain: three steps between links
    const pts = this.pts || (this.pts = pool(this.n, () => ({ x: 0, y: 0, z: 0 }))),
      L = src.length - 1;
    for (let i = 0; i < this.n; i++) {
      const j = Math.min(L - 1, Math.floor(i / 3)),
        t = i / 3 - j,
        A = src[Math.max(0, j - 1)],
        Bq = src[j],
        Cq = src[j + 1],
        Dq = src[Math.min(L, j + 2)];
      for (const k of ['x', 'y', 'z'])
        pts[i][k] =
          0.5 *
          (2 * Bq[k] +
            (Cq[k] - A[k]) * t +
            (2 * A[k] - 5 * Bq[k] + 4 * Cq[k] - Dq[k]) * t * t +
            (3 * Bq[k] - A[k] - 3 * Cq[k] + Dq[k]) * t * t * t);
    }
    const a = V3(0, 0, 0),
      b = V3(0, 0, 0),
      c = V3(0, 0, 0);
    for (let i = 0; i < this.n; i++) {
      const p = pts[i],
        q = pts[Math.min(this.n - 1, i + 1)],
        o = pts[Math.max(0, i - 1)];
      a.set(q.x - o.x, q.y - o.y, q.z - o.z).normalize();
      b.set(cam.position.x - p.x, cam.position.y - p.y, cam.position.z - p.z).normalize();
      c.crossVectors(a, b).normalize();
      // the cloth turns as it goes, so light slides along it
      const tw = Math.sin(time * 2.4 - i * 0.18) * 0.5,
        k = w * (0.62 + 0.38 * Math.sin((i / (this.n - 1)) * 2.6 + 0.5)) * (0.78 + 0.22 * Math.cos(tw));
      this.pos.setXYZ(i * 2, p.x + c.x * k, p.y + c.y * k, p.z + c.z * k);
      this.pos.setXYZ(i * 2 + 1, p.x - c.x * k, p.y - c.y * k, p.z - c.z * k);
      b.addScaledVector(c, tw).normalize();
      this.nor.setXYZ(i * 2, b.x, b.y, b.z);
      this.nor.setXYZ(i * 2 + 1, b.x, b.y, b.z);
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }
}

/* ── last pass: only there to part the picture along a great cut ── */
const camOrtho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const mkRT = () => new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.UnsignedByteType, depthBuffer: true, stencilBuffer: true });
const rtMain = mkRT(),
  rtSnap = mkRT();
const lens3 = new THREE.Mesh(
  quadG,
  new THREE.ShaderMaterial({
    uniforms: {
      uA: { value: rtMain.texture },
      uS: { value: rtSnap.texture },
      uRes: GU.uRes,
      uHurt: { value: 0 },
      uSl: { value: new THREE.Vector4() },
      uSk: { value: new THREE.Vector4(0, 0, 0, 0) },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 vU;uniform sampler2D uA,uS;uniform vec2 uRes;uniform float uHurt;uniform vec4 uSl,uSk;
void main(){vec3 c=texture2D(uA,vU).rgb;vec2 v=vU-.5;
 if(uSk.w>.5){vec2 p=gl_FragCoord.xy-uSl.xy,d=uSl.zw,n=vec2(-d.y,d.x);float s=sign(dot(p,n));vec2 q=p-s*(d*uSk.x+n*uSk.y);float h=dot(q,n)*s;
  if(h>0.){c=mix(c,texture2D(uS,(q+uSl.xy)/uRes).rgb,uSk.z);c=mix(c,vec3(.88,.165,.184),(1.-smoothstep(uRes.y*.0016,uRes.y*.0032,h))*uSk.z);}}
 c=mix(c,vec3(.88,.165,.184),uHurt*smoothstep(.05,.62,dot(v,v)*1.6));
 gl_FragColor=vec4(c,1.);}`,
  }),
);
lens3.frustumCulled = false;
const lensScene = new THREE.Scene();
lensScene.add(lens3);

/* ── cameras ── */
const cam3 = new THREE.PerspectiveCamera(30, 1, 12, 14000);
const view = { pitch: 42, zoom: 1.2, title: 1, pool: 0, pads: 1, shine: 0, at: null };
let glQ = 1,
  glTop = 1; // the best quality this machine has shown it can hold
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(1, Math.round(innerWidth * DPR));
  H = Math.max(1, Math.round(innerHeight * DPR));
  cFX.width = W;
  cFX.height = H;
  SC = Math.min(H / 900, W / 700);
  VW = W / SC;
  VH = H / SC;
  UI = Math.max(SC, DPR * Math.min(0.8, innerWidth / 480));
  UW = W / UI;
  UH = H / UI;
  const cs = getComputedStyle($('safe')),
    px = (v) => ((parseFloat(v) || 0) * DPR) / UI;
  safe.t = px(cs.paddingTop);
  safe.r = px(cs.paddingRight);
  safe.b = px(cs.paddingBottom);
  safe.l = px(cs.paddingLeft);
  slice = -1;
  snapReq = false;
  glTop = Math.min(1, Math.sqrt(3.2e6 / (W * H)));
  glQ = Math.min(glQ, glTop);
  sizeGL();
}
let GW = 1,
  GH = 1;
function sizeGL() {
  if (!R3) return;
  GW = Math.max(1, Math.round(W * glQ));
  GH = Math.max(1, Math.round(H * glQ));
  R3.setPixelRatio(1);
  R3.setSize(GW, GH, false);
  rtMain.setSize(GW, GH);
  rtSnap.setSize(GW, GH);
  GU.uRes.value.set(GW, GH);
}
addEventListener('resize', () => resize());
cGL.addEventListener('webglcontextlost', (e) => e.preventDefault());

const _p = V3(0, 0, 0);
// where a point of the world sits in HUD units
function project(x, y, z, o) {
  _p.set(x, y, z).project(cam3);
  o.x = (_p.x * 0.5 + 0.5) * UW;
  o.y = (0.5 - _p.y * 0.5) * UH;
  return o;
}
// where the pointer meets the water
function aimPointer() {
  _p.set(((M.x * DPR) / W) * 2 - 1, 1 - ((M.y * DPR) / H) * 2, 0.5)
    .unproject(cam3)
    .sub(cam3.position);
  if (_p.y > -0.02) return;
  const t = -cam3.position.y / _p.y;
  M.wx = cam3.position.x + _p.x * t;
  M.wy = cam3.position.z + _p.z * t;
}
function present(scene, cam) {
  R3.setRenderTarget(rtMain);
  R3.render(scene, cam);
  R3.setRenderTarget(null);
  R3.render(lensScene, camOrtho);
}
