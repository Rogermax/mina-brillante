// Una vez por intento se puede volver a la jugada anterior. El azar también
// vuelve atrás, así que repetir el mismo toque da lo mismo: sirve para pensar
// otra jugada, no para probar suerte.
night('deshacer','Volver una jugada atrás','Un botón con flecha arriba. Una vez por galería deshaces tu última jugada y pruebas otra.',()=>{
 S.done=3;S.stone=8;S.coins=8;
 const g=ORE.create(chapters[3],0);g.index=3;S.active=MINA.snapshot(g);
});
let lastBoard=null;
const mayUndo=g=>mejora('deshacer')&&!lab&&!!g&&!g.demo&&!g.L.daily&&!g.L.aimLesson&&!g.L.first&&!g.undone;
const undoButton=()=>game&&!game.over&&mayUndo(game)?`<button type="button" class="round" id="undo" aria-label="Volver una jugada atrás" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:'';
function rememberBoard(g){
 lastBoard=mayUndo(g)?{g,state:JSON.stringify(MINA.snapshot(g)),fuse:S.fuse}:null;
}
// Una luciérnaga ya gastada no se devuelve, así que esa jugada se queda.
function readyUndo(g){
 const b=Q('#undo');if(b)b.disabled=!(lastBoard?.g===g&&mayUndo(g)&&!g.over);
}
function undoMove(){
 if(busy||sight||dialog.open||!game||game.over||lastBoard?.g!==game||!mayUndo(game))return;
 const back=MINA.resume(JSON.parse(lastBoard.state));
 if(!back)return;
 back.index=game.index;back.undone=true;
 if(lastBoard.fuse)S.fuse=lastBoard.fuse;
 lastBoard=null;game=back;saveTurn();loadBoard();
 hint('Vuelves a la jugada anterior. Prueba otra cosa.');
 tone(620,.3,.07,0,'triangle',310);
 if(motion())Q('.tray').animate([{rotate:'-1.6deg',opacity:.5},{rotate:'0deg',opacity:1}],{duration:260,easing:'ease-out'});
}
