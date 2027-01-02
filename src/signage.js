// The residence family is shared. Only include inscriptions we have evidence for.
// Script forms without a close photograph are transliterations, not exact tracings.
export const halls = {
  Agira:   ['ਅਗਿਰਾ','अगिरा','The Lights of Happiness'],
  Amritam: ['ਅੰਮ੍ਰਿਤਮ','अमृतम','The Flowing Essence of Life'],
  Prithvi: ['ਪ੍ਰਿਥਵੀ','पृथ्वी','The Living Foundation'],
  Neeram:  ['ਨੀਰਮ','नीरम','Where Serenity Dwells'],
  Vasudha: ['ਵਸੁਧਾ','वसुधा','The Sacred Earth'],
  Vyan:    ['ਵਿਆਨ','व्यान'],
  Ira:     ['ਇਰਾ','इरा'],
  Tejas:   ['ਤੇਜਸ','तेजस'],
  Ambaram: ['ਅੰਬਰਮ','अम्बरम'],
  Viyat:   ['ਵਿਯਤ','वियत'],
  Anantam: ['ਅਨੰਤਮ','अनंतम'],
  Ananta:  ['ਅਨੰਤਾ','अनंता'],
  Vyom:    ['ਵਯੋਮ','व्योम'],
  Vahni:   ['ਵਹਿਨੀ','वह्नि'],
  Dhriti:  ['ਧ੍ਰਿਤੀ','धृति'],
  Pavani:  ['ਪਾਵਨੀ','पावनी']
};

// Fit the actual shaped run, preserving connected glyphs and script proportions.
export function fitType(g,text,width,size,weight=600,family='"Segoe UI","Nirmala UI",system-ui,sans-serif'){
  g.font=weight+' '+size+'px '+family;
  const natural=g.measureText(text).width;
  if(natural>width)g.font=weight+' '+(size*width/natural*.994)+'px '+family;
  return g.measureText(text).width;
}

let granite;
function grain(){
  if(granite)return granite;
  granite=document.createElement('canvas');
  granite.width=granite.height=384;
  const g=granite.getContext('2d'),image=g.createImageData(384,384);
  let seed=147;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<image.data.length;i+=4){
    const v=39+random()*18+random()*9+(random()<.019?random()*74:0);
    image.data.set([v,v+2,v+3,255],i);
  }
  g.putImageData(image,0,0);
  return granite;
}

function inscription(name,wing){
  const [pa,hi,motto]=halls[name];
  return (g,w,h)=>{
    g.fillStyle=g.createPattern(grain(),'repeat');
    g.fillRect(0,0,w,h);
    // Work in a common design space independent of the texture budget.
    g.save();g.scale(w/1500,h/800);
    const wash=g.createLinearGradient(0,0,210,800);
    wash.addColorStop(0,'#b4b5ad25');wash.addColorStop(.55,'#11171814');wash.addColorStop(1,'#06080965');
    g.fillStyle=wash;g.fillRect(0,0,1500,800);
    g.textAlign='center';g.textBaseline='middle';
    function letters(text,x,y,width,size,weight){
      const span=fitType(g,text,width,size,weight);
      g.fillStyle='#101311';g.fillText(text,x+3,y+6);
      g.fillStyle='#969485';g.fillText(text,x+1,y+3);
      const face=g.createLinearGradient(0,y-size*.45,0,y+size*.45);
      face.addColorStop(0,'#fffef6');face.addColorStop(1,'#d4cfc2');
      g.fillStyle=face;g.fillText(text,x,y);
      return span;
    }
    letters(pa+' ਹਾਲ',750,170,1190,151,400);
    const span=letters(name+' Hall',750,403,1300,224,600);
    const mark=(prefix,ch)=>750-span/2+g.measureText(prefix).width+g.measureText(ch).width/2;
    if(name==='Agira'){
      const x=mark('Ag','i');
      g.fillStyle='#f2be97';g.beginPath();g.moveTo(x+8,215);
      g.bezierCurveTo(x+61,282,x-41,318,x-19,262);g.closePath();g.fill();
    }
    if(name==='Neeram'||name==='Vyom'){
      const x=name==='Neeram'?mark('Neer','a'):mark('Vy','o');
      g.lineWidth=6;g.strokeStyle='#f4f1df';g.lineCap='round';
      for(let j=0;j<2;j++){
        g.beginPath();g.moveTo(x-42,305-j*17);
        g.quadraticCurveTo(x-8,270-j*17,x+39,289-j*17);g.stroke();
      }
    }
    const plate=(x,width,t,size,color)=>{
      g.fillStyle='#121516';g.fillRect(x-width/2-3,615,width+6,117);
      g.fillStyle=color;g.fillRect(x-width/2,614,width,111);
      g.fillStyle='#ffffff38';g.fillRect(x-width/2,614,width,3);
      letters(t,x,672,width-36,size,600);
    };
    const caption=motto;
    plate(caption?288:750,caption?305:410,hi,81,'#49392e');
    if(caption)plate(964,826,caption,64,name==='Agira'?'#595532':'#332d26');
    else for(const x of [184,1006]){
      g.fillStyle='#b3a58b';g.fillRect(x,670,310,3);
    }
    if(wing)letters(wing,1416,669,72,63,600);
    g.restore();
  };
}

export function nameStone(k,name,x=0,z=0,wing=''){
  if(!halls[name])throw new Error('Missing residence lettering for '+name);
  const finish={k:'gr'};
  const box=(y,d,w,h,l,c)=>k.B(x,y,z+d,w,h,l,c,finish);
  box(.078,0,2.98,.156,.84,'#676761');
  box(.346,0,2.82,.38,.68,'#232626');
  box(.56,0,2.89,.048,.73,'#424540');
  box(.601,0,2.68,.034,.43,'#151716');
  box(1.332,0,2.64,1.428,.31,'#343739');
  box(2.054,0,2.643,.016,.314,'#52544f');
  k.S(x,z,2.98,.84,2.06);
  k.T('',x,1.332,z+.16,2.61,1.397,{
    monument:name+(wing?' '+wing:''),bg:'#353739',draw:inscription(name,wing)
  });
}
