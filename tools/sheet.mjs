import sharp from 'sharp';import fs from 'fs';
const f=['public/tex','assets-src/tex'].flatMap(dir=>fs.readdirSync(dir)
  .filter(x=>x.endsWith('_diff.jpg') || (x.endsWith('_nor.jpg') && /sand|slate/.test(x)))
  .map(x=>dir+'/'+x));
const c=5,w=300;await sharp({create:{width:c*w,height:Math.ceil(f.length/c)*w,channels:3,background:'#fff'}}).composite(await Promise.all(f.map(async(x,i)=>({input:await sharp(x).resize(w-6,w-6).toBuffer(),left:(i%c)*w,top:Math.floor(i/c)*w})))).jpeg().toFile(process.argv[2]);console.log(f.join('\n'))
