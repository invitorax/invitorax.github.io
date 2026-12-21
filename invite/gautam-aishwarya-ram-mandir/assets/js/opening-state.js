'use strict';

const reducedMotion = new EventTarget();
let motionPaused = false;

Object.defineProperty(reducedMotion, 'matches', {
  get: () => motionPaused
});

function setMotionPaused(paused) {
  if (paused === motionPaused) return;
  motionPaused = paused;
  document.documentElement.classList.toggle('motion-enabled', !paused);
  reducedMotion.dispatchEvent(new Event('change'));
}

document.documentElement.classList.add('has-js', 'motion-enabled');
