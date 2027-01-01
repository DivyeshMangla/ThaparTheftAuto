// Realism effects that attach to the running scene from outside: volumetric clouds,
// screen space reflections, sunlit dust and falling leaves. Main scene code only has to expose window.__s.
// Press G to compare with and without. ?fx=0 starts with everything off.
import * as T from 'three';
import { Effect, EffectPass, EffectAttribute } from 'postprocessing';

const QUAD = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

/* tiling 3D noise: R = billowy cloud shapes, G = fine wisps */
function noise3D(N = 64) {
  let sd = 11; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647);
  const worley = (f) => {
    const P = Float32Array.from({ length: f * f * f * 3 }, rn);
    return (x, y, z) => {
      x *= f; y *= f; z *= f; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let b = 9;
      for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
        const c = (((Z + k + f) % f) * f * f + ((Y + j + f) % f) * f + ((X + i + f) % f)) * 3;
        const a = X + i + P[c] - x, d = Y + j + P[c + 1] - y, e = Z + k + P[c + 2] - z; b = Math.min(b, a * a + d * d + e * e);
      }
      return 1 - Math.min(1, Math.sqrt(b));
    };
  };
  const value = (f) => {
    const P = Float32Array.from({ length: f * f * f }, rn), s = (t) => t * t * (3 - 2 * t), at = (x, y, z) => P[(z % f) * f * f + (y % f) * f + (x % f)];
    return (x, y, z) => {
      x *= f; y *= f; z *= f; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = s(x - X), v = s(y - Y), w = s(z - Z), L = (a, b, t) => a + (b - a) * t;
      const pl = (q) => L(L(at(X, Y, q), at(X + 1, Y, q), u), L(at(X, Y + 1, q), at(X + 1, Y + 1, q), u), v); return L(pl(Z), pl(Z + 1), w);
    };
  };
  const w1 = worley(4), w2 = worley(8), w3 = worley(16), v1 = value(4), v2 = value(8), v3 = value(16), D = new Uint8Array(N ** 3 * 2), V = new Float32Array(N ** 3);
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 2) {
    const a = x / N, b = y / N, c = z / N, B = w2(a, b, c), W = w3(a, b, c), p = v1(a, b, c) * 0.55 + v2(a, b, c) * 0.3 + v3(a, b, c) * 0.15;
    V[o / 2] = p * 0.5 + (w1(a, b, c) * 0.6 + B * 0.3 + W * 0.1) * 0.5; D[o + 1] = 255 * (B * 0.4 + W * 0.6);
  }
  let av = 0, sq = 0; for (const v of V) { av += v / V.length; sq += (v * v) / V.length; } const k = 0.2 / Math.sqrt(sq - av * av); // spread evenly around one half
  for (let i = 0; i < V.length; i++) D[i * 2] = 255 * Math.min(1, Math.max(0, 0.5 + (V[i] - av) * k));
  const t = new T.Data3DTexture(D, N, N, N); t.format = T.RGFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

/* Clouds are ray marched into a map of the whole sky, one strip per frame, and blended from the last finished map
   to the newest. They are over 900 m up, so walking does not need its own parallax. */
