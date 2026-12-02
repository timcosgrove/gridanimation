import SVG from 'svg.js';

// Super basic class.
function Shape(shapeId, activePattern) {
  this.shapeId = shapeId;
  this.shapePath = SVG.get(this.shapeId);
  this.activePattern = activePattern;
}

Shape.prototype.activate = function activate() {
  if (typeof this.activePattern === 'function') {
    this.activePattern.call(this);
  }
};

// Pattern functions from setPattern() animate a temporary clone, but direct
// patterns (basic, basicRed, throb) animate the pane itself. Stop and hide the
// pane before switching so a direct pattern doesn't keep running underneath.
Shape.prototype.activatePattern = function activatePattern(pattern) {
  if (this.timeout) {
    window.clearTimeout(this.timeout);
    this.timeout = null;
  }
  this.shapePath.finish().opacity(0);
  if (this.staticClone) {
    this.staticClone.remove();
    this.staticClone = null;
  }
  this.activePattern = pattern;
  this.activate();
};

// svg.js turns an image URL fill into a new <pattern> in <defs> on every call
// and never removes it. Build one pattern per image URL and reuse it.
const imagePatterns = {};
function resolveArg(element, methodName, arg) {
  if (methodName === 'fill' && typeof arg === 'string' && SVG.regex.isImage.test(arg)) {
    if (!imagePatterns[arg]) {
      imagePatterns[arg] = element.doc().pattern(0, 0, function addImage() {
        this.image(arg, 0, 0);
      });
    }
    return imagePatterns[arg];
  }
  return arg;
}

// options is an array of objects of the form
// [
//   {
//    // animate object is optional
//     animate: {
//       duration: 1000ms,
//       ease: '<>',
//       delay: ''
//     },
//     methods: [
//        [methodName, [arg1, arg2]],
//          [fill, [fillColor]]
//     ]
//   },
//   {
//     animate: {
//       ... etc.
//     }
//   }
// ]
//
Shape.prototype.setPattern = function setPattern(options) {
  return function thisPattern() {
    const shapePath = this.shapePath.clone();
    let lastFX = null;
    // Normalize shape
    shapePath
      .finish()
      .opacity(0)
      .fill('#000000')
      .scale(1.0, 1.0)
      .stroke({ color: '#000000', width: 2 });
    options.forEach((step) => {
      let target = shapePath;
      if (step.animate) {
        target = shapePath.animate(step.animate);
        lastFX = target;
      }
      step.methods.forEach(([methodName, methodArgs]) => {
        if (typeof target[methodName] !== 'function') {
          throw new Error(`Unknown pattern method "${methodName}"`);
        }
        target[methodName](...methodArgs.map((arg) => resolveArg(shapePath, methodName, arg)));
      });
    });
    if (lastFX) {
      // Remove the clone once every queued animation has finished.
      lastFX.afterAll(function removeClone() {
        this.remove();
      });
    } else {
      // Nothing animates, so keep the clone until the pane gets a new pattern.
      this.staticClone = shapePath;
    }
  };
};

export default Shape;
