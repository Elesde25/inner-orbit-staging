import assert from 'node:assert/strict';
const {chromium}=await import(process.env.IO_PLAYWRIGHT);
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu','--no-sandbox']});
const base=process.env.IO_LOCAL_BASE||'http://127.0.0.1:4192';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await page.goto(base+'/#discover',{waitUntil:'domcontentloaded'});
  const picker=page.getByLabel('Avatar world');await picker.waitFor();
  for(const [key,art] of [['original','celestial-panorama'],['blue','iridescent-blue'],['amethyst','silver-amethyst'],['teal','celestial-teal'],['original','celestial-panorama'],['teal','celestial-teal']]){
   await picker.selectOption(key);
   await page.waitForFunction(({key,art})=>document.body.dataset.gatewayWorld===key&&document.querySelector('.gate-world-art').currentSrc.endsWith(art+'.webp'),{key,art});
   const style=await page.evaluate(()=>({galaxy:getComputedStyle(document.querySelector('#celestial-world .arrival-environment')).backgroundImage,cloud:getComputedStyle(document.querySelector('.hero-atmosphere')).backgroundImage,features:getComputedStyle(document.querySelector('.feature-discovery'),'::before').backgroundImage, shade:getComputedStyle(document.querySelector('.world-shade')).backgroundImage}));
   const galaxy=key==='original'?'home-galaxy':key+'-galaxy';
   const cloud=key==='original'?'nebula-cloud':key+'-cloud';
   assert.ok(style.galaxy.includes(galaxy+'.webp'),JSON.stringify({key,style}));
   assert.ok(style.cloud.includes(cloud+'.webp'),JSON.stringify({key,style}));
   assert.ok(style.features.includes(cloud+'.webp'),JSON.stringify({key,style}));
   if(key==='teal')assert.match(style.shade,/16, 59, 55/);
   for(const url of [style.galaxy,style.cloud].map(css=>css.match(/url\("([^"]+)"\)/)[1])){
    assert.ok(await page.evaluate(src=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth>0);img.onerror=()=>resolve(false);img.src=src}),url),url);
   }
  }
  await page.goto(base+'/#home',{waitUntil:'domcontentloaded'});await page.locator('.soul-hub').waitFor();
  assert.equal(await page.evaluate(()=>document.body.hasAttribute('data-gateway-world')),false);
  await page.goto(base+'/#discover',{waitUntil:'domcontentloaded'});await picker.waitFor();assert.equal(await picker.inputValue(),'teal');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log(width,'avatar, background, cloud, return to purple, and Soul Hub isolation passed');
  await page.close();
 }
}finally{await browser.close()}
