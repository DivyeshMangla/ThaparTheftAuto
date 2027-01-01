// G Block east approach. Coordinates are local to the facade, in metres.
// July 2025 loc8tiet photo for the frontage. The lobby and furnishings are inferred.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pieces } from './shaders.js';

const half = Math.PI / 2;
const cars = [
  [2.3, 4.55, half - .055, '#a0a1a0', 1], [6, 4.7, half + .045, '#eeeae1', 0],
  [-11.1, 7.5, .15, '#303339', 0], [-10, 13.6, -.19, '#e7e6e2', 1]
];

// Sweep bodywork through sections along the axle line, front facing +X.
function hatchback(tall, color) {
  const parts = [], panes = [];
  const add = (g, c, x=0, y=0, z=0) => {
    g.deleteAttribute('uv'); g.translate(x,y,z);
    const colors = new Float32Array(g.attributes.position.count * 3);
    const tint = new T.Color(c);
    for (let i=0;i<colors.length;i+=3) tint.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    (c===glass ? panes : parts).push(g.index ? g.toNonIndexed() : g);
  };
  const block = (x,y,z,w,h,d,c,tilt=0) => add(new T.BoxGeometry(w,h,d).rotateZ(tilt),c,x,y,z);
  const tyre='#18191b', trim='#292b2c', chrome='#abaeac', glass='#27363e', red='#a11916';
  const shell = (rows,c) => {
    const p=[];
    const rings=rows.map(([x,b,t,w,r])=>[
      [x,b,-w*.94],[x,b+.06,-w],[x,t-.055,-r],[x,t,-r*.93],
      [x,t,r*.93],[x,t-.055,r],[x,b+.06,w],[x,b,w*.94]
    ]);
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1], b=rings[i];
      for(let j=0;j<8;j++){
        const n=(j+1)%8;
        p.push(...a[j],...a[n],...b[n],...a[j],...b[n],...b[j]);
      }
    }
    for(const a of [rings[0].slice().reverse(),rings.at(-1)])
      for(let i=2;i<a.length;i++) p.push(...a[0],...a[i-1],...a[i]);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    add(g,c);
  };
  const roof=tall ? 1.59 : 1.45;
  shell([[-2,.26,.86,.72,.71],[-1.85,.21,1,.86,.82],[-1.4,.2,1.01,.9,.84],
    [.78,.2,.93,.89,.83],[1.6,.22,.85,.86,.81],[1.95,.26,.72,.77,.73],[2,.32,.64,.7,.68]],color);
  shell([[-1.9,.88,1.03,.8,.79],[-1.53,.92,roof-.04,.84,.69],[-1,.91,roof,.85,.68],
    [.3,.89,roof-.025,.84,.68],[1.04,.84,.955,.81,.79]],glass);
  shell([[-1.74,roof-.09,roof,.7,.67],[-1.12,roof-.04,roof+.04,.71,.63],[.29,roof-.07,roof+.015,.69,.65],[.45,roof-.12,roof-.045,.66,.64]],color);
  block(-1.88,1.13,0,.038,.028,.61,trim);
  block(-1.99,.87,0,.056,.042,.19,chrome);
  for(const s of [-1,1]) {
    block(-.414,.6,s*.886,.014,.6,.013,trim);
    block(.777,.61,s*.882,.014,.58,.014,trim);
    block(-1.83,.59,s*.855,.015,.61,.017,trim);
    block(-1.965,.46,s*.59,.052,.043,.16,red);
  }
  block(-2.008,.34,0,.055,.135,1.42,trim);
  block(-2.014,.745,0,.035,.045,1.38,chrome);
  block(-2.025,.58,0,.025,.14,.49,'#e4e2d8');
  for(let i=-4;i<=4;i++) block(-2.04,.58,i*.046,.008,.065,.022,trim);
  block(-1.958,1.06,0,.035,.027,.72,trim);
  block(1.99,.5,0,.036,.24,1.06,trim);
  for(const s of [-1,1]){
    block(-1.986,.81,s*.63,.095,.17,.24,red);
    block(-1.914,.972,s*.755,.09,.38,.105,red,-.38);
    block(-2.042,.8,s*.63,.008,.04,.19,'#fad3ac');
    block(1.893,.709,s*.603,.15,.127,.34,'#d8dad3',-.16);
    block(-.1,.235,s*.87,3.2,.11,.05,trim);
    block(-.45,(roof+.9)/2,s*.765,.11,roof-.89,.052,trim);
    for(const [x,angle,c] of [[-.42,0,tyre],[-1.58,-.35,color],[.63,.88,color]]){
      const h=roof-.93;
      add(new T.BoxGeometry(.085,h/Math.cos(angle),.052).rotateZ(angle).rotateX(-s*.26),c,x,.94+h/2,s*.765);
    }
    block(-.4,.99,s*.852,2.85,.025,.035,chrome,-.027);
    for(const x of [-1.15,-.23]) block(x,.846,s*.866,.185,.032,.05,chrome);
    add(new T.SphereGeometry(1,12,8).scale(.142,.078,.112),color,.66,1.035,s*.94);
    if(tall) block(-.59,roof+.064,s*.56,1.76,.045,.045,trim);
    for(const x of [-1.31,1.29]){
      const disk=(r,d,z,c)=>add(new T.CylinderGeometry(r,r,d,32).rotateX(half),c,x,.326,z*s);
      disk(.357,.04,.882,trim); disk(.326,.215,.858,tyre);
      disk(.213,.016,.971,chrome); disk(.174,.009,.983,trim); disk(.068,.02,.992,chrome);
      for(let i=0;i<9;i++){
        const a=i*2*Math.PI/9;
        block(x+.122*Math.cos(a),.326+.122*Math.sin(a),s*.991,.15,.034,.014,chrome,a);
      }
    }
  }
  return [mergeGeometries(parts),mergeGeometries(panes)];
}

