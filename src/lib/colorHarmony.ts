// Color Harmony Types
export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

export interface HarmonyResult {
  type: HarmonyType;
  colors: string[];
  name: string;
}

// Convert hex to HSL
export function hexToHSL(hex: string): { h: number; s: number; l: number } {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

// Convert HSL to hex
export function hslToHex(h: number, s: number, l: number): string {
  h = h % 360;
  s = Math.max(0, Math.min(100, s));
  l = Math.max(0, Math.min(100, l));

  const sNorm = s / 100;
  const lNorm = l / 100;

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0, g = 0, b = 0;

  if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
  else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
  else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
  else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
  else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

// Get color from wheel position (polar coordinates)
export function getColorFromWheel(angle: number, radius: number, centerL: number = 50): string {
  const h = angle;
  const s = Math.min(100, radius * 2);
  const l = centerL;
  return hslToHex(h, s, l);
}

// Calculate harmony colors
export function calculateHarmony(baseColor: string, type: HarmonyType): HarmonyResult {
  const hsl = hexToHSL(baseColor);
  const { h, s, l } = hsl;
  let colors: string[] = [baseColor];

  switch (type) {
    case 'complementary':
      // Opposite color on wheel
      colors.push(hslToHex((h + 180) % 360, s, l));
      break;

    case 'analogous':
      // Colors adjacent on wheel (±30°)
      colors.push(hslToHex((h - 30 + 360) % 360, s, l));
      colors.push(hslToHex((h + 30) % 360, s, l));
      break;

    case 'triadic':
      // Three colors evenly spaced (120° apart)
      colors.push(hslToHex((h + 120) % 360, s, l));
      colors.push(hslToHex((h + 240) % 360, s, l));
      break;

    case 'split-complementary':
      // Base color + two colors adjacent to its complement
      colors.push(hslToHex((h + 150) % 360, s, l));
      colors.push(hslToHex((h + 210) % 360, s, l));
      break;

    case 'tetradic':
      // Four colors forming a rectangle on wheel
      colors.push(hslToHex((h + 90) % 360, s, l));
      colors.push(hslToHex((h + 180) % 360, s, l));
      colors.push(hslToHex((h + 270) % 360, s, l));
      break;

    case 'monochromatic':
      // Same hue, different lightness/saturation
      colors.push(hslToHex(h, s, Math.max(20, l - 30)));
      colors.push(hslToHex(h, Math.max(20, s - 30), l));
      colors.push(hslToHex(h, s, Math.min(80, l + 20)));
      break;
  }

  const names: Record<HarmonyType, string> = {
    'complementary': '互补色',
    'analogous': '类似色',
    'triadic': '三角色',
    'split-complementary': '分裂互补色',
    'tetradic': '四角色',
    'monochromatic': '单色'
  };

  return { type, colors, name: names[type] };
}

// Get all harmony options for a base color
export function getAllHarmonies(baseColor: string): HarmonyResult[] {
  const types: HarmonyType[] = ['complementary', 'analogous', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'];
  return types.map(type => calculateHarmony(baseColor, type));
}

// Calculate contrast ratio between two colors
export function getContrastRatio(color1: string, color2: string): number {
  const getLuminance = (hex: string) => {
    const rgb = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    const a = rgb.map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };

  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Get best harmony for gradient (prioritize high contrast)
export function getBestGradientHarmony(baseColor: string): HarmonyResult {
  const harmonies = getAllHarmonies(baseColor);
  
  // Score each harmony based on contrast and visual appeal
  const scored = harmonies.map(harmony => {
    let score = 0;
    
    // Calculate average contrast between colors
    for (let i = 0; i < harmony.colors.length; i++) {
      for (let j = i + 1; j < harmony.colors.length; j++) {
        score += getContrastRatio(harmony.colors[i], harmony.colors[j]);
      }
    }
    
    // Bonus for certain harmony types
    const typeBonus: Record<HarmonyType, number> = {
      'complementary': 2,
      'analogous': 0.5,
      'triadic': 1.5,
      'split-complementary': 1.8,
      'tetradic': 1,
      'monochromatic': 0.3
    };
    score += typeBonus[harmony.type];
    
    return { harmony, score };
  });
  
  scored.sort((a, b) => b.score - a.score);
  return scored[0].harmony;
}