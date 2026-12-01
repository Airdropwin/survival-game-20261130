import { COSTS } from './config.js';
export const BUILDINGS=['Campfire','Wooden Wall','Torch','Lean-to'];
export function createBuilding(world) {
  function next(delta=1){world.state.buildIndex=(world.state.buildIndex+delta+BUILDINGS.length)%BUILDINGS.length;}
  function confirm(x,y){const type=BUILDINGS[world.state.buildIndex];return world.placeStructure(type,x,y);}
  function costText(type){const c=COSTS[type];return Object.entries(c).map(([name,n])=>`${n} ${name}`).join(' + ');}
  return {next,confirm,costText,get selected(){return BUILDINGS[world.state.buildIndex];}};
}