// A single transparent, mipmapped layer for tread wear, soft contact, cracks and leaf litter.
function apron(group, rand) {
  const c=document.createElement('canvas');
  c.width=2048; c.height=1536;
  const g=c.getContext('2d');
  g.scale(64,64); g.translate(18,0);
  function shade(x,z,w,d,a,turn=0){
    g.save(); g.translate(x,z); g.rotate(-turn); g.scale(w,d);
    const fill=g.createRadialGradient(0,0,.15,0,0,1);
    fill.addColorStop(0,'rgba(24,18,13,'+a+')'); fill.addColorStop(1,'rgba(24,18,13,0)');
    g.fillStyle=fill; g.fillRect(-1,-1,2,2); g.restore();
  }
  for(let i=0;i<150;i++) shade(rand()*26-15,rand()*18+2,.25+rand()*1.9,.18+rand(),rand()*.19);
  for(let i=0;i<3;i++) shade(7.92+i*.74,6.86+i%2*.34,.36,1.25,.66);
  for(const [x,z,a] of cars){
    shade(x,z,2.9,1.55,.89,a); shade(x,z,2.24,1.35,.88,a);
    for(const u of [-1.31,1.29]) for(const v of [-.86,.86])
      shade(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a),.44,.26,.95,a);
  }
  for(const [x,z,w,d] of [[-5.6,5.8,4.2,.8],[-4,2,6,5],[6,.2,8,1],[-7.78,17,5,2],[7.12,17,3,2]]) shade(x,z,w,d,.67);
  g.lineWidth=.018; g.strokeStyle='rgba(38,30,26,.50)';
  for(let i=0;i<14;i++){
    let x=rand()*19-12,z=rand()*14+6;
    g.beginPath(); g.moveTo(x,z);
    for(let j=0;j<28;j++) g.lineTo(x+=rand()*.22,z+=rand()*.32-.14);
    g.stroke();
  }
  for(let i=0;i<1050;i++){
    const x=rand()*22-13,z=rand()*18+3;
    if(Math.abs(x)<6 && rand()<.78) continue;
    g.fillStyle=['#a98850','#88764c','#c3ad77','#655234'][i%4];
    g.beginPath();g.ellipse(x,z,.024+rand()*.048,.013+rand()*.014,rand()*Math.PI,0,2*Math.PI);g.fill();
  }
  const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace; map.anisotropy=8;
  const obj=new T.Mesh(new T.PlaneGeometry(32,24).rotateX(-half),pieces({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1},'gApron'));
  obj.position.set(-2,.009,12); obj.receiveShadow=true; group.add(obj);
}

