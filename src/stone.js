// Real-scale stone: every slab is laid out in metres with its own tone, scanned grain and joints.
import * as T from 'three';
export function giMaterial(params, o = {}) {
  const m = new T.MeshStandardMaterial({ ...params, shadowSide: T.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tD: { value: o.diff || null }, tN: { value: o.nor || null }, uA: { value: new T.Vector4(o.w || 1, o.h || 1, o.rough || 0, o.scale || 0.5) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 gi;attribute vec3 tang;attribute vec2 wuv;varying vec3 vGi;varying vec3 vTg;varying vec2 vW;varying vec3 vP;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
vGi=gi;vW=wuv;vTg=normalMatrix*tang;vec4 wp4=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp4=instanceMatrix*wp4;
#endif
vP=(modelMatrix*wp4).xyz;`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGi;varying vec3 vTg;varying vec2 vW;varying vec3 vP;uniform sampler2D tD,tN;uniform vec4 uA;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float gLum=1.;vec3 gN=vec3(0.,0.,1.);`);
    f = f.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
#if defined(RE_IndirectDiffuse)
irradiance=vec3(0.);iblIrradiance=vGi*1.45+vec3(.30,.27,.23);
#endif
#if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
radiance*=clamp(dot(vGi,vec3(.3,.5,.2))/2.2,0.03,1.);
#endif`);
    if (o.kind === 'slab') f = f.replace('#include <map_fragment>', `
vec2 W=vW;float c0=floor(W.x/uA.x);float sh=h1(vec2(c0,3.7));float hh=uA.y*(.8+.5*h1(vec2(c0,9.1)));float y=W.y/hh+sh;vec2 id=vec2(c0,floor(y));
vec2 e=vec2(fract(W.x/uA.x),fract(y));vec2 dd=min(e,1.-e)*vec2(uA.x,hh);float aa=max(fwidth(W.x),fwidth(W.y));
float jw=.004;float jt=(1.-smoothstep(jw-aa*.5,jw+aa,min(dd.x,dd.y)))*clamp(jw*2./max(aa,1e-4),0.,1.);
float r1=h1(id+.5),r2=h1(id*1.7+8.),r3=h1(id*2.3+31.);vec2 q=W*uA.w+vec2(r2,r3)*7.;vec2 qx=dFdx(W)*uA.w,qy=dFdy(W)*uA.w;
if(r3>.5){q=q.yx;qx=qx.yx;qy=qy.yx;}
vec3 tx=textureGrad(tD,q,qx,qy).rgb;gLum=dot(tx,vec3(.3,.6,.1))/.42;gN=textureGrad(tN,q,qx,qy).xyz*2.-1.;gN.xy*=uA.z;
float big=dot(texture2D(tD,W*.021).rgb,vec3(.33))/.42;float mid=dot(texture2D(tD,W*.11+.3).rgb,vec3(.33))/.42;
vec3 t=mix(vec3(.80,.78,.80),vec3(1.16,1.14,1.12),r1);t*=mix(vec3(1.),vec3(.62,.60,.66),step(.94,r2));t=mix(t,t*vec3(1.05,1.12,1.10),step(.8,r3));
diffuseColor.rgb*=t*mix(1.,gLum,.55)*mix(1.,big,.7)*mix(1.,mid,.3);diffuseColor.rgb*=1.-.62*jt;
gN.xy+=(r3-.5)*.05*uA.z;`)
      .replace('#include <normal_fragment_maps>', `{vec3 Tn=normalize(vTg),Bn=normalize(cross(normal,Tn));float dk=clamp(1.-length(vViewPosition)/140.,.25,1.);normal=normalize(Tn*gN.x*dk+Bn*gN.y*dk+normal*max(gN.z,.25));}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness*(1.12-.18*gLum),.35,1.);');
    if (o.kind === 'scan') f = f.replace('#include <map_fragment>', `
vec2 q=vW*uA.w;vec3 a=texture2D(tD,q).rgb,b=texture2D(tD,q.yx*.37+.41).rgb;float big=dot(texture2D(tD,vW*.013).rgb,vec3(.33));
vec3 tx=mix(a,b,.4);diffuseColor.rgb*=tx*mix(1.,clamp(big*2.6,.55,1.5),.6);gN=texture2D(tN,q).xyz*2.-1.;gN.xy*=uA.z;`)
      .replace('#include <normal_fragment_maps>', `{vec3 Tn=normalize(vTg),Bn=normalize(cross(normal,Tn));normal=normalize(Tn*gN.x+Bn*gN.y+normal*gN.z);}`);
    if (o.kind === 'fin') f = f.replace('#include <map_fragment>', `
vec2 q=vP.xy*.6+vP.zx*.6;float l=dot(texture2D(tD,q).rgb,vec3(.33))/.42;diffuseColor.rgb*=mix(1.,l,.5);`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'gi' + (o.kind || '');
  return m;
}
