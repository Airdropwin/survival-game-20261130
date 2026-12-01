export function createAudio(){
  let ctx=null,muted=false,ambient=null,gain=null;
  function ready(){if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=muted?0:.2;gain.connect(ctx.destination);ambient=ctx.createOscillator();const pad=ctx.createGain();ambient.type='sine';ambient.frequency.value=110;pad.gain.value=.025;ambient.connect(pad);pad.connect(gain);ambient.start();}}
  function tone(freq,duration=.12,type='sine',volume=.16){if(muted)return;ready();const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);o.connect(g);g.connect(gain);o.start();o.stop(ctx.currentTime+duration);}
  function sound(name){if(muted)return;if(name==='chop'){tone(105,.08,'triangle',.22);setTimeout(()=>tone(62,.1,'sine',.1),45);}else if(name==='pickup')tone(640,.16,'sine',.12);else if(name==='eat'){tone(340,.1,'triangle',.13);setTimeout(()=>tone(520,.1,'sine',.1),80);}else if(name==='wolf'){tone(86,.55,'sawtooth',.07);}else if(name==='fire')tone(180,.22,'triangle',.04);else if(name==='dawn') {tone(440,.3,'sine');setTimeout(()=>tone(660,.4,'sine'),160);}}
  function setMuted(value){muted=value;if(gain)gain.gain.value=muted?0:.2;}
  return {sound,setMuted,get muted(){return muted;}};
}