function lobby(k,rand){
  const frame='#393838', steel='#b2ada1', cream='#d7c6aa';
  // Granite porch, soffit joints and a shallow glazed vestibule.
  k.B(-4.7,.06,2.8,8.2,.12,5.4,'#87837c',{k:'tm'});
  k.B(-4.7,.07,5.5,8.2,.1,.06,'#585551',{k:'gr'});
  for(let j=0;j<10;j++) k.B(-8.35+j*.81,3.28,2.68,.795,.025,4.98,'#72635b');
  for(const x of [-3,-5.15]){
    k.C(x,.24,4.35,.205,.25,'#544e49');
    k.C(x,.38,4.35,.19,.04,steel);
    k.C(x,3.18,4.35,.218,.15,frame);
  }
  for(const x of [-5.9,-4.1,-2.25]){
    k.B(x,3.23,3.46,.47,.05,.23,frame);
    k.B(x,3.199,3.46,.42,.02,.18,'#fff2d1',{k:'e'});
  }
  k.B(-3.73,1.63,.24,5.66,3.04,.1,cream,{k:'pl'});
  for(const x of [-6.52,-.94]){
    k.B(x,1.65,1.2,.11,3.05,2.05,'#c2ae95',{k:'pl'});
    k.B(x,.33,1.22,.14,.42,2,'#6e5541');
  }
  for(const x of [-4.19,-3.26]){
    k.B(x,1.34,.32,.91,2.46,.065,'#5e4432');
    k.B(x,1.76,.36,.63,1.15,.035,'#273038',{k:'g'});
    k.C(x+(x<-4?.34:-.34),1.17,.43,.02,.38,steel);
  }
  // Notice case, directory, side bench.
  k.B(-5.55,1.65,.34,1.55,1.19,.09,frame);
  k.B(-5.55,1.65,.4,1.44,1.08,.04,'#344949');
  for(let i=0;i<8;i++) k.B(-6.06+i%4*.34,1.42+Math.floor(i/4)*.45,.43,.25,.35,.015,i%3?'#e8e1d3':'#d9b66f',{rz:rand()*.12-.06});
  k.T(['G  BLOCK','CHEMISTRY','MATHEMATICS','PHYSICS'],-1.91,1.67,.32,1.26,1.06,{bg:'#293b46',glow:.07});
  k.B(-5.56,.6,.94,1.5,.08,.43,'#805336');
  for(const x of [-6.15,-4.97]) k.B(x,.37,.94,.06,.47,.35,frame);
  for(const x of [-6.52,-4.71,-2.77,-.94]) k.B(x,1.69,2.22,.065,3.13,.09,frame);
  for(const y of [.19,2.52,3.21]) k.B(-3.73,y,2.22,5.64,.08,.09,frame);
  for(const [x,w] of [[-5.61,1.75],[-1.85,1.75]]){
    k.B(x,1.69,2.22,w,3,.018,'#24343a',{k:'gl2'});
    for(const y of [.96,1.02]) k.B(x,y,2.243,w,.026,.008,'#c8c9bb');
  }
  for(const x of [-6.52,-.94]) k.S(x,1.2,.12,2.1,3.2);
  for(const x of [-5.61,-1.85]) k.S(x,2.22,1.84,.1,3.2);
  k.S(-5.56,.94,1.5,.44,.68);
  k.S(-3.73,.19,5.64,.35,3.2);
  k.B(-3.75,.134,2.76,1.95,.023,.86,'#433f39');
  // Dark stone planter with a coping and planting pocket.
  k.B(-5.74,.347,5.88,5.44,.694,.73,'#28292a',{k:'gr'});
  for(const z of [5.52,6.24]) k.B(-5.74,.72,z,5.56,.078,.12,'#484447',{k:'gr'});
  for(const x of [-8.46,-3.02]) k.B(x,.72,5.88,.12,.078,.63,'#484447',{k:'gr'});
  k.B(-5.74,.702,5.88,5.3,.015,.58,'#49392d');
  k.S(-5.74,5.88,5.58,.84,.78);
  k.S(-1.15,4,.56,.56,1.1);
}
function point(k,u,y,v){ const [x,z]=k.Q(u,v); return [x,y,z]; }

