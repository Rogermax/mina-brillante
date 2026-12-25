'use strict';
// Al ganar o fallar sale una ventana con el resultado y el botón dentro.
// Lo de debajo no responde y un toque rápido no la cierra sin leerla.
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium,webkit}=require('playwright');
const wk=!!process.env.WEBKIT;
const root=process.env.VALLE_URL||'http://127.0.0.1:'+(Number(process.argv[2])||8842)+'/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.ESCALA||1),isMobile:true,hasTouch:true,locale:'es-ES',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.setDefaultTimeout(10500);p.on('pageerror',e=>errors.push(e.message));
  const ev=(f,x)=>p.evaluate(f,x),tap=s=>p.locator(s).first().tap();
  const shot=async name=>{if(process.env.CAPTURAS){await p.waitForTimeout(500);await p.screenshot({path:path.join(process.env.CAPTURAS,name+'.png')})}};
  // La ventana entera a la vista, con un botón principal, y nada debajo que se pueda tocar.
  const check=async(box,button,name)=>{
   for(const [width,height] of [[320,568],[568,320],[390,844]]){
    await p.setViewportSize({width,height});await p.waitForSelector(button+':enabled');
    const seen=await ev(([box,button])=>{
     const el=document.querySelector(button),r=el.getBoundingClientRect(),win=el.closest(box);
     return {inside:r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1,
      top:win?.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),
      title:win?.querySelector('h1,h2')?.textContent.trim(),
      open:[...document.querySelectorAll('button')].filter(e=>{
       if(win?.contains(e)||!e.offsetWidth)return false;
       const q=e.getBoundingClientRect(),hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
       return hit&&e.contains(hit);
      }).length};
    },[box,button]);
    assert.deepEqual({...seen,title:!!seen.title},{inside:true,top:true,title:true,open:0},name+' '+width+'×'+height+' '+JSON.stringify(seen));
   }
   await shot(name);
  };
  // El botón nace apagado. Se mira en el mismo instante en que se abre.
  const guard=button=>ev(async button=>{
   while(!document.querySelector(button))await new Promise(requestAnimationFrame);
   const el=document.querySelector(button),off=el.disabled;el.click();
   return off&&document.contains(el);
  },button);

  // Aventura. Fallar y acertar en «A un golpe».
  const lab=name=>p.goto(root+'prueba/?probar='+name,{timeout:35000});
  await lab('punteria');await ev(()=>document.fonts.ready);
  await ev(()=>{const g=shooting.g;Q('[data-tile="'+g.cells.findIndex((c,i)=>c?.k==='p'&&i!==g.aim)+'"]').click()});
  assert(await guard('.verdict.lost~#continue'));
  await check('dialog','#continue','aventura-fallo');await tap('#continue');
  await p.waitForFunction(()=>!dialog.open&&!busy&&!shooting.finished);
  await ev(()=>Q('[data-tile="'+shooting.g.aim+'"]').click());
  assert(await guard('.verdict.won~#continue'));
  await check('dialog','#continue','aventura-premio');
  // Tomás. Un error abre la ventana y el botón vuelve a enseñar el pedido.
  await lab('encargo');await tap('#practice');await tap('#orderAction');
  await ev(()=>Q('[data-tool="'+(ordering.r.seq[0]+1)%3+'"]').click());
  assert(await guard('.verdict.lost~#continue'));
  await check('dialog','#continue','tomas-fallo');await tap('#continue');
  assert.equal(await ev(()=>ordering.r.hidden),false);

  // Mina clásica. Fallar una ronda y terminar el ejercicio.
  const run=s=>ev(s=>window.__ev(s),s);
  await p.goto(root+'mina.html?ensayo=1',{timeout:45000});await p.waitForSelector('#playCurrent');
  const market=()=>run("S.sound=false;S.ex.calc.d=11;exercise('un pico',()=>giveItem('pico',1),null,false,'calc');nextRound()");
  await market();
  const good=async()=>{
   const [,n,price]=(await p.locator('#stage .q').innerText()).match(/(\d+) barras de pan a (\d+,50)/);
   return String(Number(n)*Number(price.replace(',','.')));
  };
  await p.waitForSelector('#stage .opt');
  const right=await good();
  await ev(right=>[...document.querySelectorAll('.opt')].find(e=>e.dataset.v!==right).click(),right);
  assert(await guard('.verdictBox.lost #nx'));
  await check('.verdictBox','#nx','clasica-fallo');
  await p.keyboard.press('Escape');assert(await p.locator('#nx').isVisible());
  await tap('#nx');assert.equal(await p.locator('.verdictBox').count(),0);
  await p.waitForSelector('#stage:not([data-answered]) .opt');
  await run('run=null;closeSheet()');await market();
  for(let i=0;i<4;i++){
   await p.waitForFunction(i=>window.__ev('run?.i')===i&&document.querySelector('#stage:not([data-answered]) .opt'),i);
   await p.locator('.opt[data-v="'+await good()+'"]').tap();
  }
  await p.waitForSelector('#ok');
  await check('#sheet','#ok','clasica-premio');assert.equal(await run('S.inv.pico'),1);

  // Valle anterior. Agotar las jugadas de las gemas.
  await p.goto(root+'valle.html',{timeout:45000});
  await ev(()=>{V.dig(s,2);save();launch(0)});
  for(let i=0;i<60&&!await ev(()=>rounds.get(0).board.over);i++){
   await ev(()=>{const g=rounds.get(0).board;g.goal.g[0]=99;const i=g.cells.findIndex((c,i)=>c?.k==='g'&&MINA.group(g,i).length>1);document.querySelector('[data-do="move"][data-v="'+i+'"]').click()});
   await p.waitForTimeout(30);
  }
  await p.waitForSelector('#modalName');
  assert.equal(await p.locator('#modalName').innerText(),'¡Sin jugadas!');
  await shot('valle-fallo');
  assert.deepEqual(errors,[]);
  console.log('OK · '+(wk?'WebKit':'Chrome')+' · Ventanas de resultado en la aventura, la mina clásica y el valle anterior.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
