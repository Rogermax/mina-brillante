'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const opts=new Set(process.argv.slice(2)), wk=opts.has('webkit');
const base=opts.has('archivo')?pathToFileURL(path.resolve(__dirname,'../../valle.html')).href:
 (process.env.VALLE_URL||'http://127.0.0.1:8000/')+'valle.html';
const state=()=>p.evaluate(()=>s);
const checkShot=async (name)=>{
 if(!process.env.CAPTURAS)return;
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(100);
 await p.screenshot({path:path.join(process.env.CAPTURAS,'valle-'+name+'.png'),fullPage:true});
};
const act=(selector,scope='')=>p.locator(scope+' '+selector).first().click({timeout:3000});
const item=(name,id,scope='')=>act('[data-do="'+name+'"]'+(id!=null?'[data-v="'+id+'"]':''),scope);
const brain=async()=>{
 await item('help');
 const [correct,wrong]=await p.evaluate(()=>{
  let ok,miss;
  sum.nums.forEach((v,i)=>sum.nums.forEach((w,j)=>{if(i>j){if(v+w===sum.target)ok=[i,j];else miss=[i,j]}}));
  return [ok,miss];
 });
 for(const n of wrong)await item('digit',n);
 assert.match(await p.locator('#sumNote').innerText(),/Prueba otra vez/);
 for(const n of correct)await item('digit',n);
 assert(!await p.locator('dialog[open] [data-do=digit]').count());
};
let browser,p;
const log=[];
async function run(){
 const viewport=opts.has('grande')?{width:1280,height:800}:opts.has('mini')?{width:320,height:568}:{width:390,height:844};
 browser=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 p=await browser.newPage({viewport,serviceWorkers:'block',isMobile:viewport.width<650,hasTouch:viewport.width<650,reducedMotion:opts.has('animar')?'no-preference':'reduce'});
 p.on('pageerror',err=>{log.push('Error '+err.message.slice(0,200))});
 p.on('request',r=>{if(!r.url().startsWith(new URL('.',base).href)&&!r.url().startsWith('data:'))log.push('Red externa '+r.url().slice(0,100))});
 await p.goto(base);
 assert.equal((await state()).coins,150);
 await p.evaluate(()=>localStorage.setItem('mina-brillante-v1','partida ficticia'));
 await item('site',2,'.landscape');
 await item('site',0,'.story');
 await item('mine',0,'.story');await item('dig',2,'.strata');
 await item('close');await item('dig',2,'.story');
 await brain();
 assert.equal(await p.evaluate(()=>rounds.get(0).board.moves),15);
 await act('.gem.shine');
 const board=await p.evaluate(()=>JSON.stringify(MINA.snapshot(rounds.get(0).board)));
 await p.reload();assert.equal(await p.evaluate(()=>JSON.stringify(MINA.snapshot(rounds.get(0).board))),board);
 await item('play',0,'.story');
 console.log('Reanudación de gemas y pista');
 for(let i=0;i<16 && await p.evaluate(()=>rounds.has(0));i++){
  const n=await p.evaluate(()=>MINA.scored(rounds.get(0).board)[0].i);
  await item('move',n);
 }
 await p.waitForSelector('.miniSuccess');
 await item('close');assert.equal((await state()).coins,220);
 await item('build',0);assert.equal((await state()).coins,100);
 await item('compare');assert(await p.locator('.old').count());
 await item('compare');
 await item('bare');
 const bounds=await p.evaluate(()=>[document.querySelector('.scene').getBoundingClientRect().bottom,document.querySelector('.sceneTools').getBoundingClientRect().top]);
 assert(bounds[1]>=bounds[0],JSON.stringify(bounds));
 await item('marks');await item('site',2,'.story');await item('mine',2,'.story');
 await item('dig',3);await item('dig',8);await item('play',2,'dialog');
 const cards=await p.evaluate(()=>rounds.get(2).cards);
 await item('hideCards');
 await item('move',0);await item('move',cards.findIndex(c=>c!==cards[0]));
 assert.match(await p.locator('#tip').innerText(),/distintas/);
 await brain();
 assert(await p.locator('[data-do=hideCards]').count());
 await item('hideCards');
 let j=0;
 for(const v of new Set(cards)){
  await item('move',cards.indexOf(v));await item('move',cards.lastIndexOf(v));
  if(!j++){
   await p.reload();await item('play',2,'.story');
   assert.equal(await p.locator('.matched').count(),2);
  }
 }
 await item('close');await item('build',2);
 assert.equal((await state()).coins,50);
 await item('site',1,'.story');await item('mine',1,'.story');
 assert.equal(await p.locator('.reveal').count(),4);await checkShot('east');
 await item('dig',1);await item('dig',6);await item('play',1,'dialog');
 await brain();
 assert.equal(await p.locator('.turnable').count(),2);
 await p.reload();await item('play',1,'.story');
 assert.equal(await p.locator('.turnable').count(),2);
 for(let i=0;i<2;i++)await brain();
 await item('close');await item('build',1);
 const now=await state();
 assert.equal(now.coins,0);assert.deepEqual(now.built,[0,2,1]);assert.deepEqual(now.help,[0,2,1]);
 console.log('Cúpula primero, molino después y tres ayudas');
 await item('mine',null,'nav');await item('dig',7,'.strata');await item('site',3,'dialog');
 assert.equal((await state()).coins,80);
 await item('sky','aurora');
 assert.equal((await state()).coins,20);
 await item('sky','clear');await item('sky','aurora');
 assert.equal((await state()).coins,20);
 await item('bare');await checkShot('full');await item('marks');
 await item('book',null,'nav');await item('mine',null,'.story');
 for(let i=0;i<15&&await p.locator('.fracture').count();i++){
  await act('.fracture');
  if(await p.locator('dialog[open]').count())await item('close',null,'dialog');
 }
 await item('book',null,'nav');
 assert.equal(await p.locator('.stand.found').count(),3);
 await item('edit',null,'.story');
 assert(await p.locator('[data-do=project]').isDisabled());
 await item('trace',5);await item('trace',7);await item('backStar');await item('clearStars');
 for(const n of [10,0,2,8,5,13])await item('trace',n);
 await checkShot('draw');
 await item('project');
 assert.equal((await state()).coins,75);
 assert.equal(await p.locator('.signature').count(),1);
 await checkShot('signature');
 await item('book',null,'nav');await item('edit',null,'.story');await item('backStar');await item('trace',14);
 await item('project');assert.equal((await state()).coins,75);
 await item('sky','shower');
 await p.reload();
 assert.equal((await state()).coins,15);
 assert.equal((await state()).sky,'shower');
 assert.deepEqual((await state()).stars,[10,0,2,8,5,14]);
 await item('compare');assert.equal(await p.locator('.signature').count(),0);
 await item('compare');assert.equal(await p.locator('.signature').count(),1);
 await item('info');await item('sound');assert((await state()).sound);
 await item('askReset');await item('close');assert.equal((await state()).coins,15);
 await item('info');await item('askReset');await item('reset');
 assert.equal((await state()).dug.length,0);
 assert.equal(await p.evaluate(()=>localStorage.getItem('mina-brillante-v1')),'partida ficticia');
 console.log('Cámara, hallazgos, cielos, reinicio aislado y sonido');
 await item('mine',0,'.story');await item('dig',2);await item('play',0,'dialog');
 // Diez movimientos válidos en la veta inicial que dejan rubíes por retirar.
 for(const n of [23,6,1,8,1,9,8,2,3,2])await item('move',n);
 assert(await p.locator('.gem[disabled]').count());
 await brain();
 assert.equal(await p.evaluate(()=>rounds.get(0).board.moves),5);
 assert.equal(await p.locator('.gem[disabled]').count(),0);
 assert.deepEqual(log,[]);
 console.log('Sin jugadas y rescate con suma · '+process.argv.slice(2).join(' ')+' · OK');
}
run().catch(async e=>{console.error(String(e.stack).slice(0,850),log);if(p)await checkShot('err');process.exitCode=1}).finally(()=>browser?.close());
