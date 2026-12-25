const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
const page=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,serviceWorkers:'block'});
const errors=[];page.on('pageerror',e=>{errors.push(e);console.log(e)});
page.setDefaultTimeout(4500);
const url='http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/mina.html';
await page.goto(url);
const ev=s=>page.evaluate(s=>window.__ev(s),s);
const click=s=>page.locator(s).click();
await ev("load({lvl:21,stars:{1:2},pe:57,peTotal:81,seen:true,lives:0,sound:false,bo:{bomb:2},ex:{mem:{d:6}}});save()");
await page.reload();
assert.equal(await ev('S.ex.mem.d'),6);
assert.equal(await ev('S.pe'),57);
const solve=async(id,finish='#ok')=>{
 await click('#changeGame');
 await click('[data-game='+id+']');await click('#go');
 for(let i=0;i<3;i++){
  await page.waitForFunction(i=>__ev('run.i')===i&&document.querySelector('#stage:not([data-answered])'),i);
  await page.evaluate(id=>{
   const bs=Array.from(document.querySelectorAll('.puzzle button'));
   if(id==='parejas'){
    const pairs={};for(const b of bs)(pairs[b.ariaLabel]??=[]).push(b);
    document.querySelector('#stage .btn').click();
    for(const pair of Object.values(pairs))for(const b of pair)b.click();
   }else if(id==='ruta'){
    const positions=name=>bs.flatMap((b,i)=>b.ariaLabel.startsWith(name)?[i]:[]);
    const obj={n:Math.sqrt(bs.length),start:positions('Vagoneta')[0],exit:positions('Cofre')[0],gems:positions('Rubí'),rocks:positions('Roca')};
    const path=__ev('solveRoute('+JSON.stringify(obj)+')');
    bs[path[1]].click();document.querySelector('.routeActions button').click();
    path.slice(1).forEach(i=>bs[i].click());
   }else{
    const [target,count]=document.querySelector('.q').textContent.match(/\d+/g).map(Number);
    for(let m=1;m<2**bs.length;m++){
     const subset=bs.filter((b,i)=>m&(1<<i));
     if(subset.length===count&&subset.reduce((s,b)=>s+Number(b.textContent),0)===target){
      subset.forEach(b=>b.click());document.querySelector('#stage .btn').click();break;
     }
    }
   }
  },id);
 }
 if(finish==='auto'){await click('.exerciseResult #ok');await page.waitForFunction(()=>__ev('run===null'));return}
 await page.waitForSelector(finish);await click(finish);
};
await click('#prepare');await solve('parejas','auto');assert.equal(await ev('S.lives'),1);
await click('#x');await page.reload();assert.equal(await ev('S.lamps.length'),1);
await click('#homeMenu');await click('[data-n=mind]');await click('#changePrize');await click('[data-reward=star]');await solve('ruta','#toMap');assert.equal(await ev('S.bo.star'),1);
await click('#homeMenu');await click('[data-n=mind]');await click('#changePrize');await click('[data-reward=dyn]');await solve('cambio','#toMap');assert.equal(await ev('S.inv.iman'),1);assert.equal(await ev('S.trips'),1);
await click('#homeMenu');await click('[data-n=mind]');await click('#moreGames');await click('#dailyLink');await click('#bEx');await click('#ok');assert.equal(await ev('S.bo.star'),2);
await ev("startLevel(12,[],false);G.over=true;G.moves=0;void endLevel()");await click('#changeGame');await click('[data-game=parejas]');await click('#go');await click('.exq');await solve('cambio','auto');
assert.equal(await ev('G.moves'),4);assert.equal(await ev('G.over'),false);
await ev("G.over=G.win=true;G.moves=0;G.used=8;void endLevel()");
await click('#continueMap');assert.equal(await ev("S.records['0-12']"),8);
await click('#homeMenu');await click('[data-n=mind]');await click('#changeGame');await click('[data-game=ruta]');await click('#go');
for(let i=0;i<3;i++){await click('.routeActions .blue');await click('.routeActions .blue');await click('#nx')}
await click('#tryLower');await click('#x');assert.equal(await ev('S.ex.ruta.ok'),1);
const initialPE=await ev('S.pe');
await click('#homeMenu');await click('[data-n=mind]');await click('#moreGames');await click('#evMo');await click('#moStart');
await click('[data-at="0"]');await click('#moUndo');assert.equal(await ev('S.mosaic.score'),0);
await click('[data-at="0"]');await click('[data-at="3"]');await click('[data-at="6"]');
await page.reload();await click('#homeMenu');await click('[data-n=mind]');await click('#moreGames');await click('#evMo');assert.equal(await ev('S.mosaic.score'),90);
await ev("S.mosaic.board=Array.from({length:36},(_,i)=>(i+Math.floor(i/6))%2);S.mosaic.tray=[1,3,9];mosaic()");
await click('#stuckHelp');await click('#changeGame');await click('[data-game=cambio]');await click('#go');await click('.exq');
assert(await ev('!S.mosaic.rescued'));await click('#stuckHelp');await click('#changeGame');await click('[data-game=ruta]');await click('#x');await click('#stuckHelp');await solve('cambio');
assert(await ev('S.mosaic.rescued&&S.mosaic.tray.every(k=>k===0)'));
await click('#moReset');await click('#yes');assert.equal(await ev('S.mosaic.score'),0);
await ev('S.mosaicLines=4;S.mosaic.board.fill(1,0,3);mosaic()');
await click('[data-at="3"]');assert.equal(await ev('S.mosaic.cleared'),1);assert.equal(await ev('S.pe'),initialPE+3);
assert.equal(errors.length,0);
console.log('OK');
}finally{await browser.close()}
})()
