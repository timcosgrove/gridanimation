import Utils from 'js/lib/utils';
import kitty from 'images/kitty.jpg';
import pinktile from 'images/pinktile.jpg';
import pinktileInvert from 'images/pinktile_invert.jpg';

// Two kinds of pattern live here:
// - Direct patterns are functions called with `this` as a Shape. They animate
//   the pane itself. Pass them straight to shape.activatePattern().
// - Step lists are arrays for Shape.setPattern(), which animates a temporary
//   copy of the pane. Seq passes them through setPattern() for you.

// A random int in [0, n).
const randomUpTo = (n) => Math.floor(Math.random() * n);

// Direct pattern: show a random colour near centreHue, fade it to black, and
// repeat forever with new colours.
function colourCycle(centreHue) {
  return function colourCyclePattern() {
    const shape = this;
    // Time to fade from color to black.
    const transitionMS = randomUpTo(2000) + 2000;
    // time before repeating the next cycle.
    const cycleMS = transitionMS + randomUpTo(1000);

    // randomish HSL values.
    const hue = Math.floor(Math.random() * 40 - 20 + centreHue);
    const saturation = randomUpTo(90) + 10;
    const lightness = randomUpTo(90) + 10;
    shape
      .resetPane()
      .opacity(1)
      .fill(Utils.hslValsToHex(hue, saturation, lightness))
      .animate(transitionMS)
      .fill('#000000');
    shape.timeout = setTimeout(() => {
      shape.activePattern.call(shape);
    }, cycleMS);
  };
}

// Step list: fade in from a washed-out version of the colour, then fade out
// while shrinking to half size.
function flashAndShrink({ hue, saturation, lightness }) {
  return [
    {
      methods: [
        ['opacity', [0]],
        ['fill', [Utils.hslValsToHex(hue, 10, lightness)]],
      ],
    },
    {
      animate: {
        duration: 300,
        ease: '>',
      },
      methods: [
        ['opacity', [1]],
        ['fill', [Utils.hslValsToHex(hue, saturation, lightness)]],
      ],
    },
    {
      animate: {
        duration: 1000,
        ease: '<',
      },
      methods: [
        ['opacity', [0]],
        ['scale', [0.5, 0.5]],
        ['fill', [Utils.hslValsToHex(hue, 10, lightness)]],
      ],
    },
  ];
}

// Step list: show an image fill, then fade it out over a second.
function imageFade(image) {
  return [
    {
      methods: [
        ['opacity', [1]],
        ['fill', [image]],
      ],
    },
    {
      animate: {
        duration: 1000,
        ease: '<',
      },
      methods: [['opacity', [0]]],
    },
  ];
}

const Patterns = {};

// Direct patterns.
Patterns.basic = colourCycle(180);
Patterns.basicRed = colourCycle(0);

// Swing between two random colours forever.
Patterns.throb = function throb() {
  const shape = this;
  // Time to fade to the first colour.
  const transitionMS = randomUpTo(5000) + 1000;
  // Time to fade to the second colour.
  const transitionMS2 = randomUpTo(5000) + 1000;
  // randomish HSL values.
  const hue = Math.floor(Math.random() * 40 - 20 + randomUpTo(360));
  const saturation = randomUpTo(90) + 10;
  const lightness = randomUpTo(90) + 10;
  const hue2 = Math.floor(Math.random() * 40 - 20 + randomUpTo(360));
  const saturation2 = randomUpTo(90) + 10;
  const lightness2 = randomUpTo(90) + 10;
  shape
    .resetPane()
    .opacity(1)
    .animate(transitionMS)
    .fill(Utils.hslValsToHex(hue, saturation, lightness))
    .animate(transitionMS2)
    .fill(Utils.hslValsToHex(hue2, saturation2, lightness2))
    // Swing back and forth between the two colours forever.
    .loop(Infinity, true);
};

// Step lists.
// Show red, then fade out over a second while shrinking to 70%.
Patterns.redFade = [
  {
    methods: [
      ['opacity', [1]],
      ['fill', [Utils.hslValsToHex(10, 100, 50)]],
    ],
  },
  {
    animate: {
      duration: 1000,
      ease: '<',
    },
    methods: [
      ['opacity', [0]],
      ['scale', [0.7, 0.7]],
    ],
  },
];

Patterns.blueFade = flashAndShrink({ hue: 197, saturation: 100, lightness: 50 });
Patterns.blueGreyFade = flashAndShrink({ hue: 197, saturation: 30, lightness: 30 });

Patterns.kittyFade = imageFade(kitty);
Patterns.pinktileFade = imageFade(pinktile);
Patterns.pinktileInvertFade = imageFade(pinktileInvert);

export default Patterns;
