'use strict';
// El plan de los maestros a lo largo de toda la aventura. Recorre un
// avance de cada tramo y comprueba quién pide, para qué y qué se ha cumplido.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const wk=!!process.env.WEBKIT;
const url=process.env.PRUEBA_URL||'http://127.0.0.1:8842/prueba/';
(async()=>{
 const b=wk?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,locale:'es-ES',reducedMotion:'reduce'});
  const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(11000);
  const tap=s=>p.locator(s).first().tap(),ev=(fn,a)=>p.evaluate(fn,a);
  const text=s=>ev(s=>Q(s)?.textContent.trim()||'',s);
  await p.goto(url);
  // Una partida nueva empieza sin plan. Aparece con el primer encargo.
  assert.equal(await p.locator('#plan').count(),0);
  const north={iron:0,wheel:true,job:'',tools:{},saw:false,sluice:false,running:false};
  const base={version:1,coins:40,stone:0,wood:0,restored:true,tier:1,records:{6:6,7:7,8:5},paid:true,axe:true,bridge:true,grove:6,cut:[],sound:false,stars:true};
  const mill={...north,saw:true,sluice:true,running:true,departed:true,tools:{forge:true,wood:true}};
  const all={...mill,diamonds:6,secret:true,tools:{...mill.tools,starlight:true}};
  const moon=n=>({count:n,line:[],gift:false}),lake=(built,o={})=>({built,step:0,line:[],cut:[],trial:false,last:0,...o});
  const sun={light:{count:1,gift:false}};
  const cases=[
   [{done:2,restored:false,tier:0,axe:false,paid:false,bridge:false,grove:0,stars:false,stone:5},'Inés','Reparar mi taller',0],
   [{done:7,axe:false,paid:false,bridge:false,grove:0,stars:false},'Inés','Forjar tu hacha',1],
   [{done:7,bridge:false,grove:2,wood:2,stars:false},'Inés','Reparar el puente',2],
   [{done:8,stars:false},'Inés','Forjar el pico de hierro',3],
   [{done:8,tier:2,stars:false},'Inés','Reparar la rueda del molino',4],
   [{done:13,tier:2,north:{...north,job:'wood',round:1}},'Tomás','Aprender mi corte gemelo',5],
   [{done:15,tier:2,north:{...north,job:'forge',tools:{forge:true}}},'Inés','Fabricar la sierra',5],
   [{done:18,tier:2,grove:8,wood:2,north:{...north,job:'wood',saw:true,tools:{forge:true,wood:true}}},'Tomás','Construir el canal',7],
   [{done:18,tier:2,grove:12,north:{...mill,running:false,departed:false}},'Tomás','Llevar madera a seis estaciones',8],
   [{done:22,tier:2,grove:12,north:{...mill,diamonds:1}},'Inés','Forjar el pico de diamante',8],
   [{done:48,tier:3,grove:12,north:{...all,secret:false}},'Inés','Forjar el pico lunar',10],
   [{done:50,tier:3,grove:12,north:all,moon:moon(0)},'Elia','Dibujar el rayo y la copa',10],
   [{done:57,tier:3,grove:12,north:all,moon:moon(2)},'Elia','Dibujar el cisne y el dragón',11],
   [{done:66,tier:3,grove:12,north:all,moon:moon(4)},'Inés','Forjar el pico lunar',12],
   [{done:67,tier:4,grove:12,north:all,moon:moon(4),lake:lake(2)},'Elia','Arreglar el refugio del lago',13],
   [{done:67,tier:4,grove:12,north:all,moon:moon(4),lake:lake(6)},'Inés','Bañar el pico en luz lunar',14],
   [{done:67,tier:4,grove:12,north:all,moon:moon(4),lake:lake(8)},'Marina','Encender el faro',15],
   [{done:67,tier:4,grove:12,north:all,moon:moon(4),lake:lake(10,sun)},'Marina','Izar las velas',18],
   [{done:67,tier:4,grove:12,north:all,moon:moon(4),lake:lake(12,sun)},'','',20]
  ];
  let last;
  for(const [state,who,ask,count] of cases){
   await ev(v=>{localStorage.setItem('mb-olvidado-v1',v)},JSON.stringify({...base,...state}));
   await p.reload();last=state;
   const name=JSON.stringify([state.done,who,ask]);
   // Una partida de antes del plan no anuncia encargos ya cumplidos.
   assert.equal(await p.locator('.fulfilled').count(),0,name);
   assert.equal(await text('.planLine small'),who?who+' te pide':'Plan de los maestros',name);
   assert.equal(await text('.planLine b'),ask||'¡Todo cumplido!',name);
   assert.equal(await ev(()=>doneAsks().length),count,name);
   const screen=await text('h1'),action=await text('#start');
   await tap('#plan');
   assert.equal(await text('#start'),action,name);
   if(ask){assert.equal(await text('.ask.now h2'),ask,name);assert.match(await text('.ask.now p'),/^(Para|Cada) /,name)}
   else assert.match(await text('.dream p'),/Sueño cumplido/);
   // El encargo de ahora se ve sin deslizar.
   if(ask)assert(await ev(()=>{const a=Q('.ask.now').getBoundingClientRect(),b=Q('.trailBox').getBoundingClientRect();return a.top>=b.top-1&&a.bottom<=b.bottom+1}),name);
   for(const m of ['tomas','elia','marina','ines'])await tap('[data-master='+m+']');
   assert(!/undefined|null|NaN|\[object/.test(await ev(()=>root.innerHTML)),name);
   await tap('#back');assert.equal(await text('h1'),screen,name);
  }
  // Cumplir un encargo lo anuncia una vez y el plan enseña el siguiente.
  await ev(v=>{localStorage.setItem('mb-olvidado-v1',v)},JSON.stringify({...base,done:6,stone:16,coins:24,restored:false,tier:0,axe:false,paid:false,bridge:false,grove:0,stars:false}));
  await p.reload();await tap('#plan');
  // El botón del plan hace lo mismo que el del valle, con su animación.
  await tap('#start');await p.waitForFunction(()=>!busy&&S.restored&&Q('h1').textContent.includes('Gracias'));
  assert.equal(await p.locator('.fulfilled').count(),0);
  await tap('#start');
  assert.equal(await text('.planLine small'),'¡Encargo cumplido!');
  await p.reload();assert.equal(await p.locator('.fulfilled').count(),1,'El aviso sigue al volver a abrir');
  await tap('#plan');
  assert.equal(await text('.ask.just b'),'Reparar mi taller');assert.equal(await text('.ask.now h2'),'Forjar tu hacha');
  await tap('#back');assert.equal(await p.locator('.fulfilled').count(),0);
  await p.reload();assert.equal(await p.locator('.fulfilled').count(),0);
  await p.keyboard.press('Tab');await tap('#plan');await p.keyboard.press('Escape');assert.equal(await p.locator('#plan').count(),1);
  // Los ensayos no tocan la partida.
  const save=await ev(()=>localStorage.getItem('mb-olvidado-v1'));
  for(const k of ['plan','plandiamante','planbarco']){await p.goto(url+'?probar='+k);await tap('#plan');await tap('#start')}
  assert.equal(await ev(()=>localStorage.getItem('mb-olvidado-v1')),save);
  assert.deepEqual(err,[]);
  console.log('OK ·',wk?'WebKit':'Chrome','· plan de los maestros en '+cases.length+' momentos, aviso de encargo cumplido y ensayos.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
