/* ============================================================
   AstucesCraft — générateur d'images pixel-art par astuce
   Chaque astuce a sa propre image, dessinée sur <canvas>
   de façon déterministe (seedée par l'index de l'astuce).
   ============================================================ */

/* PRNG déterministe : même astuce = même image toujours */
function amcRand(seed){
  let s = seed * 9301 + 49297;
  return function(){
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/* Palettes par catégorie (ciel haut, ciel bas, accent) */
var AMC_SKIES = {
  survie:  ['#8ed6ff','#d8f3ff','#7ac74f'],
  minage:  ['#4a5b8c','#2c1e4a','#c8a165'],
  combat: ['#3a3a5c','#1e1e3c','#e74c3c'],
  freeze: ['#bfeaff','#7fb8d8','#c8f0ff'],
  farms:  ['#ffe9a8','#ffd27a','#f1c40f'],
  redstone:['#3c1518','#1e0a0c','#e74c3c'],
  nether: ['#8c1e2e','#3c0a14','#f39c12'],
  base:   ['#7ec8ff','#bfe3ff','#e8a25c'],
  pepites:['#1a2b4a','#0c1230','#4fd8e0'],
  bonus:  ['#d8c8a8','#c0a878','#f5c542'],
  pieges: ['#2c3c2c','#141c14','#e5484d']
};

/* Petits sprites pixel dessinés en rectangles */
function px(g,x,y,w,h,c){ g.fillStyle=c; g.fillRect(x,y,w,h); }

function drawGround(g,W,H,r,cat){
  var pal=AMC_SKIES[cat];
  var gy=H-46;
  /* terrain */
  for(var x=0;x<W;x+=8){
    var v=r();
    var h=gy + Math.floor(v*6)*4;
    px(g,x,h,8,H-h,'#5aa02c');
    px(g,x,h,8,4,(v>0.5?'#7ac74f':'#4c901e'));
    px(g,x,h+8,8,H-h-8,'#7a5230');
  }
  /* cailloux/ores dans le sol */
  for(var i=0;i<6;i++){
    var ox=Math.floor(r()*W/8)*8+2, oy=gy+12+Math.floor(r()*20);
    var c=r()>0.5?'#8a8a8a':'#6a6a6a';
    px(g,ox,oy,4,4,c);
  }
}

/* Elément vedette selon la catégorie */
function drawFeature(g,W,H,r,cat){
  var pal=AMC_SKIES[cat];
  px(g,0,0,W,H,pal[0]); /* ciel */
  /* dégradé pixel du ciel */
  var steps=8;
  for(var i=0;i<steps;i++){
    px(g,0,Math.floor(H/steps)*i,W,Math.ceil(H/steps),i<steps/2?pal[0]:pal[1]);
  }
  /* soleil/lune */
  px(g,W-46,10,14,14,r()>0.7?'#ffffff':'#f5c542');
  /* nuages */
  for(var i=0;i<3;i++){
    var cx=Math.floor(r()*(W-60)), cy=8+Math.floor(r()*30);
    px(g,cx,cy,28,6,'#ffffff'); px(g,cx+6,cy-5,14,6,'#ffffff');
  }
  switch(cat){
    case 'survie':  drawTree(g,30,H-60,r); drawTree(g,W-70,H-52,r); break;
    case 'minage':  drawOre(g,r,'#4fd8e0'); drawOre(g,r,'#4fd8e0'); break;
    case 'combat':  drawCreeper(g,W-70,H-78); drawSword(g,20,H-70); break;
    case 'freeze':  drawIcicle(g,W/2-8); drawSnow(g,r); break;
    case 'farms':   drawWheat(g,r); break;
    case 'redstone':drawRedstone(g,r); break;
    case 'nether':  drawPortal(g,W/2-24,H-90); drawFlame(g,r); break;
    case 'base':    drawHouse(g,W/2-40,H-96); break;
    case 'pepites': drawDiamondBig(g,W/2-16,H-70); drawStars(g,r); break;
    case 'bonus':   drawBook(g,W/2-20,H-80); break;
    case 'pieges':  drawTNT(g,W/2-20,H-80); drawFuse(g,r); break;
  }
  drawGround(g,W,H,r,cat);
}

function drawTree(g,x,y,r){
  px(g,x+8,y+16,8,20,'#9c6b3c');
  px(g,x,y,24,16,'#2f7a24');
  px(g,x+4,y-8,16,12,'#3c9a2e');
  px(g,x+8,y-14,8,8,'#4cb03a');
}
function drawOre(g,r,c){
  var x=Math.floor(r()*120)+20,y=Math.floor(r()*30)+50;
  px(g,x,y,16,12,'#5c4a3a');
  px(g,x+4,y+4,4,4,c); px(g,x+10,y+6,4,4,c); px(g,x+6,y-4,4,4,c);
}
function drawCreeper(g,x,y){
  px(g,x,y,32,32,'#3fbf3f');
  px(g,x+6,y+8,6,6,'#111'); px(g,x+20,y+8,6,6,'#111');
  px(g,x+12,y+16,8,10,'#111');
}
function drawSword(g,x,y){
  for(var i=0;i<18;i++) px(g,x+i+6,y-i,3,3,'#cfd8dc');
  px(g,x+2,y+16,10,4,'#8d6e63');
}
function drawIcicle(g,x){
  for(var i=0;i<6;i++) px(g,x+i*2,20,i<3?i:6-i,10+i*4,'#7fd8ff');
}
function drawSnow(g,r){ for(var i=0;i<20;i++) px(g,Math.floor(r()*260),Math.floor(r()*80),3,3,'#ffffff'); }
function drawWheat(g,r){
  for(var i=0;i<8;i++){ var x=30+i*24; px(g,x,140,4,26,'#c8a165'); px(g,x-2,132,8,10,'#f1c40f'); }
}
function drawRedstone(g,r){
  for(var i=0;i<5;i++){ var x=40+i*40; px(g,x,100,28,6,'#e74c3c'); px(g,x,120,28,4,'#c0392b'); }
  px(g,120,90,16,16,'#96150b');
}
function drawPortal(g,x,y){
  px(g,x,y,10,60,'#2c0a3e'); px(g,x+38,y,10,60,'#2c0a3e');
  px(g,x+10,y,28,60,'#8e44ad');
  for(var i=0;i<5;i++) px(g,x+12+r()*20,y+r()*50,4,4,'#c39bd3');
}
function drawFlame(g,r){ for(var i=0;i<4;i++){ var x=20+Math.floor(r()*200); px(g,x,120,6,8,'#f39c12'); px(g,x+1,116,4,4,'#f5c542'); } }
function drawHouse(g,x,y){
  px(g,x,y,80,52,'#c8a165');
  px(g,x-6,y-18,92,20,'#8b3a2e');
  px(g,x+32,y+20,16,32,'#5c3d22');
  px(g,x+10,y+10,12,12,'#aed6f1'); px(g,x+58,y+10,12,12,'#aed6f1');
}
function drawDiamondBig(g,x,y){
  px(g,x+8,y,16,8,'#9ff2f6'); px(g,x,y+8,32,10,'#4fd8e0'); px(g,x+4,y+18,24,8,'#2aa8b0'); px(g,x+10,y+26,12,4,'#1a8a94');
}
function drawStars(g,r){ for(var i=0;i<14;i++) px(g,Math.floor(r()*250),Math.floor(r()*90),3,3,'#ffffff');
}
function drawBook(g,x,y){
  px(g,x,y,44,40,'#e8d8a0'); px(g,x,y,10,40,'#c0392b');
  px(g,x+16,y+10,20,3,'#7a6a3a'); px(g,x+16,y+20,20,3,'#7a6a3a'); px(g,x+16,y+30,12,3,'#7a6a3a');
}
function drawTNT(g,x,y){
  for(var i=0;i<3;i++){ px(g,x,y+i*14,44,14,'#e5484d'); px(g,x,y+i*14,44,4,'#f0625f'); }
  px(g,x,y+16,44,12,'#f5f0e0');
  px(g,x+8,y+18,28,8,'#222');
}
function drawFuse(g,r){ px(g,210,60,4,10,'#333'); px(g,214,54,4,8,'#f5c542'); }

/* Rendu public : dessine l'image d'une astuce dans un canvas */
function amcDrawTip(canvas, index, cat){
  var g = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var r = amcRand(index+7);
  drawFeature(g, W, H, r, cat);
  /* grain pixel final */
  g.imageSmoothingEnabled = false;
}
