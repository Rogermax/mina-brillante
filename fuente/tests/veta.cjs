'use strict';
// Compara las cuatro herramientas y verifica que el ensayo no toca ninguna partida.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const url=process.env.PRUEBA_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8842)+'/prueba/';
const wk=!!process.env.WEBKIT,normal=!!process.env.ANIMACION;
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:normal?'no-preference':'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(7500);
  const tap=s=>p.locator(s).first().tap();
  const ev=fn=>p.evaluate(fn);
  const shot=async n=>{if(process.env.CAPTURAS)await p.screenshot({path:path.join(process.env.CAPTURAS,(wk?'wk-':'c-')+n+'.png')})};
  await p.goto(url+'?picos',{timeout:35000});await ev(()=>document.fonts.ready);
  await ev(()=>{localStorage.setItem('mina-brillante-v1','partida normal');localStorage.setItem('mb-olvidado-v1','prueba')});
  const save=()=>ev(()=>JSON.stringify({...localStorage})),before=await save();
  const positions=()=>ev(()=>game.cells.map(c=>c.c??'r'+c.hp));
  const initial=await positions();
  for(let size=0;size<2;size++){
   if(size)await tap('#fontSize');
   for(const [width,height] of [[320,568],[360,640],[390,844],[768,1024],[568,320],[667,375],[844,390],[900,561],[1100,740],[1440,900]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(110);
    const fit=await ev(()=>{
     const r=s=>document.querySelector(s).getBoundingClientRect();
     const top=r('.bar'),a=r('.info'),t=r('.tray'),u=r('.under');
     const over=[...document.querySelectorAll('.picks button')].filter(el=>el.scrollWidth>el.clientWidth+1);
     return [top.bottom<=a.top+1,a.bottom<=u.top+1,t.bottom<=innerHeight+1,u.bottom<=innerHeight+1,
      a.right<=t.left+1||a.bottom<=t.top+1,document.documentElement.scrollWidth<=innerWidth,!over.length,t.width>215];
    });
    if(process.env.CAPTURAS&&[390,568,1100].includes(width))await shot('veta-'+width+'-'+size);
    assert(fit.every(Boolean),[width,height,size,fit].join('/'));
   }
  }
  await p.setViewportSize({width:360,height:640});await tap('#sound');
  await tap('[data-tile="1"]');await p.waitForFunction(()=>!busy);
  await tap('#retry');assert.deepEqual(await positions(),initial);
  for(const [tier,n] of [18,6,2,1].entries()){
   assert.equal(await ev(()=>game.tier),tier);
   assert.deepEqual(await positions(),initial);
   await tap('[data-tile="8"]');
   assert.equal(await ev(()=>game.used),0);
   for(let j=0;j<n;j++){
    const i=await ev(()=>ORE.suggest(game)[0]);
    await tap('[data-tile="'+i+'"]');
    await p.waitForFunction(()=>!busy);
    assert.equal(await ev(()=>game.used),j+1);
    assert.equal(await ev(()=>ORE.remaining(game)),Math.max(0,18-(j+1)*3**tier));
   }
   await p.waitForSelector('#nextTool');await shot('fin-'+tier);await tap('#nextTool');
  }
  assert.equal(await save(),before);assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· 18, 6, 2 y 1 toques. Diez tamaños, dos letras, ensayo aislado.');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
