// Run from the repository root with Playwright and Chrome installed.
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs=require('node:fs');
const shots={hall:'Ananta Hall (N)',street:'Campus · Cycle avenue',cafe:'Kravings · Terrace',west:'Dhriti Hall (PG 1)'};
const modes={before:'&quality=adaptive',control:'&quality=control',after:'&quality=2k'};
(async()=>{
  const server=await (await import('vite')).createServer({server:{host:'127.0.0.1',port:5206,hmr:false,watch:null}});
  await server.listen();
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
    const dir='reviews/render-study';
    fs.mkdirSync(dir,{recursive:true});
    for(const [mode,params] of Object.entries(modes)){
      if(process.argv[2] && process.argv[2]!==mode)continue;
      const page=await browser.newPage({viewport:{width:2560,height:1440}});
      const errors=[];
      page.on('pageerror',e=>errors.push(String(e)));
      page.on('console',m=>{if(m.type()==='error' && /webgl|shader/i.test(m.text()))errors.push(m.text())});
      await page.goto(server.resolvedUrls.local[0]+'?dpr=1&full&prep=1'+params,{timeout:200000,waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.__sharp && document.querySelector('#msg').textContent.includes('Click'),null,{timeout:350000});
      await page.addStyleTag({content:'#hostelPrompt,#ui,#fps,#dot{display:none!important}'});
      for(const [id,name] of Object.entries(shots)){
        await page.evaluate(n=>window.__goto(n),name);
        const stats=await page.evaluate(async()=>{
          for(let i=0;i<3;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
          const {R,comp,pos}=window.__s;
          return [R.domElement.width,R.domElement.height,comp.inputBuffer.width,comp.inputBuffer.height,...pos];
        });
        console.log(id,mode,stats);
        if(errors.length)throw Error(errors.join('\n'));
        if(mode!=='before' && stats.slice(0,4).join()!=='2560,1440,2560,1440')throw Error('Unexpected buffer size');
        await page.screenshot({path:dir+'/'+id+'-'+mode+'.jpg',quality:96,timeout:90000});
      }
      await page.close();
    }
  }finally{await browser?.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
