export function stageShot(name,world){
  const s=world.state;world.reset();s.player.x=1200;s.player.y=900;s.player.health=86;s.player.hunger=74;
  s.inventory={wood:7,stone:5,berries:4,fiber:3,torch:1,meat:1};
  if(name==='start'){s.screen='title';s.player.health=100;s.player.hunger=100;return;}
  if(name==='end'){s.day=3;s.cause='a wolf attack';s.screen='over';s.player.health=0;return;}
  if(name==='night'){s.time=120;s.day=2;s.screen='play';s.structures.push({type:'Campfire',x:1200,y:900,lit:true});s.wolves=[{x:1410,y:900,vx:0,vy:0,health:60,bite:2,flash:0},{x:1000,y:900,vx:0,vy:0,health:60,bite:2,flash:0}];return;}
  s.screen='play';s.time=53;s.day=1;const tree=s.resources.find(r=>r.type==='tree'&&r.active&&Math.hypot(r.x-1200,r.y-900)<280);if(tree){s.player.x=tree.x+33;s.player.y=tree.y+38;tree.hits=2;}else{s.player.x=1260;s.player.y=960;}
}
