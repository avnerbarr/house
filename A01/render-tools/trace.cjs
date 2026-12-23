const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER,channel:process.env.BROWSER?undefined:'chrome',
    args:['--enable-webgl','--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900},offline:true});
    const errors=[];
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
    const url=pathToFileURL(path.resolve(__dirname,'../../Olive-Court-C.html'));
    if(process.argv.includes('--basic'))url.search='basic';
    await page.goto(url.href);
    await page.waitForSelector('#trace',{state:'attached'});
    await page.keyboard.press('p');
    await page.waitForSelector('#performance:visible');
    console.log(await page.locator('#performance pre').textContent());
    for(const mode of ['house','person','house','person','orbit','walk']){
      console.log(mode);
      await page.click('[data-mode='+mode+']');
      await page.waitForFunction(mode=>{
        const text=document.querySelector('#performance pre').textContent;
        return text.includes('→ '+mode)&&/· GPU ready [0-9]/.test(text);
      },mode);
      await page.waitForTimeout(350);
    }
    const download=page.waitForEvent('download');
    await page.getByText('Save trace',{exact:true}).click();
    const file=await download;
    const data=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
    if(process.env.TRACE)await file.saveAs(process.env.TRACE);
    console.log(data.startup);
    console.table(data.switches.map(({from,to,queue,setup,render,newPrograms,submitted,nextFrame,gpuReady,first})=>
      ({from,to,queue,setup,render,newPrograms,submitted,nextFrame,gpuReady,effects:first.effects,calls:first.calls})));
    assert.deepEqual(errors,[]);
    assert(data.startup.materials>0&&data.startup.first.calls>0);
    assert.equal(data.switches.length,6);
    assert(data.frames.length<=240);
    // A change in light count used to recompile every physical material here.
    assert(data.switches[1].newPrograms<5,'House to Person recompiled the scene');
    for(const s of data.switches){
      assert.equal(s.first.mode,s.to);
      assert(s.gpuReady>=s.nextFrame&&s.nextFrame>=s.submitted&&s.setup>=0&&s.first.calls>0);
    }
    await page.getByText('Clear',{exact:true}).click();
    assert(!(await page.locator('#performance pre').textContent()).includes('→'));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
