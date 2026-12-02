import { afterEach, describe, expect, it, vi } from 'vitest';
import Utils from 'js/lib/utils';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Utils.hslValsToHex', () => {
  it('converts HSL values to a hex colour', () => {
    expect(Utils.hslValsToHex(120, 100, 50)).toBe('#00ff00');
    expect(Utils.hslValsToHex(240, 100, 25)).toBe('#000080');
    expect(Utils.hslValsToHex(0, 0, 0)).toBe('#000000');
  });

  it('defaults to full-saturation, mid-lightness red', () => {
    expect(Utils.hslValsToHex()).toBe('#ff0000');
  });
});

describe('Utils.getRandomInt', () => {
  it('includes both ends of the range', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.9999);
    expect(Utils.getRandomInt(3, 7)).toBe(3);
    expect(Utils.getRandomInt(3, 7)).toBe(7);
  });

  it('always returns an integer within the range', () => {
    for (let i = 0; i < 1000; i += 1) {
      const n = Utils.getRandomInt(1, 13);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(13);
    }
  });
});
