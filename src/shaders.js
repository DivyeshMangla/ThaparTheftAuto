import { laneStudy, roadStudy } from './renderStudy.js';
// Shared light, haze and the big materials: facades, ground, water, sky.
import * as T from 'three';
import { SUN } from './geometry.js';

export const U = {
  tFar: { value: null }, mFar: { value: new T.Matrix4() }, uSunD: { value: new T.Vector3(...SUN) },
  tOcc: { value: null }, uRect: { value: new T.Vector4(0, 0, 1, 1) }, // campus rectangle: x, z, width, depth
  uTime: { value: 0 },
};
export const SKY = 'vec3(2.07,2.59,3.48)', BOUNCE = 'vec3(2.9,2.45,1.7)';

/* haze: thicker near the ground, blue away from the sun and warm towards it */
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogP;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogP=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif';
export const HAZE = `
vec3 hazeC(vec3 d){float s=max(dot(d,normalize(vec3(${SUN.map((v) => v.toFixed(4)).join()}))),0.);
return mix(vec3(1.55,1.95,2.5),vec3(3.6,3.0,2.25),.55*pow(s,3.)+.3*pow(s,24.));}`;
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
varying vec3 vFogP;uniform vec3 fogColor;
#ifdef FOG_EXP2
uniform float fogDensity;
#endif
${HAZE}
#endif`;
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{float L=length(vFogP);vec3 d=vFogP/max(L,.01);float k=d.y*L/70.;float f=abs(k)<.001?1.:(1.-exp(-k))/k;
float o=fogDensity*L*exp(-max(cameraPosition.y,0.)/70.)*f+max(0.,L-700.)*.00055;o+=max(0.,L-2200.)*.004;gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeC(d),1.-exp(-o));}
#endif`;

/* sun shadows beyond the sharp area near the player come from one big map of the whole campus */
const FAR = `
uniform sampler2D tFar,tOcc;uniform mat4 mFar;uniform vec3 uSunD;uniform vec4 uRect;float gSun=1.;
vec3 wPos(){return cameraPosition+transpose(mat3(viewMatrix))*(-vViewPosition);}
vec3 toW(vec3 v){return transpose(mat3(viewMatrix))*v;}
vec4 occ(vec3 w){vec2 q=(w.xz-uRect.xy)/uRect.zw;vec2 e=step(vec2(0.),q)*step(q,vec2(1.));return mix(vec4(0.),texture2D(tOcc,vec2(q.x,1.-q.y)),e.x*e.y);}
float farSh(vec3 n){vec4 c=mFar*vec4(wPos()+n*.5,1.);vec3 p=c.xyz*.5+.5;if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;
vec2 o=vec2(-.5,.5)/3600.;float z=p.z-.0007,s=.25*dot(step(vec4(z),vec4(textureLod(tFar,p.xy+o.xx,0.).r,textureLod(tFar,p.xy+o.yx,0.).r,textureLod(tFar,p.xy+o.xy,0.).r,textureLod(tFar,p.xy+o.yy,0.).r)),vec4(1.));
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
vec2 e=abs(vDirectionalShadowCoord[0].xy*2.-1.);s=mix(1.,s,smoothstep(.82,.97,max(e.x,e.y)));
#endif
return s;}`;
const LFB = (() => { const s = T.ShaderChunk.lights_fragment_begin, i = s.indexOf('NUM_DIR_LIGHTS > 0'), k = s.indexOf('RE_Direct( directLight', i); return s.slice(0, k) + 'directLight.color*=gSun*farSh(toW(geometryNormal));\n' + s.slice(k); })();

