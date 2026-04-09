import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function colorToParam(color: string): string {
  if (color.startsWith('#')) {
    return 'hex_' + color.slice(1);
  }
  return color;
}

export function paramToColor(param: string): string {
  if (param.startsWith('hex_')) {
    return '#' + param.slice(4);
  }
  return param;
}

// ==================== 颜色处理工具函数 ====================

export interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

// HEX 转 RGB
export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

// RGB 转 HEX
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b]
    .map(x => {
      const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    })
    .join('');
}

// RGB 转 HSL
export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

// HSL 转 RGB
export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360;
  s /= 100;
  l /= 100;
  
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

// HEX 转 HSL
export function hexToHsl(hex: string): HSL {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

// HSL 转 HEX
export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

// ==================== 色彩推荐算法 ====================

export interface ColorRecommendation {
  type: string;
  colors: string[];
  description: string;
}

// 获取互补色（Complementary）
export function getComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const complementaryH = (hsl.h + 180) % 360;
  return [hslToHex(complementaryH, hsl.s, hsl.l)];
}

// 获取类似色（Analogous）
export function getAnalogousColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h + 330) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l)
  ];
}

// 获取三角色（Triadic）
export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l)
  ];
}

// 获取分裂互补色（Split Complementary）
export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h + 150) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 210) % 360, hsl.s, hsl.l)
  ];
}

// 获取四角色（Tetradic/Square）
export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l)
  ];
}

// 获取单色变体（Monochromatic）
export function getMonochromaticColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex(hsl.h, hsl.s, Math.max(10, hsl.l - 20)),
    hslToHex(hsl.h, hsl.s, Math.min(90, hsl.l + 20))
  ];
}

// 获取所有推荐颜色组合
export function getAllColorRecommendations(hex: string): ColorRecommendation[] {
  return [
    {
      type: 'Complementary',
      colors: [hex, ...getComplementaryColors(hex)],
      description: '互补色 - 高对比度，视觉冲击力强'
    },
    {
      type: 'Analogous',
      colors: [hex, ...getAnalogousColors(hex)],
      description: '类似色 - 和谐统一，视觉柔和'
    },
    {
      type: 'Triadic',
      colors: [hex, ...getTriadicColors(hex)],
      description: '三角色 - 平衡而生动'
    },
    {
      type: 'Split Complementary',
      colors: [hex, ...getSplitComplementaryColors(hex)],
      description: '分裂互补色 - 丰富而和谐'
    },
    {
      type: 'Monochromatic',
      colors: [hex, ...getMonochromaticColors(hex)],
      description: '单色变体 - 简洁优雅'
    }
  ];
}

// 获取最佳推荐（根据颜色特性智能选择）
export function getBestRecommendation(hex: string): ColorRecommendation {
  const hsl = hexToHsl(hex);
  
  // 对于高饱和度的颜色，推荐互补色
  if (hsl.s > 70) {
    const complementary = getAllColorRecommendations(hex)[0];
    return {
      ...complementary,
      description: '互补色 - 高饱和度颜色的最佳搭档'
    };
  }
  
  // 对于中等饱和度的颜色，推荐类似色
  if (hsl.s > 40) {
    const analogous = getAllColorRecommendations(hex)[1];
    return {
      ...analogous,
      description: '类似色 - 中等饱和度的和谐之选'
    };
  }
  
  // 对于低饱和度的颜色，推荐单色变体
  const monochromatic = getAllColorRecommendations(hex)[4];
  return {
    ...monochromatic,
    description: '单色变体 - 低饱和度的优雅选择'
  };
}