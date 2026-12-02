import { SVG, Timeline, regex } from '@svgdotjs/svg.js';

// svg.js turns an image URL fill into a new <pattern> in <defs> on every call
// and never removes it. Build one pattern per image URL and reuse it.
const imagePatterns = {};
function resolveArg(element, methodName, arg) {
  if (methodName === 'fill' && typeof arg === 'string' && regex.isImage.test(arg)) {
    if (!imagePatterns[arg]) {
      // The image sizes itself, and this pattern, once it has loaded.
      imagePatterns[arg] = element
        .root()
        .defs()
        .pattern(0, 0, (pattern) => {
          pattern.image(arg);
        });
    }
    return imagePatterns[arg];
  }
  return arg;
}

// One pane of the window: its SVG path and the pattern it is showing.
export default class Shape {
  constructor(shapeId, activePattern) {
    this.shapeId = shapeId;
    this.shapePath = SVG(document.getElementById(shapeId));
    this.activePattern = activePattern;
  }

  activate() {
    if (typeof this.activePattern === 'function') {
      this.activePattern.call(this);
    }
  }

  // Stop every animation running on the pane itself and return it, ready for a
  // fresh animation. Stopping alone isn't enough: the next animate() call would
  // resume the old timeline, including throb's endless loop, so swap in a new one.
  resetPane() {
    this.shapePath.timeline().stop();
    this.shapePath.timeline(new Timeline());
    return this.shapePath;
  }

  // Pattern functions from setPattern() animate a temporary clone, but direct
  // patterns (basic, basicRed, throb) animate the pane itself. Stop and hide the
  // pane before switching so a direct pattern doesn't keep running underneath.
  activatePattern(pattern) {
    if (this.timeout) {
      window.clearTimeout(this.timeout);
      this.timeout = null;
    }
    this.resetPane().opacity(0);
    if (this.staticClone) {
      this.staticClone.remove();
      this.staticClone = null;
    }
    this.activePattern = pattern;
    this.activate();
  }

  // Turns a list of steps (see below) into a pattern function that animates a
  // temporary copy of the pane, placed just above it.
  //
  // options is an array of objects of the form
  // [
  //   {
  //     // animate object is optional
  //     animate: {
  //       duration: 1000, // ms
  //       ease: '<>',
  //       delay: 0, // ms
  //     },
  //     methods: [
  //       [methodName, [arg1, arg2]],
  //       ['fill', [fillColor]],
  //     ],
  //   },
  //   {
  //     animate: {
  //       ... etc.
  //     },
  //   },
  // ]
  setPattern(options) {
    return function thisPattern() {
      // svg.js 3's clone() doesn't add the copy to the page, so place it right
      // after the pane, as svg.js 2 did.
      const shapePath = this.shapePath.clone().insertAfter(this.shapePath);
      let lastRunner = null;
      // Normalize shape
      shapePath.opacity(0).fill('#000000').stroke({ color: '#000000', width: 2 });
      options.forEach((step) => {
        let target = shapePath;
        if (step.animate) {
          // Each animate() is queued after the previous one. Easing is set
          // separately in svg.js 3.
          const { ease, ...timing } = step.animate;
          target = shapePath.animate(timing);
          if (ease) {
            target.ease(ease);
          }
          lastRunner = target;
        }
        step.methods.forEach(([methodName, methodArgs]) => {
          if (typeof target[methodName] !== 'function') {
            throw new Error(`Unknown pattern method "${methodName}"`);
          }
          target[methodName](...methodArgs.map((arg) => resolveArg(shapePath, methodName, arg)));
        });
      });
      if (lastRunner) {
        // Remove the clone once the last queued animation has finished.
        lastRunner.after(() => shapePath.remove());
      } else {
        // Nothing animates, so keep the clone until the pane gets a new pattern.
        this.staticClone = shapePath;
      }
    };
  }
}
