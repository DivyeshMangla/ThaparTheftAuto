import * as T from 'three';
import {netting} from './outdoor.js';

const darkBase='#302e2a';
const W='#e6e3d8',iron='#485052',blue='#385276',hp=Math.PI/2;
const paint={k:'pl'},glass={k:'gl2'};

// Local court canvases keep regulation-width lines legible at ground level.
function surface(sc,x,z,w,d,base,draw){
  const c=document.createElement('canvas');
  c.width=Math.round(w*32);c.height=Math.round(d*32);
  const g=c.getContext('2d');
  g.scale(32,32);g.translate(w/2,d/2);
  g.fillStyle=base;g.fillRect(-w/2,-d/2,w,d);
  g.lineWidth=.068;g.strokeStyle=W;
  draw(g);
  let seed=91;
  const next=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<w*d*17;i++){
    g.fillStyle=i%2?'#0000000a':'#ffffff0e';
    g.fillRect((next()-.5)*w,(next()-.5)*d,next()*.114,.04);
  }
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map,roughness:.92}));
  m.rotation.x=-hp;m.position.set(x,.043,z);m.receiveShadow=true;
  sc.add(m);
}
function lights(k,x,z,height,rows=1,count=1){
  k.C(x,height/2,z,.105,height,'#979c9e');
  k.B(x,.29,z,.49,.58,.49,'#9a978d');
  k.S(x,z,.51,.51,height);
  for(let j=0;j<rows;j++){
    const y=height-j*.56;
    k.B(x,y,z,count*.64,.085,.11,iron);
    for(let i=0;i<count;i++){
      const u=x+(i-(count-1)/2)*.64;
      k.B(u,y,z+.16,.54,.44,.23,iron,{rx:.45});
      k.B(u,y-.056,z+.274,.471,.37,.025,'#f7edcf',{rx:.45});
    }
  }
}
function bench(k,x,z){
  for(const s of [-1,1]){
    k.B(x+s*.89,.24,z,.087,.46,.54,iron);
    k.B(x+s*.89,.64,z-.23,.066,.68,.064,iron);
  }
  for(let j=0;j<4;j++){
    k.B(x,.47,z-.19+j*.13,2.19,.043,.11,'#345345');
    k.B(x,.59+j*.105,z-.203,2.19,.088,.044,'#345345');
  }
  k.S(x,z,2.2,.51,1);
}
function badminton({at,out,sc},mesh){
  const k=at([-335.5,10.8]),steel='#646d71',door='#50768a';
  k.B(0,.016,0,26.6,.032,13.7,'#263c59');
  surface(sc,-335.5,10.8,16,8,'#505d46',g=>{
    g.strokeRect(-6.7,-3.05,13.4,6.1);
    g.strokeRect(-6.7,-2.59,13.4,5.18);
    for(const s of [-1,1])g.strokeRect(s*1.98,-3.05,s*3.96,6.1);
    g.fillStyle=W;
    for(const s of [-1,1])g.fillRect(s*1.98,-.028,s*4.72,.056);
  });
  for(const s of [-1,1]){
    k.C(0,.8,s*3.13,.033,1.6,door);
    k.B(0,.16,s*3.13,.42,.26,.27,door);
    k.B(s*13.2,4.4,0,.2,8.8,13.7,W,paint);
    k.B(s*13.07,3.68,0,.08,7.36,13.4,'#308e91',paint);
    k.B(s*13,.22,0,.09,.44,13.4,'#9d3d32');
    k.S(s*13.2,0,.21,13.7,9);
    k.B(0,10.15,s*3.53,27.1,.19,7.62,W,{rx:s*.375});
    for(let j=0;j<14;j++){
      const h=j*.19;
      k.B(s*13.19,8.8+h/2,0,.21,h+.14,13.7-j*.965,W);
    }
    for(let j=0;j<7;j++){
      const x=-11.4+j*3.8;
      k.B(x,6.38,s*6.78,3.8,4.84,.2,W,paint);
      k.B(x-.9,6.56,s*6.79,1.29,1.78,.32,'#31414a');
      k.B(x-.9,6.56,s*6.8,1.32,.065,.39,steel);
      k.B(x-1.87,4.4,s*6.78,.31,8.79,.5,'#dad8d0');
      if(s===-1&&j===1){
        for(const a of [-1,1]){
          k.B(x+a*1.48,2,-6.78,.84,4,.21,door);
          k.S(x+a*1.48,-6.78,.84,.3,4);
          k.B(x+a*1.04,1.48,-6.23,.094,2.96,1.11,door);
          k.S(x+a*1.04,-6.23,.1,1.11,3);
        }
        k.B(x,3.5,-6.78,2.15,1,.2,door);
      }else{
        k.B(x,2,s*6.78,3.8,4,.21,W,paint);
        k.S(x,s*6.78,3.8,.24,9);
        if(s<0&&j===5) for(const a of [-.54,.54])k.B(x+a,1.46,-6.92,1.04,2.91,.11,door);
        if(s>0)k.B(x,2.04,6.63,3.25,1.65,.09,'#78888c');
        for(let r=0;r<5;r++)k.B(x,3.31+r*.11,s*6.92,3.18,.068,.09,steel);
      }
    }
  }
  mesh.panel(at(k.Q(0,0),hp),-3.13,3.13,0,.78,1.58);
  k.B(0,1.58,0,.045,.045,6.27,W);k.S(0,0,.053,6.31,1.6);
  for(let i=-3;i<=3;i++){
    const x=i*3.8;
    k.B(x,8.37,0,.13,.15,13.6,steel);
    for(const s of [-1,1]){
      k.B(x,9.85,s*3.39,.14,.16,7.25,steel,{rx:s*.365});
      for(let j=0;j<4;j++){
        const h=2.68-j*.69;
        k.B(x,8.37+h/2,s*(.46+j*1.74),.085,h,.096,steel);
      }
      k.B(x,8.16,s*3.44,.25,.07,2.61,'#fff8de',{k:'e'});
    }
  }
  for(let j=0;j<17;j++){
    const x=-10.45+j*1.28;
    k.B(x,.49,5.85,.52,.083,.53,'#a42c32');
    k.B(x,.81,6.11,.52,.63,.062,'#ad3033');
    for(const a of [-.2,.2])k.B(x+a,.25,5.85,.04,.47,.36,iron);
  }
  k.S(0,5.93,21.65,.66,1.22);
  for(const x of [-4,0,4,8]){
    k.B(x,1.75,-6.58,3.12,1.48,.1,iron);
    for(let j=-3;j<=3;j++)k.B(x+j*.42,1.74,-6.51,.35,1.29,.06,'#dcd4b7');
    k.B(x,2.62,-6.39,3.32,.085,.54,'#27282a');
    for(let i=-2;i<=2;i++){
      k.B(x+i*.57,2.72,-6.39,.21,.13,.19,darkBase);
      k.C(x+i*.57,2.94,-6.39,.045,.35,'#b48e33');
      k.C(x+i*.57,3.13,-6.39,.127,.194,'#dbb561');
    }
  }
  const west=at(k.Q(-13.32,0),hp);
  // Keep the west event mural. The playable entrance is on the north side.
  const entry=at(k.Q(-7.6,-7.1),Math.PI);
  entry.B(0,4.98,.09,6.6,.92,.22,'#54222b');
  entry.T('BADMINTON HALL',0,4.98,.21,6.43,.82,{bg:'#792b35',fg:'#faf3dc',wt:650});
  entry.B(0,3.78,1.08,4.9,.2,2.6,W,paint);
  entry.B(0,3.65,1.18,2.4,.045,.11,'#ffebc2',{k:'e'});
  for(const s of [-1,1]){
    entry.B(s*2.14,1.86,2.09,.23,3.72,.23,W,paint);
    entry.S(s*2.14,2.09,.24,.24,3.72);
  }
  west.T('URJA 2026',0,2.17,.05,9.6,3.55,{bg:'#267284',fg:'#fff',wt:800,draw:(g,w,h)=>{
    for(let i=0;i<12;i++){
      g.fillStyle=['#db9f35','#bf5244','#af507d','#45847e','#466d9e'][i%5];
      g.beginPath();g.moveTo(w*.48,h);g.lineTo(i*w/12,0);g.lineTo((i+1)*w/12,0);g.fill();
    }
  }});
  west.B(0,7.43,.04,1.27,1.27,.08,iron);
  k.B(0,.015,-10.7,27,.03,7.42,'#cebba5',{k:'pv'});
  for(let j=-5;j<=5;j++)k.B(j*2.4,.033,-10.7,.093,.012,7.42,'#984f45');
  out.places.push({n:'Badminton hall',c:k.Q(-9.45,-2),go:[k.Q(-9.45,-2),k.Q(5,0),1.83],key:1});
}