class Clouds {
  constructor(R, W = 3072, H = 768, strips = 48) {
    Object.assign(this, { R, W, H, strips, i: 0, t: 0 });
    const mk = () => new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    this.rt = [mk(), mk(), mk()];
    this.m = new T.ShaderMaterial({
      depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: QUAD,
      uniforms: { tN: { value: noise3D() }, uT: { value: 0 }, uSun: { value: new T.Vector3(0, 1, 0) }, uCover: { value: 0.42 } },
      // textureLod, not texture: inside the loop, automatic detail levels are undefined and drew no clouds on Intel graphics
      fragmentShader: `precision highp sampler3D;varying vec2 vUv;uniform sampler3D tN;uniform float uT,uCover;uniform vec3 uSun;
const float B=950.,TP=2050.;
float dens(vec3 p,float fine,float clear){float h=(p.y-B)/(TP-B);if(h<0.||h>1.)return 0.;vec3 q=p+vec3(uT*9.,0.,uT*4.);
float big=textureLod(tN,vec3(q.xz/15000.,.37),0.).r;float cv=uCover+(big-.5)*.8-clear;
float n=textureLod(tN,q/vec3(3400.,2600.,3400.),0.).r;float shape=smoothstep(0.,.1,h)*(1.-smoothstep(.25+.5*big,1.,h));
float d=n-1.05+shape*cv;if(d<=0.)return 0.;if(fine>.5)d-=(1.-textureLod(tN,q/560.+vec3(0.,uT*.004,0.),0.).g)*.13*(1.-d);return max(d,0.)*.055;}
float hg(float c,float g){return (1.-g*g)/(12.566*pow(1.+g*g-2.*g*c,1.5));}
float h1(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float a=(vUv.x-.5)*6.2831853,y=max(vUv.y*vUv.y,.002),r=sqrt(max(0.,1.-y*y));vec3 d=vec3(cos(a)*r,y,sin(a)*r);
float yy=sqrt(y*y+.0016),t0=B/yy,t1=min(TP/yy,t0+9000.);const int N=80;float dt=(t1-t0)/float(N),t=t0+dt*h1(gl_FragCoord.xy);
float mu=dot(d,uSun),clear=.5*smoothstep(.9,.99,mu),ph=mix(hg(mu,.75),hg(mu,-.2),.55)+.045,Tr=1.;vec3 C=vec3(0.);
for(int i=0;i<N;i++){vec3 p=vec3(d.x,yy,d.z)*t;float s=dens(p,1.,clear);if(s>0.){
float od=0.,ls=40.;vec3 q=p;for(int j=0;j<5;j++){q+=uSun*ls;od+=dens(q,0.,clear)*ls;ls*=1.7;}
float h=(p.y-B)/(TP-B),lit=max(exp(-od),.28*exp(-od*.22))*(1.-.55*exp(-s*70.));
vec3 L=vec3(1.,.93,.82)*105.*ph*lit+mix(vec3(.95,1.12,1.35),vec3(1.7,2.1,2.7),h)*1.05;
float k=exp(-s*dt);C+=Tr*(1.-k)*L;Tr*=k;if(Tr<.01)break;}t+=dt;}
float f=smoothstep(.02,.16,y);gl_FragColor=vec4(C*f,mix(1.,Tr,f));}`,
    });
    this.sc = new T.Scene(); this.sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.m)); this.sc.children[0].frustumCulled = false; this.cam = new T.Camera();
  }
  strip(i, n = 1) {
    const { R } = this, t = this.rt[2], w = this.W / this.strips, old = R.getRenderTarget(), ac = R.autoClear, s = R.shadowMap, au = s.autoUpdate, nu = s.needsUpdate;
    s.autoUpdate = s.needsUpdate = false; R.autoClear = false; t.scissorTest = true; t.scissor.set(i * w, 0, w * n, this.H); R.setRenderTarget(t); R.render(this.sc, this.cam); R.setRenderTarget(old); R.autoClear = ac; s.autoUpdate = au; s.needsUpdate = nu;
  }
  turn() { this.rt.unshift(this.rt.pop()); this.m.uniforms.uT.value = this.t; this.i = 0; } // rt[0] newest, rt[1] the one before, rt[2] being drawn
  update(dt, sun) {
    this.t += dt; this.m.uniforms.uSun.value.copy(sun);
    if (!this.ready) { for (let k = 0; k < 2; k++) { this.strip(0, this.strips); this.turn(); } this.ready = true; }
    this.strip(this.i); if (++this.i === this.strips) this.turn();
  }
  get mix() { return this.i / this.strips; }
}

