const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
const err=[];page.on('pageerror',e=>{err.push(e);console.log('error',e)});
page.setDefaultTimeout(3000);
await page.goto('http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/mina.html');
const ev=s=>page.evaluate(s=>__ev(s),s)
const snap=async (name,s)=>{if(s)await ev(s);await page.waitForTimeout(360);if(process.env.CAPTURAS)await page.screenshot({path:process.env.CAPTURAS+'/'+name+'.png'})};
const click=s=>page.locator(s).tap();
await ev('S.lvl=4;S.pe=S.peTotal=95;S.sound=false;drawMap()');
await click('#homeMenu');await click('[data-n=tree]');await click('#toTree');await snap('tree');
await click('[data-skill=prisma]');await snap('gate');
await click('#atBuy');await click('#atNext');await snap('crown');
await click('#atBuy');await click('#atBuy');await snap('bought');assert.equal(await ev('S.pe'),85);
await click('#atAll');await snap('far');
await click('#atView');await snap('list');
await click('[data-list=pureza]');await click('#atBuy');await click('#atBuy');
await click('#atView');await snap('branch');
await click('#atAll');await page.waitForTimeout(320);
await page.setViewportSize({width:1240,height:840});await snap('wide');
await click('#atUndo');assert.equal(await ev('talents().pureza'),undefined);
await click('#atReset');await click('#atYes');assert.equal(await ev('S.pe'),95);
assert.equal(await page.locator('#atCraft').count(),0);
await click('#atView');await click('[data-list=mina-guante1]');await click('#atView');await snap('rootDesk');
await page.setViewportSize({width:320,height:568});await ev('S.size=3;applySize();');await click('#atHome');await snap('xs');await click('#x');
assert.equal(err.length,0);
}finally{await browser.close()}
})()
