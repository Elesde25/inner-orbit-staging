// Requires the built, locally running review Worker and a Playwright-compatible Chrome.
import assert from 'node:assert/strict';
const { chromium }=await import(process.env.IO_PLAYWRIGHT);
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-gpu']});
const base='http://127.0.0.1:4193';
const account={id:'qa-account',email:'qa@example.test'};
const saved={id:'131d814b-bc51-421a-aa49-d8cb2c2b9297',savedAt:'2026-12-05T01:02:00.000Z',demo:false,isSelf:true,placeLabel:'London, UK',input:{name:'Casey Sample',date:'1993-04-23',time:'11:20',timeKnown:true,placeId:'london',lat:51.51,lon:-.13,tz:'Europe/London',tzOffset:0}};
try{
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  let user=width===1440?account:null, writes=[];
  await context.route('**/api/orbit/**',async route=>{
   const path=new URL(route.request().url()).pathname.split('/').at(-1);
   const method=route.request().method();
   if(method!=='GET')writes.push(path);
   if(path==='session')return route.fulfill({json:{user}});
   if(path==='data'&&user)return route.fulfill({json:{userId:user.id,revision:0,snapshot:{records:{'inner-orbit:account-charts:v1':{value:JSON.stringify([saved]),updatedAt:0}}}}});
   if(path==='public-profile'&&user)return route.fulfill({json:{profile:null}});
   return route.fulfill({status:401,json:{error:'Fixture private'}});
  });
  const page=await context.newPage();
  page.on('pageerror',e=>console.log('Page error',e.message));
  await page.goto(base+'/#relationships');await page.waitForURL(base+'/relationships');
  if(user){await page.getByText('Your saved chart is filled in.').waitFor();assert.equal(await page.locator('#relation-first-name').inputValue(),saved.input.name)}
  else{
   await page.locator('#relation-first-name').fill('Casey Sample');await page.locator('#relation-first-date').fill('1993-04-23');await page.locator('#relation-first-time').fill('11:20');
   await page.locator('#relation-first-city').fill('London');await page.getByRole('option',{name:/London, (United Kingdom|UK)/i}).first().click();
  }
  await page.locator('#relation-second-name').fill('Morgan Private');await page.locator('#relation-second-date').fill('1991-08-09');
  await page.locator('.relation-panel').nth(1).getByText('I don’t know the birth time').click();
  await page.locator('#relation-second-city').fill('Chicago');await page.getByRole('option',{name:/Chicago/i}).first().click();
  await page.getByRole('button',{name:'Compare birth charts'}).click();await page.getByRole('alert').getByText('Confirm you have permission',{exact:false}).waitFor();
  await page.getByText('I have permission',{exact:false}).click();await page.getByRole('button',{name:'Compare birth charts'}).click();
  await page.getByRole('heading',{name:'How your charts connect'}).waitFor();
  for(const title of ['What comes easily','Where you may clash','Where things intensify'])await page.getByRole('heading',{name:title}).waitFor();
  assert.equal(await page.locator('.relation-summary').nth(1).getByText('Moon',{exact:true}).count(),0);
  assert.equal(await page.locator('.relation-summary').nth(1).getByText('Rising',{exact:true}).count(),0);
  assert.ok(await page.locator('.relation-tone li').count()>0);
  assert.equal(writes.length,0);
  assert.ok(!JSON.stringify(await page.evaluate(()=>({...localStorage,...sessionStorage}))).includes('Morgan Private'));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No comparison overflow');
  await page.getByRole('button',{name:'Clear this comparison'}).click();assert.equal(await page.locator('#relation-second-name').inputValue(),'');
  await page.goto(base+'/sponsors');await page.getByRole('link',{name:'See the Wall of Supporters'}).click();
  await page.waitForURL(base+'/supporters');await page.getByRole('heading',{name:'Support Inner Orbit'}).waitFor();
  await page.getByRole('link',{name:'Meet our sponsors'}).click();await page.waitForURL(base+'/sponsors');
  await page.goto(base+'/#discover');await page.getByLabel('Avatar world').selectOption('blue');
  await page.waitForFunction(()=>document.querySelector('.gate-world-art')?.currentSrc.endsWith('iridescent-blue.webp'));
  const geo=await page.evaluate(()=>{
   const a=document.querySelector('.hero-environment').getBoundingClientRect(), b=document.querySelector('.celestial-band').getBoundingClientRect(), c=document.querySelector('.gateway-art-stage').getBoundingClientRect();
   return {topGap:a.top-c.top,afterDock:a.bottom-b.bottom,mask:getComputedStyle(document.querySelector('.hero-environment')).maskImage};
  });
  assert.equal(geo.topGap,0);assert.ok(geo.afterDock>=110,JSON.stringify(geo));assert.match(geo.mask,/linear-gradient/);
  if(width===1440)await page.screenshot({path:'/tmp/io-hero-blue-wide.png'});
  const menu=page.locator('#universe-menu');
  // Show the existing Explore popover, then follow the actual link from it.
  await page.locator('[popovertarget=universe-menu]').first().click();
  await menu.getByRole('link',{name:'Profile & sharing settings'}).click();
  await page.waitForURL(base+'/profile-settings');await page.getByRole('heading',{name:'Profile & sharing settings'}).waitFor();
  if(user)await page.getByText('Public celestial profile',{exact:true}).waitFor();
  else {await page.getByRole('button',{name:'Sign in to manage settings'}).click();await page.getByRole('dialog',{name:'Profile & sharing'}).waitFor();await page.getByRole('button',{name:'Back to profile settings'}).click();}
  const audio=page.locator('.native-audio-controls');await audio.locator('summary').click();assert.equal(await audio.locator('select').count(),0);assert.match(await audio.locator('audio').first().getAttribute('src'),/celestial-healing\.mp3$/);
  await audio.getByRole('button',{name:'Enable sound'}).click();
  await page.waitForFunction(()=>{const audio=document.querySelector('.native-audio-controls audio');return !audio.paused && audio.currentTime>0});
  assert.match(await audio.locator('audio').first().evaluate(el=>el.currentSrc),/celestial-healing\.mp3$/);
  await page.goto(base+'/business-review');
  for(const label of ['Commons forum','Commons moderation desk','Avatar and frame picker','Guide profile editor','Featured guide rotation','Sponsor placements','Milestone image cards']){
    const target=await page.getByRole('link',{name:'Open '+label.toLowerCase(),exact:true}).getAttribute('href');assert.equal((await page.request.get(base+target)).status(),200,target);
  }
  await page.getByRole('link',{name:'Open avatar and frame picker'}).click();
  const swatches=page.locator('.swatch-btn');await swatches.first().waitFor();assert.equal(await swatches.count(),5);
  await swatches.nth(2).click();assert.equal(await swatches.nth(2).getAttribute('aria-pressed'),'true');
  await page.goto(base+'/business-review/io-commons-forum.html');
  await page.getByRole('heading',{name:'New thread',exact:true}).waitFor();assert.ok(await page.locator('img.preview-portrait').count());

  await context.close();
  console.log(width,'charts, privacy, hero fade, Sponsors link, Profile settings, audio controls passed');
 }
} finally {await browser.close()}
