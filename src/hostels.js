import { fitType } from './signage.js';
import * as T from 'three';
import {buildPlans,walk} from './hostelKit.js';
import {detailedRoom} from './hostelRooms.js';
import {dhritiPlans,dhritiPlaces} from './dhriti.js';
import {distantRooms} from './anantaCourt.js';

// Detailed floors are batched on demand. The layout, collision and door
// state stay resident even when the player is on the other side of campus.
const cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(.5,.5,1,12);
const finish=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide});
finish.onBeforeCompile=shader=>{
  const io='varying vec3 hallPos; varying float hallN;\n';
  shader.vertexShader=io+shader.vertexShader.replace('#include <project_vertex>',`
    hallPos=transformed;
    #ifdef USE_INSTANCING
      hallPos=(instanceMatrix*vec4(transformed,1.)).xyz;
    #endif
    hallN=step(-400.,modelMatrix[3].x)+step(-300.,modelMatrix[3].x)+step(-280.,modelMatrix[3].x)-2.*step(-240.,modelMatrix[3].x);
    #include <project_vertex>`);
  shader.fragmentShader=io+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 axis=normal*mat3(viewMatrix);
    vec3 p=hallPos;
    float ht=mod(p.y+.05,3.28);
    #ifdef USE_INSTANCING
      ht=p.y;
    #endif
    float width=hallN>.5?min(abs(p.z-9.9),abs(p.z-39.55)):abs(p.z-9.7);
    float offset=mod(p.x-1.,4.)-2.;
    if(hallN>1.5){
      bool crossWing=hallN<2.5&&p.z<18.6;
      width=abs(crossWing?p.z-12.:p.x-(hallN>2.5?6.24:47.32));
      float run=crossWing?p.x-26.:p.z-(hallN>2.5?3.:20.);
      offset=mod(run+1.74,3.48)-1.74;
    }
    float lamp=exp(-.55*offset*offset-.21*width*width);
    float falloff=.68+.32*smoothstep(.0,.44,ht+.35*abs(axis.y));
    vec2 grainCoord=abs(axis.y)>.7?p.xz:vec2(p.x+p.z,p.y);
    float grit=fract(52.982*fract(dot(floor(grainCoord*203.),vec2(.06711,.00584))))-.5;
    vec3 fill=vec3(.48,.442,.39)*(.89+.29*axis.y+.12*axis.x);
    fill+=vec3(.68,.52,.32)*lamp;
    if(hallN>.5)fill+=vec3(.23,.28,.38)*exp(-.35*width);
    outgoingLight+=diffuseColor.rgb*fill*falloff;
    outgoingLight*=1.+grit*.073;
    if (abs(axis.y)>.97) {
      float top=step(0.,axis.y);
      vec2 cell=p.xz/(top>.5?.61:1.22);
      vec2 tile=abs(fract(cell+.5)-.5)/max(fwidth(cell),vec2(.001));
      float crack=1.-smoothstep(.0,1.1,min(tile.x,tile.y));
      float grain=fract(sin(dot(floor(cell),vec2(12.99,78.23)))*437.43);
      #ifndef USE_INSTANCING
        outgoingLight*=.965+grain*.055-.48*crack;
        outgoingLight+=vec3(.18,.16,.12)*exp(-1.3*width*width-1.6*offset*offset)*top;
      #else
        if(ht<.075)outgoingLight*=.95+grain*.07-.42*crack;
      #endif
    }
    #include <opaque_fragment>`);
};
const axle=cylinder.clone().rotateZ(Math.PI/2);
const materials=[finish,finish,new T.MeshBasicMaterial({color:new T.Color(9,8,6)}),
  new T.MeshStandardMaterial({transparent:true,opacity:.21,depthWrite:false,roughness:.19,side:T.DoubleSide}),finish];