/* adds the far shadow (and an optional patch) to any lit material */
export function lit(m, key = 'lit', patch) {
  const old = Object.hasOwn(m, 'onBeforeCompile') ? m.onBeforeCompile : null;
  m.onBeforeCompile = (s, r) => {
    old?.call(m, s, r); Object.assign(s.uniforms, { tFar: U.tFar, mFar: U.mFar, uSunD: U.uSunD, tOcc: U.tOcc, uRect: U.uRect, uTime: U.uTime });
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', LFB).replace('void main() {', FAR + '\nvoid main() {');
    patch?.(s);
  };
  const k0 = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : ''; m.customProgramCacheKey = () => key + k0; return m;
}
/* sky and ground light on a surface that has no baked light */
export const GI = (ao) => `#include <lights_fragment_maps>
#if defined(RE_IndirectDiffuse)
{vec3 nw=toW(normal);float a=${ao};
 float nearBase=exp(-max(wPos().y,0.)*.62)*(1.-abs(nw.y));
 a*=1.-.20*nearBase;
 iblIrradiance=vec3(0.);irradiance=(${SKY}*(.5+.5*nw.y)*1.25+${BOUNCE}*(.5-.5*nw.y)*(1.17+.16*nearBase))*a;}
#endif
#if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
radiance*=${ao};
#endif`;

/* plain painted pieces: ledges, posts, railings, kerbs */
export const pieces = (o = {}, key = '', patch) => lit(new T.MeshStandardMaterial({ roughness: 0.82, ...o }), 'pc' + key + (o.transparent ? 't' : ''), (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', GI('mix(.72,1.,clamp(wPos().y/5.,0.,1.))*(1.-.3*occ(wPos()).r)*(1.-.4*occ(wPos()).b*step(wPos().y,6.2))'));
  patch?.(s);
});
/* boxes: edges catch the light as if rounded by about 2 cm, tall ones get rain streaks under the top edge and dust near the foot */
export const worn = (streak = 0.3) => (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBp;flat varying vec3 vBh,vBn,vRx,vRy,vRz;').replace('#include <project_vertex>', `#include <project_vertex>
#ifdef USE_INSTANCING
{vec3 L=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vBh=L*.5;vBp=position*L;vBn=normal;mat3 V=mat3(viewMatrix);vRx=V*(instanceMatrix[0].xyz/L.x);vRy=V*(instanceMatrix[1].xyz/L.y);vRz=V*(instanceMatrix[2].xyz/L.z);}
#endif`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBp;flat varying vec3 vBh,vBn,vRx,vRy,vRz;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float r=min(.024,min(vBh.x,min(vBh.y,vBh.z))*.5),px=length(fwidth(vBp));vec3 k=smoothstep(vec3(r),vec3(0.),vBh-abs(vBp))*(1.-abs(vBn))*clamp(1.6-px/r,0.,1.);vec3 l=normalize(vBn+sign(vBp)*k*.85);normal=normalize(vRx*l.x+vRy*l.y+vRz*l.z);}`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
if(vBh.y>.45&&abs(vBn.y)<.5){vec3 w=wPos();float u=abs(vBn.x)>.5?vBp.z:vBp.x,q=u+dot(w.xz,vec2(.31,.17));float a=sin(q*2.3)+sin(q*5.9+1.7)*.8+sin(q*13.7+.4)*.55+sin(q*31.)*.3,t=vBh.y-vBp.y;
float st=smoothstep(.1,2.,a)*exp(-t*.55)+.35*exp(-t*7.);float ft=exp(-max(w.y,0.)*2.6)*(.6+.2*a);diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.58,.52),clamp(${streak.toFixed(2)}*st*1.7+ft*.42,0.,.8));}`);
};
/* door and shopfront glass: frames at the edges, a mullion about every metre, a transom, and a dim room behind */
export const glassMat = () => pieces({ roughness: 0.07 }, 'gls', (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ,vS;varying float vF;').replace('#include <project_vertex>', `#include <project_vertex>
#ifdef USE_INSTANCING
vS=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
#else
vS=vec2(1.);
#endif
vQ=uv*vS;vF=step(.9,abs(normal.z));`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ,vS;varying float vF;float gFr=0.;').replace('#include <color_fragment>', `#include <color_fragment>
if(vF>.5&&vS.x>.9&&vS.y>1.2){float n=max(1.,floor(vS.x/1.15+.5)),w=vS.x/n,a=max(fwidth(vQ.x),fwidth(vQ.y));float mx=abs(fract(vQ.x/w+.5)-.5)*w,e=min(min(mx,min(vQ.y,vS.y-vQ.y)),vS.y>2.6?abs(vQ.y-2.15):9.);
gFr=1.-smoothstep(.035-a*.5,.035+a,e);float hd=step(abs(mx-.13),.018)*step(abs(vQ.y-1.1),.28);gFr=max(gFr,hd);
diffuseColor.rgb=mix(diffuseColor.rgb+vec3(.05,.045,.035)*(1.-vQ.y/vS.y*.6),vec3(.42,.42,.41),gFr);}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.45,gFr);');
});