function sportsOffice(at,K){
  // Recessed glazing over the existing west wall of footprint 61.
  const k=at([-367.64,-68.1],hp+.01);
  k.B(0,.022,4.49,2.88,.044,2.55,'#c8bdac',{k:'pv'});
  k.B(0,.08,1.6,4.3,.16,3.4,'#b5afa4',paint);
  k.B(0,.2,1.37,3.96,.12,2.95,'#d0cdc1',paint);
  k.B(0,1.56,.11,3.47,2.68,.24,iron);
  k.B(0,1.56,.25,3.39,2.57,.07,'#274351',glass);
  for(const x of [-1.72,-.94,0,.94,1.72])k.B(x,1.56,.32,.06,2.68,.085,W);
  k.B(0,2.51,.33,3.45,.07,.09,W);
  for(const s of [-1,1]){
    k.B(.12*s,1.33,.4,.034,.66,.05,W);
    k.B(s*1.62,1.61,2.35,.23,2.76,.23,W);
    k.S(s*1.62,2.35,.24,.24,3);
    K.pot(k,s*2.35,2,0,1.04,'#ab6148');
  }
  k.B(0,3.04,1.27,4.6,.21,2.94,W,paint);
  k.B(0,3.12,2.74,4.61,.26,.08,'#9a3931');
  k.B(0,3.66,2.49,3.68,.71,.14,'#6e2824');
  k.T('SPORTS',0,3.66,2.57,3.58,.66,{fg:'#fff8e7',bg:'#a13934',wt:650});
}

