import Shapes from 'js/lib/shapes';
import Patterns from 'js/lib/patterns';
import Utils from 'js/lib/utils';
import Seq from 'js/lib/seq';

import 'css/style.css';

const gridSVG = require('images/grid.svg');

// This just poops the SVG onto the page.
function component() {
  const element = document.createElement('div');
  element.innerHTML = gridSVG;
  return element;
}
document.body.appendChild(component());

Shapes.initialize();

// Loading the page with ?test exposes the modules to automated tests and
// leaves the animation idle, so a test can start exactly what it checks.
if (new URLSearchParams(window.location.search).has('test')) {
  window.grid = { Shapes, Patterns, Seq, Utils };
} else {
  Seq.loop(() => {
    Seq.wave(Patterns.blueFade, undefined, Utils.getRandomInt(0, 1));
  });
  Seq.loop(() => {
    Seq.wave(Patterns.redFade, undefined, Utils.getRandomInt(0, 1));
  });
  Seq.loop(() => {
    Seq.wave(Patterns.blueGreyFade, undefined, Utils.getRandomInt(0, 1), 'troughLong');
  });
}
// Seq.loop(() => { Seq.all(Patterns.blueFade); });
// Seq.loop(() => { Seq.rowLine(Patterns.pinktileFade); });
// Direct patterns (basic, basicRed, throb) are functions, not step lists, so
// pass them straight to a shape rather than through Seq/setPattern:
// Shapes.shape7_4.activatePattern(Patterns.throb);
