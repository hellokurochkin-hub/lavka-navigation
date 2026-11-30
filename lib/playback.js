// Extracted from the original prototype: one clock, exact pause, explicit replay.
export function createPlayback({duration, render, onStatus = () => {}, clock = {
  now: () => performance.now(),
  request: callback => requestAnimationFrame(callback),
  cancel: id => cancelAnimationFrame(id),
}}) {
  if (!Number.isFinite(duration) || duration <= 0) throw new RangeError('duration must be positive');
  let time = 0, last = 0, frame = null, status = 'paused', disposed = false;
  const publish = next => { status = next; onStatus(status); };
  function sample(now) {
    time = Math.min(duration, time + Math.max(0, now - last));
    last = now;
    render(time);
  }
  function tick(now) {
    frame = null;
    if (disposed || status !== 'running') return;
    sample(now);
    if (time === duration) publish('finished');
    else frame = clock.request(tick);
  }
  const controller = {
    get time() { return time; },
    get status() { return status; },
    play() {
      if (disposed || status === 'running' || status === 'finished') return;
      last = clock.now();
      publish('running');
      frame = clock.request(tick);
    },
    pause() {
      if (disposed || status !== 'running') return;
      if (frame !== null) clock.cancel(frame);
      frame = null;
      sample(clock.now());
      publish(time === duration ? 'finished' : 'paused');
    },
    restart() {
      if (disposed) return;
      if (frame !== null) clock.cancel(frame);
      frame = null; time = 0;
      render(0);
      publish('paused');
      controller.play();
    },
    dispose() {
      if (frame !== null) clock.cancel(frame);
      frame = null; disposed = true;
      publish('paused');
    },
  };
  render(0);
  return controller;
}
