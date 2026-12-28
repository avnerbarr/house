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
  await page.click('#grid');await frame();
  await page.selectOption('#level','ground');await frame();assert.ok(await overlay()===bar,'Locked scale changed');
  await page.click('#grid');
  await page.click('#zoom-lock');await page.selectOption('#level','upper');await frame();
  await page.mouse.move(740,410);await page.mouse.wheel(0,-250);await page.waitForTimeout(450);
  assert.ok(await overlay()!==grid,'Scale did not respond to zoom');
  await page.click('#grid');
  console.log('Scale, grid and locked floor switch passed');
  await page.selectOption('#level','ground');
  if(process.argv[2].endsWith('Olive-Court-S.html')){
    await page.click('#settings');
    assert.ok(await page.isChecked('#open-backyard'));
    await page.uncheck('#open-backyard');
    assert.ok(await page.isChecked('#open-patio'));
    assert.ok(!await page.isChecked('#court-roof'));
    await page.check('#court-roof');
    for(const id of ['daily-kitchen','daily-family','daily-clothes','daily-bulky','storage-map']){
      assert.ok(!await page.isChecked('#'+id));
      await page.check('#'+id);
    }
    assert.match(await page.innerText('#storage-list'),/Wardrobe.*1.86 × 0.48/);
    await page.uncheck('#storage-map');
    assert.ok(await page.isHidden('#storage-list'));
    await page.click('#settings');
  }
  const sofa=async()=>{
    await page.click('#open-library');
    await page.selectOption('#lib-room','living');
    await page.selectOption('#lib-piece','living-sofa-2');
  };
  await sofa();
  await page.selectOption('#lib-shape','1');
  await page.click('#swatches [value=clay]');
  await page.selectOption('#scheme','Grove');
  await page.reload();await page.selectOption('#level','ground');await sofa();
  assert.equal(await page.inputValue('#lib-shape'),'1');
  assert.equal(await page.inputValue('#scheme'),'Grove');
  assert.equal(await page.locator('#swatches [aria-pressed=true]').getAttribute('value'),'clay');
  await page.click('#lib-restore');
  assert.equal(await page.inputValue('#lib-shape'),'0');
  page.once('dialog',d=>d.accept());
  await page.click('#lib-reset');
  assert.equal(await page.inputValue('#scheme'),'Original');
  await page.click('#settings');
  await page.click('[data-mode=walk]');
  await page.click('#settings');
  const lens=async()=>[await page.inputValue('#walk-fov'),await page.inputValue('#walk-height')];
  assert.deepEqual(await lens(),['55','1.69']);
  await page.locator('#walk-fov').press('End');
  await page.locator('#walk-height').press('Home');
  assert.deepEqual(await lens(),['90','1.1']);
  await page.reload();await page.click('[data-mode=walk]');await page.click('#settings');
  assert.deepEqual(await lens(),['90','1.1']);
  await page.locator('#walk-fov').press('Home');
  await page.locator('#walk-height').press('End');
  assert.deepEqual(await lens(),['35','2']);
  await page.click('#reset-camera');
  assert.deepEqual(await lens(),['55','1.69']);
  await page.click('#look-down');await frame();
  const feet=()=>page.screenshot({clip:{x:540,y:475,width:320,height:180}});
  const visible=await feet();
  await page.click('#settings');await page.uncheck('#walk-body');await frame();
  assert.ok(!visible.equals(await feet()),'Body toggle did not change the downward view');
  assert.equal(await page.innerText('#look-down'),'Look forward');
  await page.click('#look-down');
  await page.click('[data-mode=person]');await page.click('[data-mode=plan]');
  console.log('Library swap, saved finishes, reset and first-person body passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