const matrix=new T.Matrix4(),color=new T.Color();
function instance(mesh,i,x,y,z,w,h,d,c){
  mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
  mesh.setColorAt(i,color.setHex(c));
}
function drawDoor(d){
  const {mesh,index:i,swap,width:w,slide}=d;
  const box=(j,dx,y,dz,a,h,b,c)=>{
    const offset=dx+slide*w;
    instance(mesh,i+j,d.x+(swap?dz:offset),y,d.z+(swap?offset:dz),swap?b:a,h,swap?a:b,c);
  };
  box(0,0,1.102,0,w,2.2,.055,d.color);
  for(const side of [-1,1]){
    const slot=side===1?1:7;
    box(slot,-w*.33,1.06,side*.076,.15,.03,.04,0xc9c7bf);
    box(slot+1,-w*.39,1.015,side*.034,.067,.219,.019,0x5a5956);
    box(slot+2,-w*.39,.966,side*.05,.028,.032,.019,0x191a1c);
    box(slot+3,-w*.39,1.06,side*.055,.037,.037,.052,0x9a998e);
    box(slot+4,0,.123,side*.032,w-.04,.18,.011,0x85817a);
    box(slot+5,w*.32,2.04,side*.04,.213,.069,.037,0x696c69);
  }
  mesh.instanceMatrix.needsUpdate=true;
}
// One label atlas and one draw per level, including reflected tower frames.
function signs(doors,sign){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=64*Math.ceil(doors.length/4);
  const ctx=canvas.getContext('2d'),positions=[],uv=[],indices=[];
  ctx.textAlign='center';ctx.textBaseline='middle';
  doors.forEach(({label,x,z,face,swap,labelY=2.68,scale=1},i)=>{
    const a=(i%4)*256,b=Math.floor(i/4)*64;
    ctx.fillStyle='#263338';ctx.fillRect(a,b,256,64);
    ctx.fillStyle='#d9b581';ctx.fillRect(a+3,b+3,5,58);
    ctx.fillStyle='#fff7df';fitType(ctx,label,224,42,700);
    ctx.fillText(label,a+128,b+34);
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const along=s*.41*face*sign*scale*(swap?-1:1);
      positions.push(x+(swap?face*.105:along),labelY+t*.105*scale,z+(swap?along:face*.105));
      uv.push((a+128+s*126)/1024,1-(b+32-t*31)/canvas.height);
    }
    for(const j of [0,1,2,0,2,3])indices.push(i*4+j);
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide}));
}
function batch(group,a,shadows){
  const counts=materials.map(()=>0);
  for(let i=7;i<a.length;i+=8)counts[a[i]]++;
  const meshes=counts.map((count,j)=>{
    if(!count)return;
    const mesh=new T.InstancedMesh(j===4?axle:j===1?cylinder:cube,materials[j],count);
    mesh.receiveShadow=j<2;mesh.castShadow=shadows&&j===0;
    group.add(mesh);
    return mesh;
  });
  counts.fill(0);
  for(let i=0;i<a.length;i+=8){
    const j=a[i+7];
    instance(meshes[j],counts[j]++,a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5],a[i+6]);
  }
}
function display(f,sign){
  const group=new T.Group();
  group.position.y=f.y;
  const shell=[];
  let pos=0;
  for(const room of f.rooms){
    for(;pos<room.detailStart;pos++)shell.push(f.boxes[pos]);
    pos=room.detailEnd;
    room.center=room.point(0,3.5);
  }
  for(;pos<f.boxes.length;pos++)shell.push(f.boxes[pos]);
  batch(group,shell,true);
  if(f.doors.some(d=>d.face))group.add(signs(f.doors.filter(d=>d.face),sign));
  const doors=f.doors.filter(d=>!d.fixed);
  if(doors.length){

    const mesh=new T.InstancedMesh(cube,finish,doors.length*13);
    group.add(mesh);
    doors.forEach((d,i)=>{d.mesh=mesh;d.index=i*13;drawDoor(d)});
  }
  return group;
}
function slab(f){
  const path=p=>p.map(([x,z])=>new T.Vector2(x,-z));
  const shapes=f.polys.map((p,i)=>{
    const shape=new T.Shape(path(p));
    if(!i)shape.holes.push(...f.holes.map(h=>new T.Path(path(h))));
    return shape;
  });
  const g=new T.ExtrudeGeometry(shapes,{depth:.16,bevelEnabled:false});
  g.rotateX(-Math.PI/2);g.translate(0,f.y-.16+(f.i===0&&!f.dhriti?.049:0),0);
  const mesh=new T.Mesh(g,finish);
  const attr=g.attributes.position, colors=[];
  for(let i=0;i<attr.count;i++)colors.push(.65,.59,.51);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.material=slabFinish;
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}
const slabFinish=finish.clone();
slabFinish.vertexColors=true;
slabFinish.onBeforeCompile=finish.onBeforeCompile;

