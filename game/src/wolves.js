export function countThreats(world){return world.state.wolves.length;}
export function nearestThreat(world){const p=world.state.player;let best=null,d=Infinity;for(const w of world.state.wolves){const n=Math.hypot(w.x-p.x,w.y-p.y);if(n<d){d=n;best=w;}}return best;}
