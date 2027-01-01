import * as T from 'three';
import {pieces} from './shaders.js';

// One stone surface avoids coincident triangles at the overlapping circles.
export function garden(api,K){
  const {at,out,solid}=api;
  const k=at([-108.25,79.25]),canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=1106;
  const g=canvas.getContext('2d');
  g.translate(1024,553);g.scale(2048/43.5,1106/23.5);
  g.fillStyle='#a15d48';g.fillRect(-22,-12,44,24);
  let seed=151;
  const random=()=>((seed=seed*48271%2147483647)/2147483647);
  for(const [x,z,r] of [[-16,3,8],[-9,-6,6.8],[-4,5,7.9],[5,0,7.75],[15,-5,7.6],[15,6,6.7],[-17,-7,5.6]]){
    g.beginPath();g.arc(x,z,r,0,Math.PI*2);
    g.fillStyle='#e0d6c5';g.fill();g.lineWidth=.04;g.strokeStyle='#b6a58b';g.stroke();
  }
  for(let j=-13;j<13;j++)for(let i=-20;i<20;i++){
    const x=i*1.22+(j%2)*.61,z=j*.94;
    g.fillStyle='rgba(79,53,29,'+random()*.11+')';g.fillRect(x,z,1.22,.94);
    g.lineWidth=.014;g.strokeStyle='#897968';g.strokeRect(x,z,1.22,.94);
  }
  for(const [u,v,r,h] of [[-10,-2,1.68,3.5],[1.4,-4.2,2,3.9],[10.8,-1.3,1.55,3.2],[.8,7.6,1.6,0],[-12,-7.6,1.7,0],[18.5,2,1.61,2.2]]){
    const shade=g.createRadialGradient(u,v,r*.72,u,v,r+1.8);
    shade.addColorStop(0,'#4029189a');shade.addColorStop(1,'#40291800');
    g.fillStyle=shade;g.fillRect(u-4,v-4,8,8);
    const [x,z]=k.Q(u,v);
    k.C(u,.215,v,r,.36,'#b0a28b');k.C(u,.408,v,r+.046,.082,'#ede4d1');
    k.C(u,.448,v,r-.26,.044,'#483927');
    solid(Array.from({length:20},(_,i)=>[x+r*Math.cos(i*Math.PI/10),z+r*Math.sin(i*Math.PI/10)]),1);
    if(h)out.palms.push([x,z,h]);
    for(let i=0;i<20;i++){
      const a=i*2.4,d=(r-.51)*Math.sqrt(random());
      K.ball(x+Math.cos(a)*d,.62+random()*.24,z+Math.sin(a)*d,.34+random()*.21,.32+random()*.36);
    }
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  const floor=new T.PlaneGeometry(43.5,23.5).rotateX(-Math.PI/2).translate(-108.25,.071,79.25);
  // Preserve the paving texture in the lightweight shader during startup.
  K.put(floor,pieces({map:texture,alphaTest:.01,roughness:.61},'anantaStone'),'Ananta courtyard');
  for(const [u,v,a] of [[-6,9,.3],[5,-8.6,2.8],[11.5,8,.1],[-10,1,0],[11,-4,3]]){
    const q=at(k.Q(u,v),a);
    for(const s of [-1,1])q.B(.87*s,.26,0,.17,.38,.54,'#a49b8f');
    q.B(0,.46,0,2.34,.12,.58,'#e4dfd2');
    for(let i=-2;i<=2;i++)q.B(0,.535,i*.105,2.2,.045,.096,'#aa794f');
    q.S(0,0,2.35,.61,1);
  }
  const gate=at([-141.38,80],Math.PI/2);
  gate.B(0,3.99,0,8.45,.82,.17,'#303938');
  gate.T('ANANTA   HALL',0,3.99,.094,6.4,.64,{fg:'#ffeac2',wt:500,glow:.22});
  gate.B(0,3.602,.09,8.35,.026,.036,'#ecd2a1');
  for(const s of [-1,1]){
    gate.B(s*4.3,1.98,-.31,.68,3.18,.16,'#403931');
    for(let j=-3;j<=3;j++)gate.B(s*4.3+j*.092,1.98,-.21,.074,3.18,.053,'#aa8056');
    gate.B(s*4.3,2.4,-.149,.38,.63,.089,'#293839');
    gate.T('N',s*4.3,2.4,-.088,.33,.4,{fg:'#ffefcb'});
  }
  const mess=at([-141.2+23.09,55.7+7.2],-Math.PI/2);
  mess.B(0,1.68,0,3.76,1.65,.055,'#353e3d');
  mess.B(0,1.68,.038,3.63,1.52,.04,'#986e4c');
  for(let i=-2;i<=2;i++){
    mess.B(i*.66,1.54,.071,.553,.814,.018,i%2?'#e6ded0':'#faf6e9');
    mess.B(i*.66,1.813,.086,.46,.088,.018,i%2?'#315760':'#943f2d');
    for(let j=0;j<9;j++)mess.B(i*.66-.018*(j%3),1.698-j*.051,.087,.43-.038*(j%3),.013,.013,'#635e56');
  }
  mess.T('DINING  HALL     /     NOTICES',0,2.216,.076,3.31,.295,{bg:'#273f40',fg:'#f4e8c8'});
  mess.T('',-2.52,2.18,.055,.63,.63,{draw:(g,w,h)=>{
    g.translate(w/2,h/2);g.scale(w/2,h/2);
    g.fillStyle='#252f30';g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();
    g.fillStyle='#f5efdd';g.beginPath();g.arc(0,0,.91,0,Math.PI*2);g.fill();
    g.fillStyle='#272f30';
    for(let j=0;j<12;j++){g.rotate(Math.PI/6);g.fillRect(-.025,.73,.05,.112)}
    g.rotate(-1.05);g.fillRect(-.04,-.55,.08,.61);g.rotate(2.1);g.fillRect(-.025,-.71,.05,.82);
  }});
  const dining=at([-105.7,58.5]);
  for(let j=-2;j<=2;j++){
    dining.B(j*4.45,2.48,.38,3.98,.46,.12,'#253536');
    dining.T(['TRAYS','SALADS','MAIN COURSE','BREADS','DESSERTS'][j+2],j*4.45,2.48,.45,3.85,.371,{fg:'#fff0ce',glow:.15});
    for(const s of [-1,1])dining.B(j*4.45+s*1.68,2.91,.37,.025,.45,.025,'#343a3c');
  }
}