export function createHostels(sc,camp){
  // Keep a small working set. The shared material and geometry of the
  // distant proxies survive eviction, as do open doors and lift state.
  const closeups=new Map();
  function showRoom(room,f){
    let mesh=closeups.get(room);
    if(!mesh){
      mesh=detailedRoom(room);
      f.view.add(mesh);
    }
    closeups.delete(room);
    closeups.set(room,mesh);
    mesh.visible=true;
  }
  const plans=[...buildPlans(),...dhritiPlans()], moving=new Set();
  const prompt=document.createElement('div');
  prompt.id='hostelPrompt';prompt.hidden=true;document.body.append(prompt);
  let focus;
  for(const b of plans){
    const group=b.group=new T.Group();
    group.name='Residence '+b.name;
    group.position.set(b.origin[0],0,b.origin[1]);
    group.rotation.y=-Math.atan2(b.s,b.c);
    group.scale.z=b.sign;
    sc.add(group);
    for(const f of b.floors){
      if(f.i||b.name!=='N')group.add(slab(f));
      if(!f.court)continue;
      const skin=new T.Group();
      skin.position.y=f.y;
      batch(skin,f.court,true);
      group.add(skin);
      if(f.rooms.length){
        f.backing=new T.Group();
        batch(f.backing,distantRooms(f),false);
        skin.add(f.backing);
      }
    }
    if(b.dhriti){dhritiPlaces(b,camp);continue}
    const n=b.name==='N', entry=n?[15,9.55]:[b.end-1.1,10];
    const near=b.world(...entry);
    camp.places.push({key:true,c:near,n:(n?'Ananta':'Anantam '+b.name.slice(2))+' · Inside',go:[near,b.world(n?33:16,n?10.1:10),n?6.15:1.55],y:n?4.6:0});
    if(n||b.name==='M-N'){
      for(const beds of [1,2]){
        const f=b.floors.find(f=>f.i>=2&&f.rooms.some(r=>r.beds===beds));
        const r=f.rooms.find(r=>r.beds===beds);
        const spot=b.world(...r.point(0,2.54));
        camp.places.push({key:true,c:spot,n:(n?'Ananta':'Anantam')+' · '+(beds===1?'Single':'Twin')+' '+r.id,
          go:[spot,b.world(...r.point(0,6)),f.y+1.1],y:f.y});
      }
    }
  }

  function ground(x,z,y,campusBlocked){
    for(const b of plans){
      if(Math.abs(x-b.origin[0])>80||Math.abs(z-b.origin[1])>80)continue;
      const [u,v]=b.local(x,z);
      if(b.name==='N'&&y<4){
        if(u<0||u>65.1||v<0||v>48.8)continue;
      }
      const h=walk(b,u,v,y);
      if(h===0&&b.name==='N'&&campusBlocked?.(x,z))return null;
      if(h!==undefined)return h;
    }
  }
  function use(down){
    if(!focus)return;
    if(focus.car!==undefined){
      const {b,f,car}=focus,i=f.i+(down?-1:1);
      const target=b.floors[i];
      if(!target)return;
      return [...b.world(...target.cars[car]),target.y];
    }
    const d=focus.d;
    if(!d||d.fixed||down)return;
    if(d.open&&focus.distance<.38)return;
    d.open=!d.open;moving.add(d);
  }

  function update(x,y,z,dt,fly,yaw){
    focus=null;
    for(const mesh of closeups.values())mesh.visible=false;
    let best=Infinity,changed=false;
    for(const b of plans){
      const [u,v]=b.local(x,z);
      const dist=Math.hypot(u-30,v-18);
      const ananta=b.name==='N';
      const near=ananta||(dist<92&&y<62);
      b.group.visible=near;
      if(!near)continue;
      for(const f of b.floors){
        const dy=Math.abs(f.y-y), visible=b.dhriti?dist<86&&dy<4.45:ananta?(!f.i||dist<55&&dy<4.86):dist<51&&(dy<5.1||(!f.i&&dy<10));
        if(f.backing)f.backing.visible=!visible;
        if(visible&&!f.view){
          f.view=display(f,b.sign);b.group.add(f.view);changed=true;
        }
        if(f.view)f.view.visible=visible;
        if(visible){
          for(const room of f.rooms){
            const [a,c]=room.center;
            const close=dy<2.9&&(a-u)**2+(c-v)**2<11**2;
            const across=(room.swap?v:u)-room.x;
            const along=((room.swap?u:v)-room.v)*room.side;
            const full=!b.dhriti&&dy<2.6&&along<room.depth+1&&
              (along>-.24||along>-2.25&&room.entry.open)&&
              (Math.abs(across)<room.w/2+1.4||
               (room.mate&&along<2.65&&Math.abs(across-room.w*room.hand)<room.w/2));
            if(full)showRoom(room,f);
            if(close&&!full&&!room.view){
              room.view=new T.Group();
              batch(room.view,f.boxes.subarray(room.detailStart,room.detailEnd),false);
              f.view.add(room.view);
            }
            if(room.view)room.view.visible=close&&!full;
          }
        }
        if(dy>.75||fly)continue;
        for(let car=0;car<f.cars.length;car++){
          const [a,c]=f.cars[car];
          if(Math.abs(a-u)<.75&&Math.abs(c-v)<.78){
            focus={car,b,f};best=-1;
          }
        }
        for(const d of f.doors){
          if(d.fixed)continue;
          const distance=Math.hypot(u-d.x,v-d.z);
          if(distance>1.8)continue;
          const [a,c]=b.world(d.x,d.z);
          const dot=((x-a)*Math.sin(yaw)+(z-c)*Math.cos(yaw))/(distance||1);
          const score=distance-.85*dot;
          if(score<best&&(dot>.1||distance<.55)){
            best=score;focus={d,b,f,distance};
          }
        }
      }
    }
    while(closeups.size>12){
      const [room,mesh]=closeups.entries().next().value;
      mesh.removeFromParent();mesh.geometry.dispose();
      closeups.delete(room);
    }
    for(const d of moving){
      d.slide=T.MathUtils.clamp(d.slide+(d.open?1:-1)*dt*3.8,0,1);
      drawDoor(d);
      if(d.slide===(d.open?1:0))moving.delete(d);
    }
    prompt.hidden=!focus;
    if(focus){
      const {b,f,d}=focus;
      const where=b.name+'  /  '+(!b.dhriti&&f.i===b.levels.length-1?'Roof':f.i?'Floor '+f.i:'Ground');
      const hint=d?d.label+'    ·    E  '+(d.open?'Close':'Open'):
        'Lift    '+(f.i<b.levels.length-1?'  E ↑':'')+(f.i?'  R ↓':'');
      const label=where+'    |    '+hint;
      if(prompt.textContent!==label)prompt.textContent=label;
    }
    return changed;
  }
  return {ground,use,update};
}
