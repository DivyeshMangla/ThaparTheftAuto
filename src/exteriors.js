// Footprints from the project OSM extract and the north-up Esri crops.
// Portal orientation, planting and joinery are inferred where photos are missing.
import {kit,HP,pl,s1,rect} from './sides.js';
const ivory='#e0ddd2',red='#873836',rail='#536572',iron='#363c40',glass={k:'g'},paver={k:'pv'};
const view=(out,k,n,x,z,a,b,y=1.85)=>out.places.push({n,c:k.Q(x,z),go:[k.Q(x,z),k.Q(a,b),y],key:1});

function frame(k,x,y,z,w,h,c=rail,shade=false){
  k.B(x,y,z,w,h,.076,'#364449',glass);
  for(const s of [-1,1]){
    k.B(x+s*w/2,y,z+.054,.071,h+.083,.125,c);
    k.B(x,y+s*h/2,z+.047,w,.075,.133,c);
  }
  k.B(x,y,z+.053,.048,h,.078,c,s1);
  k.B(x,y+h*.26,z+.055,w,.054,.076,c,s1);
  if(shade)k.B(x,y+h/2+.107,z+.227,w+.38,.106,.66,ivory,pl);
}
function portico(k,width,color,label){
  const h=3.54;
  for(const s of [-1,1]){
    const x=s*(width/2-.27);
    k.B(x,h/2,1.85,.55,h,3.8,color,pl);
    k.B(x,.18,1.89,.59,.36,3.85,iron);
    k.S(x,1.86,.55,3.82,h);
    k.B(s*1.09,h-.12,2.2,.82,.063,.19,'#fff1d0',{k:'e'});
  }
  k.B(0,h+.25,1.87,width+.02,.53,3.81,color,pl);
  k.B(0,h+.52,1.87,width+.18,.066,3.93,'#aaa8a2');
  k.B(0,h+.25,3.79,width*.7,.465,.077,'#d4d3ce');
  k.T(label,0,h+.25,3.836,width*.64,.386,{fg:'#812f29',wt:750});
  k.B(0,.029,2,width-.5,.058,4.23,'#928882',{k:'gr'});
  for(let i=-2;i<=2;i++) k.B(i*.81,.06,2,.015,.009,4,'#574f4a');
}

function guest(api,K){
  const {at,out}=api, {sides,pane,wall,done}=kit(api,380);
  const ring=[[-9,370],[14,370],[14,363.5],[24,363.5],[24,397.6],[-9,397.6]];
  const court=rect(-1,15,376.4,390.7);
  out.roof(ring,7.44,'#a39e92',[court]);
  out.keep.push(rect(-10,25,363,398));
  const elevation=(k,L,door=false,inner=false)=>{
    const count=Math.max(1,Math.round(L/3.95)),w=L/count;
    const gap=door?L/2:0;
    const spans=door?[[0,gap-2],[gap+2,L]]:[[0,L]];
    for(const [a,b] of spans){
      wall(k,a,b,0,7.52,inner?'#c7b59f':'#ddd4bb');
      k.S((a+b)/2,-.15,b-a,.3,7.5);
      k.B((a+b)/2,.23,.034,b-a,.46,.14,'#89827a');
    }
    if(door)wall(k,gap-2,gap+2,3.35,7.52,'#ded5c0');
    for(const y of [3.56,7.24])k.B(L/2,y,.095,L,.22,.46,'#eee7d6',pl);
    k.B(L/2,7.64,-.04,L,.39,.21,'#8b5842');
    for(let i=0;i<count;i++){
      const x=w*(i+.5);
      for(const f of [0,1]){
        if(!f&&door&&Math.abs(x-gap)<3.1)continue;
        const y=f*3.67+1;
        pane(k,x-1.06,x+1.06,y,y+1.6,.051,3,{f:'#684c3c',bars:[y+1.18]});
        k.B(x,y-.07,.113,2.26,.13,.31,'#9d917c');
        k.B(x,y+1.74,.246,2.43,.128,.75,ivory,pl);
        for(const s of [-1,1])k.B(x+s*1.11,y+1.34,.18,.079,.72,.42,'#b3a48c',pl);
      }
      if(i%3===0){
        k.C(i*w+.21,3.61,.116,.054,7.21,'#85796a');
        for(const y of [1.3,3.2,5.3,7])k.B(i*w+.21,y,.092,.18,.045,.119,iron,s1);
      }
    }
  };
  sides(ring).forEach(({k,L},i)=>elevation(k,L,i===4));
  // Reverse each court edge to put all sills and shades on the garden side.
  sides(court).forEach(({k,L},i)=>elevation(at(k.Q(L,0),k.th+Math.PI),L,i===2,true));
  const k=at([7.5,397.6]);
  portico(k,5.7,'#b69874','GUEST HOUSE');
  for(const s of [-1,1]){
    const x=s*1.99-.23;
    k.B(x,1.71,-3.56,.15,3.42,6.56,'#d5cebd',pl);
    k.S(x,-3.56,.16,6.56,3.41);
    for(const v of [4.52,6.14]) K.pot(k,s*3.03,v,.02,1.32,'#90573b');
  }
  k.B(-.23,3.32,-3.46,4,.14,6.92,ivory);
  k.B(-.23,.023,-3.52,4,.046,7.18,'#a79784',paver);
  for(const z of [-1.57,-4.93])k.B(-.23,3.21,z,.92,.05,.26,'#fff2d5',{k:'e'});
  k.B(0,.018,8.13,5.5,.036,8.24,'#b1a28b',paver);
  const c=at([7,383.5]);
  c.B(0,.036,0,15.95,.072,14.14,'#af9e85',paver);
  c.C(0,.219,0,3.38,.41,'#945e42');
  c.C(0,.441,0,3.42,.072,'#d5c5ad');
  c.C(0,.495,0,3.13,.056,'#595437');
  c.S(0,0,6.16,6.16,2);
  out.palms.push([7,383.5,1.18]);
  for(let i=0;i<16;i++) K.ball(7+2.46*Math.cos(i*.393),.82,383.5+2.46*Math.sin(i*.393),.62,.53);
  for(const s of [-1,1]){
    K.hedge(7.5+s*7.24,400.9,7.35,.93,.92,0);
    for(let j=0;j<4;j++)K.ball(7.5+s*(4.3+j*2),.86,400.9,.7,.78);
  }
  view(out,k,'Guest House',-8.5,15.2,1,-1,3.2);
  view(out,c,'Guest House · Courtyard',-4.68,5.72,1,0,2.43);
  done();
}

