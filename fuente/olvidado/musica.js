// Música de fondo compuesta sobre la marcha: un acorde largo y unas notas de
// arpa que nunca se repiten igual. No descarga nada. El botón de sonido pasa
// por música y golpes, solo golpes, y silencio.
night('musica','Música suave y vibración','Música tranquila que cambia según el lugar y un toque de vibración al romper rocas. El botón del altavoz la quita.',()=>{
 Object.assign(S,{done:4,stone:11,coins:14});
 return ()=>mine(4);
});
const musicOn=()=>mejora('musica')&&enabled&&S?.music!==false;
// Cada lugar tiene cuatro acordes, en semitonos desde el la de 110 Hz.
const moods={
 valley:[[5,12,17,21,24],[2,9,14,17,24],[10,17,21,26,29],[0,12,19,22,26]],
 mine:[[0,12,15,19,22],[8,15,20,24,27],[3,15,19,22,26],[10,17,22,26,29]],
 moon:[[7,14,19,23,26],[9,16,21,25,30],[4,11,19,23,28],[2,14,18,21,26]]
};
const musicMood=()=>{
 const k=document.body.dataset.scene||'';
 return /moon|crater|portal|astronomer|vault|chart/.test(k)?'moon':/mine|haul|forge|oreCart/.test(k)?'mine':'valley';
};
const barTime=7.2;
const musicLevel=.62;
let band=null;
function makeBand(ctx,out=ctx.destination){
 const master=ctx.createGain(),soft=ctx.createBiquadFilter(),echo=ctx.createDelay(1),back=ctx.createGain();
 master.gain.value=0;soft.type='lowpass';soft.frequency.value=2100;echo.delayTime.value=.45;back.gain.value=.36;
 soft.connect(master);soft.connect(echo);echo.connect(back);back.connect(echo);echo.connect(master);master.connect(out);
 return {ctx,master,soft,at:0,bar:0,note:2};
}
function musicVoice(b,n,at,length,vol,rise,wave='sine'){
 const o=b.ctx.createOscillator(),v=b.ctx.createGain();
 o.type=wave;o.frequency.value=110*2**(n/12);
 v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(vol,at+rise);
 // El acorde se sostiene hasta el siguiente. El arpa se apaga sola.
 if(rise>1)v.gain.linearRampToValueAtTime(vol*.7,at+barTime);
 v.gain.exponentialRampToValueAtTime(.0001,at+length);
 o.connect(v);v.connect(b.soft);o.start(at);o.stop(at+length+.05);
}
function playBar(b,mood){
 const chordNow=moods[mood][b.bar%4],t=b.at;
 chordNow.slice(0,4).forEach((n,k)=>musicVoice(b,n,t+k*.09,barTime+2.6,k?.017:.03,2.2,k?'sine':'triangle'));
 // El arpa camina por las notas del acorde y a veces calla.
 for(let k=0;k<8;k++){
  if(Math.random()<(k%2?.55:.22))continue;
  b.note=Math.max(0,Math.min(4,b.note+Math.floor(Math.random()*3)-1));
  musicVoice(b,chordNow[b.note]+12,t+k*barTime/8+Math.random()*.03,1.9,.022+Math.random()*.012,.012,'triangle');
 }
 b.at+=barTime;b.bar++;
}
// Con el reto de memoria de golpes hace falta oír solo los golpes.
const hush=()=>!!lesson||document.hidden;
function musicTick(){
 if(!ac)return;
 const play=musicOn()&&!hush();
 if(!band){if(!play||ac.state!=='running')return;band=makeBand(ac)}
 const now=ac.currentTime;
 if(play!==band.play){
  band.play=play;band.master.gain.cancelScheduledValues(now);
  band.master.gain.setTargetAtTime(play?musicLevel:0,now,play?1.2:.12);
 }
 if(play&&band.at<now+.8){band.at=Math.max(band.at,now+.08);playBar(band,musicMood())}
}
setInterval(musicTick,350);
document.addEventListener('visibilitychange',musicTick);
// Devuelve true si el toque solo ha quitado la música.
function musicStep(){
 if(!mejora('musica'))return false;
 if(!enabled){S.music=true;return false}
 if(S.music===false)return false;
 S.music=false;return true;
}
const soundState=()=>!enabled?'Sonido: silencio':mejora('musica')?musicOn()?'Sonido: música y golpes':'Sonido: solo golpes':'Sonido';
const noteIcon='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M9 18V6l11-2.4V15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><ellipse cx="6.4" cy="18" rx="3.1" ry="2.5" fill="currentColor"/><ellipse cx="17.4" cy="15.4" rx="3.1" ry="2.5" fill="currentColor"/></svg>';
function buzz(pattern){
 if(mejora('musica')&&enabled&&navigator.vibrate)try{navigator.vibrate(pattern)}catch{}
}