function footballLines(sc){
  // Align the paint with both existing goal centres. Use strips of world-space
  // geometry so a narrow chalk line survives the campus ground texture scale.
  const pos=[],length=Math.hypot(.4,95.1),angle=Math.atan2(.4,95.1);
  function line(x,z,u,v){
    const scale=.056/Math.hypot(u-x,v-z),dx=(v-z)*scale,dz=(x-u)*scale;
    for(const [a,b] of [[x+dx,z+dz],[x-dx,z-dz],[u+dx,v+dz],[u+dx,v+dz],[x-dx,z-dz],[u-dx,v-dz]]){
      pos.push(-721.6+a*Math.cos(angle)+b*Math.sin(angle),.031,-30.9+b*Math.cos(angle)-a*Math.sin(angle));
    }
  }
  function arc(x,z,r,from,to){
    const n=Math.ceil(r*(to-from)*1.6);
    for(let i=0;i<n;i++){
      const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
      line(x+r*Math.cos(a),z+r*Math.sin(a),x+r*Math.cos(b),z+r*Math.sin(b));
    }
  }
  const half=32;
  line(-half,length/2,half,length/2);
  arc(0,length/2,9.15,0,2*Math.PI);
  for(const s of [-1,1]){
    const z=s===1?0:length;
    line(s*half,0,s*half,length);
    line(-half,z,half,z);
    for(const [w,d] of [[20.16,16.5],[9.16,5.5]]){
      line(-w,z+s*d,w,z+s*d);
      for(const side of [-1,1])line(side*w,z,side*w,z+s*d);
    }
    const spread=Math.acos(5.5/9.15);
    arc(0,z+s*11,9.15,s*hp-spread,s*hp+spread);
    line(-.11,z+s*11,.11,z+s*11);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.computeVertexNormals();
  const chalk=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#dddcc2',roughness:1,side:T.DoubleSide}));
  chalk.receiveShadow=true;chalk.name='Football pitch markings';sc.add(chalk);
}

function trackBoundary(at,mesh){
  // Follow ground.js lane centres with a paved apron outside lane eight.
  const radius=49;
  function run(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
    const k=at(a,Math.atan2(dz,dx));
    k.B(L/2,.057,0,L,.114,.21,'#a6a598');
    mesh.fence(k,0,L,0,1.72);
    k.B(L/2,.95,0,L,.038,.045,'#355745');
  }
  // Breaks to COS and the stands. Keep the western sprint extension clear.
  for(const [a,b] of [[-25,8],[13,39],[44,60.5]])run([-672.5,a],[-672.5,b]);
  for(const [a,b] of [[-21,8],[15,49]])run([-771,a],[-771,b]);
  for(const s of [-1,1]){
    const pt=i=>[-721.5+radius*Math.cos(i*Math.PI/24),(s<0?-25:60.5)+s*radius*Math.sin(i*Math.PI/24)];
    for(let i=0;i<(s<0?16:24);i++)if(i!==11)run(pt(i),pt(i+1));
  }
}

export function sports(api,K){
  const {at,sc,out}=api,mesh=netting(sc,'#26493f',.085);
  const clear=(x,z,w,d)=>(out.noTrees||=[]).push([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]);
  const place=(n,x,z,a,b,y=1.73)=>out.places.push({n,c:[x,z],go:[[x,z],[a,b],y],key:1});
  out.sportsPads=[[-420,-34,22,38],[-392,-34,7,37],[-450,-23,6,27],[-355,-28,10,17],
    [-335,10,14,15],[-337,-32,6.4,11],[-322,-32,6.4,11],[-308,-32,6.4,11],
    [-310,24,6.4,11],[-289,-5,9.6,37],[-268,-5,9.6,37],[-273,58,16,9]];
  clear(-351,-17,99,54);
  clear(-273,59,16,10);
  clear(-721,18,47,88);
  clear(-477,-127,54,51);
  badminton(api,mesh);
  sportsOffice(at,K);
  place('Sports Office · Porch',-376,-68,-367,-68,2.38);
  trackBoundary(at,mesh);
  footballLines(sc);
  place('Athletics track · COS side',-678,25,-671,13,1.65);
  place('Badminton · North doors',-343,-8,-337,4,2.54);
  const t=at([-420.3,-34]);
  for(const x of [-432.2,-408.1])for(const z of [-52.5,-15.8]){
    const k=at([x,z]);
    surface(sc,x,z,18.32,36,'#597450',g=>{
      g.fillStyle='#466789';g.fillRect(-5.485,-11.885,10.97,23.77);
      g.strokeRect(-5.485,-11.885,10.97,23.77);
      g.strokeRect(-4.115,-11.885,8.23,23.77);
      g.strokeRect(-4.115,-6.4,8.23,12.8);
      g.fillStyle=W;g.fillRect(-.032,-6.4,.064,12.8);
    });
    for(const s of [-1,1]) k.C(s*6.4,.56,0,.049,1.12,iron);
    mesh.panel(k,-6.4,6.4,0,.055,1);
    k.B(0,1,0,12.8,.051,.046,W);k.S(0,0,12.85,.086,1);
  }
  for(const z of [-36.85,0,36.85]){
    mesh.fence(t,-21.25,-1.46,z,3.23);mesh.fence(t,1.46,21.25,z,3.23);
  }
  for(const x of [-21.25,21.25])mesh.fence(at(t.Q(x,0),hp),-36.85,36.85,0,3.23);
  t.B(0,.013,0,5.79,.026,73.5,'#a1997e',{k:'pv'});
  for(const z of [-30,-18,-6,6,18,30]){
    for(const s of [-1,1]) lights(at(t.Q(s*1.84,z),-s*hp),0,0,12,1,3);
    if(Math.abs(z)===18)for(const s of [-1,1]){
      const seat=at(t.Q(s*1.38,z+3.1),-s*hp);
      bench(seat,0,0);bench(seat,2.66,0);
    }
  }
  place('Tennis courts',-436,-66,-430,-47);
  for(const [x,z,w,d] of [[-391.8,-33.9,13,73],[-450.4,-23.4,10,52]]){
    const k=at([x,z]);k.B(0,.02,0,w,.04,d,'#bfb29f',{k:'pv'});
    for(const v of [-15,0,15]){
      mesh.panel(k,-4,4,v,.14,1.09);
      for(const side of [-4,4])k.C(side,.57,v,.041,1.14,iron);
      k.S(0,v,8,.08,1.1);
    }
  }
  const court=at([-354.9,-28.1]);
  surface(sc,-354.9,-28.1,18.9,32,'#779cae',g=>{
    g.fillStyle='#427e74';g.fillRect(-7.5,-14,15,28);
    g.fillStyle='#ae706b';g.strokeRect(-7.5,-14,15,28);
    g.beginPath();g.arc(0,0,1.8,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.moveTo(-7.5,0);g.lineTo(7.5,0);g.stroke();
    for(const s of [-1,1]){
      g.fillRect(-2.45,s*14,4.9,-s*5.8);g.strokeRect(-2.45,s*14,4.9,-s*5.8);
      g.beginPath();g.arc(0,s*8.2,1.8,0,2*Math.PI);g.stroke();
      g.beginPath();g.arc(0,s*12.42,6.75,s>0?Math.PI:0,s>0?2*Math.PI:Math.PI);g.stroke();
    }
  });
  for(const s of [-1,1]){
    court.B(0,.54,s*15.16,1.27,1,1.56,blue);
    court.S(0,s*15.16,1.3,1.6,1.6);
    court.B(0,2.1,s*15.4,.19,2.4,.19,W);
    court.B(0,3.27,s*14.12,.17,.18,2.72,W);
    court.B(0,3.46,s*12.8,1.8,1.05,.063,'#9dbaba',glass);
    for(const a of [-1,1]){
      court.B(0,3.46+a*.525,s*12.8,1.85,.053,.084,W);
      court.B(a*.9,3.46,s*12.8,.05,1.05,.084,W);
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      court.B(.226*Math.cos(a),3.05,s*12.49+.226*Math.sin(a),.096,.032,.032,'#c6492d',{ry:-a-hp});
      if(i%2===0)court.C(.186*Math.cos(a),2.87,s*12.49+.186*Math.sin(a),.009,.35,W);
    }
    for(const v of [-11,0,11])lights(at(court.Q(s*9.71,v),s*hp),0,0,11);
  }
  const west=at(court.Q(-10.6,0),hp);
  mesh.fence(west,-16,12,0,3.15);
  for(const u of [-6,4])bench(at(west.Q(u,-.69),-hp),0,0);
  place('Basketball',-360,-24,-355,-42,1.91);
  for(const [x,z] of [[-336.7,-31.8],[-321.8,-32.2],[-307.7,-32.5],[-310,24]]){
    const k=at([x,z]);
    surface(sc,x,z,11.7,21,'#b99e74',g=>{g.strokeRect(-4.5,-9,9,18);g.strokeRect(-4.5,-3,9,6)});
    mesh.panel(k,-5.36,5.36,0,1.43,2.43);
    k.B(0,2.43,0,10.8,.08,.038,W);
    k.S(0,0,10.8,.08,2.44);
    for(const s of [-1,1]){
      k.C(s*5.4,1.35,0,.061,2.7,W);
      k.C(s*5.4,.78,0,.137,1.53,'#b43d31');
      k.C(5.92,1.04,s*.3,.035,2.08,W);
      lights(k,5.96*s,8*s,9.7);
    }
    for(let j=0;j<7;j++)k.B(5.92,.19+j*.26,0,.061,.05,.66,W);
    k.S(5.9,0,.3,.71,2);
    bench(k,0,-10.91);
  }
  place('Volleyball',-340,-39,-335,-29);
  const screens=netting(sc,'#acb6ac',.074);
  for(const x of [-288.6,-268.5]){
    const row=at([x,-5.5]);
    for(const s of [-1,1]){
      const side=at(row.Q(s*8.92,0),hp);
      for(const [a,b] of [[-36,-20],[-17,17],[20,36]])screens.fence(side,a,b,0,2.92);
      screens.fence(row,-8.92,8.92,s*36,2.92);
      for(const z of [-29,7,29])lights(row,s*9.09,z,10.5);
    }
    for(const z of [-23.5,12.5])surface(sc,x,z,17.52,35.9,'#92928d',g=>{
      g.strokeStyle='#b3aea3';g.strokeRect(-5.5,-11.88,11,23.76);g.strokeRect(-4.1,-6.4,8.2,12.8);
      g.strokeStyle='#797973';g.lineWidth=.029;
      for(let i=-3;i<=3;i++)g.strokeRect(-8.8,i*4.5,17.6,4.5);
    });
    mesh.fence(at([x,-5.55]),-8.7,8.7,0,1.17);
  }
  screens.finish();
  const pool=at([-273.35,57.63]);
  for(let i=-2;i<=2;i++){
    pool.B(0,.13,i*2.47,23.55,.015,.15,'#15516b');
    pool.B(-13.25,.5,i*2.47,.44,.62,.49,blue);
    pool.B(-13.19,.83,i*2.47,.76,.1,.72,W);pool.S(-13.25,i*2.47,.74,.74,1);
    if(i<2)for(let j=0;j<46;j++) pool.B(-12.1+j*.54,.162,i*2.47+1.235,.51,.071,.084,j%4?W:blue);
  }
  for(const s of [-1,1]){
    pool.B(s*15.22,.71,0,.23,1.42,20.7,'#e2c584');
    pool.S(s*15.22,0,.23,20.7,1.42);
    mesh.fence(at(pool.Q(15.22*s,0),hp),-10.3,10.3,0,2.27);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      pool.B(s*15.02,1+.36*Math.sin(a),.36*Math.cos(a),.114,.096,.154,j%4?'#ce552e':W,{rx:a});
    }
  }
  mesh.fence(pool,-15.25,-2,-10.2,2.27);mesh.fence(pool,2,15.25,-10.2,2.27);
  at(pool.Q(5,-10.23),Math.PI).T('SWIMMING POOL',0,1.68,.07,4.6,.68,{bg:'#285083'});
  place('Swimming pool',-286.75,65.38,-272,56,2);
  for(const [x,z,th] of [[-721.6,-30.9,0],[-721.2,64.2,Math.PI]]){
    const g=at([x,z],th);
    for(const s of [-1,1]){
      for(const v of [0,-1.66])g.C(3.66*s,1.22,v,.056,2.44,W);
      g.S(3.66*s,-.83,.11,1.68,2.45);
      mesh.panel(at(g.Q(s*3.66,0),th+hp),-1.66,0,0,0,2.44);
      lights(g,s*49.5,0,19,3,5);
    }
    g.B(0,2.44,0,7.43,.119,.12,W);
    mesh.panel(g,-3.66,3.66,-1.66,0,2.44);g.S(0,-1.66,7.32,.11,2.44);
  }
  for(const x of [-758.22,-684.78])for(let j=0;j<85;j++)at([x,-24.5+j]).B(0,.047,0,.18,.094,.99,j%2?W:iron);
  place('Athletics track',-763,37,-763,-8,1.73);
  place('Football ground',-726,-20,-721,-32);
  out.places.push({n:'Football ground · Aerial',c:[-721,17],go:[[-790,85],[-721,17],0],y:96,fly:true,key:1});
  for(let i=0;i<=8;i++){
    const x=-758.22-1.22*i;
    at([x,3.25]).B(0,.009,0,.066,.014,114.5,'#dfcbb9');
    at([-684.78+1.22*i,17.75]).B(0,.009,0,.066,.014,85.5,'#dfcbb9');
  }
  const cricket=at([-478.8,-127]);
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++)cricket.C(i*.102,.36,s*10.06,.017,.72,'#ceaa71');
    cricket.B(0,.736,s*10.06,.238,.026,.026,W);
    cricket.B(0,.033,s*8.84,3.63,.022,.076,W);
    cricket.B(0,.033,s*10.06,2.69,.022,.072,W);
  }
  const shade=at([-435,-76]);
  shade.B(0,3.07,0,4.8,.24,4.8,'#e4ac3f');
  for(const x of [-2,2])for(const z of [-2,2]){shade.C(x,1.5,z,.062,3,iron);shade.S(x,z,.14,.14,3)}
  bench(shade,0,1);
  mesh.fence(cricket,-43,12,72,2);
  for(let i=0;i<38;i++){
    const a=1.37+i*.074;
    K.hedge(-477+68*Math.cos(a),-127+72*Math.sin(a),5.3,1.44,1.37,-a-hp);
  }
  place('Concrete courts',-284,25,-288,6);
  place('Cricket ground',-481,-113,-478.8,-135,1.41);
  mesh.finish();
}
