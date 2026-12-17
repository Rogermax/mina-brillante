// Elevación lateral. La máquina comparte los ejes con los cinco coches del valle.
function trainPainting(r,z,{arriving=false,compact=false}={}){
 const area=Rail.zones[z],cars=compact?Math.max(0,Math.ceil(r.built/4)-1):z?1:0;
 const stage=Math.max(0,Math.min(4,r.built-z*4));
 const label=compact?'Mi tren. '+r.built+' de '+Rail.total+' piezas.':area.cargo+'. '+stage+' de 4 piezas.';
 return `<div class="rwScene rwZone${z} ${arriving?'arrive':''} ${!cars?'solo':compact?'convoy':''}" role="img" aria-label="${area.name}. ${label}">
  <div class="rwPainting"></div>
  <div class="rwTrack"></div><div class="rwMachine">${trainDrawing(r,z,compact,cars)}</div>
 </div>`;
}
function trainDrawing(r,z,compact,line){
 const step=Math.min(4,Math.max(0,r.built-z*4));
 const engine=Math.min(4,r.built);
 const grad=(name,colors,across=false)=>`<linearGradient id="l${name}" x2="${across?1:0}" y2="${across?0:1}">${colors.split(' ').map((color,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
 const metal='url(#lBrass)',iron='url(#lIron)',deep='url(#lGreen)',glass='url(#lWindow)',ruby='url(#lRuby)';
 const finish=Rail.paints[r.paint]||Rail.paints[0];
 const defs=grad('Brass',finish.rim)+grad('Iron','c4d6e0 637088 253041 0b1425 455169 14202f')+
  grad('Green',finish.hull)+grad('Window','fff8b7 ffb647 aa6029')+
  grad('Ruby',finish.trim)+grad('Water','99fff6 53bada 26748e 113e6b 2d6091')+grad('Gold','ecb35a ffebac a96e36 743d20 fbc064',true);
 const rect=(x,y,w,h,fill,stroke='#0c1521',radius=2,sw=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const dot=(x,y,rad,fill,stroke='none',sw=1.6)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const repeat=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('');
 const wheel=(cx,rad)=>`<g transform="translate(${cx} ${219-rad})"><g class="bogie">
   ${dot(0,0,rad,'#0e1221','#10121c',4)}${dot(0,0,rad-2,'#12182a',iron,5)}${dot(0,0,rad-6,'#151326','#e2a958',2)}
   ${repeat(8,i=>`<path transform="rotate(${22.5*i})" d="M0 -${rad-6}V${rad-6}" stroke="#b25638" stroke-width="3.8"/><path transform="rotate(${22.5*i})" d="M1 -${rad-6}V${rad-6}" stroke="#f4975b" stroke-width="1"/>`)}
   ${dot(0,0,rad*.28,metal,'#b9713b',2)}${dot(0,0,rad*.14,iron,'#ffe19a')}
   </g></g>`;
 const star=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0-16 4-5 12-9 7-2 17 2 6 5 9 12 1 7-3 17-5 6-14 9-9 2-17-2-6-5-8-12-2-8Z" fill="#ffe698"/><circle r="4" fill="#fffada"/></g>`;
 const pinLine=(n,x,y,gap)=>repeat(n,i=>dot(x+gap*i,y,2,'#e4b46a','#312032',1));
 const plaque=`<g>${rect(5,140,555,25,iron,'#101521',3,4)}${rect(14,142,540,9,ruby,'#d99849',1,1)}${pinLine(19,22,157,29)}
    ${rect(1,151,27,17,metal)}${rect(526,153,49,10,iron)}
    <path d="M513 162H555L586 214H533Z" fill="${iron}" stroke="#151a22" stroke-width="4"/>
    ${repeat(5,i=>`<path d="M${517+i*8} 166l${19+2*i} 43" stroke="#dc9851" stroke-width="3"/>`)}
    ${rect(531,209,59,7,metal)}
  </g>`;
 const wheels=`${[72,161,250,339].map(x=>wheel(x,42)).join('')}${wheel(426,28)}${wheel(493,28)}
   <path d="M72 186H339L394 170H457" stroke="#0a1120" stroke-width="12" stroke-linejoin="round" fill="none"/>
   <path d="M72 186H339L394 170H457" stroke="#c6a072" stroke-width="7" stroke-linejoin="round" fill="none"/>
   ${[72,161,250,339].map(x=>dot(x,186,6,iron,'#fed287')).join('')}
   ${rect(412,155,102,24,iron,'#c59047',8,3)}${pinLine(5,422,161,20)}`;
 const boiler=`${rect(172,79,340,64,deep,'#08101d',25,5)}
    ${rect(158,82,45,58,iron,'#162336',8)}${rect(426,79,87,64,iron,'#121322',16)}
    ${[200,264,331,395,428,491].map(x=>rect(x,78,9,65,metal,'#492321',3,1)).join('')}
    <path d="M179 121H477M205 89H421" fill="none" stroke="#edb65f" stroke-width="3"/>
    <path d="M212 135H393L404 127H502" stroke="#9e532a" stroke-width="6" fill="none"/>
    <path d="M212 133H393L404 125H502" stroke="#ffe199" stroke-width="2" fill="none"/>
    ${[223,350].map(x=>rect(x,50,38,28,metal,'#1c1c23',11)+rect(x-6,70,50,9,metal)).join('')}
    ${rect(294,62,20,16,metal)}${dot(304,53,13,iron,'#ffc66d',3)}${star(304,53,.57)}
    ${rect(288,95,90,25,'#143744','#cf944f',12,2)}${star(332,105,.57)}${pinLine(2,300,107,64)}`;
 const cab=`${rect(29,36,140,108,deep,'#141422',4,4)}${rect(38,42,121,90,'#112635','#d39953',2)}
    ${[49,109].map(x=>`<path d="M${x} 94V67a19 17 0 0 1 38 0V94Z" fill="${glass}" stroke="#efc775" stroke-width="3"/>
       <path d="M${x+19} 50V94M${x} 73h38" stroke="#633326" stroke-width="2"/>`).join('')}
    ${rect(34,102,132,34,ruby,'#e6b963')}${star(100,118,.8)}${pinLine(3,44,119,13)}${pinLine(3,126,119,13)}
    <path d="M14 39Q27 8 103 10T183 39Z" fill="${deep}" stroke="#0a1124" stroke-width="4"/>
    ${rect(14,33,170,7,metal,'#784a2a')}${rect(21,92,9,51,metal)}
    ${rect(180,42,8,36,metal)}${rect(174,35,18,8,metal)}`;
 const lamp=`<path d="M447 79H484L478 39 495 20H435L453 40Z" fill="${iron}" stroke="#151923" stroke-width="4"/>
   ${rect(430,11,70,12,metal,'#58371f',4)}${rect(449,41,33,8,metal)}${rect(440,69,53,11,metal)}
   ${rect(496,91,36,41,metal,'#273045',12)}${rect(518,86,17,48,glass,'#eec776',8)}
   <path d="M536 89L642 50V160L536 130Z" fill="#ffda7c" opacity=".18"/>
   ${dot(525,110,24,'#ffe9a4aa')}${dot(525,109,14,'#fffada')}
   ${repeat(3,i=>`<circle class="smoke" style="--j:${i}" cx="466" cy="7" r="13" fill="#c6deea" opacity="0"/>`)}`;
 const ghost=(visible,part)=>`<g class="${visible?'fitted':'blueprint'}">${part}</g>`;
 const machine=`${plaque}${ghost(engine>=1,wheels)}${ghost(engine>=2,boiler)}${ghost(engine>=3,cab)}${ghost(engine>=4,lamp)}`;
 function wagon(zone,stage){
  const base=`${rect(0,143,284,18,iron,'#17202a',3)}${rect(0,145,284,5,metal)}${rect(274,150,28,9,metal)}
    ${[39,105,182,248].map(x=>wheel(x,30)).join('')}${rect(13,164,258,16,iron)}${pinLine(13,23,171,20)}`;
  const body=[
   '',
   `<path d="M8 82H271L250 144H30Z" fill="${ruby}" stroke="#d6b179" stroke-width="4"/>${pinLine(16,25,91,15)}`,
   rect(20,50,244,96,'url(#lWater)','#42273a',45,5)+rect(115,34,41,15,metal),
   rect(13,107,255,37,deep,'#cc9955',4)+rect(20,93,241,16,metal),
   rect(12,55,257,90,ruby,'#e1ac68',5,4)+rect(11,101,255,6,metal),
   rect(12,95,257,49,deep,'#dcac66',9)+rect(27,87,223,13,metal)
  ][zone];
  const roof=[
   '',
   repeat(6,i=>rect(32+i*43,80,7,61,iron,'#d6a25f',2,1))+rect(2,77,275,9,metal),
   [59,107,159,209].map(x=>rect(x,48,10,98,metal)).join('')+rect(101,25,74,13,metal),
   `<path d="M22 94V71Q140 -49 257 71V94Z" fill="#bde3ed" fill-opacity=".72" stroke="#ffdc8a" stroke-width="5"/>${repeat(7,i=>rect(37+i*34,Math.abs(3-i)*13+20,5,73-Math.abs(3-i)*13,metal,'#714d27',1,1))}`,
   rect(2,40,277,19,iron,'#d9b677',10,3)+repeat(6,i=>rect(24+i*41,64,27,30,glass,'#f9d374',5)),
   `<path d="M43 87A97 78 0 0 1 237 87Z" fill="${metal}" stroke="#704726" stroke-width="4"/>
    <path d="M140 10Q91 19 88 87M140 10Q200 20 195 87M140 10V87" fill="none" stroke="#825124" stroke-width="4"/>`
  ][zone];
  const load=[
   '',
   repeat(10,i=>`<path d="M${12+i*24} 75l10 -${16+i%4*7} 19 -8 16 24 -7 ${i%4*7}Z" fill="${i%2?'#b1633c':'#d99b58'}" stroke="#40231f" stroke-width="3"/>`),
   dot(140,97,26,deep,'#f6d78e',4)+star(140,97,1.24),
   repeat(10,i=>dot(36+i*23,80-i%3*12,15,'#36745c','#214d48')+dot(36+i*23,72-i%3*12,8,i%2?'#ffd666':'#ec6563')),
   `${rect(108,105,66,34,'#f8e6ab','#553025')}<path d="m109 106 31 22 33-22" fill="none" stroke="#6b3027" stroke-width="3"/>${dot(141,126,6,ruby)}`,
   `<g transform="rotate(-20 180 55)">${rect(132,41,126,29,deep,'#e7bb72',4,4)}${rect(224,34,32,42,metal)}${rect(249,35,10,40,'#8bd9fd')}</g>${star(138,121,1)}`
  ][zone];
  return ghost(stage>=1,base)+ghost(stage>=2,body)+ghost(stage>=3,roof)+ghost(stage>=4,load);
 }
 const cars=repeat(line,i=>`<g transform="translate(${(line-i-1)*300} 0)">${wagon(compact?i+1:z,compact?Math.min(4,r.built-4*(i+1)):step)}</g>`);
 return `<svg class="steamTrain" aria-hidden="true" viewBox="-4 -9 ${610+line*300} 238">
   <defs>${defs}</defs>${cars}<g transform="translate(${line*300} 0)">${machine}</g></svg>`;
}
