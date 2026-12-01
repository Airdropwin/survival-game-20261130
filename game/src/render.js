import { WORLD, FONT, COLORS, ITEMS, COSTS } from './config.js';
import { BUILDINGS } from './build.js';

const ICON={wood:'▮',stone:'◆',berries:'●',fiber:'⌁',torch:'♨',meat:'◖'};
const LABEL={wood:'WOOD',stone:'STONE',berries:'BERRIES',fiber:'FIBER',torch:'TORCH',meat:'MEAT'};
const PALETTE=['#a86d3b','#8f9891','#c24d53','#b4c678','#f3a94b','#9b5948'];
export function createRenderer(canvas){
  const c=canvas.getContext('2d');let sx=1,sy=1,dpr=1;const view={x:0,y:0,w:1280,h:720};
  function resize(){dpr=window.devicePixelRatio||1;canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);canvas.style.width=`${innerWidth}px`;canvas.style.height=`${innerHeight}px`;sx=canvas.width/1280;sy=canvas.height/720;}
  function rr(x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
  function text(value,x,y,size,color=COLORS.paper,align='left',weight=500){c.font=`${weight} ${size}px ${FONT}`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(value,x,y);}
  function worldToScreen(x,y){return {x:640+x-view.x,y:360+y-view.y};}
  function drawGround(st){
    c.fillStyle='#17383c';c.fillRect(0,0,1280,720);
    // Island silhouette, broad sand rim and green inner meadow.
    const ox=640-(WORLD.width/2-view.x),oy=360-(WORLD.height/2-view.y);
    c.save();c.translate(ox,oy);c.scale(.48,.48);
    c.beginPath();c.ellipse(WORLD.width/2,WORLD.height/2,WORLD.width*.49,WORLD.height*.49,0,0,Math.PI*2);c.fillStyle='#cbb47e';c.fill();
    c.beginPath();c.ellipse(WORLD.width/2,WORLD.height/2,WORLD.width*.463,WORLD.height*.46,0,0,Math.PI*2);c.fillStyle='#729052';c.fill();
    c.beginPath();c.ellipse(WORLD.width/2,WORLD.height/2,WORLD.width*.445,WORLD.height*.445,0,0,Math.PI*2);c.fillStyle='#789453';c.fill();c.restore();
    const left=Math.max(0,view.x-670),right=Math.min(WORLD.width,view.x+670),top=Math.max(0,view.y-390),bottom=Math.min(WORLD.height,view.y+390);
    for(let y=Math.floor(top/44)*44;y<bottom;y+=44)for(let x=Math.floor(left/48)*48;x<right;x+=48){const n=Math.sin(x*12.9898+y*78.233)*43758.5;const f=n-Math.floor(n);const p=worldToScreen(x+f*20,y+(f*.7)*20);if(p.x<0||p.x>1280||p.y<0||p.y>720)continue;c.globalAlpha=.1+f*.08;c.fillStyle=f>.57?'#c5d38a':'#496d43';c.beginPath();c.ellipse(p.x,p.y,1+f*2,1+f*1.2,0,0,6.28);c.fill();}c.globalAlpha=1;
  }
  function drawTree(x,y,phase){c.save();c.translate(x,y);c.fillStyle='#60452d';c.fillRect(-5,-4,10,24);for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,-34-i*13);c.lineTo(-23+i*3,-6-i*9);c.lineTo(23-i*3,-6-i*9);c.closePath();c.fillStyle=['#274d38','#2f6041','#386747'][i];c.fill();}c.globalAlpha=.18;c.fillStyle='#d9d7aa';c.beginPath();c.ellipse(0,17,23,5,0,0,6.28);c.fill();c.restore();}
  function drawRock(x,y){c.save();c.translate(x,y);c.fillStyle='#7d8980';c.beginPath();c.moveTo(-20,9);c.lineTo(-15,-7);c.lineTo(-3,-17);c.lineTo(13,-12);c.lineTo(21,3);c.lineTo(15,14);c.lineTo(-13,15);c.closePath();c.fill();c.strokeStyle='#abb3a5';c.lineWidth=2;c.stroke();c.restore();}
  function drawBush(x,y){c.fillStyle='#315d3c';c.beginPath();c.arc(x-8,y+1,12,0,6.28);c.arc(x+5,y-4,13,0,6.28);c.arc(x+12,y+5,9,0,6.28);c.fill();for(let i=0;i<5;i++){const a=i*1.26;c.fillStyle='#c94f58';c.beginPath();c.arc(x+Math.cos(a)*9,y+Math.sin(a)*7,3.3,0,6.28);c.fill();}}
  function drawResource(r,p){if(r.type==='tree')drawTree(p.x,p.y,r.phase);else if(r.type==='rock')drawRock(p.x,p.y);else if(r.type==='bush')drawBush(p.x,p.y);else{c.strokeStyle='#bad080';c.lineWidth=3;c.beginPath();c.moveTo(p.x-7,p.y+8);c.lineTo(p.x-4,p.y-7);c.lineTo(p.x,p.y+3);c.lineTo(p.x+5,p.y-11);c.lineTo(p.x+7,p.y+8);c.stroke();c.fillStyle='#e6c2b2';c.beginPath();c.arc(p.x+5,p.y-12,3,0,6.28);c.fill();}if(r.flash>0){c.strokeStyle=`rgba(255,240,186,${r.flash*4})`;c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,25,0,6.28);c.stroke();}}
  function drawStructure(s,p,st){
    c.save();c.translate(p.x,p.y);if(s.type==='Campfire'){c.fillStyle='#594335';c.beginPath();c.ellipse(0,9,24,11,0,0,6.28);c.fill();c.strokeStyle='#885a35';c.lineWidth=6;c.beginPath();c.moveTo(-13,6);c.lineTo(12,-5);c.moveTo(-11,-5);c.lineTo(13,7);c.stroke();const pulse=.78+Math.sin(st.elapsed*8)*.14;c.fillStyle='#ff8b35';c.beginPath();c.moveTo(0,-28*pulse);c.quadraticCurveTo(20,-10,7,2);c.quadraticCurveTo(-3,15,-9,3);c.quadraticCurveTo(-15,-5,0,-28*pulse);c.fill();c.fillStyle='#ffd66b';c.beginPath();c.ellipse(0,1,5,10*pulse,0,0,6.28);c.fill();}else if(s.type==='Wooden Wall'){c.fillStyle='#765238';c.fillRect(-18,-16,36,32);c.strokeStyle='#ae8052';c.lineWidth=3;for(let i=-10;i<=10;i+=10){c.beginPath();c.moveTo(i,-14);c.lineTo(i,14);c.stroke();}}else if(s.type==='Lean-to'){c.fillStyle='#7c5736';c.beginPath();c.moveTo(-24,15);c.lineTo(0,-18);c.lineTo(25,15);c.closePath();c.fill();c.fillStyle='#b48d5d';c.beginPath();c.moveTo(-19,12);c.lineTo(0,-11);c.lineTo(18,12);c.closePath();c.fill();c.fillStyle='#252d23';c.fillRect(-4,4,9,11);}else{c.fillStyle='#8b673d';c.fillRect(-4,-4,8,20);c.fillStyle='#ffb34e';c.beginPath();c.moveTo(0,-21);c.quadraticCurveTo(14,-4,0,-1);c.quadraticCurveTo(-12,-7,0,-21);c.fill();}c.restore();
  }
  function drawPlayer(p,st){const pos=worldToScreen(p.x,p.y);c.save();c.translate(pos.x,pos.y+Math.sin(st.elapsed*8)*1.2);if(p.hitFlash>0)c.globalAlpha=.55;
    c.fillStyle='rgba(25,40,28,.3)';c.beginPath();c.ellipse(0,13,14,6,0,0,6.28);c.fill();c.fillStyle='#344a35';c.beginPath();c.roundRect(-10,-4,20,22,7);c.fill();c.fillStyle='#d6b88b';c.beginPath();c.arc(0,-12,9,0,6.28);c.fill();c.fillStyle='#4a3728';c.beginPath();c.arc(0,-15,9,Math.PI,6.1);c.fill();c.fillStyle='#efe0b8';c.fillRect(-9,0,18,6);if(p.attack>0){c.strokeStyle='#ebe3cf';c.lineWidth=4;c.beginPath();c.arc(0,0,31,-1.2,1.6);c.stroke();}c.restore();
  }
  function drawWolf(w){const p=worldToScreen(w.x,w.y);c.save();c.translate(p.x,p.y);c.fillStyle=w.flash>0?'#edc3ad':'#655d52';c.beginPath();c.ellipse(0,0,20,12,0,0,6.28);c.fill();c.beginPath();c.moveTo(13,-5);c.lineTo(25,-13);c.lineTo(24,1);c.closePath();c.fill();c.fillStyle='#8a7460';c.beginPath();c.moveTo(16,-12);c.lineTo(19,-23);c.lineTo(24,-13);c.fill();c.fillStyle='#f0ae56';c.beginPath();c.arc(20,-5,2.3,0,6.28);c.fill();c.strokeStyle='#433b34';c.lineWidth=3;c.beginPath();c.moveTo(-11,8);c.lineTo(-13,16);c.moveTo(7,8);c.lineTo(9,16);c.stroke();c.restore();}
  function drawStars(st){if(!worldNight(st))return;for(const s of st.stars){const p=worldToScreen(s.x,s.y);if(p.x<0||p.x>1280||p.y<0||p.y>720)continue;c.globalAlpha=s.a*(.7+.3*Math.sin(st.elapsed*1.8+s.twinkle));c.fillStyle='#f2e3bd';c.beginPath();c.arc(p.x,p.y,s.r,0,6.28);c.fill();}c.globalAlpha=1;}
  function worldNight(st){return st.time>=105||st.time<20;}
  function drawScene(st){
    drawGround(st);drawStars(st);
    for(const r of st.resources){if(!r.active)continue;const p=worldToScreen(r.x,r.y);if(p.x<-60||p.x>1340||p.y<-50||p.y>770)continue;drawResource(r,p);}
    for(const s of st.structures){const p=worldToScreen(s.x,s.y);drawStructure(s,p,st);}
    for(const q of st.particles){const p=worldToScreen(q.x,q.y);c.globalAlpha=Math.max(0,q.life);c.fillStyle=q.color;c.beginPath();c.arc(p.x,p.y,q.size,0,6.28);c.fill();}c.globalAlpha=1;
    for(const w of st.wolves)drawWolf(w);drawPlayer(st.player,st);
    // Dusk veil with radial pools around the survivor and every campfire.
    const dusk=st.time<20?1-(st.time/20):st.time>95?Math.min(1,(st.time-95)/20):0;
    if(dusk>0){c.save();c.fillStyle=`rgba(8,15,37,${.77*dusk})`;c.fillRect(0,0,1280,720);c.globalCompositeOperation='destination-out';let pp=worldToScreen(st.player.x,st.player.y);let gr=c.createRadialGradient(pp.x,pp.y,28,pp.x,pp.y,st.inventory.torch>0?220:145);gr.addColorStop(0,`rgba(0,0,0,${.95*dusk})`);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.beginPath();c.arc(pp.x,pp.y,235,0,6.28);c.fill();for(const s of st.structures)if(s.type==='Campfire'){const fp=worldToScreen(s.x,s.y),fg=c.createRadialGradient(fp.x,fp.y,20,fp.x,fp.y,225);fg.addColorStop(0,`rgba(0,0,0,${.95*dusk})`);fg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=fg;c.beginPath();c.arc(fp.x,fp.y,230,0,6.28);c.fill();}c.restore();}
    const phase=st.time/150; c.save();c.fillStyle=st.time>100||st.time<20?'#d8e5eb':'#f3c66f';c.beginPath();c.arc(640,24,10,0,6.28);c.fill();c.restore();
  }
  function bar(x,y,w,value,color,label){rr(x,y,w,9,5,'rgba(255,255,255,.18)');rr(x,y,w*Math.max(0,value)/100,9,5,color);text(label,x,y-9,12,COLORS.muted,'left',700);}
  function drawHud(st,building){
    rr(20,18,252,98,16,'rgba(17,34,27,.78)','rgba(239,222,181,.16)');bar(38,54,210,st.player.health,'#d86855','HEALTH');bar(38,91,210,st.player.hunger,'#e0b958','HUNGER');
    rr(505,17,270,62,18,'rgba(17,34,27,.77)','rgba(239,222,181,.18)');const night=worldNight(st);text(`DAY ${st.day}`,640,35,17,COLORS.gold,'center',800);const hours=Math.floor((st.time/150)*24)%24,mins=Math.floor(((st.time/150)*24%1)*60);text(`${night?'MOON':'SUN'}  ${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}  ${night?'NIGHT':'DAYLIGHT'}`,640,59,15,COLORS.paper,'center',650);
    if(st.warning>0||st.wolves.length){rr(894,20,352,40,13,'rgba(73,34,30,.86)');text('⚠  WOLVES APPROACH',1070,40,16,'#ffc985','center',800);}
    const bw=76,gap=8,total=ITEMS.length*bw+(ITEMS.length-1)*gap,left=(1280-total)/2;for(let i=0;i<ITEMS.length;i++){const x=left+i*(bw+gap),sel=st.selected===i;rr(x,616,bw,79,12,sel?'rgba(230,181,91,.92)':'rgba(16,30,25,.84)',sel?'#ffe2a1':'rgba(230,220,191,.2)');text(String(i+1),x+8,629,11,sel?'#48361f':'#aeb9a3','left',700);text(ICON[ITEMS[i]],x+bw/2,651,24,PALETTE[i],'center',700);text(String(st.inventory[ITEMS[i]]),x+bw-9,680,14,COLORS.paper,'right',700);}
    const objective=st.day===1&&st.inventory.wood<5?`Day 1: gather ${Math.max(0,5-st.inventory.wood)} wood, then build a campfire before nightfall`:st.structures.some(s=>s.type==='Campfire')?'Keep the fire lit. Gather, cook, and survive until dawn.':'Build a fire and prepare for the dark.';
    text(objective,640,594,14,'#f2e5c4','center',650);text('WASD move · SHIFT sprint · E gather/build · SPACE hatchet · B build · 1–6 slots · C cook · ESC pause · M mute',640,707,11,'rgba(241,231,207,.78)','center',500);
    if(st.toastTime>0){rr(448,99,384,40,14,'rgba(18,28,22,.86)');text(st.toast,640,119,15,COLORS.gold,'center',700);}
    if(st.screen==='build'){drawBuild(st,building);}
  }
  function drawBuild(st,building){rr(391,161,498,394,20,'rgba(12,24,20,.96)','rgba(245,218,162,.38)');text('MAKE A PLACE TO REST',640,199,14,'#dab97a','center',800);text(building.selected,640,239,31,COLORS.paper,'center',800);const cost=COSTS[building.selected];text('Cost: '+Object.entries(cost).map(([k,v])=>`${v} ${k}`).join('  ·  '),640,276,17,'#d1ceb7','center',600);for(let i=0;i<BUILDINGS.length;i++){const name=BUILDINGS[i],yy=321+i*45,sel=st.buildIndex===i,have=Object.entries(COSTS[name]).every(([k,v])=>st.inventory[k]>=v);rr(439,yy-15,402,34,9,sel?'rgba(220,177,96,.28)':'rgba(255,255,255,.035)');text(`${i+1}  ${name}`,461,yy,15,sel?COLORS.gold:COLORS.paper,'left',700);text(Object.entries(COSTS[name]).map(([k,v])=>`${v} ${k}`).join(' + '),820,yy,13,have?'#a9c68d':'#d88169','right',550);}text('A / D choose     E place     B close',640,523,14,COLORS.muted,'center',550);}
  function drawPanel(title,lines,action){c.fillStyle='rgba(7,17,17,.72)';c.fillRect(0,0,1280,720);rr(310,111,660,496,26,COLORS.panel,'rgba(234,204,148,.3)');text('EMBERWOOD ISLE',640,166,36,COLORS.gold,'center',900);text(title,640,216,26,COLORS.paper,'center',800);for(let i=0;i<lines.length;i++)text(lines[i],640,274+i*29,16,COLORS.muted,'center',500);rr(480,475,320,58,17,'#d19b52','#f1d293');text(action,640,504,19,'#2b2e20','center',800);text('A WILDERNESS SURVIVAL TALE',640,565,11,'#899386','center',700);}
  function draw(st,building){
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#102d32';c.fillRect(0,0,canvas.width,canvas.height);c.setTransform(sx,0,0,sy,0,0);
    const p=st.player;view.x=Math.max(640,Math.min(WORLD.width-640,p.x));view.y=Math.max(360,Math.min(WORLD.height-360,p.y));
    c.save();if(st.shake>0)c.translate((Math.random()-.5)*st.shake,(Math.random()-.5)*st.shake);drawScene(st);if(st.screen==='play'||st.screen==='build')drawHud(st,building);if(st.screen==='title')drawPanel('A survivor washes ashore. A long night is coming.',['Gather from the island, build a warm fire, and endure.','Keep your belly full. Wolves wake when the light fades.','WASD / arrows move · E gather · Space swing · B build'],'CLICK OR PRESS ENTER TO BEGIN');else if(st.screen==='paused')drawPanel('The island waits in silence.',['Your fire still burns. The shadows will return.','Press ESC or ENTER to continue.','M toggles the island’s quiet soundscape.'],'RESUME');else if(st.screen==='over')drawPanel('Lost to '+(st.cause||'the island'),[`You survived ${st.day} ${st.day===1?'day':'days'}.`,`The forest keeps your story.`,'Click or press Enter to try again.'],'RETURN TO THE SHORE');c.restore();
  }
  resize();window.addEventListener('resize',resize);return {draw,worldToScreen};
}