const V = `#include <common>
attribute vec3 tang;attribute vec2 wuv;attribute vec4 wl;varying vec2 vW;varying vec4 vL;varying vec3 vNw,vTw;`;
const hsh = `float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}`;
const col = (c) => new T.Color(c);
/* walls with real-size windows: set-back glass, frames, sun shadow in the opening, stains */
export function facade(S, tex) {
  const u = {
    uA: { value: new T.Vector4(S.bay ?? 3.4, S.fh ?? 3.4, S.ww ?? 1.6, S.wh ?? 1.5) }, uB: { value: new T.Vector4(S.sill ?? 0.95, S.d ?? 0.22, S.k ?? 3, S.pan ?? 2) },
    uC: { value: new T.Vector4(S.bandH ?? 0, S.lit ?? 0.12, S.dirt ?? 1, S.rib ?? 0) }, cW: { value: col(S.wall) }, cB: { value: col(S.band || S.wall) }, cF: { value: col(S.frame || '#d9d6cd') }, cA: { value: col(S.acc || S.wall) }, cA2: { value: col(S.acc2 || S.acc || S.wall) },
    tD: { value: tex.d }, tN: { value: tex.n },
  };
  return lit(new T.MeshStandardMaterial({ roughness: S.r ?? 0.88 }), 'fac' + (S.mode || '') + (S.arch ? 'a' : ''), (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', V).replace('#include <project_vertex>', '#include <project_vertex>\nvW=wuv;vL=wl;vNw=normal;vTw=tang;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vW;varying vec4 vL;varying vec3 vNw,vTw;uniform vec4 uA,uB,uC;uniform vec3 cW,cB,cF,cA,cA2;uniform sampler2D tD,tN;float gG=0.,gRg=0.;vec3 gIn=vec3(0.);vec2 gNx=vec2(0.);float gOc=1.;
${hsh}
float bx(vec2 p,vec2 h,float a){vec2 q=smoothstep(h+a,h-a,abs(p));${S.arch ? 'float c=h.y-h.x;if(p.y>c)return smoothstep(h.x+a,h.x-a,length(p-vec2(0.,c)));' : ''}return q.x*q.y;}`)
      .replace('#include <map_fragment>', `
vec2 W=vW;float L=vL.x,H=vL.y,fl=floor(W.y/uA.y),aa=max(max(fwidth(W.x),fwidth(W.y))*.6,.002);
float nb=max(1.,floor((L-.5)/uA.x+.5)),bw=L/nb,cu=floor(W.x/bw);vec2 id=vec2(cu+vL.z*17.,fl);
vec2 p=vec2((fract(W.x/bw)-.5)*bw,W.y-fl*uA.y-uB.x-uA.w*.5),hw=vec2(min(uA.z,bw-.3),uA.w)*.5;
float ok=step(2.,L)*step(fl+.5,vL.w)*step(0.,W.y);
vec3 tx=texture2D(tD,W*.21).rgb;float lm=dot(tx,vec3(.33))/.45,mac=dot(texture2D(tD,W*.027+vL.z).rgb,vec3(.33))/.45,st=dot(texture2D(tD,vec2(W.x*.31+vL.z,W.y*.018)).rgb,vec3(.33))/.45;
vec3 c=cW;gNx=(texture2D(tN,W*.21).xy*2.-1.)*.35;
${{
  strip: 'if(mod(cu,uB.z)==floor(uB.z*.5)){float m=smoothstep(bw*.36+aa,bw*.36-aa,abs(p.x))*step(uA.y*.9,W.y);float r=abs(fract(W.y/.16)-.5)*2.;c=mix(c,cA*mix(.55,1.1,mix(r,.6,clamp(aa*8.,0.,1.))),m);ok*=1.-m;}',
  blocks: 'float bk=step(vL.w-2.5,fl)*step(.35,h1(vec2(vL.z*9.,floor(W.x/9.))));c=mix(c,h1(vec2(vL.z*5.,3.))>.5?cA:cA2,bk*step(0.,W.y));',
  brick: 'vec2 b=W/vec2(.23,.076);b.x+=.5*mod(floor(b.y),2.);vec2 e=abs(fract(b)-.5);float mt=max(smoothstep(.44,.48,e.x),smoothstep(.36,.44,e.y));float f0=clamp(1.-aa*14.,0.,1.);c*=mix(1.,.8+.4*h1(floor(b)),f0);c=mix(c,vec3(.42,.37,.32),mt*f0*.8);',
  louvre: 'float r=abs(fract(W.x/.2)-.5)*2.;float f0=clamp(1.-aa*7.,0.,1.);c*=mix(.8,mix(.42,1.2,smoothstep(.15,.6,r)),f0);gNx.x+=(fract(W.x/.2)-.5)*1.4*f0;',
  panel: 'float r=fract(W.x/.18);float f0=clamp(1.-aa*8.,0.,1.);c=W.y>H-2.2?cB:(mod(cu,2.)<.5?cA:c);gNx.x+=sin(r*6.283)*.7*f0;ok*=step(.5,mod(cu,2.))*step(W.y,H-2.2);',
  slab: 'vec2 b=W/vec2(1.2,.9);vec2 e=abs(fract(b)-.5)*vec2(1.2,.9);float j=max(smoothstep(.588,.597,e.x),smoothstep(.438,.447,e.y));c*=(.86+.26*h1(floor(b)+vL.z))*(1.-.5*j*clamp(1.-aa*12.,0.,1.));',
}[S.mode] || ''}
c=mix(c,cB,uC.x>0.?smoothstep(uC.x+aa,uC.x-aa,W.y-fl*uA.y)*step(.5,fl):0.);
${S.cell || ''}
c*=mix(1.,lm,.35)*mix(1.,mac,.4*uC.z);
float top=smoothstep(H-3.2,H,W.y)*smoothstep(1.05,.7,st),low=exp(-max(W.y,0.)*1.6)*(.4+.5*mac);
float w0=ok*bx(p,hw,aa),und=ok*step(p.y,-hw.y)*smoothstep(hw.x+.1,hw.x-.1,abs(p.x))*smoothstep(-hw.y-1.3,-hw.y,p.y)*smoothstep(1.1,.7,st);
c*=1.-uC.z*(.5*top+.42*low+.3*und);
vec3 Vw=normalize(cameraPosition-wPos());vec3 vt=vec3(dot(Vw,vTw),Vw.y,max(dot(Vw,vNw),.12)),sn=vec3(dot(uSunD,vTw),uSunD.y,dot(uSunD,vNw));
vec2 p2=p-vt.xy/vt.z*uB.y;float in2=bx(p2,hw,aa),g=w0*in2;
float pt=2.*hw.x/uB.w,mu=abs(fract((p2.x+hw.x)/pt+.5)-.5)*pt,eg=min(min(hw.x-abs(p2.x),hw.y-abs(p2.y)),min(mu,abs(p2.y-hw.y*.45)+.012));
float fr=g*(1.-smoothstep(.032-aa*.5,.032+aa,eg))*clamp(.09/max(aa,.02),0.,1.);
if(sn.z>.02){vec2 p3=p2+sn.xy/sn.z*uB.y;gSun=mix(1.,bx(p3,hw,.03+aa),w0);}
c=mix(c,cW*.8,w0*(1.-in2));gOc=1.-.45*w0;
float hr=h1(id),h2=h1(id+7.7);vec3 cur=h2>.66?vec3(.42,.36,.27):h2>.33?vec3(.28,.33,.38):vec3(.4,.2,.16);
float drape=step(hr,.45)*step(.15+.7*h2,abs(p2.x)/hw.x+.35)*(.7+.3*sin(p2.x*46.));
gIn=mix(vec3(.018,.022,.026),cur*.32,drape);gG=g*(1.-fr);
c=mix(c,cF,fr);diffuseColor.rgb=mix(c,vec3(.02),gG);
totalEmissiveRadiance+=gG*step(1.-uC.y,h1(id+3.3))*vec3(1.1,.8,.45)*.55*(1.-drape);`)
      .replace('#include <normal_fragment_maps>', `{vec3 Tn=normalize((viewMatrix*vec4(vTw,0.)).xyz),Bn=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec2 q=mix(gNx*clamp(1.-length(vViewPosition)/160.,0.,1.),(vec2(h1(floor(vW/uA.xy)+2.),h1(floor(vW/uA.xy)+5.))-.5)*.035,gG);normal=normalize(normal+Tn*q.x+Bn*q.y);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.07,gG);')
      .replace('#include <emissivemap_fragment>', '')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.diffuseColor=mix(material.diffuseColor,gIn,gG);material.specularColor=mix(material.specularColor,vec3(.13,.15,.165),gG);')
      .replace('#include <lights_fragment_maps>', GI('gOc*mix(.55,1.,clamp(vW.y/9.,0.,1.))*(1.-.35*occ(wPos()).r)'));
  });
}