/* reflections on glossy surfaces, then clouds in the open sky */
class SkyAndReflections extends Effect {
  constructor() {
    super('SkyAndReflections', `uniform sampler2D tA,tB,tM,tMD;uniform float uMix,uCl,uRe,uTm;uniform mat4 uP,uIP,uCW;
vec3 vAt(vec2 q,float z){vec4 p=uIP*vec4(vec3(q,z)*2.-1.,1.);return p.xyz/p.w;}
void mainImage(const in vec4 col,const in vec2 uv,const in float depth,out vec4 o){o=col;
if(depth>=.9999999){if(uCl>0.){vec3 d=normalize(mat3(uCW)*vAt(uv,.5));if(d.y>0.){vec2 q=vec2(atan(d.z,d.x)/6.2831853+.5,sqrt(d.y));vec4 c=mix(textureLod(tB,q,0.),textureLod(tA,q,0.),uMix);
float hz=exp(-d.y*5.)*.75;c=mix(c,vec4(0.,0.,0.,1.),hz);o.rgb=mix(col.rgb,col.rgb*c.a+c.rgb,uCl);}}return;}
if(uRe<=0.)return;vec4 m=textureLod(tM,uv,0.);if(m.a<.01)return;vec3 p=vAt(uv,depth);float mz=vAt(uv,textureLod(tMD,uv,0.).r).z;if(abs(mz-p.z)>.02+.004*abs(p.z))return;
vec3 n=normalize(m.xyz*2.-1.),wn=mat3(uCW)*n;bool water=m.a>1.5;if(water)m.a-=2.;else if(wn.y>.9)m.a*=.32;if(water && wn.y>.9){vec2 w=(uCW*vec4(p,1.)).xz;wn.xz+=.012*vec2(sin(w.x*2.1+uTm*1.3)+sin(w.y*3.7-uTm),cos(w.y*2.4+uTm*1.1)+sin(w.x*4.3+uTm*1.7));n=normalize(transpose(mat3(uCW))*wn);}
vec3 v=normalize(p),r=reflect(v,n);float F=.05+.95*pow(1.-max(dot(-v,n),0.),5.);
float st=.35,t=st*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+.05,pt=0.;vec2 hit=vec2(-1.);
for(int i=0;i<40;i++){vec3 q=p+n*.03+r*t;if(q.z>-.1)break;vec4 c=uP*vec4(q,1.);vec2 s=c.xy/c.w*.5+.5;if(any(lessThan(s,vec2(0.)))||any(greaterThan(s,vec2(1.))))break;
float D=readDepth(s);if(D<.9999999){float e=vAt(s,D).z-q.z;if(e>0.&&e<st*1.6+.25){float a=pt,b=t;for(int k=0;k<6;k++){float h=(a+b)*.5;vec3 g=p+n*.03+r*h;vec4 u=uP*vec4(g,1.);s=u.xy/u.w*.5+.5;if(vAt(s,readDepth(s)).z>g.z)b=h;else a=h;}hit=s;break;}}
pt=t;t+=st;st*=1.13;}
if(hit.x<0.)return;vec2 e=smoothstep(vec2(0.),vec2(.12),hit)*smoothstep(vec2(0.),vec2(.12),1.-hit);
o.rgb=mix(col.rgb,min(textureLod(inputBuffer,hit,0.).rgb,vec3(12.))*F+col.rgb*.12,e.x*e.y*m.a*uRe);}`, {
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map(Object.entries({ tA: null, tB: null, tM: null, tMD: null, uMix: 0, uCl: 1, uRe: 1, uTm: 0, uP: new T.Matrix4(), uIP: new T.Matrix4(), uCW: new T.Matrix4() }).map(([k, v]) => [k, new T.Uniform(v)])),
    });
  }
}

/* a second tiny scene holding only the glossy surfaces, so reflections know where they are and which way they face.
   Mask alpha carries reflection strength plus 2 for water. A material joins when its roughness is below 0.3, or when it sets userData.ssr (0 to 1). */
