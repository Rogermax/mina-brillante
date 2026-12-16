// Instrumentos breves sintetizados localmente. El bus común suaviza los picos de las cadenas.
let AC=null,mix=null;
function audioReady(){
 if(!S.sound)return false;
 try{
  if(!AC){
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return false;
   AC=new Context();
   const limiter=AC.createDynamicsCompressor(),soften=AC.createBiquadFilter();
   limiter.threshold.value=-16;limiter.knee.value=12;limiter.ratio.value=5;
   limiter.attack.value=.005;limiter.release.value=.15;
   soften.type='lowpass';soften.frequency.value=3100;soften.Q.value=.4;
   mix=AC.createGain();mix.gain.value=.78;
   mix.connect(soften).connect(limiter).connect(AC.destination);
  }
  if(AC.state==='suspended')AC.resume().catch(()=>{});
  return !!mix;
 }catch{return false}
}
function tone(hz,d=.12,type='sine',v=.12,delay=0){
 if(!audioReady())return;
 const t=AC.currentTime+delay,voice=AC.createOscillator(),gain=AC.createGain();
 const soft=type==='square'||type==='sawtooth';
 voice.type=soft?'triangle':type;
 voice.frequency.setValueAtTime(hz,t);
 if(soft)voice.frequency.exponentialRampToValueAtTime(hz*.83,t+d);
 gain.gain.setValueAtTime(0,t);
 gain.gain.linearRampToValueAtTime(v*(soft?.72:.88),t+.008);
 gain.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.03,d));
 voice.connect(gain).connect(mix);voice.start(t);voice.stop(t+d+.03);
}
function boom(v=.3){
 if(!audioReady())return;
 tone(118,.33,'square',.18);tone(67,.42,'sine',.13,.03);
 const n=Math.floor(AC.sampleRate*.32),b=AC.createBuffer(1,n,AC.sampleRate),data=b.getChannelData(0);
 for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.min(i/160,1)*(1-i/n)**3;
 const source=AC.createBufferSource(),gain=AC.createGain();
 source.buffer=b;gain.gain.value=v*.54;
 source.connect(gain).connect(mix);source.start();
}
function chime(base,delay=0,volume=.095){
 const open=S.style==='cielo',wood=S.style==='mapa';
 const len=wood?.22:open?.67:.43;
 tone(base,len,wood?'triangle':'sine',volume,delay);
 tone(base*2.004,len*.54,'sine',volume*.29,delay+.008);
 if(!wood)tone(base*3.01,len*.35,'sine',volume*.09,delay+.012);
 if(open)tone(base*1.5,len*.82,'sine',volume*.21,delay+.084);
}
function popS(n){
 const notes=[293.66,329.63,392,440,493.88,587.33,659.26,783.99];
 const base=notes[Math.max(0,Math.min(n-2,notes.length-1))];
 chime(base);
 if(n>=5)chime(base*1.5,.075,.054);
}
function winS(){
 [329.63,392,493.88,587.33,783.99].forEach((n,j)=>chime(n,j*.102,j===4?.09:.075));
}
function buzz(ms){if(!sample&&S.vibration!==false&&navigator.vibrate)try{navigator.vibrate(ms)}catch{}}
