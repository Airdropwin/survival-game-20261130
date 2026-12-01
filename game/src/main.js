import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createGathering } from './gather.js';
import { createBuilding } from './build.js';
import { createAudio } from './audio.js';
export const SCREEN={TITLE:'title',PLAY:'play',BUILD:'build',PAUSED:'paused',OVER:'over'};
const canvas=document.getElementById('game');
const params=new URLSearchParams(location.search);
const seed=Number(params.get('seed')||1);
const world=createWorld(createRandom(seed));
const input=createInput(canvas);
const renderer=createRenderer(canvas);
const gather=createGathering(world);
const build=createBuilding(world);
const audio=createAudio();
const stage=params.get('shot');
let last=performance.now(),accumulator=0,nightBefore=false;

function eatSelected(){const item=['wood','stone','berries','fiber','torch','meat'][world.state.selected],inv=world.state.inventory,p=world.state.player;if(item==='berries'&&inv.berries>0){inv.berries--;p.hunger=Math.min(100,p.hunger+24);p.health=Math.min(100,p.health+5);world.addToast('Sweet berries restore you');audio.sound('eat');}else if(item==='meat'&&inv.meat>0){inv.meat--;p.hunger=Math.min(100,p.hunger+15);world.addToast('Raw meat eaten');audio.sound('eat');}}
function cook(){const p=world.state.player,fire=world.closestStructure('Campfire',p.x,p.y,100),inv=world.state.inventory;if(fire&&inv.meat>0){inv.meat--;p.hunger=Math.min(100,p.hunger+35);p.health=Math.min(100,p.health+5);world.addToast('Hot roast: +35 hunger, +5 health');audio.sound('eat');}else world.addToast('Stand by a lit fire with meat to cook');}
function buildAtPlayer(){const p=world.state.player;build.confirm(p.x+34,p.y+18);}
function handleInput(){
  const s=world.state;
  if(input.take('KeyM')){audio.setMuted(!audio.muted);s.muted=audio.muted;world.addToast(audio.muted?'Sound muted':'Sound on');}
  if(input.take('Escape')){if(s.screen===SCREEN.PLAY)s.screen=SCREEN.PAUSED;else if(s.screen===SCREEN.PAUSED)s.screen=SCREEN.PLAY;else if(s.screen===SCREEN.BUILD)s.screen=SCREEN.PLAY;}
  if(s.screen===SCREEN.TITLE||s.screen===SCREEN.OVER){if(input.take('Enter')||input.take('Space')||input.consumeClick()){world.reset();audio.sound('dawn');}return;}
  if(s.screen===SCREEN.PAUSED){if(input.take('Enter')||input.consumeClick())s.screen=SCREEN.PLAY;return;}
  if(input.take('KeyB')){s.screen=s.screen===SCREEN.BUILD?SCREEN.PLAY:SCREEN.BUILD;}
  if(s.screen===SCREEN.BUILD){if(input.take('KeyA')||input.take('ArrowLeft'))build.next(-1);if(input.take('KeyD')||input.take('ArrowRight'))build.next(1);if(input.take('Digit1'))s.buildIndex=0;if(input.take('Digit2'))s.buildIndex=1;if(input.take('Digit3'))s.buildIndex=2;if(input.take('Digit4'))s.buildIndex=3;if(input.take('KeyE'))buildAtPlayer();if(input.consumeClick()){const ptr=input.pointer,p=world.state.player;build.confirm(p.x+ptr.x-640,p.y+ptr.y-360);}}
  if(s.screen===SCREEN.PLAY){
    if(input.take('KeyE')){const r=world.nearestResource(world.state.player.x,world.state.player.y,85);if(r){world.gather(r);audio.sound('chop');}else gather.interact();}
    if(input.take('Space')){world.attackWolves();audio.sound('chop');}
    if(input.take('Enter'))eatSelected();
    if(input.take('KeyC'))cook();
    for(let i=0;i<6;i++)if(input.take(`Digit${i+1}`))s.selected=i;
    if(input.consumeClick()){const p=world.state.player,ptr=input.pointer,wx=p.x+(ptr.x-640),wy=p.y+(ptr.y-360);if(ptr.y>608){const left=(1280-(6*76+5*8))/2;s.selected=Math.max(0,Math.min(5,Math.floor((ptr.x-left)/84)));eatSelected();}else gather.clickAt(wx,wy);}
  }
  if(s.screen!==SCREEN.PLAY&&s.screen!==SCREEN.BUILD)input.clear();
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;handleInput();if(world.state.screen===SCREEN.PLAY){world.step(dt,input);const n=world.isNight();if(n!==nightBefore){audio.sound(n?'wolf':'dawn');nightBefore=n;}if(world.state.player.attack>0&&Math.random()<dt*3)audio.sound('chop');}renderer.draw(world.state,build);}
if(stage){const {stageShot}=await import('./shots.js');stageShot(stage,world);renderer.draw(world.state,build);requestAnimationFrame(()=>{renderer.draw(world.state,build);window.__shotReady=true;});}
else{world.load();world.state.screen=SCREEN.TITLE;requestAnimationFrame(frame);}
window.__emberwood={world,renderer,build,gather};
