const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER,channel:process.env.BROWSER?undefined:'chrome',
    args:['--enable-webgl','--enable-unsafe-swiftshader']});
  try{
    const errors=[];
    const touch=process.argv.includes('--touch'),basic=process.argv.includes('--basic');
    const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1120,height:680},
      hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?3:1,offline:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
    const file=process.argv.slice(2).find(a=>!a.startsWith('--'));
    const url=pathToFileURL(file||path.resolve(__dirname,'../../Olive-Court-C.html'));
    if(basic)url.search='basic';
    if(process.argv.includes('--mamad'))url.searchParams.set('basement','mamad');
    await page.goto(url.href);
    page.setDefaultTimeout(15000);
    if(process.argv.includes('--designs')){
      const picker=page.locator('#design');
      const initial=await picker.inputValue();
      const order='ABCDEFGH'.replace(initial,'')+initial;
      const reset=page.locator('#reset-layout');
      await reset.evaluate(b=>b.disabled=false);
      page.once('dialog',dialog=>dialog.dismiss());
      await picker.selectOption(order[0]);
      assert.equal(await picker.inputValue(),initial);
      assert.equal(page.url(),url.href);
      await reset.evaluate(b=>b.disabled=true);
      for(const key of order){
        await picker.click({trial:true});
        assert.equal(await picker.inputValue(),await page.locator('body').getAttribute('data-option'));
        await Promise.all([page.waitForNavigation(),picker.selectOption(key)]);
        assert.equal(await page.locator('body').getAttribute('data-option'),key);
        assert.equal(await picker.inputValue(),key);
      }
      assert.deepEqual(errors,[]);
      console.log('Offline design switching passed');
      return;
    }
    const unit=await page.locator('body[data-option=E],body[data-option=F],body[data-option=G],body[data-option=H],body[data-option=I],body[data-option=J],body[data-option=K],body[data-option=L],body[data-option=M],body[data-option=N],body[data-option=O],body[data-option=P],body[data-option=Q],body[data-option=R],body[data-option=S]').count();
    async function photo(name){
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      if(!unit&&!touch&&!basic&&await page.locator('#trace').isEnabled()&&
        (await page.locator('#trace').textContent()).startsWith('Realistic'))
        await page.waitForFunction(()=>document.querySelector('#trace').textContent.includes('✓'));
      assert.deepEqual(errors,[]);
      assert.equal(await page.locator('canvas').first().evaluate(c=>c.getContext('webgl2').isContextLost()),false);
      if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:93});
    }
    if(unit){
      await page.click('[data-mode=plan]');
      for(const level of ['ground','upper','basement']){
        await page.selectOption('#level',level);
        await photo(level);
      }
      await page.selectOption('#level','ground');
      await page.click('[data-mode=walk]');
      await page.click('#settings');
      await page.getByRole('button',{name:'Unit · Living & kitchen',exact:true}).click();
      await photo('unit');
      await page.click('#settings');
      await page.getByRole('button',{name:'Unit · Garden patio',exact:true}).click();
      await photo('patio');
      await page.click('#settings');
      await page.getByRole('button',{name:'Driveway',exact:true}).click();
      await photo('front');
      if(await page.locator('body[data-option=F],body[data-option=H],body[data-option=I],body[data-option=J],body[data-option=K],body[data-option=L],body[data-option=M],body[data-option=N],body[data-option=O],body[data-option=P],body[data-option=Q],body[data-option=R],body[data-option=S]').count()){
        async function crossLanding(turn,level){
          await page.keyboard.down('w');
          await page.waitForTimeout(2350);
          await page.keyboard.up('w');
          await page.keyboard.down(turn);
          await page.waitForFunction(expected=>document.querySelector('#level').value===expected,level);
          await page.waitForTimeout(300);
          await page.keyboard.up(turn);
          await page.keyboard.down('s');
          await page.waitForTimeout(1850);
          await page.keyboard.up('s');
        }
        const turns=await page.locator('body[data-option=H]').count()
          ? [['basement','d','a'],['upper','a','d']] : [['basement','a','d'],['upper','d','a']];
        for(const [from,turn,back] of turns){
          await page.selectOption('#level',from);
          await page.click('#settings');
          await page.getByRole('button',{name:'Stairwell',exact:true}).click();
          await photo(from+'-steps');
          if(from==='basement'&&await page.locator('body[data-option=H]').count()){
            // Climb along the outside wall, turn toward the hall, then retrace.
            for(const [key,level] of [['w','ground'],['d',null],['a',null],['s','basement']]){
              await page.keyboard.down(key);
              if(level)await page.waitForFunction(name=>document.querySelector('#level').value===name,level);
              await page.waitForTimeout(level==='ground'?700:2400);
              await page.keyboard.up(key);
              if(key==='d')await photo('basement-arrival');
            }
            continue;
          }
          await crossLanding(turn,'ground');
          await photo(from+'-arrival');
          await crossLanding(back,from);
        }
      }
      console.log('Offline front unit plans, kitchen, patio and stair checks passed');
      return;
    }
    await page.locator('#trace').waitFor({state:'attached'});
    if(touch||basic){
      assert.equal(await page.locator('#trace').textContent(),'Interactive');
      if(touch){
        await page.tap('#settings');
        await page.tap('#trace');
        await page.tap('#settings');
        await photo('touch');
        await page.setViewportSize({width:844,height:390});
        await photo('landscape');
      }else await photo('basic');
      console.log('Offline fallback passed',touch?'touch':'basic');
      return;
    }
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
    await page.click('#solar>button');
    await page.locator('#solar input[type=range]').fill('480');
    await page.click('#solar>button');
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
    if(!file||file.endsWith('Olive-Court-D.html')){
      await page.click('#trace');
      assert.equal(await page.locator('#trace').textContent(),'Interactive');
      await page.click('[data-mode=person]');
      await photo('person');
      await page.click('[data-mode=house]');
      await photo('house');
    }
    console.log('Offline WebGL2 floor, plan and still checks passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