/* the ground: grass, asphalt, paving, sand and painted lines, chosen by maps drawn from the campus plan */
export function groundMat(tex, maps, far) {
  return lit(new T.MeshStandardMaterial({ roughness: 0.95 }), 'gnd' + (far ? 'f' : ''), (s) => {
    Object.assign(s.uniforms, { tA: { value: maps.a }, tB: { value: maps.b || null }, tG: { value: tex.g }, tGN: { value: tex.gn }, tR: { value: tex.r }, tRN: { value: tex.rn }, tP: { value: tex.p }, tPN: { value: tex.pn }, uR2: { value: maps.rect } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <project_vertex>', '#include <project_vertex>\nvP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;uniform sampler2D tA,tB,tG,tGN,tR,tRN,tP,tPN;uniform vec4 uR2;vec3 gN=vec3(0.,0.,1.);float gR=.95;
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}float ed(float m){float w=max(fwidth(m)*.7,.03);return smoothstep(.5-w,.5+w,m);}`)
      .replace('#include <map_fragment>', `
vec2 P=vP.xz,q=(P-uR2.xy)/uR2.zw;vec2 Q=vec2(q.x,1.-q.y);vec4 A=texture2D(tA,Q);
float big=lu(texture2D(tG,P*.0065).rgb)/.23,md=lu(texture2D(tG,P*.041+.3).rgb)/.23,fi=lu(texture2D(tG,P*.31).rgb)/.23,f2=lu(texture2D(tG,P.yx*.117+.7).rgb)/.23;vec4 O=occ(vP);
float dry=clamp(smoothstep(.85,1.35,big*.6+md*.4)*.75+O.g*.55,0.,1.);
vec3 gr=mix(vec3(.082,.150,.030),vec3(.180,.180,.070),dry)*mix(.62,1.25,clamp(fi*.55+f2*.3,0.,1.4));
gr=mix(gr,texture2D(tG,P*.25).rgb*vec3(1.05,.92,.72),smoothstep(.55,.95,dry)*.75);gN=mix(vec3(0.,0.,1.),texture2D(tGN,P*.31).xyz*2.-1.,.9);
vec3 du=vec3(.46,.355,.24)*(.55+.45*fi*.9)*(.8+.25*md);
// Use a rotated sample at a second scale to break up repeated pavement tiles.
vec2 rp=mat2(.8,.6,-.6,.8)*P;
vec3 rd=mix(texture2D(tR,P*.19).rgb,texture2D(tR,rp*.117+.341).rgb,.18+.2*smoothstep(.78,1.28,md));float rl=lu(rd);rd=mix(rd,vec3(rl),.6)*vec3(.88,.87,.86)*(.72+.35*md);rd*=1.-.22*smoothstep(1.05,1.5,big);
vec3 pv=texture2D(tP,P*.36).rgb*vec3(1.02,.9,.8)*(.75+.3*md);
float r=ed(A.r),g=ed(A.g),b=ed(A.b);
float roots=smoothstep(.38,.96,O.g+.145*(fi-1.));
gr=mix(gr,du*vec3(.52,.53,.46),roots*.64);
gr*=.94+.115*clamp(md-.55,0.,1.);
rd*=.95+.094*clamp(f2-.55,0.,1.);
vec3 c=gr;c=mix(c,du,b);if(b>.5)gN.xy*=.6;c=mix(c,pv,g);if(g>.5)gN=texture2D(tPN,P*.36).xyz*2.-1.;c=mix(c,rd,r);if(r>.5){gN=texture2D(tRN,P*.19).xyz*2.-1.;gR=clamp(.83+.09*(md-1.)+.065*(fi-1.),.69,.95);}
float edge=smoothstep(.12,.5,A.r)*(1.-r);c=mix(c,du*.8,edge*.75*(1.-g));
${far ? '' : 'vec4 B=texture2D(tB,Q);float ba=smoothstep(.35,.65,B.a);c=mix(c,B.rgb/max(B.a,.01)*(.8+.22*fi)*(.85+.2*md),ba);if(ba>.5){gN.xy*=.3;gR=.8;}'}
diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>', '{float k=clamp(1.-length(vViewPosition)/120.,0.,1.);normal=normalize((viewMatrix*vec4(gN.x*k,max(gN.z,.4),gN.y*k,0.)).xyz);}')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <lights_fragment_maps>', GI('(1.-.72*occ(vP).r)*(1.-.51*occ(vP).g)*.96').replace('radiance*=', 'radiance*=.45*'));
    if(tex.rr) roadStudy(s,tex);
  });
}