function apartments({at,out,D},K){
  // D was mapped as two adjoining outlines. Model one connected core.
  for(const [letter,x,z,th] of [['D',-850.5,-33,.023],['E',-851,-86,.033],['F',-907.5,-31,.018],['G',-909.4,-87,.023]]){
    const k=at([x,z],th),H=29.2;
    const local=(a,b,r=0)=>at(k.Q(a,b),th+r);
    const sidings=['#dedede','#d1d2cf','#c7cac7'];
    const door=local(0,5);
    portico(door,6.89,red,'FR-'+letter);
    for(const s of [-1,1]){
      // Recessed charcoal reveal and sill along the red portal.
      door.B(s*2.78,1.75,.22,.24,3.5,.57,'#30383c');
      door.B(s*3.17,.37,3.77,.61,.74,.09,iron);
      const q=k.Q(s*6.1,16);
      K.hedge(q[0],q[1],4.5,.63,.84,-th);
      k.B(s*6.1,.11,16,4.77,.22,1.04,'#9b8a7a',pl);
      k.S(s*6.1,16,4.77,1.04,.7);
    }
    door.B(0,3.29,.22,5.73,.37,.57,'#30383c');
    k.B(0,.042,13,6.9,.084,9.6,'#ac9c89',paver);
    out.keep.push([[-15,-15],[15,-15],[15,17],[-15,17]].map(q=>k.Q(...q)));
    for(const s of [-1,1]){
      const u=9.84*s;
      // The recessed ground floor leaves a continuous covered walk under the balconies.
      k.B(u,H/2+1.88,0,9.83,H-3.76,28.56,'#d9dad6',pl);
      k.B(u,1.88,0,7.72,3.76,23.96,'#938c82',pl);
      k.S(u,0,7.72,24,4);
      k.B(u,.044,0,10.4,.088,29.1,'#aaa298',paver);
      for(const side of [-1,1]){
        const end=local(u,side*14.28,side>0?0:Math.PI);
        for(const a of [-4,0,4]){
          end.B(a,1.88,-.57,.46,3.76,.58,'#a6a298',pl);
          end.S(a,-.57,.46,.58,4);
        }
        for(let f=0;f<8;f++){
          const y=3.76+3.16*f,c=f<3?red:sidings[(f+1)%3];
          end.B(0,y+1.57,.058,9.86,3.139,.18,c,pl);
          end.B(0,y,.57,9.98,.206,1.46,'#d5d3cd',pl);
          for(const a of [-2.36,2.36]){
            frame(end,a,y+1.27,.185,2.87,2.3,'#968b7a');
            end.B(a+.69,y+1.21,.292,.041,2.09,.065,'#746e63',s1);
          }
          end.B(0,y+1.55,.56,.205,3.1,1.29,c,pl);
          for(const a of [-4.83,4.83])end.B(a,y+1.55,.56,.19,3.14,1.31,c,pl);
          for(const h of [.22,.48,.72,1.04])end.B(0,y+h,1.26,9.7,.044,.058,rail);
          for(let j=-5;j<=5;j++)end.B(j*.91,y+.56,1.26,.044,.96,.056,rail,s1);
          if(f%3===1)K.acUnit(end,4.11,y+1.93,.38);
        }
        end.B(0,H,.48,10.05,.39,1.77,'#ecebe4',pl);
        const flank=local(u+side*4.92,0,-side*HP);
        for(let j=0;j<7;j++){
          const a=(j-3)*3.94;
          flank.B(a-1.89,16.4,.074,.17,25.2,.32,'#b9b9b1',pl);
          for(let f=0;f<8;f++){
            const y=3.76+3.16*f;
            frame(flank,a,y+1.52,.061,j===3?.91:1.85,1.48,'#797e7b',true);
            if(j===3&&f%2===0)K.acUnit(flank,a,y+.415,.17);
          }
        }
        for(const a of [-12.1,12.1])flank.C(a,H/2,.163,.079,H,'#898782');
      }
      K.pot(door,3.89*s,4.39,.08,1.47,'#8b4733');
    }
    k.B(0,16.37,0,10.03,25.1,10.06,'#b0b1ab',pl);
    k.B(0,1.91,-.8,7.8,3.82,9.8,'#726d66',pl);
    k.S(0,-.8,7.8,9.8,4);
    frame(door,0,1.55,-.845,5.7,2.9,ivory);
    for(const s of [-1,1]){
      const face=local(0,5.1*s,s>0?0:Math.PI);
      face.B(0,16.47,.018,3.59,24.9,.065,'#282f32');
      for(let i=-8;i<=8;i++)face.B(i*.206,16.48,.105,.034,24.92,.158,iron);
      for(let i=0;i<62;i++)face.B(0,4.08+i*.4,.15,3.53,.04,.095,'#4b5356',s1);
      for(const a of [-3.22,3.22])for(let i=0;i<8;i++)frame(face,a,5.34+i*3.16,.057,1.43,1.58);
      k.C(s*2.12,29.94,0,1.3,1.94,'#393d3c');
      k.C(s*2.12,30.95,0,1.37,.15,'#282929');
    }
    view(out,k,'FR-'+letter,6.2,26,0,4,7.3);
  }
  for(const [id,letter] of [[31,'A'],[35,'B'],[40,'C']]){
    const b=D.b.find(b=>b.i===id);
    const z=Math.max(...b.p.map(q=>q[1])),k=at([-847,z-.47],.084);
    portico(k,6.2,'#8a4942','FR-'+letter);
    k.B(0,.027,7.07,5.92,.054,6.16,'#bcaf98',paver);
    for(const side of [-1,1])K.pot(k,side*3.66,4.12,0,1.21,red);
    view(out,k,'FR-'+letter,5.1,8,0,0,3.2);
  }
}

