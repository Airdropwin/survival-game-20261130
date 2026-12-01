export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const pointer = { x: 0, y: 0, down: false, clicked: false };
  window.addEventListener('keydown', e => {
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Escape'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); pointer.x = (e.clientX-r.left)*canvas.width/r.width; pointer.y = (e.clientY-r.top)*canvas.height/r.height; });
  canvas.addEventListener('pointerdown', e => { canvas.focus(); pointer.down = true; pointer.clicked = true; });
  window.addEventListener('pointerup', () => pointer.down = false);
  return {
    held: code => keys.has(code),
    take: code => { const has = pressed.has(code); pressed.delete(code); return has; },
    direction: () => ({ x: (keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0), y: (keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0) }),
    pointer, consumeClick: () => { const v = pointer.clicked; pointer.clicked = false; return v; }, clear: () => pressed.clear()
  };
}
