import assert from 'node:assert/strict';
const { chromium } = await import(process.env.IO_PLAYWRIGHT);
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-gpu']});
// Run with IO_PLAYWRIGHT set to an installed playwright-core entry point and the local Worker on port 4191.
const base='http://127.0.0.1:4191';
try {
 for (const width of [390,1440]) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true});
  await context.addInitScript(()=>{Object.defineProperty(navigator,'canShare',{value:()=>true});Object.defineProperty(navigator,'share',{value:async ({files,text,url})=>{window.lastInvite={name:files?.[0]?.name,text,url};}})});
  const page=await context.newPage();
  page.on('dialog',async dialog=>{console.log('Browser dialog:',dialog.message());await dialog.dismiss()});
  await page.goto(base+'/#discover',{waitUntil:'domcontentloaded'});
  const picker=page.getByLabel('Avatar world');
  await picker.waitFor();
  assert.equal(await picker.inputValue(),'original');
  assert.match(await page.locator('.gate-world-art').getAttribute('src'),/celestial-panorama\.webp$/);
  for(const [id,suffix] of [['blue','iridescent-blue'],['amethyst','silver-amethyst'],['teal','celestial-teal'],['original','celestial-panorama']]){
   await picker.selectOption(id);
   await page.waitForFunction(s=>{const art=document.querySelector('.gate-world-art');return art.currentSrc.endsWith(s+'.webp')&&art.complete&&art.naturalWidth>0},suffix);
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.goto(base+'/observatory/',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#birth-date').inputValue(),'');
  await page.locator('#birth-name').fill('Synthetic Test');
  await page.locator('#birth-date').fill('2000-02-02');
  await page.locator('#birth-time').fill('07:14');
  await page.getByRole('button',{name:'Or enter coordinates manually'}).click();
  await page.getByPlaceholder('38.83').fill('39');
  await page.getByPlaceholder('-104.82').fill('-104');
  await page.locator('input[inputmode=decimal]').nth(2).fill('-7');
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 2000));
  await page.getByRole('button',{name:'Begin the casting'}).click();
  await page.clock.runFor(4300);
  await page.getByRole('button',{name:'Share chart link'}).waitFor();
  assert.equal(await page.locator('.orbit-share-dialog[open]').count(),0,'No immediate prompt');
  await page.clock.fastForward(29_000);
  assert.equal(await page.locator('.orbit-share-dialog[open]').count(),0,'No prompt before 30 seconds');
  await page.clock.fastForward(1000);
  const invite=page.getByRole('dialog',{name:'Invite someone into Inner Orbit'});
  await invite.waitFor({timeout:15000});
  assert.equal(await invite.locator('input').inputValue(),base+'/observatory/');
  await page.waitForFunction(()=>document.querySelector('[data-chart-card] img')?.naturalWidth===960);
  const [download]=await Promise.all([page.waitForEvent('download'),invite.getByText('Save image').click()]);
  assert.equal(download.suggestedFilename(),'inner-orbit-birth-chart-invitation.png');
  await invite.getByRole('button',{name:'Share',exact:true}).click();
  await invite.getByRole('button',{name:'More apps'}).click();
  assert.deepEqual(await page.evaluate(()=>window.lastInvite),{name:'inner-orbit-birth-chart-invitation.png',text:'I just made my free 3D birth chart on Inner Orbit. Make yours too!',url:base+'/observatory/'});
  await invite.getByRole('button',{name:'Keep exploring'}).click();
  const exact=page.getByRole('button',{name:'Share chart link'});
  await exact.click();
  await page.getByRole('heading',{name:'Share chart link'}).waitFor();
  await page.clock.resume();
  await page.goto(base+'/observatory/');
  await exact.waitFor({timeout:15000});
  assert.equal(await invite.count(),0);
  console.log(width,'avatar colors, delayed first-chart card, PNG download, native share payload, exact-chart dialog, and no repeated prompt passed');
  await context.close();
 }
 for(const route of ['/library','/garden-of-wonder','/alchemy','/journal','/sponsors','/comparison','/tarot','/api/orbit/entitlements']) assert.equal((await fetch(base+route)).status,200,route);
 const demo=await browser.newPage();await demo.goto(base+'/observatory/');await demo.locator('.hair-t button').first().click();await demo.getByRole('button',{name:'Download chart data'}).waitFor({timeout:15000});assert.equal(await demo.locator('.orbit-share-dialog[open]').count(),0);
 console.log('Existing routes and demo exclusion passed');
} finally {await browser.close();}
