// Study shaders use the existing metric coordinates. Build the surface basis
// from derivatives so rotated boxes and curved routes need no tangent buffers.
function relief(s, normal, roughness, uv, strength, tint) {
  s.uniforms.reliefN = { value:normal };
  s.uniforms.reliefR = { value:roughness };
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>
uniform sampler2D reliefN,reliefR;`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
vec2 reliefUV=${uv};
float reliefMask=1.-smoothstep(16.,78.,length(vViewPosition));
float reliefValue=texture2D(reliefR,reliefUV).r;
roughnessFactor=mix(roughnessFactor,clamp(reliefValue,.48,.97),.78*reliefMask);
${tint}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec2 dx=dFdx(reliefUV),dy=dFdy(reliefUV);
  vec3 a=cross(dFdy(-vViewPosition),normal),b=cross(normal,dFdx(-vViewPosition));
  vec3 tangent=a*dx.x+b*dy.x,bitangent=a*dx.y+b*dy.y;
  float invLen=inversesqrt(max(1e-18,max(dot(tangent,tangent),dot(bitangent,bitangent))));
  vec2 delta=texture2D(reliefN,reliefUV).rg*2.-1.;
  normal=normalize(normal+(tangent*delta.x+bitangent*delta.y)*invLen*reliefMask*${strength});
}`);
}

export function wallStudy(s,X,key) {
  const paint=key==='pnt';
  relief(s,X.concrete_wall_008N,X.concrete_wall_008R,
    '(abs(vKn.y)>.7?wPos().xz:vec2(abs(vKn.x)>.5?wPos().z:wPos().x,wPos().y))'+(paint?'*.31':'*.23'),
    paint?'1.1':'2.15',`
    float patina=texture2D(tK,reliefUV*.24+.31).g;
    float baseDirt=exp(-max(0.,wPos().y)*1.7)*clamp(1.5-3.*patina,0.,1.);
    diffuseColor.rgb*=clamp(1.+(patina-.235)*${paint?'.62':'1.14'}+(reliefValue-.74)*.36,.72,1.23);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.73,.66,.57),baseDirt);`);
}

export function laneStudy(s,tex,kind) {
  if(kind===2)return;
  relief(s,kind?tex.pn:tex.rn,kind?tex.pr:tex.rr,kind?'vM*.42':'P*.45',
    kind?'.88':'.74',kind?'':`
    float wornLane=clamp(.24+1.1*(reliefValue-.76)+.15*(md-1.),0.,.56);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.116,.081)*(.71+fi),wornLane*(1.-ln));
    diffuseColor.rgb*=.82+.17*smoothstep(.04,.2,fi);`);
}

export function roadStudy(s,tex) {
  s.uniforms.asphaltR={value:tex.rr};
  s.uniforms.paverR={value:tex.pr};
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D asphaltR,paverR;`)
    .replace('float edge=smoothstep(.12,.5,A.r)',`
    gR=mix(gR,texture2D(paverR,P*.36).r,g*.8);
    gR=mix(gR,texture2D(asphaltR,P*.19).r,r*.8);
    float edge=smoothstep(.12,.5,A.r)`);
}
