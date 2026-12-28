const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER,channel:process.env.BROWSER?undefined:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:920},offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.goto(pathToFileURL(process.argv[2]).href+'?view=plan&level=upper');
  await page.waitForSelector('#layout');
  const frame=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  const overlay=()=>page.evaluate(()=>document.querySelector('#dimensions').toDataURL());
  await page.click('#dims');await page.click('#dims');await frame();
  const bar=await overlay();
  await page.click('#grid');await page.click('#zoom-lock');await frame();
  const grid=await overlay();assert.ok(grid!==bar);
  await page.selectOption('#level','ground');await frame();assert.ok(await overlay()===grid,'Locked scale or origin changed');
  await page.click('#zoom-lock');await page.selectOption('#level','upper');await frame();
  await page.mouse.move(740,410);await page.mouse.wheel(0,-250);await page.waitForTimeout(450);
  assert.ok(await overlay()!==grid,'Scale did not respond to zoom');
  await page.click('#grid');
  console.log('Scale, grid and locked floor switch passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
