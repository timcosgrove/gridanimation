import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Seq from 'js/lib/seq';

// Every pane in the 13 × 8 window.
const ALL_PANES = new Set();
for (let col = 1; col <= 13; col += 1) {
  for (let row = 1; row <= 8; row += 1) {
    ALL_PANES.add(`shape${col}_${row}`);
  }
}

// Stand-in for the real shapes, which need the SVG in a browser. Records which
// pane was lit, in order, and at what (fake) time.
const lit = [];
vi.mock('js/lib/shapes', () => ({
  default: new Proxy(
    {},
    {
      get: (target, id) => ({
        setPattern: (pattern) => pattern,
        activatePattern: () => lit.push({ id, at: Date.now() }),
      }),
    },
  ),
}));

const WAVES = ['xWave', 'yWave', 'sideWaveLong', 'sideWaveShort', 'troughLong'];

// Lights a whole wave and returns its steps: the panes lit at each moment.
function runWave(waveChoice, { backward = false, speed = 50 } = {}) {
  Seq.wave([], speed, backward, waveChoice);
  vi.runAllTimers();
  const steps = new Map();
  lit.forEach(({ id, at }) => {
    if (!steps.has(at)) steps.set(at, []);
    steps.get(at).push(id);
  });
  return [...steps.values()];
}

beforeEach(() => {
  vi.stubGlobal('window', globalThis);
  vi.useFakeTimers();
  lit.length = 0;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Seq.wave', () => {
  it.each(WAVES)('%s only lights real panes, each once', (waveChoice) => {
    const steps = runWave(waveChoice);
    const ids = steps.flat();
    ids.forEach((id) => expect(ALL_PANES).toContain(id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(WAVES)('%s runs the same steps in reverse when backward', (waveChoice) => {
    const forward = runWave(waveChoice);
    lit.length = 0;
    const backward = runWave(waveChoice, { backward: true });
    expect(backward).toEqual([...forward].reverse());
  });

  it('waits the propagation speed between steps', () => {
    Seq.wave([], 80, false, 'xWave');
    const firstStep = lit.length;
    expect(firstStep).toBeGreaterThan(0);
    vi.advanceTimersByTime(79);
    expect(lit.length).toBe(firstStep);
    vi.advanceTimersByTime(1);
    expect(lit.length).toBeGreaterThan(firstStep);
  });

  it('falls back to sideWaveLong for an unknown wave name', () => {
    const unknown = runWave('noSuchWave');
    lit.length = 0;
    expect(unknown).toEqual(runWave('sideWaveLong'));
  });
});

describe('Seq.all', () => {
  it('lights every pane at once', () => {
    Seq.all([]);
    expect(new Set(lit.map(({ id }) => id))).toEqual(ALL_PANES);
    expect(lit).toHaveLength(ALL_PANES.size);
  });
});

describe('Seq.colLine and Seq.rowLine', () => {
  it('lights a column from top to bottom', () => {
    Seq.colLine([], 4, 'down');
    vi.runAllTimers();
    expect(lit.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((r) => `shape4_${r}`));
  });

  it('lights a row from right to left', () => {
    Seq.rowLine([], 2, 'right');
    vi.runAllTimers();
    const cols = Array.from({ length: 13 }, (_, i) => 13 - i);
    expect(lit.map(({ id }) => id)).toEqual(cols.map((c) => `shape${c}_2`));
  });
});