function exterior(k,K,out,rand){
  K.win(k,-7.32,1.7,1.16,1.5,{v:.17,bar:.73});
  for(const y of [3.65,7.43]) K.win(k,-10.4,y,.64,.62,{v:y<6?.17:.02,n:1});
  k.B(1.17,12.26,-.52,1.87,.34,1.32,'#d9dbd4');
  k.B(1.2,.245,.43,3,.49,.075,'#aba398',{k:'pl'});
  k.B(7.38,.18,.035,9.3,.36,.069,'#998a78',{k:'pl'});
  for(const [j,x] of [4.05,7.2,10.4].entries()){
    for(const y of [1.65,5.55,9]){
      const n=2+Math.floor(rand()*6);
      for(let i=0;i<n;i++) k.B(x,y+.49-i*.09,.154,1.02,.082,.027,['#93877b','#afab96','#92938d'][j],{rx:.22,s:1});
      k.B(x,y+.51,.188,1.05,.044,.045,'#7b7164');
    }
    for(let i=0;i<6;i++) k.C(x+1.05,.59+i*1.45,.07,.064,.067,'#7a695b',{s:1});
  }
  for(const [x,y] of [[3.6,2.85],[5,2.8],[9.5,2.75],[11,2.8],[10,.6]]){
    for(let i=-4;i<=4;i++) k.B(x-.13+i*.045,y,.45,.014,2*Math.sqrt(.052-i*i*.002025),.018,'#acaea9',{s:1});
    for(const d of [-.3,.3]) k.B(x+d,y-.46,.15,.034,.31,.034,'#464647',{rx:.77,s:1});
    k.B(x+.273,y+.14,.42,.19,.059,.024,'#456877',{s:1});
  }
  // Interlocking approach, inset channel, edge restraints and tree beds.
  k.B(-1.83,.018,11.32,2.28,.036,11.54,'#ad9c87',{k:'pv'});
  for(const x of [-3.01,-.65]) k.B(x,.024,11.32,.074,.048,11.54,'#868078');
  k.B(-1.83,.045,6.42,2.28,.03,.24,'#343739');
  for(let i=0;i<46;i++) k.B(-2.942+i*.0495,.067,6.42,.023,.015,.23,'#76736b',{s:1});
  // Link the central paving to the paths between the two tree beds.
  k.B(.42,.018,18.02,9.76,.036,1.84,'#ad9c87',{k:'pv'});
  for(const z of [17.13,18.95]) {
    k.B(-3.74,.025,z,1.42,.05,.068,'#868078');
    k.B(2.37,.025,z,5.86,.05,.068,'#868078');
  }
  for(const x of [.48,4.11,7.81]){
    for(let j=0;j<6;j++) k.B(x,.013,2.16+j*.89,.071,.01,.84,'#baae91');
  }
  for(const x of [2.3,6]){
    k.B(x,.082,2.01,1.69,.164,.23,'#847e72');
    for(const dx of [-.56,0,.56]) k.B(x+dx,.168,2.01,.26,.011,.23,'#d5b361');
  }
  for(const [x,z,w] of [[-7.78,17.65,6.6],[7.12,17.8,3.4],[-14.5,4.1,3]]){
    k.B(x,.08,z,w,.16,1.65,'#514430');
    for(const s of [-1,1]){
      k.B(x,.11,z+s*.81,w,.22,.12,'#a29887');
      k.B(x+s*(w/2-.06),.11,z,.12,.22,1.5,'#a29887');
    }
    k.S(x,z,w,1.65,1);
    for(let j=0;j<Math.floor(w/.51);j++){
      const u=x-w/2+.35+j*.51;
      K.ball(...point(k,u,.45,z+.29),.335+rand()*.08,.28+rand()*.23);
      K.ball(...point(k,u,.36,z-.35),.34,.22+rand()*.17);
    }
    (out.trees2 ||= []).push([...k.Q(x,z-.23),2.15,1.28]);
  }
  for(const [x,z] of [[-15,9],[-17,14],[-14,19],[-17,3]]) out.trees2.push([...k.Q(x,z),2,1.3]);
}