function otherGates({at,out}){
  const cabin=(k,x,z,w,d)=>{
    k.B(x,1.5,z,w,3,d,k===back?'#994c39':'#ded6bc',k===back?{k:'t'}:pl);
    k.B(x,.27,z,w+.04,.54,d+.06,'#735448');
    k.S(x,z,w,d,3);
    k.B(x,3.08,z,w+.77,.22,d+.77,ivory,pl);
    for(const s of [-1,1]){
      const q=at(k.Q(x,z+s*d/2),k.th+(s<0?Math.PI:0));
      frame(q,0,1.81,.06,w-.51,1.26,iron);
      q.B(0,1.126,.152,w-.28,.105,.346,'#51493f');
      const p=at(k.Q(x+s*w/2,z),k.th-s*HP);
      frame(p,0,1.81,.06,d-.48,1.26,iron);
    }
  };
  const bars=(k,x,z,l)=>{
    for(let i=0;i<=Math.ceil(l/.133);i++) k.B(x-l/2+i*l/Math.ceil(l/.133),1.06,z,.033,2.04,.043,iron);
    for(const y of [.22,1.38,1.96])k.B(x,y,z,l,.058,.074,iron);
    k.S(x,z,l,.085,2.05);
  };
  const post=(k,x,z)=>{
    k.B(x,1.21,z,.57,2.42,.57,'#a09079',pl);
    k.B(x,2.44,z,.72,.14,.72,ivory);
    k.C(x,2.71,z,.119,.39,'#ffdfac',{k:'e'});
    k.C(x,2.93,z,.197,.065,iron);
    k.S(x,z,.59,.59,2.9);
  };
  // Road-aligned portals with open lanes. Back gate replaces map footprint 1175.
  const back=at([-938.5,132.9],HP);
  back.B(0,.009,0,13.85,.018,20.1,'#aead9f',paver);
  back.B(0,4.72,0,14.5,.31,11,'#e3e1d8',pl);
  for(const x of [-6.76,0,6.76]){
    back.B(x,4.43,0,.33,.32,10.87,rail);
    for(const v of [-4.42,4.42]){
      back.B(x,2.14,v,.26,4.29,.26,rail);
      back.S(x,v,.48,.48,4);
      for(let j=0;j<5;j++)back.B(x,.1+j*.2,v,.44,.2,.44,j%2?'#e0b14e':iron);
    }
  }
  cabin(back,0,0,2.34,4.26);
  // Join the existing campus wall endpoints. Open leaves lie along the kerbs.
  for(const [s,end] of [[-1,[-946.54,126.01]],[1,[-948.24,142.39]]]){
    const a=back.Q(s*6.76,4.42),dx=end[0]-a[0],dz=end[1]-a[1];
    const L=Math.hypot(dx,dz),wall=at(a,Math.atan2(dz,dx));
    wall.B(L/2,.55,0,L,1.1,.29,'#8e4434',{k:'t'});
    wall.B(L/2,1.12,0,L,.09,.34,'#ac6753');
    wall.S(L/2,0,L,.32,1.95);
    for(const y of [1.2,1.83])wall.B(L/2,y,0,L,.05,.05,'#84392e');
    const count=Math.ceil(L/.19);
    for(let i=0;i<count;i++)wall.B(L*(i+.5)/count,1.55,0,.036,.82,.036,'#84392e');
    back.B(s*6.76,1.03,4.42,.69,2.06,.69,iron);
    back.B(s*6.76,2.08,4.42,.78,.11,.78,ivory);
    back.S(s*6.76,4.42,.69,.69,2.1);
    const leaf=at(back.Q(s*6.38,3.05),HP+HP*s);
    leaf.B(0,1,0,2.48,1.84,.07,'#ac9065');
    leaf.S(0,0,2.48,.12,1.96);
    for(const [w,h] of [[2.48,1.84],[1.52,1.14],[.68,.68]])for(const side of [-1,1]){
      leaf.B(side*w/2,1,0,.055,h,.119,'#492d2b');
      leaf.B(0,1+side*h/2,0,w,.055,.118,'#492d2b');
    }
  }
  for(const s of [-1,1]){
    for(const z of [-3.2,0,3.2])back.B(s*3.29,4.51,z,1.55,.1,.18,'#ffebcd',{k:'e'});
    back.B(s*3.95,.016,0,.113,.03,15,'#cbc4a8');
    for(let j=0;j<14;j++)back.B(s*(1.38+j*.36),.052,6,.36,.1,.34,j%2?iron:'#d2a53e');
  }
  view(out,back,'Back Gate',-2.7,18,0,0,2.2);
  const north=at([-30.5,-281],Math.PI);
  north.B(0,.021,6,21,.042,12,'#acaa9f',paver);
  cabin(north,-12.5,2,4,5);
  for(const s of [-1,1]){
    for(const u of [5.5,10.25])post(north,s*u,0);
    bars(north,s*7.88,0,4.32);
    bars(at(north.Q(s*5.45,-2.7),HP),0,0,4.97);
    for(let j=0;j<12;j++)north.B(s*10.35,.095,j+.46,.31,.19,.98,j%2?ivory:iron);
  }
  view(out,north,'North Gate',3.85,16.63,-1.65,0);
  const east=at([385.5,3],Math.atan2(4,-9));
  cabin(east,-7,0,3.17,3.47);
  for(const s of [-1,1]){
    post(east,s*4.77,0);
    bars(at(east.Q(s*4.46,-2.24),east.th+HP),0,0,4.41);
  }
  // Positive v here points north-west. The forecourt widens to the south-east.
  for(let j=0;j<15;j++)east.B(0,.014,-j-1,9+j*.76,.028,1.01,'#b2ada0',paver);
  view(out,east,'Bhadson Road Gate',1,-17,0,0,1.82);
}
export function exteriorPass(api,K){
  guest(api,K);
  apartments(api,K);
  otherGates(api);
  hallFronts(api);
}

