import { describe, it, expect } from 'vitest';
import {
  hexToHSL,
  hslToHex,
  calculateHarmony,
  getAllHarmonies,
  getContrastRatio,
  getBestGradientHarmony,
  type HarmonyType
} from '../colorHarmony';

describe('Color Harmony Algorithms', () => {
  describe('hexToHSL', () => {
    it('should convert red to HSL correctly', () => {
      const result = hexToHSL('#FF0000');
      expect(result.h).toBeCloseTo(0, 0);
      expect(result.s).toBeCloseTo(100, 0);
      expect(result.l).toBeCloseTo(50, 0);
    });

    it('should convert green to HSL correctly', () => {
      const result = hexToHSL('#00FF00');
      expect(result.h).toBeCloseTo(120, 0);
      expect(result.s).toBeCloseTo(100, 0);
      expect(result.l).toBeCloseTo(50, 0);
    });

    it('should convert blue to HSL correctly', () => {
      const result = hexToHSL('#0000FF');
      expect(result.h).toBeCloseTo(240, 0);
      expect(result.s).toBeCloseTo(100, 0);
      expect(result.l).toBeCloseTo(50, 0);
    });

    it('should convert white to HSL correctly', () => {
      const result = hexToHSL('#FFFFFF');
      expect(result.h).toBe(0);
      expect(result.s).toBe(0);
      expect(result.l).toBe(100);
    });

    it('should convert black to HSL correctly', () => {
      const result = hexToHSL('#000000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(0);
      expect(result.l).toBe(0);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to red correctly', () => {
      const result = hslToHex(0, 100, 50);
      expect(result).toBe('#FF0000');
    });

    it('should convert HSL to green correctly', () => {
      const result = hslToHex(120, 100, 50);
      expect(result).toBe('#00FF00');
    });

    it('should convert HSL to blue correctly', () => {
      const result = hslToHex(240, 100, 50);
      expect(result).toBe('#0000FF');
    });

    it('should handle hue wrapping', () => {
      const result = hslToHex(360, 100, 50);
      expect(result).toBe('#FF0000');
    });
  });

  describe('calculateHarmony', () => {
    const baseColor = '#FF0000'; // Red

    it('should calculate complementary colors correctly', () => {
      const result = calculateHarmony(baseColor, 'complementary');
      expect(result.type).toBe('complementary');
      expect(result.colors).toHaveLength(2);
      expect(result.colors[0]).toBe(baseColor);
      // Complementary of red should be cyan (~180°)
      expect(result.colors[1]).toMatch(/^#[0-9A-F]{6}$/);
    });

    it('should calculate analogous colors correctly', () => {
      const result = calculateHarmony(baseColor, 'analogous');
      expect(result.type).toBe('analogous');
      expect(result.colors).toHaveLength(3);
      expect(result.colors[0]).toBe(baseColor);
    });

    it('should calculate triadic colors correctly', () => {
      const result = calculateHarmony(baseColor, 'triadic');
      expect(result.type).toBe('triadic');
      expect(result.colors).toHaveLength(3);
      expect(result.colors[0]).toBe(baseColor);
    });

    it('should calculate split-complementary colors correctly', () => {
      const result = calculateHarmony(baseColor, 'split-complementary');
      expect(result.type).toBe('split-complementary');
      expect(result.colors).toHaveLength(3);
      expect(result.colors[0]).toBe(baseColor);
    });

    it('should calculate tetradic colors correctly', () => {
      const result = calculateHarmony(baseColor, 'tetradic');
      expect(result.type).toBe('tetradic');
      expect(result.colors).toHaveLength(4);
      expect(result.colors[0]).toBe(baseColor);
    });

    it('should calculate monochromatic colors correctly', () => {
      const result = calculateHarmony(baseColor, 'monochromatic');
      expect(result.type).toBe('monochromatic');
      expect(result.colors).toHaveLength(4);
      expect(result.colors[0]).toBe(baseColor);
    });

    it('should return correct Chinese names', () => {
      const names: Record<HarmonyType, string> = {
        'complementary': '互补色',
        'analogous': '类似色',
        'triadic': '三角色',
        'split-complementary': '分裂互补色',
        'tetradic': '四角色',
        'monochromatic': '单色'
      };

      (Object.keys(names) as HarmonyType[]).forEach(type => {
        const result = calculateHarmony(baseColor, type);
        expect(result.name).toBe(names[type]);
      });
    });
  });

  describe('getAllHarmonies', () => {
    it('should return all harmony types', () => {
      const results = getAllHarmonies('#FF0000');
      expect(results).toHaveLength(6);
      
      const types = results.map(r => r.type);
      expect(types).toContain('complementary');
      expect(types).toContain('analogous');
      expect(types).toContain('triadic');
      expect(types).toContain('split-complementary');
      expect(types).toContain('tetradic');
      expect(types).toContain('monochromatic');
    });
  });

  describe('getContrastRatio', () => {
    it('should calculate high contrast between black and white', () => {
      const ratio = getContrastRatio('#000000', '#FFFFFF');
      expect(ratio).toBeCloseTo(21, 0.1);
    });

    it('should calculate low contrast between similar colors', () => {
      const ratio = getContrastRatio('#808080', '#818181');
      expect(ratio).toBeLessThan(1.1);
    });

    it('should calculate medium contrast', () => {
      const ratio = getContrastRatio('#FF0000', '#FFFFFF');
      expect(ratio).toBeGreaterThan(3);
      expect(ratio).toBeLessThan(5);
    });

    it('should be symmetric', () => {
      const ratio1 = getContrastRatio('#FF0000', '#00FF00');
      const ratio2 = getContrastRatio('#00FF00', '#FF0000');
      expect(ratio1).toBeCloseTo(ratio2, 0.01);
    });
  });

  describe('getBestGradientHarmony', () => {
    it('should return a valid harmony result', () => {
      const result = getBestGradientHarmony('#FF0000');
      expect(result).toHaveProperty('type');
      expect(result).toHaveProperty('colors');
      expect(result).toHaveProperty('name');
      expect(result.colors.length).toBeGreaterThan(0);
    });

    it('should prioritize high contrast harmonies', () => {
      // Red typically works well with complementary (cyan)
      const result = getBestGradientHarmony('#FF0000');
      // The result should have good contrast
      const contrast = getContrastRatio(result.colors[0], result.colors[1]);
      expect(contrast).toBeGreaterThan(2);
    });

    it('should include the base color as first color', () => {
      const baseColor = '#5135FF';
      const result = getBestGradientHarmony(baseColor);
      expect(result.colors[0]).toBe(baseColor);
    });
  });

  describe('Color Harmony Accuracy', () => {
    it('complementary colors should be approximately 180° apart', () => {
      const baseColor = '#FF0000';
      const result = calculateHarmony(baseColor, 'complementary');
      
      const baseHSL = hexToHSL(result.colors[0]);
      const compHSL = hexToHSL(result.colors[1]);
      
      const hueDiff = Math.abs(baseHSL.h - compHSL.h);
      const normalizedDiff = Math.min(hueDiff, 360 - hueDiff);
      expect(normalizedDiff).toBeCloseTo(180, 5);
    });

    it('triadic colors should be approximately 120° apart', () => {
      const baseColor = '#FF0000';
      const result = calculateHarmony(baseColor, 'triadic');
      
      const hsl1 = hexToHSL(result.colors[0]);
      const hsl2 = hexToHSL(result.colors[1]);
      const hsl3 = hexToHSL(result.colors[2]);
      
      const diff1 = Math.abs(hsl1.h - hsl2.h);
      const diff2 = Math.abs(hsl2.h - hsl3.h);
      const diff3 = Math.abs(hsl3.h - hsl1.h);
      
      const normalizedDiffs = [diff1, diff2, diff3].map(d => Math.min(d, 360 - d));
      normalizedDiffs.forEach(d => {
        expect(d).toBeCloseTo(120, 10);
      });
    });
  });
});