export function buildGBlock(api,k,K){
  let seed=39025;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const group=new T.Group();
  group.name='G Block forecourt';
  group.position.set(...point(k,0,0,0)); group.rotation.y=-k.th;
  api.sc.add(group);
  apron(group,rand);
  const autoGlass=pieces({color:'#162028',metalness:.48,roughness:.105,envMapIntensity:2.3},'gWindshield');
  const paint=pieces({vertexColors:true,roughness:.33,metalness:.18},'gAuto');
  for(const [x,z,a,c,t] of cars){
    const [body,windows]=hatchback(t,c);
    const obj=new T.Mesh(body,paint);
    const glazing=new T.Mesh(windows,autoGlass);
    glazing.receiveShadow=true;
    obj.add(glazing);
    obj.position.set(x,0,z); obj.rotation.y=a;
    obj.castShadow=obj.receiveShadow=true;
    group.add(obj);
    api.at(k.Q(x,z),k.th-a).S(0,0,4.07,1.94,1.55);
  }
  lobby(k,rand);
  slidingDoors(group,k,api.out);
  planting(group,k,rand);
  fittings(group,k,api.out);
  exterior(k,K,api.out,rand);
}

// A single batch of bent, two-tone leaves. Group by plant rather than scattering
// individual leaves uniformly over the bed. Outer leaves droop toward the kerb.
function planting(group,k,rand){
  const p=[], colors=[];
  function plant(x,y,z,size){
    for(let i=0;i<48;i++){
      const a=rand()*6.283, r=rand(), dx=Math.cos(a)*r*size, dz=Math.sin(a)*r*size;
      const h=size*(.49+rand()*.55-.33*r), w=size*(.034+rand()*.066);
      const leaf=new T.Color().setHSL(.18+rand()*.085,.42+rand()*.3,.06+rand()*.17);
      const base=[x,y,z],tip=[x+dx,y+h-.18*r*size,z+dz];
      const pt=(s)=>[x+.58*dx+s*w*Math.sin(a),y+h*.85-(s ? .035 : 0),z+.58*dz-s*w*Math.cos(a)];
      for(const s of [-1,1]){
        p.push(...base,...pt(s),...pt(0),...pt(s),...tip,...pt(0));
        for(const b of [.32,.92,.68,.92,1.4,.68]) colors.push(leaf.r*b,leaf.g*b,leaf.b*b);
      }
    }
  }
  for(let i=0;i<33;i++) plant(-8.3+i*.16,.7,5.7+rand()*.39,.21+rand()*.34);
  for(const [x,y,z,s] of [[-1.15,.12,4,1.6],[-.36,0,1.15,1.24],[.26,0,1.19,.97],[.78,0,1.2,.8]]){
    k.C(x,y+.18*s,z,.19*s,.36*s,'#985536');
    k.C(x,y+.345*s,z,.216*s,.075*s,'#ae6641');
    k.C(x,y+.385*s,z,.185*s,.01*s,'#403125');
    plant(x,y+.39*s,z,.46*s);
  }
  for(let j=0;j<44;j++) plant(.7+rand()*9,.005,.53+rand()*.53,.13+rand()*.25);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,pieces({side:T.DoubleSide,vertexColors:true},'gPlants'));
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
}

