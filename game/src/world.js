import { WORLD, RESOURCE, DAY_LENGTH } from './config.js';

function distance(a, b) { return Math.hypot(a.x-b.x, a.y-b.y); }
function islandRadius(x, y) { const dx=(x-WORLD.width/2)/(WORLD.width*.47), dy=(y-WORLD.height/2)/(WORLD.height*.47); return Math.sqrt(dx*dx+dy*dy); }

export function createWorld(random) {
  const resources = [];
  let id = 0;
  for (let y=90; y<WORLD.height-70; y+=54) for (let x=85; x<WORLD.width-70; x+=58) {
    const px=x+(random()-.5)*45, py=y+(random()-.5)*44, edge=islandRadius(px,py);
    if (edge > .83 || random() > .43) continue;
    const roll=random();
    const type=roll<.34?'tree':roll<.52?'rock':roll<.72?'bush':'grass';
    resources.push({ id:id++, type, x:px, y:py, active:true, hits:RESOURCE[type].hits, respawn:0, phase:random()*6.28, flash:0 });
  }
  const state = {
    player:{ x:WORLD.width/2, y:WORLD.height/2, vx:0, vy:0, health:100, hunger:100, hitFlash:0, attack:0, invuln:0, foot:0 },
    resources, structures:[], wolves:[], particles:[], inventory:{wood:0,stone:0,berries:0,fiber:0,torch:0,meat:0},
    day:1, time:25, elapsed:0, screen:'title', selected:0, buildIndex:0, muted:false, warning:0, toast:'', toastTime:0, cause:'', shake:0, stars:[], seed:1, campfireWarmth:0, saved:false,
  };
  for(let i=0;i<100;i++) state.stars.push({x:random()*WORLD.width,y:random()*WORLD.height,r:.5+random()*1.7,a:.35+random()*.65,twinkle:random()*6.28});
  state.resources=resources;
  function reset() {
    state.player.x=WORLD.width/2;state.player.y=WORLD.height/2;state.player.health=100;state.player.hunger=100;state.player.vx=state.player.vy=0;
    state.inventory={wood:0,stone:0,berries:0,fiber:0,torch:0,meat:0};state.structures=[];state.wolves=[];state.day=1;state.time=25;state.elapsed=0;state.screen='play';state.cause='';state.warning=0;state.saved=false;
    for(const r of resources){r.active=true;r.hits=RESOURCE[r.type].hits;r.respawn=0;r.flash=0;}
  }
  function isNight() { return state.time>=105 || state.time<20; }
  function lightAt(x,y) { for(const s of state.structures) if(s.type==='Campfire'&&Math.hypot(x-s.x,y-s.y)<205)return true; return false; }
  function nearestResource(x,y,limit=105) { let best=null,d=limit;for(const r of resources){if(!r.active)continue;const n=Math.hypot(r.x-x,r.y-y);if(n<d){d=n;best=r;}}return best; }
  function addToast(message) {state.toast=message;state.toastTime=2.3;}
  function spawnParticles(x,y,color,count=8) { for(let i=0;i<count;i++){const a=random()*Math.PI*2,s=25+random()*95;state.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,life:.35+random()*.65,max:1,color,size:2+random()*4});}}
  function gather(resource) {
    if(!resource||!resource.active)return false;
    resource.flash=.22;
    if(resource.type==='bush'||resource.type==='grass') resource.hits=0; else resource.hits--;
    if(resource.hits>0){addToast(resource.type==='tree'?'Wood chips fly':'Stone chips fly');spawnParticles(resource.x,resource.y,resource.type==='tree'?'#d9a45b':'#aab3a6',5);return true;}
    const item={tree:'wood',rock:'stone',bush:'berries',grass:'fiber'}[resource.type];
    const count=resource.type==='bush'?2:resource.type==='grass'?2:1;state.inventory[item]+=count;resource.active=false;resource.respawn=75+random()*90;resource.hits=RESOURCE[resource.type].hits;
    addToast(`+${count} ${item}`);spawnParticles(resource.x,resource.y,resource.type==='bush'?'#cf5f58':'#d6b46e',10);return true;
  }
  function closestStructure(type,x,y,range=75){let best=null,d=range;for(const s of state.structures)if(!type||s.type===type){const n=Math.hypot(s.x-x,s.y-y);if(n<d){d=n;best=s;}}return best;}
  function hasCost(cost) { return Object.entries(cost).every(([k,v])=>state.inventory[k]>=v); }
  function pay(cost) { for(const [k,v] of Object.entries(cost))state.inventory[k]-=v; }
  function placeStructure(type,x,y) {
    const costs={Campfire:{wood:5,stone:3},'Wooden Wall':{wood:4},Torch:{wood:2,fiber:1},'Lean-to':{wood:10,fiber:4}};const cost=costs[type];
    if(!hasCost(cost)){addToast('Not enough materials');return false;}
    if(Math.hypot(x-state.player.x,y-state.player.y)>130){addToast('Too far to build');return false;}
    if(state.structures.some(s=>Math.hypot(s.x-x,s.y-y)<45)){addToast('There is no room there');return false;}
    pay(cost);state.structures.push({type,x,y,lit:type==='Campfire',health:100});if(type==='Torch')state.inventory.torch++;addToast(`${type} built`);spawnParticles(x,y,type==='Campfire'?'#f59f45':'#bc9460',12);return true;
  }
  function attackWolves() {
    state.player.attack=.28;let hit=false;for(const w of state.wolves){const d=Math.hypot(w.x-state.player.x,w.y-state.player.y);if(d<94){w.health-=35;const dx=w.x-state.player.x,dy=w.y-state.player.y,n=Math.hypot(dx,dy)||1;w.vx+=dx/n*280;w.vy+=dy/n*280;w.flash=.2;hit=true;spawnParticles(w.x,w.y,'#ce6651',9);}}if(hit)addToast('Hatchet strike');
  }
  function spawnWolf() {
    const angle=random()*Math.PI*2,rx=Math.cos(angle),ry=Math.sin(angle);let x=state.player.x+rx*630,y=state.player.y+ry*630;
    x=Math.max(45,Math.min(WORLD.width-45,x));y=Math.max(45,Math.min(WORLD.height-45,y));
    state.wolves.push({x,y,vx:0,vy:0,health:60,bite:1.2,flash:0,phase:random()*7});
  }
  function save() { try { localStorage.setItem('emberwood-isle.save.v1',JSON.stringify({player:state.player,inventory:state.inventory,day:state.day,time:state.time,structures:state.structures}));state.saved=true; } catch {} }
  function load() { try { const value=JSON.parse(localStorage.getItem('emberwood-isle.save.v1')||'null');if(!value)return false;Object.assign(state.player,value.player||{});Object.assign(state.inventory,value.inventory||{});state.day=value.day||1;state.time=value.time||25;state.structures=Array.isArray(value.structures)?value.structures:[];state.screen='play';state.saved=true;return true;}catch{return false;} }
  function step(dt,input) {
    if(state.screen!=='play')return;
    const p=state.player, dir=input.direction(), mag=Math.hypot(dir.x,dir.y)||1, sprint=input.held('ShiftLeft')||input.held('ShiftRight');
    const speed=sprint?210:145;p.vx=(dir.x/mag)*speed;p.vy=(dir.y/mag)*speed;p.x=Math.max(42,Math.min(WORLD.width-42,p.x+p.vx*dt));p.y=Math.max(42,Math.min(WORLD.height-42,p.y+p.vy*dt));
    for(const s of state.structures)if(s.type==='Wooden Wall'&&Math.hypot(p.x-s.x,p.y-s.y)<27){p.x-=p.vx*dt;p.y-=p.vy*dt;}
    p.foot+=Math.hypot(p.vx,p.vy)*dt;if(Math.hypot(p.vx,p.vy)>10&&p.foot>34){p.foot=0;spawnParticles(p.x,p.y+12,'#c9bd86',2);}
    state.elapsed+=dt;state.time+=dt*150/DAY_LENGTH;if(state.time>=150){state.time-=150;state.day++;state.wolves=[];addToast(`Dawn breaks — day ${state.day}`);}
    const night=isNight();p.hunger=Math.max(0,p.hunger-dt*(.032+(sprint?.035:0)));if(p.hunger===0)p.health-=dt*1.25;else if(p.hunger>70)p.health=Math.min(100,p.health+dt*.32);
    if(p.invuln>0)p.invuln-=dt;if(p.attack>0)p.attack-=dt;if(p.hitFlash>0)p.hitFlash-=dt;if(state.shake>0)state.shake=Math.max(0,state.shake-dt*12);
    for(const r of resources){if(!r.active){r.respawn-=dt;if(r.respawn<=0&&state.day>1){r.active=true;r.hits=RESOURCE[r.type].hits;}}if(r.flash>0)r.flash-=dt;}
    if(state.toastTime>0)state.toastTime-=dt;if(state.warning>0)state.warning-=dt;
    if(night&&state.wolves.length<Math.min(1+Math.floor(state.day/2),6)&&state.elapsed%17<dt){spawnWolf();state.warning=4;addToast('Wolves approach...');}
    for(const w of state.wolves){
      w.flash=Math.max(0,w.flash-dt);w.bite-=dt;const dx=p.x-w.x,dy=p.y-w.y,d=Math.hypot(dx,dy)||1;
      if(!state.structures.some(s=>s.type==='Campfire'&&Math.hypot(w.x-s.x,w.y-s.y)<205)){w.vx+=(dx/d*54-w.vx*1.4)*dt;w.vy+=(dy/d*54-w.vy*1.4)*dt;}else{const fire=state.structures.find(s=>s.type==='Campfire'&&Math.hypot(w.x-s.x,w.y-s.y)<205);w.vx+=(w.x-fire.x)/d*90*dt;w.vy+=(w.y-fire.y)/d*90*dt;}
      w.x+=w.vx*dt;w.y+=w.vy*dt;
      for(const s of state.structures)if(s.type==='Wooden Wall'&&Math.hypot(w.x-s.x,w.y-s.y)<35){w.x-=w.vx*dt;w.y-=w.vy*dt;}
      if(d<34&&w.bite<=0&&p.invuln<=0){p.health-=12;p.invuln=.8;p.hitFlash=.2;state.shake=6;w.bite=1.5;spawnParticles(p.x,p.y,'#ee705d',9);addToast('The wolf bites!');}
    }
    for(let i=state.wolves.length-1;i>=0;i--){const w=state.wolves[i];if(w.health<=0){state.inventory.meat++;addToast('+1 meat');spawnParticles(w.x,w.y,'#a9493f',12);state.wolves.splice(i,1);}}
    for(const q of state.particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=75*dt;q.life-=dt;}state.particles=state.particles.filter(q=>q.life>0);
    const fire=closestStructure('Campfire',p.x,p.y,118);if(fire&&p.health<100)p.health=Math.min(100,p.health+dt*1.8);
    if(p.health<=0){p.health=0;state.cause=p.hunger===0?'wilderness and hunger':'a wolf attack';state.screen='over';save();}
    if(state.elapsed%4<dt)save();
  }
  return {state,reset,step,isNight,lightAt,nearestResource,gather,closestStructure,placeStructure,attackWolves,addToast,spawnParticles,hasCost,save,load};
}
