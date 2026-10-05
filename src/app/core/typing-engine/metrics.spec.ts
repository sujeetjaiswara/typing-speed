import { calculateAccuracy, calculateConsistency, calculateWpm } from './metrics';

describe('metrics', () => {
  describe('calculateWpm', () => {
    it('divides chars by five per minute', () => {
      expect(calculateWpm(300, 60_000)).toBe(60);
      expect(calculateWpm(150, 30_000)).toBe(60);
    });

    it('returns 0 with no elapsed time or chars', () => {
      expect(calculateWpm(10, 0)).toBe(0);
      expect(calculateWpm(0, 1000)).toBe(0);
    });
  });

  describe('calculateAccuracy', () => {
    it('returns percentage of correct chars', () => {
      expect(calculateAccuracy(97, 100)).toBe(97);
    });

    it('returns 100 when nothing typed', () => {
      expect(calculateAccuracy(0, 0)).toBe(100);
    });
  });

  describe('calculateConsistency', () => {
    it('is 100 for perfectly steady samples', () => {
      expect(calculateConsistency([60, 60, 60])).toBe(100);
    });

    it('drops with variation', () => {
      expect(calculateConsistency([40, 80])).toBeCloseTo(100 - (20 / 60) * 100);
    });

    it('clamps to 0 and handles all-zero samples', () => {
      expect(calculateConsistency([0, 0])).toBe(0);
      expect(calculateConsistency([0, 100, 0, 0, 0, 0])).toBe(0);
    });

    it('is 100 with fewer than two samples', () => {
      expect(calculateConsistency([])).toBe(100);
    });
  });
});