class Glossy {
  constructor(sc) {
    this.src = sc; this.sc = new T.Scene(); this.sc.matrixWorldAutoUpdate = false; this.map = new Map();
    this.rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: T.HalfFloatType }); this.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  }
  scan() {
    const seen = new Set();
    this.src.traverse((o) => {
      const m = o.material; if (!o.isMesh || !m || Array.isArray(m)) return; const s = m.userData.ssr ?? (m.isMeshStandardMaterial && m.roughness < 0.3 ? 1 - m.roughness : 0); if (!s) return;
      seen.add(o); if (this.map.has(o)) return;
      const mt = new T.ShaderMaterial({ side: m.side, uniforms: { s: { value: s + (m.userData.water ? 2 : 0) } }, vertexShader: `varying vec3 n;void main(){vec4 p=vec4(position,1.);vec3 q=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;q=mat3(instanceMatrix)*q;
#endif
n=normalMatrix*q;gl_Position=projectionMatrix*modelViewMatrix*p;}`, fragmentShader: 'varying vec3 n;uniform float s;void main(){gl_FragColor=vec4(normalize(n)*(gl_FrontFacing?.5:-.5)+.5,s);}' });
      const c = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, mt, 0) : new T.Mesh(o.geometry, mt); if (o.isInstancedMesh) c.instanceMatrix = o.instanceMatrix;
      c.matrixAutoUpdate = false; c.frustumCulled = o.frustumCulled && !o.isInstancedMesh; this.sc.add(c); this.map.set(o, c);
    });
    for (const [o, c] of this.map) if (!seen.has(o)) { this.sc.remove(c); c.material.dispose(); this.map.delete(o); }
  }
  render(R, cam) {
    for (const [o, c] of this.map) { c.matrixWorld.copy(o.matrixWorld); c.visible = o.visible; if (o.isInstancedMesh) c.count = o.count; }
    const old = R.getRenderTarget(), s = R.shadowMap, au = s.autoUpdate, nu = s.needsUpdate, col = R.getClearColor(new T.Color()), al = R.getClearAlpha();
    s.autoUpdate = s.needsUpdate = false; R.setClearColor(0, 0); R.setRenderTarget(this.rt); R.clear(); R.render(this.sc, cam); R.setRenderTarget(old); R.setClearColor(col, al); s.autoUpdate = au; s.needsUpdate = nu;
  }
}

/* particles live in a box that follows the camera and wraps round, and read the sun's shadow map so they only light up in sunbeams */
const SUNLIT = `#include <packing>
uniform sampler2D tS;uniform mat4 mS;uniform float uHas,uT;uniform vec3 uC,uSun;
float sunAt(vec3 w){if(uHas<.5)return 1.;vec4 c=mS*vec4(w,1.);vec3 p=c.xyz/c.w;if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;return step(p.z-.001,unpackRGBAToDepth(textureLod(tS,p.xy,0.)));}`;
function particles(sc, U) {
  const rnd3 = (n) => new T.InstancedBufferAttribute(Float32Array.from({ length: n * 3 }, Math.random), 3);
  const ND = 1400, dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(rnd3(ND).array, 3));
  const dust = new T.Points(dg, new T.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `${SUNLIT}
uniform float uPx;varying float a;void main(){vec3 B=vec3(16.,8.,16.);vec3 q=position*B+vec3(uT*.12,-uT*.02,uT*.07)+.25*sin(uT*.4+position.yzx*40.);vec3 w=mod(q-uC+B*.5,B)-B*.5+uC;
vec3 r=w-uC;float l=length(r),mu=max(dot(r/l,uSun),0.);a=sunAt(w)*(.05+.95*pow(mu,5.))*smoothstep(8.,4.,l)*smoothstep(.4,1.2,l);
gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);float s=uPx*(.004+.005*position.x)/max(gl_Position.w,.1);a*=min(s*s,1.);gl_PointSize=clamp(s,1.,7.);}`,
    fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.88,.7)*2.6*a*max(0.,1.-d*d),1.);}',
  }));
  const lg = new T.InstancedBufferGeometry(), pl = new T.PlaneGeometry(0.075, 0.045, 2, 1); lg.index = pl.index; lg.attributes.position = pl.attributes.position; lg.attributes.uv = pl.attributes.uv; lg.setAttribute('sd', rnd3(110)); lg.instanceCount = 110;
  const leaves = new T.Mesh(lg, new T.ShaderMaterial({
    uniforms: U, side: T.DoubleSide,
    vertexShader: `${SUNLIT}
uniform float uOpen;attribute vec3 sd;varying vec3 c;varying vec2 vU;void main(){vU=uv;vec3 B=vec3(44.,11.,44.);float ph=sd.x*50.;
vec3 q=sd*B+vec3(uT*.55+sin(uT*1.1+ph)*.5,-uT*(.5+.35*sd.y),uT*.25+cos(uT*.9+ph)*.5);vec3 w=mod(q-uC+B*.5,B)-B*.5+uC;
float a=uT*(1.2+sd.z*2.)+ph,b=sin(uT*1.7+ph)*1.1,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);vec3 p=position;p.z+=p.x*p.x*6.;mat3 M=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca)*mat3(1.,0.,0.,0.,cb,sb,0.,-sb,cb);
float L=length(w-uC);p*=uOpen*smoothstep(.8,2.,L)*smoothstep(22.,17.,L);vec3 n=M*vec3(0.,0.,1.);float s=sunAt(w);
c=mix(vec3(.30,.20,.05),vec3(.13,.17,.04),step(.45,sd.y))*(.7+.6*sd.z)*(1.1+s*(4.6*abs(dot(n,uSun))));gl_Position=projectionMatrix*viewMatrix*vec4(w+M*p,1.);}`,
    fragmentShader: 'varying vec3 c;varying vec2 vU;void main(){float w=.5*pow(max(sin(vU.x*3.1416),0.),.8);if(abs(vU.y-.5)>w)discard;gl_FragColor=vec4(c,1.);}',
  }));
  for (const o of [dust, leaves]) { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; sc.add(o); }
  dust.renderOrder = 5; return [dust, leaves];
}