// Service cables and parked campus cycles share one small-detail mesh.
function fittings(group,k,out){
  const parts=[];
  const vec=p=>new T.Vector3(...p);
  function tint(g,color){
    const c=new T.Color(color), values=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3) c.toArray(values,i);
    g.setAttribute('color',new T.BufferAttribute(values,3));
    parts.push(g.index?g.toNonIndexed():g);
  }
  const dark='#292825', alloy='#9b9a91';
  const line=(a,b,r,c)=>tint(new T.CylinderGeometry(r,r,vec(a).distanceTo(vec(b)),6)
    .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vec(b).sub(vec(a)).normalize()))
    .translate(...vec(a).lerp(vec(b),.5).toArray()),c);
  for(const pts of [[[5,2.8],[5.55,2.36],[5.86,4.3],[5.91,6.08],[7.15,6.25]],
    [[3.3,8.5],[3.35,6.6],[3.25,4.35],[4.05,3.96],[5.4,4.35]],
    [[5.4,4.35],[7.42,4.11],[10.63,4.32],[11,2.82]]]){
    const curve=new T.CatmullRomCurve3(pts.map(([u,y])=>new T.Vector3(u,y,.2)));
    tint(new T.TubeGeometry(curve,32,.014,5,false),dark);
  }
  for(let i=0;i<3;i++){
    const x=7.92+i*.74,z=6.86+i%2*.34,color=['#913922','#305365','#323334'][i];
    const rear=[x,.343,z+.54],front=[x,.343,z-.54],hub=[x,.31,z+.13];
    const seat=[x,.84,z+.28],head=[x,.8,z-.36];
    for(const pt of [rear,front]){
      for(const [r,t,c] of [[.324,.021,dark],[.301,.012,alloy]])
        tint(new T.TorusGeometry(r,t,6,36).rotateY(half).translate(...pt),c);
      for(let j=0;j<14;j++) line(pt,[x,.343+.30*Math.sin(j*6.283/14),pt[2]+.30*Math.cos(j*6.283/14)],.003,alloy);
    }
    for(const [a,b] of [[rear,seat],[rear,hub],[seat,hub],[seat,head],[hub,head],[head,front]]) line(a,b,.019,color);
    line(head,[x,1,z-.39],.016,alloy);
    line([x-.29,1,z-.39],[x+.29,1,z-.39],.019,dark);
    line(seat,[x,.96,z+.32],.019,alloy);
    tint(new T.SphereGeometry(1,10,6).scale(.093,.037,.151).translate(x,.98,z+.32),dark);
    line(hub,[x-.18,.015,z+.23],.011,dark);
    k.S(x,z,.4,1.74,1);
  }
  const mesh=new T.Mesh(mergeGeometries(parts),pieces({vertexColors:true,roughness:.52},'gFixtures'));
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
  group.updateMatrixWorld();
  mesh.geometry.computeBoundingSphere();
  mesh.userData.c=mesh.localToWorld(mesh.geometry.boundingSphere.center.clone());
  mesh.userData.r=mesh.geometry.boundingSphere.radius;
  out.small.push(mesh);
}

function slidingDoors(group,k,out){
  const glass=pieces({color:'#34464c',transparent:true,opacity:.44,roughness:.1,depthWrite:false},'gSlide');
  const metal=pieces({color:'#484746',roughness:.35},'gFrame');
  const panes=new T.PlaneGeometry(.95,2.28);
  glass.side=T.DoubleSide;
  const doors=[-1,1].map(s=>{
    const door=new T.Group(), frame=[];
    const bar=(x,y,z,w,h,d)=>frame.push(new T.BoxGeometry(w,h,d).translate(x,y,z));
    for(const dx of [-.46,.46]) bar(dx,0,0,.044,2.32,.046);
    for(const dy of [-1.14,1.14]) bar(0,dy,0,.96,.048,.046);
    bar(-s*.365,0,.09,.031,.64,.028);
    for(const dy of [-.26,.26]) bar(-s*.365,dy,.055,.03,.03,.09);
    const rails=new T.Mesh(mergeGeometries(frame),metal);
    rails.receiveShadow=true;
    door.add(rails,new T.Mesh(panes,glass));
    group.add(door);
    door.position.set(-3.74+s*.485,1.36,2.305);
    return door;
  });
  const [cx,cz]=k.Q(-3.74,2.305);
  let offset=0;
  out.updateGDoors=(x,y,z,dt)=>{
    const target=y<2.5 && (cx-x)**2+(cz-z)**2<2.45**2 ? .94 : 0;
    if(offset===target) return;
    offset=T.MathUtils.clamp(target,offset-dt*3.8,offset+dt*3.8);
    doors[0].position.x=-4.225-offset;
    doors[1].position.x=-3.255+offset;
  };
}