// Tejas east as photographed in July 2021. Project the colored boxes
// out over the balconies, leaving the railings visible between them.
function hallFronts(api){
  const {out,D,at}=api,{sides}=kit(api);
  const edges=id=>sides(D.b.find(b=>b.i===id).p);
  const white='#e5e3db', sage='#74816c', clay='#9f6257';
  const J=edges(29);
  for(const i of [4,6,7,9,10,11,12,13,14,15,17,20,21]){
    const {k,L}=J[i],end=[6,10,14,20].includes(i),core=i===12;
    const color=[6,20,4,7,17,21].includes(i)?clay:sage;
    const n=end?(L<6?2:3):Math.round(L/3.1);
    if(core){
      k.B(L/2,11.75,.12,L,23.5,.32,'#344056',pl);
      for(const u of [.42,L-.42])k.B(u,12,.54,.84,24,1.15,white,pl);
    }
    for(let f=0;f<7;f++){
      const y=f*3.3, d=core?1.48:end?.82:1.12;
      if(core){
        frame(k,L/2,y+1.64,.36,L-1.9,2.74,'#4b5362');
        k.B(L/2,y+.49,d,L-1.62,1,.23,'#50596a',pl);
      }else{
        for(let j=0;j<n;j++){
          const x=(j+.5)*L/n;
          frame(k,x,y+1.68,.079,Math.min(1.55,L/n-.62),1.77,white);
          k.B(x,y+2.68,.24,Math.min(1.93,L/n-.22),.12,.56,white,pl);
          if(f&& !end && (j+i+f)%5===0)k.B(x+.45,y+.32,.33,.66,.52,.41,'#999990');
        }
      }
      if(!f)continue;
      k.B(L/2,y,d/2,L,.18,d+.12,white,pl);
      k.B(L/2,y-.1,d-.04,L,.049,.12,'#716e69',s1);
      if(!core){
        k.B(L/2,y+.29,d,L,.57,.14,white,pl);
        for(const h of [.76,1.03])k.B(L/2,y+h,d,L,.044,.047,white,s1);
        for(let u=.12;u<L;u+=1.22)k.B(u,y+.79,d,.049,.5,.046,white,s1);
      }
      if(end&&(f===3||f>=5)){
        const w=f===3?L*.69:L+.12, x=f===3?(i<12?w/2:L-w/2):L/2;
        for(const s of [-1,1])k.B(x+s*(w/2-.32),y+1.65,.65,.64,3.3,1.38,color,pl);
        k.B(x,y+.51,1.18,w-.02,1.04,.38,color,pl);
        k.B(x,y+3.08,.69,w,.44,1.39,color,pl);
        if(f===6)k.B(x,y+3.77,.64,w,.94,1.48,color,pl);
      }
    }
  }
  view(out,at([-499,210],-HP),'Tejas Hall · East facade',0,39,0,0,12);
  // Ambaram and Viyat. Leave the two separately modelled entry bays clear.
  for(const id of [108,118]){
    const [cx,cz,r]=id===108?[-475,-242.9,7]:[-200,-239.6,5];
    for(const {k,L} of edges(id)){
      if(L<10)continue;
      const count=Math.round(L/3.18), w=L/count;
      for(let j=0;j<count;j++){
        const x=(j+.5)*w,[px,pz]=k.Q(x,0);
        const door=Math.abs(px-cx)<r+1 && Math.abs(pz-cz)<3;
        if(!door){
          k.B(x,1.64,.07,w-.23,2.42,.1,'#604943');
          for(let a=0;a<10;a++)k.B(x,.53+a*.25,.175,w-.16,.099,.17,'#cd9281',s1);
          for(let a=1;a<11;a++)k.B(x-w/2+a*w/11,1.63,.155,.087,2.37,.15,'#d29885',s1);
        }
        if(j%3===0&&!door)k.B(x-w/2+.21,5.56,.12,.48,11.12,.33,'#bab8b2',pl);
        for(const y of [3.5,7]){
          frame(k,x,y+1.72,.095,1.26,1.38,white);
          k.B(x,y+2.59,.36,1.76,.13,.85,'#c88173',{k:'pl',rx:.19});
          k.B(x,y+.98,.16,1.5,.09,.32,'#e4c1af',pl);
        }
      }
    }
  }
}
