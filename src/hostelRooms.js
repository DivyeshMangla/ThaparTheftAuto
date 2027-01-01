// Close-up furniture. Local X is across a bedroom, Z runs from its door to the screen.
// All surfaces in one room share a draw call. Only rooms near the viewer use this mesh.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const oak=0xd4a777, pale=0xe3bf90, edge=0x745038, ivory=0xf9f4e8, metal=0x9ba8ae, charcoal=0x262930;
const timber=1, cotton=2, velvet=3, tile=4, stone=5, glow=6, chrome=7, print=8, screen=9, quilt=10, canvas=11, paper=12;
const boxGeo=new T.BoxGeometry(), tubeGeo=new T.CylinderGeometry(.5,.5,1,12), ballGeo=new T.SphereGeometry(.5,10,7);
const ringGeo=new T.TorusGeometry(.44,.06,5,16), softGeo=new RoundedBoxGeometry(1,1,1,1,.15);
const palette=[0x285368,0xaa5944,0xe0ac53,0x76928b,0x563c51,0x456570];
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
let shader;
function material(){
  if(shader)return shader;
  let seed=435;
  const bytes=new Uint8Array(256*256);
  for(let i=0;i<bytes.length;i++){seed=seed*48271%2147483647;bytes[i]=seed%256}
  const grain=new T.DataTexture(bytes,256,256,T.RedFormat);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;
  grain.generateMipmaps=true;grain.needsUpdate=true;
  shader=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{grain:{value:grain}},
    vertexShader:`
      attribute vec4 dye;
      attribute vec3 room;
      varying vec4 finish;
      varying vec3 p,n,v,dimensions;
      varying vec2 st;
      void main(){
        p=position;n=normal;st=uv;finish=dye;dimensions=room;
        v=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      varying vec4 finish;
      varying vec3 p,n,v,dimensions;
      varying vec2 st;
      float noise(vec2 q){return texture2D(grain,q/256.).r-.5;}
      float sq(float a){return a*a;}
      float pool(vec2 q){return exp(-dot(q,q));}
      float grid(vec2 q){
        vec2 d=abs(fract(q+.5)-.5)/max(fwidth(q),vec2(.0001));
        return 1.-smoothstep(.12,1.1,min(d.x,d.y));
      }
      void main(){
        vec3 N=normalize(n),V=normalize(v);
        if(dot(N,V)<0.)N=-N;
        vec3 A=abs(N);
        float h=dimensions.x,D=dimensions.y,style=dimensions.z,k=floor(finish.a+.5);
        vec3 c=finish.rgb;
        vec2 q=A.y>.66?p.xz:vec2(A.x>.65?p.z:p.x,p.y);
        float dust=noise(q*245.);
        float rough=.78;
        if(k==1.){
          vec2 g=A.y>.66?q.yx:q;
          g.x+=noise(g*vec2(5.,.9))*.014;
          float bands=noise(g*vec2(75.,3.))+.46*noise(g*vec2(270.,27.));
          c*=1.+.24*bands+.09*dust+.09*noise(g*vec2(13.,.7));
          rough=.45;
        }else if(k==2.||k==3.||k==10.||k==11.){
          c*=1.+.19*dust+.07*noise(q*78.);
          if(k==3.)c*=.86+.22*pow(1.-abs(dot(N,V)),2.);
          if(k==10.){
            vec2 t=p.xz*vec2(4.5,5.);
            t.x+=floor(t.y)*.5;
            vec2 d=fract(t)-.5;
            float a=atan(d.y,d.x),r=length(d);
            float flower=1.-smoothstep(.16,.19,r-.095*cos(a*6.));
            float leaf=pool((d-vec2(.22,.24))*vec2(6.,14.));
            vec3 petal=mod(floor(t.x)+floor(t.y),3.)<1.?vec3(.92,.45,.16):vec3(.38,.08,.09);
            c=mix(c,petal,flower*.78);
            c=mix(c,vec3(.13,.27,.18),leaf*.86);
            c*=1.-.55*(1.-smoothstep(.038,.05,r));
          }
          if(k==11.){
            vec2 t=(p.xz+vec2(p.y*.14,0.))*9.;
            float diamonds=abs(fract(t.x)-.5)+abs(fract(t.y)-.5);
            c=mix(c,vec3(.95,.8,.55),.56*(1.-smoothstep(.025,.055,abs(diamonds-.42))));
          }
        }else if(k==4.||k==5.){
          c*=1.+.064*dust+.14*noise(q*3.)+.095*noise(q*21.);
          c*=1.-.53*grid(q/(k==4.?.61:1.22));
          rough=k==4.?.24:.78;
        }else if(k==7.){
          rough=.18;
          c*=.45+.8*abs(reflect(-V,N).y)+.32*sin(N.x*12.);
        }else if(k==8.){
          // Framed, layered landscape print.
          vec2 t=st;
          c=mix(vec3(.99,.68,.37),vec3(.48,.68,.74),t.y);
          if(length(t-vec2(.68,.68))<.14)c=vec3(1.,.91,.58);
          for(int i=0;i<5;i++){
            float j=float(i);
            if(t.y<.57-.09*j+.09*sin(t.x*6.+j*1.9)+.039*sin(t.x*18.+j))
              c=mix(vec3(.39,.48,.46),vec3(.019,.07,.11),j*.25);
          }
          c*=1.+.16*dust;
        }else if(k==9.){
          c=vec3(.008,.023,.046);
          if(st.y>.87)c=vec3(.04,.09,.13);
          if(st.x<.17)c*=2.;
          if(st.x>.2&&st.x<.75+.15*sin(floor(st.y*16.)*14.)&&fract(st.y*16.)<.29)
            c=mix(vec3(.09,.54,.63),vec3(.9,.48,.25),step(.73,fract(st.y*4.)));
        }else if(k==12.){
          if(st.x>.09&&st.x<.83+.08*sin(floor(st.y*15.))&&fract(st.y*15.)<.13)c*=.48;
        }else c*=1.+.08*dust+.04*noise(q*6.);
        float wall=max(0.,h-abs(p.x)),z=D-p.z;
        float daylight=1./(1.+sq(z*.49));
        float ceiling=pool(vec2(p.x*.82,(p.z-3.62)*.53));
        vec3 toLight=normalize(vec3(-p.x,3.05-p.y,3.6-p.z));
        vec3 toWindow=normalize(vec3(-p.x,1.68-p.y,z));
        vec3 light=vec3(.28,.23,.195)*(.91+.21*N.y);
        light+=vec3(1.25,1.57,2.04)*daylight*(.53+max(dot(N,toWindow),0.));
        light+=vec3(.87,.77,.61)*ceiling*(.29+.8*max(0.,dot(N,toLight)));
        float strip=pool(vec2((wall-.16)*2.6,(p.z-3.35)*1.1));
        light+=vec3(3.8,2.13,.79)*strip*exp(-abs(p.y-1.52)*2.5);
        float desk=pool(vec2((wall-.2)*2.4,(z-1.52)*3.));
        light+=vec3(2.5,1.55,.72)*desk*exp(-abs(p.y-1.16)*3.);
        light+=vec3(.88,.83,.68)*pool(vec2(p.x*.52,(p.z-.97)*.9));
        // Sun broken by the outer screen and softened with distance from it.
        vec2 ray=vec2(p.x+.22*z,p.y+.46*z);
        vec2 aperture=abs(fract(ray*vec2(7.,4.))-.5);
        float shaft=(1.-smoothstep(.18,.31,aperture.x))*(1.-smoothstep(.26,.46,aperture.y));
        light+=vec3(2.3,1.8,1.2)*shaft*daylight*max(dot(N,normalize(vec3(.22,.46,1.))),0.);
        if(p.z<2.15)light+=vec3(.85,.93,.96)*pool(vec2((p.z-1.)*.96,(p.y-1.97)*.46));
        float ao=mix(.52+.48*smoothstep(.0,.27,wall+abs(N.x)*.2),1.,1.-smoothstep(2.12,2.3,p.z));
        ao*=.58+.42*smoothstep(0.,.24,p.y+abs(N.y)*.18);
        ao*=.6+.4*smoothstep(0.,.35,3.14-p.y+abs(N.y)*.18);
        if(p.y<.08){
          float side=dimensions.z<0.?-p.x:p.x;
          float bedEdge=abs(style)>1.5?wall:h-side;
          ao*=1.-.83*(1.-smoothstep(.89,1.21,bedEdge))*(1.-smoothstep(.94,1.17,abs(p.z-3.79)));
          ao*=1.-.68*pool(vec2((wall-.66)*1.7,(z-1.45)*1.65));
          ao*=1.-.44*pool(vec2((wall-.26)*2.4,(p.z-1.1)*1.65));
        }
        float spec=pow(max(0.,dot(normalize(V+toWindow),N)),mix(112.,7.,rough));
        vec3 rgb=c*light*ao+vec3(.68,.8,1.)*spec*(1.-rough)*daylight*.62;
        if(k==6.)rgb=c*7.;
        if(k==9.)rgb=c*2.1;
        gl_FragColor=vec4(rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return shader;
}

function builder(r){
  const pos=[],normal=[],uv=[],dye=[],room=[],indices=[];
  const m=new T.Matrix4(),rot=new T.Quaternion(),s=new T.Vector3(),v=new T.Vector3(),nm=new T.Matrix3(),rgb=new T.Color();
  const euler=new T.Euler();
  function add(g,x,y,z,w,l,d,c,k=0,rx=0,ry=0,rz=0){
    if(!(w>0&&l>0&&d>0&&Math.max(w,l,d)<9&&Number.isFinite(c)))throw Error('Invalid fixture in '+r.id);
    const {position:p,normal:n,uv:t}=g.attributes,off=pos.length/3;
    m.compose(v.set(x,y,z),rot.setFromEuler(euler.set(rx,ry,rz)),s.set(w,l,d));
    nm.getNormalMatrix(m);rgb.setHex(c);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyNormalMatrix(nm);normal.push(v.x,v.y,v.z);
      uv.push(t.getX(i),t.getY(i));dye.push(rgb.r,rgb.g,rgb.b,k);
      room.push(r.w/2,r.depth,r.beds===2?2:-r.hand);
    }
    if(g.index)for(const i of g.index.array)indices.push(off+i);
    else for(let i=0;i<p.count;i++)indices.push(off+i);
  }
  function cloth(nx,ny,fn,c,k){
    const geo=new T.PlaneGeometry(1,1,nx,ny),p=geo.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i)+.5,p.getY(i)+.5));
    geo.computeVertexNormals();add(geo,0,0,0,1,1,1,c,k);
  }
  function finish(){
    const g=new T.BufferGeometry();
    for(const [key,a,len] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['dye',dye,4],['room',room,3]])
      g.setAttribute(key,new T.Float32BufferAttribute(a,len));
    g.setIndex(indices);
    const mesh=new T.Mesh(g,material());
    mesh.name='Interior '+r.id;
    const [a,b]=r.point(0,0);
    mesh.position.set(a,0,b);
    if(r.swap){mesh.rotation.y=-PI/2;mesh.scale.z=-r.side}
    else mesh.scale.z=r.side;
    return mesh;
  }
  return {add,cloth,finish,box:add.bind(null,boxGeo),soft:add.bind(null,softGeo),rod:add.bind(null,tubeGeo),oval:add.bind(null,ballGeo)};
}

function sleepingArea(g,r,side,id){
  const {box,soft,rod,oval,cloth}=g,h=r.w/2,s=side,x=s*(h-.55);
  box(x,.21,3.79,.83,.34,1.86,edge,timber);
  box(x,.37,3.79,.94,.11,1.98,oak,timber);
  for(const z of [3.32,4.25]){
    box(x-s*.42,.21,z,.04,.26,.89,pale,timber);
    box(x-s*.45,.27,z,.032,.024,.18,charcoal);
  }
  soft(x,.515,3.79,.91,.205,1.92,ivory,cotton);
  const accent=palette[id%6], floral=r.id.startsWith('N-')?id%3!==0:id%3===0;
  // Rounded overhangs, compressed seams, and different wrinkles per occupant.
  cloth(32,36,(u,v)=>{
    const a=u*2-1,fold=Math.max(0,(Math.abs(a)-.91)/.09),foot=Math.max(0,(v-.955)/.045);
    const ripple=.014*sin(27*u+5*sin(v*6+id))+.008*sin(v*27+u*13)+.005*sin(52*u-v*16);
    return [x+.49*a-.028*a*fold*fold,.652+ripple-.14*fold*fold-.115*foot*foot+.027*sin(PI*v),3.26+v*1.55-.042*foot+.018*sin(7*u+id)];
  },floral?0xffedcf:accent,floral?quilt:cotton);
  soft(x,.674,3.36,.94,.067,.18,floral?0xd9a97b:0xf1dfba,cotton,0,.018);
  soft(x,.685,3.05,.735,.122,.358,ivory,cotton,0,.055*sin(id));
  cloth(22,13,(u,v)=>{
    const puff=Math.sin(u*PI)*Math.sin(v*PI);
    return [x+(u-.5)*.757,.683+.12*Math.sqrt(Math.max(0,puff))+.007*sin(u*39+4*v),2.86+v*.39+.028*sin(PI*u)];
  },0xf6ead9,cotton);
  if(!floral){
    cloth(28,12,(u,v)=>{
      const a=2*u-1;
      return [x+.488*a,.716-.19*Math.pow(Math.abs(a),24)+.009*sin(u*36+v)+.006*sin(v*18+u),4.14+v*.51+.045*u];
    },id%2?0xa45036:0x223d4e,canvas);
    for(let i=0;i<26;i++)box(x-.41+.032*i,.705,4.7+.02*sin(i),.009,.011,.082,0xf8dfb8,cotton);
  }
  // Battens continue around the head of the bed into the illuminated shelf.
  box(s*(h-.092),.8,3.55,.04,1.48,2.72,edge);
  for(let i=0;i<24;i++)box(s*(h-.125),.8,2.247+i*.113,.043,1.48,.105,i%3?pale:oak,timber);
  box(s*(h-.195),1.54,3.55,.25,.063,2.74,pale,timber);
  box(s*(h-.253),1.502,3.4,.078,.014,1.93,0xffda91,glow);
  box(s*(h-.153),1.02,2.54,.02,.116,.23,ivory);
  for(let j=0;j<2;j++)for(const a of [-1,1])rod(s*(h-.165),1.015,2.48+.12*j+.017*a,.014,.009,.014,charcoal,0,0,0,PI/2);
  box(s*(h-.165),1.045,2.48,.008,.019,.019,charcoal);
  // Compact wall shelf with a paperback, phone, and charging lead.
  box(s*(h-.32),.83,2.42,.36,.04,.45,pale,timber);
  box(s*(h-.31),.87,2.38,.18,.037,.245,accent,0,0,.12);
  soft(s*(h-.31),.896,2.4,.081,.016,.159,0x121821,0,0,-.12);
  for(let i=0;i<11;i++)oval(s*(h-.17-.014*i),.985-.098*sin(i*.158),2.49,.023,.009,.009,charcoal);
}

function workspace(g,r,s,id){
  const {box,soft,oval,rod}=g,h=r.w/2,D=r.depth,z=D-1.44;
  const a=h-.405, chair=h-.925, col=palette[id%6];
  box(s*a,.775,z,.635,.056,1.16,pale,timber);
  box(s*(h-.103),1.18,z,.043,.86,1.14,oak,timber);
  for(const j of [-1,1])box(s*a,.39,z+j*.545,.59,.72,.04,oak,timber);
  box(s*a,.665,z,.55,.135,1.03,oak,timber);
  box(s*(h-.693),.676,z,.02,.024,.21,charcoal,chrome);
  // Task light and bookshelf.
  box(s*(h-.227),1.755,z,.31,.048,1.16,pale,timber);
  box(s*(h-.22),1.722,z,.1,.016,.87,0xffe5bb,glow);
  for(let i=0;i<8;i++){
    const size=.168+.06*(.5+.5*sin(i*54+id)),q=z-.5+i*.045;
    box(s*(h-.212),1.78+size/2,q,.171,size,.041,palette[(id+i)%6],cotton);
    for(const j of [.04,.12])box(s*(h-.301),1.78+j,q,.006,.009,.037,ivory);
  }
  box(s*(h-.15),1.27,z,.042,.675,.99,edge,timber);
  box(s*(h-.178),1.27,z,.021,.625,.94,0xb58a5f,stone);
  for(let i=0;i<4;i++){
    const u=z-.32+i*.207,y=1.31+.086*sin(i*3.9+id);
    box(s*(h-.195),y,u,.006,.224,.18,i===1?0xffdc82:ivory,i===2?print:paper,.13*sin(i+id));
    oval(s*(h-.205),y+.09,u,.017,.019,.019,col);
  }
  // Tapered chair legs and a curved padded back.
  for(const j of [-1,1])for(const a of [-1,1])
    rod(s*chair+j*.166,.216,z+a*.17,.038,.446,.038,edge,timber,.1*a,0,-.1*j);
  soft(s*chair,.461,z,.405,.084,.433,0x63544a,velvet);
  for(const a of [-1,1])box(s*(chair-.184),.674,z+a*.185,.039,.48,.037,oak,timber,0,0,.12*s);
  soft(s*(chair-.21),.779,z,.052,.272,.432,pale,timber,0,0,.12*s);
  // Vary the desk occupation using a stable seed.
  if(id%4){
    soft(s*a,.825,z,.266,.026,.399,charcoal,chrome);
    box(s*(a+.127),.952,z,.016,.263,.399,charcoal,0,0,0,-s*.15);
    box(s*(a+.116),.955,z,.006,.229,.375,ivory,screen,0,0,-s*.15);
    for(let j=0;j<5;j++)box(s*(a+.074-j*.025),.84,z,.014,.004,.356,0x636771);
  }else{
    box(s*a,.819,z,.25,.023,.36,ivory,paper,0,.18);
    rod(s*a,.838,z,.012,.193,.012,col,0,0,.3,PI/2);
  }
  for(let i=0;i<3;i++){
    box(s*a,.828+i*.048,z-.385,.26,.043,.169,palette[(id+i+1)%6],0,0,.065*i);
    box(s*(a-.131),.829+i*.048,z-.385,.003,.027,.137,ivory);
  }
  rod(s*a,.856,z+.327,.091,.106,.091,col);
  rod(s*a,.91,z+.327,.078,.004,.078,0x41271c);
  g.add(ringGeo,s*a,.86,z+.379,.072,.077,.1,col,0,0,PI/2);
  rod(s*(a+.09),.865,z+.47,.079,.127,.079,0x676462,chrome);
  for(let j=0;j<6;j++)rod(s*(a+.09)+.018*sin(j),.95,z+.47+.025*cos(j),.012,.18+.015*cos(j),.012,palette[j],0,.18*cos(j),0,.22*sin(j));
  rod(s*(h-.245),1.86,z+.393,.14,.165,.14,0xc06a41);
  for(let i=0;i<12;i++)oval(s*(h-.245)+.08*cos(i*4),1.981+.037*sin(i),z+.393+.073*sin(i*4),.05,.187,.067,i%2?0x43654a:0x829363,0,.76*sin(i*4),0,-.76*cos(i*4));
}

function bathroom(g,r){
  if(r.mate&&r.hand===-1)return;
  const {box,soft,rod,oval}=g,inner=r.w/2-(r.mate?1.14:1.32),w=r.mate?2.28:1.32,x=inner+w/2;
  const sink=inner+.34;
  box(x,.033,1.07,w,.02,1.99,0x908c87,tile);
  box(x,1.52,2.066,w,3,.024,0x978f84,tile);
  box(x,1.52,.083,w,3,.018,0xbab0a4,tile);
  box(sink,.76,.299,.58,.19,.396,ivory);
  soft(sink,.867,.298,.541,.045,.371,ivory);
  oval(sink,.886,.314,.433,.023,.265,0xa2acae,chrome);
  rod(sink,.901,.321,.044,.005,.044,metal,chrome);
  rod(sink,1,.146,.035,.25,.035,metal,chrome);
  rod(sink,1.116,.217,.036,.173,.036,metal,chrome,PI/2);
  box(sink,1.621,.114,.592,.881,.045,charcoal);
  box(sink,1.621,.139,.565,.847,.012,0xaeccd1,chrome);
  box(sink,2.132,.145,.55,.027,.067,ivory,glow);
  rod(sink+.212,.96,.252,.054,.135,.054,0x489e93);
  rod(sink+.212,1.048,.252,.02,.046,.02,ivory);
  soft(sink,.59,1.92,.456,.667,.19,ivory);
  oval(sink,.284,1.694,.432,.415,.613,ivory);
  oval(sink,.469,1.683,.42,.041,.55,0x778693);
  g.add(ringGeo,sink,.496,1.683,.457,.576,.473,ivory,0,PI/2);
  rod(sink,.926,1.926,.06,.012,.06,metal,chrome);
  const shower=x+(r.mate?.56:.31);
  rod(shower,1.527,1.99,.031,1.379,.031,metal,chrome);
  rod(shower,2.202,1.814,.032,.36,.032,metal,chrome,PI/2);
  rod(shower,2.172,1.65,.209,.039,.209,metal,chrome);
  rod(shower,2.151,1.65,.19,.009,.19,charcoal);
  for(let j=0;j<12;j++)rod(shower+.073*cos(j*PI/6),2.145,1.65+.073*sin(j*PI/6),.012,.009,.012,ivory);
  rod(shower,1.031,1.95,.089,.122,.089,metal,chrome,PI/2);
  box(shower,.047,1.37,.139,.006,.139,metal,chrome);
  for(let i=0;i<6;i++)box(shower,.051,1.32+i*.019,.107,.004,.01,charcoal);
  soft(x,2.56,.316,.43,.642,.404,ivory);
  box(x,2.435,.52,.294,.11,.023,metal,chrome);
  for(const s of [-1,1])rod(x+s*.095,2.113,.204,.023,.338,.023,metal,chrome);
  rod(x,2.99,1.06,.22,.042,.22,ivory,glow);
  if(r.mate){
    box(x,1.61,2.013,.42,.063,.054,metal,chrome);
    box(x,1.41,2.003,.28,.411,.04,palette[0],cotton);
    box(x,1.25,1.98,.28,.029,.014,ivory,cotton);
    box(x+.855,1.316,1.935,.39,.048,.178,steelBlue,chrome);
    for(let i=0;i<3;i++){
      rod(x+.75+i*.104,1.439,1.945,.069,.198,.069,palette[i+1]);
      rod(x+.75+i*.104,1.549,1.945,.042,.033,.042,ivory);
    }
    box(x+.64,1.17,.133,.775,.07,.15,steelBlue,chrome);
    for(let i=0;i<3;i++)soft(x+.424+.212*i,1.43,.206,.137,.441,.135,palette[i],cotton);
    box(x+.64,1.448,.282,.726,.024,.048,metal,chrome);
  }
}
const steelBlue=0x637b84;

function threshold(g,r,id){
  const {box,soft,rod,oval,cloth}=g,h=r.w/2,D=r.depth,s=-r.hand;
  box(s*(h-.321),1.205,1.113,.5,2.36,1.065,edge,timber);
  for(let j=0;j<10;j++)box(s*(h-.59),1.221,.639+.106*j,.044,2.315,.099,j%2?pale:oak,timber);
  for(const a of [-1,1])oval(s*(h-.643),1.14,1.115+.055*a,.084,.057,.057,charcoal,chrome);
  for(let i=0;i<4;i++)box(s*(h-.31),.09+i*.195,1.95,.467,.031,.556,oak,timber);
  for(const j of [-1,1]){
    box(s*(h-.31),.375,1.95+.266*j,.467,.61,.029,pale,timber);
    for(let i=0;i<2;i++){
      const z=1.95+j*.076;
      soft(s*(h-.32),.13+.195*i,z,.302,.046,.12,ivory);
      oval(s*(h-.32),.158+.195*i,z,.293,.094,.113,i?charcoal:0x7a4636);
    }
  }
  const ac=r.door;
  soft(ac,2.766,.234,.968,.339,.283,ivory);
  box(ac,2.68,.366,.84,.065,.038,charcoal);
  for(let j=0;j<3;j++)box(ac,2.66+j*.024,.39,.84,.008,.032,metal);
  box(ac+.338,2.773,.38,.025,.012,.01,0x70fca2,glow);
  // The bedroom face of the wet wall carries a framed print and coat pegs.
  const wallX=r.hand*(h-.62);
  box(wallX,1.655,2.189,.788,1.066,.044,edge,timber);
  box(wallX,1.655,2.216,.742,1.023,.018,ivory);
  box(wallX,1.655,2.232,.664,.924,.016,ivory,print);
  box(wallX,.961,2.207,.781,.086,.054,oak,timber);
  for(let j=-1;j<=1;j++)rod(wallX+.281*j,.967,2.265,.041,.093,.041,metal,chrome,PI/2);
  soft(wallX,.623,2.32,.416,.547,.222,palette[(id+2)%6],cotton);
  soft(wallX,.539,2.454,.335,.245,.089,charcoal,cotton);
  box(wallX,.602,2.501,.283,.017,.01,metal,chrome);
  g.add(ringGeo,wallX,.916,2.313,.122,.156,.155,charcoal,cotton);
  for(const a of [-1,1]){
    // Leave both halves of a shared bathroom open across the party wall.
    const cut=r.mate&&a===r.hand?2.13:0;
    box(a*(h-.078),1.553,(D+cut)/2,.011,3.072,D-cut-.05,0xe8dfd3,stone);
    box(a*(h-.094),.091,(D+cut)/2,.028,.129,D-cut-.06,edge,timber);
    const z=D-.976;
    cloth(48,18,(u,v)=>{
      const fold=cos(u*PI*12+.36*sin(v*6+id));
      return [a*(h-.103-u*(.408+.115*(1-v))+.014*sin(v*7)),.065+v*2.57+.022*fold,z+.068*fold+.013*sin(v*5+u*9)];
    },id%2?0x665861:0x766967,velvet);
    for(let j=0;j<6;j++)g.add(ringGeo,a*(h-.134-j*.071),2.625,z,.077,.089,.086,metal,chrome,0,PI/2);
    for(const i of [.59,.625])box(a*(h-i),1.335,D-.755,.025,2.666,.105,charcoal,chrome);
  }
  rod(0,2.637,D-.976,.032,r.w-.17,.032,metal,chrome,0,0,PI/2);
  box(0,2.744,D-.78,r.w-.17,.203,.322,0xb6afa2,stone);
  box(0,.023,D/2,r.w-.167,.016,D-.11,0xe1d5c5,tile);
  box(0,3.091,D/2,r.w-.158,.04,D-.105,0xb4aa99,stone);
  box(0,3.027,3.56,.22,.075,1.28,metal,chrome);
  box(0,2.986,3.56,.167,.018,1.175,ivory,glow);
  const jamb=r.hand*(h-(r.mate?1.14:1.32)-.058);
  box(jamb,1.308,1.803,.029,.131,.22,ivory);
  for(let j=0;j<3;j++)box(jamb-r.hand*.02,1.304,1.743+j*.06,.018,.079,.039,0xc5bfb4);
}

export function detailedRoom(r){
  const g=builder(r);
  let id=5;
  for(const a of r.id)id=(id*31+a.charCodeAt(0))%1021;
  threshold(g,r,id);
  bathroom(g,r);
  for(const s of r.beds===2?[-1,1]:[-r.hand]){
    const seed=id+(s>0?3:0);
    sleepingArea(g,r,s,seed);
    workspace(g,r,s,seed);
  }
  if(r.beds===1){
    const s=r.hand,h=r.w/2;
    g.box(s*(h-.122),1.73,3.82,.057,.942,1.29,edge,timber);
    g.box(s*(h-.156),1.73,3.82,.012,.875,1.225,ivory);
    g.box(s*(h-.166),1.73,3.82,.014,.802,1.14,ivory,print);
    for(let i=0;i<3;i++)g.soft(s*(h-.266),.089+i*.125,4.64,.39,.117,.548,palette[(id+i)%6],cotton);
  }
  return g.finish();
}