/* cycle track (kind 0: red, white lines) and footpath (kind 1: tan pavers). uv is metres across and along */
export const pathMat = (tex, kind) => lit(new T.MeshStandardMaterial({ roughness: 0.6, polygonOffset: true, polygonOffsetFactor: kind ? -2 : -4, polygonOffsetUnits: kind ? -2 : -4 }), 'path' + kind, (s) => {
  if(tex.rr) laneStudy(s,tex,kind);
  Object.assign(s.uniforms, { tR: { value: tex.r }, tP: { value: tex.p }, tG: { value: tex.g } });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=uv;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vM;uniform sampler2D tR,tP,tG;float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
float band(float d,float h){float w=max(fwidth(d),.004);return (1.-smoothstep(h-w,h+w,d))*min(1.,h*2./w);}`)
    .replace('#include <map_fragment>', `vec2 P=wPos().xz;float md=lu(texture2D(tG,P*.041+.3).rgb)/.23,big=lu(texture2D(tG,P*.0125).rgb)/.23,fi=lu(texture2D(tR,P*.45).rgb),a=abs(vM.x);
${kind === 2 ? `float e=.95+.18*(md-1.)-a+.25*(fi-.3);if(e<.0)discard;vec3 c=texture2D(tG,P*.33).rgb*vec3(.72,.60,.46)*(.7+.35*md);` : kind ? `vec3 c=texture2D(tP,vM*.42).rgb*vec3(1.75,1.42,1.08)*(.75+.28*md);c=mix(c,vec3(.36,.34,.31)*(.8+.3*md),smoothstep(1.17,1.19,a));`
    : `float cell=floor(vM.y/2.4);vec3 c=vec3(.46,.014,.052)*(.72+.75*fi)*(.86+.16*md)*(.95+.1*fract(sin(cell*91.7)*437.5));c=mix(c,vec3(.33,.10,.075),clamp((big-1.05)*.55,0.,.3));
float j=abs(fract(vM.y/2.4+.5)-.5)*2.4;c*=1.-.45*band(j,.007);c*=1.-.25*band(abs(vM.x-.55),.005);
float ln=band(abs(a-1.32),.055),v=mod(vM.y,1.57)-.785;ln=max(ln,band(a,.062)*band(abs(v),.425));
// Faded opposing directional arrows along the two cycle lanes.
float along=(mod(vM.y+6.,34.)-17.)*sign(vM.x), across=abs(a-.68);
float shaft=band(across,.056)*band(abs(along+.19),.465);
float head=band(abs(across*.99+along*.66-.414),.064)*band(abs(along-.399),.263);
ln=max(ln,max(shaft,head)*.81);
c*=1.-.17*smoothstep(.97,1.46,a)*(.66+.34*md);
c=mix(c,vec3(.72,.70,.64)*(.8+.2*md),ln*(.97-.3*smoothstep(.2,.42,fi)));c=mix(c,vec3(.16,.125,.08),.55*smoothstep(1.4,1.5,a+.06*(md-1.)));`}
diffuseColor.rgb=c;`)
    .replace('#include <roughnessmap_fragment>', `float roughnessFactor=${kind ? '.88' : '.55'}+.2*md-.1;`)
    .replace('#include <lights_fragment_maps>', GI('(1.-.6*occ(wPos()).r)*(1.-.45*occ(wPos()).g)*.96').replace('radiance*=', 'radiance*=.6*'));
});

export const waterMat = (c = '#1d2b1c', o = 1) => lit(new T.MeshStandardMaterial({ color: c, roughness: 0.05, userData: { water: true }, transparent: o < 1, opacity: o }), 'wat', (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
    .replace('#include <normal_fragment_maps>', `{vec3 w=wPos();vec2 q=w.xz;float t=uTime;vec2 n=vec2(0.);for(int i=0;i<4;i++){float f=1.3*pow(1.9,float(i)),a=float(i)*2.4+.6;vec2 d=vec2(cos(a),sin(a));n+=d*cos(dot(q,d)*f+t*sqrt(f)*1.3+float(i)*1.7)*.02;}
normal=normalize((viewMatrix*vec4(n.x,1.,n.y,0.)).xyz);}`)
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.05);')
    .replace('#include <lights_fragment_maps>', GI('1.'));
});

/* the photographed sky, cleaned up, with haze along the horizon */
export function skyDome(sky, yaw) {
  const m = new T.Mesh(new T.SphereGeometry(3000, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: sky }, y: { value: yaw } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader: `varying vec3 d;uniform sampler2D t;uniform float y;${HAZE}
void main(){vec3 n=normalize(d);vec3 r=vec3(n.x,max(n.y,.004),n.z);float a=atan(r.z,r.x)+y;vec2 q=vec2(a/6.2831853+.5,asin(clamp(normalize(r).y,-1.,1.))/3.1415927+.5);
vec3 c=textureLod(t,q,0.).rgb;c=min(c,vec3(60.));float l=dot(c,vec3(.25,.6,.15));c=max(mix(vec3(l),c,1.22),0.)*3.1;
vec3 h=hazeC(n);c=mix(c,h,exp(-max(n.y,0.)*7.5)*.93);if(n.y<0.)c=mix(h,h*.8,min(1.,-n.y*3.));gl_FragColor=vec4(c,1.);}`,
  }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}
