// Reused from lavka-product-transition; its approved 520 ms / 28% screen transition.
export const SCREEN_MOTION = Object.freeze({duration:520, parallax:.28});
import {createPlayback} from './playback.js';
// One clock for both screens; a new destination starts at the currently rendered frame.
export function createTransition({duration=520, render, onStatus=()=>{}, clock, reduced=false}) {
  let progress=0, destination=0, player=null, status='idle', serial=0;
  const publish=next=>{status=next;onStatus(next, destination);};
  function to(value,{instant=false}={}) {
    if(value!==0&&value!==1)throw new RangeError('Destination must be 0 or 1');
    if(player?.status==='running')player.pause();
    const generation=++serial;
    player?.dispose();player=null;destination=value;
    const from=progress;
    if(instant||reduced||Math.abs(destination-from)<.0001){progress=destination;render(progress);publish('idle');return;}
    player=createPlayback({duration:duration*Math.abs(destination-from),clock,
      render(time){const fraction=time/(duration*Math.abs(destination-from));const eased=1-Math.pow(1-fraction,3);progress=from+(destination-from)*eased;render(progress);},
      onStatus(next){if(generation!==serial)return;if(next==='finished'){progress=destination;render(progress);publish('idle');}else publish(next);}
    });
    player.play();
  }
  render(0);
  return {
    to, get progress(){return progress;},get destination(){return destination;},get status(){return status;},
    pause(){if(status==='running')player.pause();},resume(){if(status==='paused')player.play();},
    setReduced(value){reduced=value;if(value&&status!=='idle')to(destination,{instant:true});},
    dispose(){++serial;player?.dispose();player=null;}
  };
}
