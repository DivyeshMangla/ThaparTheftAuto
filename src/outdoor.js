import * as T from 'three';

// One cutout mesh per group of fences, with dimensions in metres.
export function netting(sc, color='#244d40', pitch=.098) {
  const pos=[], uv=[];
  function panel(k,a,b,v,lo,hi){
    for(const [u,h] of [[a,lo],[b,lo],[b,hi],[a,lo],[b,hi],[a,hi]]){
      const [x,z]=k.Q(u,v);
      pos.push(x,h,z);
      uv.push((u-a)/pitch,(h-lo)/pitch);
    }
  }
  function fence(k,a,b,v,h=2.45){
    const n=Math.ceil((b-a)/3.1);
    for(let i=0;i<=n;i++){
      const x=a+(b-a)*i/n;
      k.C(x,h/2,v,.046,h+.15,color);
      k.B(x,.14,v,.17,.28,.17,'#908e81');
    }
    for(const y of [.2,h]) k.B((a+b)/2,y,v,b-a,.05,.05,color);
    k.S((a+b)/2,v,b-a,.1,h);
    panel(k,a,b,v,.2,h);
  }
  function finish(){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=32;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,2,32);ctx.fillRect(0,0,32,2);
    const map=new T.CanvasTexture(canvas);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=4;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false,alphaTest:.024,side:T.DoubleSide}));
    mesh.name='Outdoor mesh panels';
    sc.add(mesh);
  }
  return {panel,fence,finish};
}
