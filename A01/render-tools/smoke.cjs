const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER,channel:process.env.BROWSER?undefined:'chrome',
    args:['--enable-webgl','--enable-unsafe-swiftshader']});
  try{
    const errors=[];
    const page=await browser.newPage({viewport:{width:1120,height:680},offline:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
    await page.goto(pathToFileURL(process.argv[2]||path.resolve(__dirname,'../../Olive-Court-C.html')).href);
    page.setDefaultTimeout(15000);
    async function photo(name){
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      assert.deepEqual(errors,[]);
      assert.equal(await page.locator('canvas').first().evaluate(c=>c.getContext('webgl2').isContextLost()),false);
      if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:93});
    }
    await page.locator('#trace').waitFor({state:'attached'});
    await page.click('[data-mode=orbit]');
    for(const level of ['basement','ground','upper']){
      await page.selectOption('#level',level);
      await photo(level);
    }
    await page.selectOption('#level','ground');
    await page.click('[data-mode=walk]');
    await page.click('#settings');
    await page.getByRole('button',{name:'Living space',exact:true}).click();
    await photo('living');
    await page.click('[data-mode=orbit]');
    await page.selectOption('#level','upper');
    await page.click('#solar button');
    await page.locator('#solar input').fill('480');
    await page.click('#solar button');
    await photo('morning');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.click('#lighting');
    await photo('evening');
    await page.click('#lighting');
    await page.click('[data-mode=plan]');
    await photo('plan');
    await page.click('[data-mode=orbit]');
    if((await page.locator('#trace').textContent()).includes('Interactive'))await page.click('#trace');
    await page.click('#trace');
    await page.waitForFunction(()=>document.querySelector('#trace').textContent.includes('✓'));
    await photo('still');
    console.log('Offline WebGL2 floor, plan and still checks passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
