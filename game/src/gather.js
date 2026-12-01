export function createGathering(world) {
  let target = null;
  function interact() {
    const p=world.state.player;
    if(world.state.screen==='build'){world.state.screen='play';return false;}
    const shelter=world.closestStructure('Lean-to',p.x,p.y,70);
    if(shelter&&world.isNight()){p.hunger=Math.max(0,p.hunger-20);p.health=Math.min(100,p.health+30);world.state.time=20;world.state.day++;world.state.wolves=[];world.state.screen='play';world.addToast('You slept through the night');return true;}
    target=world.nearestResource(p.x,p.y,90);
    if(target){world.gather(target);return true;}
    world.addToast('Nothing close enough to gather');return false;
  }
  function clickAt(x,y) {
    const p=world.state.player;let nearest=null,d=120;for(const r of world.state.resources){if(!r.active)continue;const n=Math.hypot(r.x-x,r.y-y);if(n<d){nearest=r;d=n;}}
    if(nearest&&Math.hypot(nearest.x-p.x,nearest.y-p.y)<150){target=nearest;world.gather(nearest);return true;}
    return false;
  }
  return {interact,clickAt,get target(){return target;}};
}