export function attach(s, { on = true } = {}) {
  const { comp, sc, cam, sun, R } = s, sunD = new T.Vector3(), sz = new T.Vector2(), clouds = new Clouds(R), eff = new SkyAndReflections(), gloss = new Glossy(sc);
  const U = { tS: { value: null }, mS: { value: new T.Matrix4() }, uHas: { value: 0 }, uT: { value: 0 }, uC: { value: new T.Vector3() }, uSun: { value: sunD }, uPx: { value: 1 }, uOpen: { value: 1 } }, parts = particles(sc, U);
  const passes = [new EffectPass(cam, eff)]; passes.forEach((p) => comp.addPass(p, comp.passes.length - 1)); // before bloom and tone mapping
  let time = 0, n = 0, base = Infinity; const u = (k, v) => (eff.uniforms.get(k).value = v), draw = comp.render.bind(comp);
  const api = { clouds, eff, gloss, parts, passes, on: true, set(v) { api.on = v; passes.forEach((p) => (p.enabled = v)); parts.forEach((p) => (p.visible = v)); } };
  comp.render = (dt) => {
    if (!api.on) return draw(dt); time += dt;
    sunD.copy(sun.position).sub(sun.target.position).normalize(); cam.updateMatrixWorld(); R.getDrawingBufferSize(sz);
    if (gloss.rt.width !== sz.x || gloss.rt.height !== sz.y) gloss.rt.setSize(sz.x, sz.y);
    if (n++ % 120 === 0) gloss.scan();
    clouds.update(dt, sunD); gloss.render(R, cam);
    u('tA', clouds.rt[0].texture); u('tB', clouds.rt[1].texture); u('uMix', clouds.mix); u('tM', gloss.rt.texture); u('tMD', gloss.rt.depthTexture); u('uTm', time);
    u('uP', cam.projectionMatrix); u('uIP', cam.projectionMatrixInverse); u('uCW', cam.matrixWorld);
    // leaves do not fall under cover
    const ex = R.toneMappingExposure; base = Math.min(base, ex); U.uOpen.value = Math.max(0, 1 - (ex / base - 1) * 1.2);
    U.uT.value = time; U.uC.value.copy(cam.position); U.uPx.value = sz.y / Math.tan((cam.fov * Math.PI) / 360); const mp = sun.shadow.map; U.uHas.value = mp ? 1 : 0; if (mp) { U.tS.value = mp.texture; U.mS.value.copy(sun.shadow.matrix); }
    draw(dt);
  };
  addEventListener('keydown', (e) => { if (e.code === 'KeyG' && !e.repeat) api.set(!api.on); });
  api.set(on); return (window.__fx = api);
}

const q = new URLSearchParams(location.search);
(function wait() { window.__s?.comp ? attach(window.__s, { on: q.get('fx') !== '0' }) : setTimeout(wait, 100); })();
