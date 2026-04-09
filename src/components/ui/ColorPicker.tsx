'use client';

import { useState, useMemo } from 'react';
import { Palette, Sparkles, Shuffle, Layers, Check, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  getAllColorRecommendations,
  getBestRecommendation,
  hexToHsl,
  hslToHex,
  type ColorRecommendation
} from '@/lib/utils';

interface ColorPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

type SelectionMode = 'free' | 'recommended';

export function ColorPicker({ colors, onChange }: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [selectedColor, setSelectedColor] = useState<string>(colors[0]);
  const [selectedColorIndex, setSelectedColorIndex] = useState<number>(0);

  // 色轮组件
  const ColorWheel = ({ 
    value, 
    onChange 
  }: { 
    value: string; 
    onChange: (color: string) => void; 
  }) => {
    const hsl = hexToHsl(value);
    const [lightness, setLightness] = useState<number>(hsl.l);
    const [saturation, setSaturation] = useState<number>(hsl.s);

    const handleWheelClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const x = e.clientX - rect.left - centerX;
      const y = e.clientY - rect.top - centerY;
      
      // 计算角度 (0-360)
      let angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
      if (angle < 0) angle += 360;
      
      // 计算距离中心的距离 (0-1)
      const distance = Math.min(1, Math.sqrt(x * x + y * y) / (rect.width / 2 - 20));
      
      const newColor = hslToHex(angle, distance * 100, lightness);
      onChange(newColor);
      setSaturation(distance * 100);
    };

    // 计算当前颜色在色轮上的位置
    const currentAngle = hsl.h;
    const currentRadius = (saturation / 100) * (120 - 20); // 120 is radius, 20 is padding
    const radian = (currentAngle - 90) * (Math.PI / 180);
    const markerX = 120 + currentRadius * Math.cos(radian);
    const markerY = 120 + currentRadius * Math.sin(radian);

    return (
      <div className="relative space-y-4">
        <div className="flex justify-center">
          <div
            className="w-60 h-60 rounded-full cursor-pointer relative"
            style={{
              background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)'
            }}
            onClick={handleWheelClick}
          >
            {/* 饱和度渐变遮罩 */}
            <div 
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, white 0%, transparent 70%)'
              }}
            />
            
            {/* 选择指示器 */}
            <div
              className="absolute w-6 h-6 rounded-full border-3 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                background: value,
                left: `${markerX}px`,
                top: `${markerY}px`
              }}
            />
          </div>
        </div>
        
        {/* 亮度滑块 */}
        <div className="px-4 space-y-3">
          <div>
            <label className="text-sm text-muted-foreground mb-2 block text-center">
              Lightness: {lightness}%
            </label>
            <input
              type="range"
              min="10"
              max="90"
              value={lightness}
              onChange={(e) => {
                const newL = Number(e.target.value);
                setLightness(newL);
                const newHsl = { ...hsl, l: newL };
                onChange(hslToHex(newHsl.h, newHsl.s, newHsl.l));
              }}
              className="w-full h-3 rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${hslToHex(hsl.h, hsl.s, 10)}, ${hslToHex(hsl.h, hsl.s, 90)})`
              }}
            />
          </div>
          
          {/* 当前颜色预览 */}
          <div className="flex items-center justify-center gap-3">
            <div 
              className="w-12 h-12 rounded-lg border-2 border-border shadow-sm"
              style={{ backgroundColor: value }}
            />
            <span className="font-mono text-sm">{value.toUpperCase()}</span>
          </div>
        </div>
      </div>
    );
  };

  // 获取推荐颜色
  const recommendations = useMemo(() => {
    return getAllColorRecommendations(selectedColor);
  }, [selectedColor]);

  const bestRecommendation = useMemo(() => {
    return getBestRecommendation(selectedColor);
  }, [selectedColor]);

  // 应用推荐组合
  const applyRecommendation = (recommendation: ColorRecommendation) => {
    const newColors = recommendation.colors.slice(0, Math.min(4, recommendation.colors.length));
    while (newColors.length < 2) {
      newColors.push(colors[newColors.length] || '#ffffff');
    }
    onChange(newColors);
  };

  // 处理颜色选择
  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    if (mode === 'free') {
      const newColors = [...colors];
      newColors[selectedColorIndex] = color;
      onChange(newColors);
    }
  };

  // 随机颜色
  const randomColor = () => {
    const h = Math.floor(Math.random() * 360);
    const s = Math.floor(Math.random() * 60) + 40;
    const l = Math.floor(Math.random() * 40) + 30;
    return hslToHex(h, s, l);
  };

  const addRandomColor = () => {
    if (colors.length < 8) {
      onChange([...colors, randomColor()]);
    }
  };

  const removeColor = (index: number) => {
    if (colors.length > 2) {
      const newColors = colors.filter((_, i) => i !== index);
      onChange(newColors);
      if (selectedColorIndex >= newColors.length) {
        setSelectedColorIndex(newColors.length - 1);
        setSelectedColor(newColors[newColors.length - 1]);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* 标题和模式切换 */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">Colors</h2>
        </div>
        
        <div className="flex gap-2 bg-muted/30 p-1 rounded-lg">
          <button
            onClick={() => setMode('free')}
            className={cn(
              'flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2',
              mode === 'free' 
                ? 'bg-primary text-primary-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Layers className="w-4 h-4" />
            Free Mode
          </button>
          <button
            onClick={() => setMode('recommended')}
            className={cn(
              'flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2',
              mode === 'recommended' 
                ? 'bg-primary text-primary-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Sparkles className="w-4 h-4" />
            Recommended
          </button>
        </div>
      </div>

      {/* 色轮 */}
      <div className="bg-card rounded-xl border border-border p-4">
        <ColorWheel 
          value={selectedColor} 
          onChange={handleColorChange}
        />
      </div>

      {mode === 'free' ? (
        /* 自由模式 - 颜色列表 */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Selected Colors</span>
            {colors.length < 8 && (
              <button
                onClick={addRandomColor}
                className="text-sm text-primary hover:text-primary/80 flex items-center gap-1"
              >
                <Shuffle className="w-4 h-4" />
                Add Color
              </button>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {colors.map((color, index) => (
              <div key={index} className="relative group">
                <button
                  onClick={() => {
                    setSelectedColorIndex(index);
                    setSelectedColor(color);
                  }}
                  className={cn(
                    'w-full aspect-square rounded-lg border-2 transition-all',
                    selectedColorIndex === index 
                      ? 'border-primary ring-2 ring-primary/20 scale-105' 
                      : 'border-border hover:border-primary/50'
                  )}
                  style={{ backgroundColor: color }}
                />
                {colors.length > 2 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeColor(index);
                    }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    ×
                  </button>
                )}
                {selectedColorIndex === index && (
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                    <Check className="w-4 h-4 text-primary bg-white rounded-full" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* 推荐模式 */
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            Choose a base color, then select a recommended combination
          </p>

          {/* 最佳推荐 */}
          {bestRecommendation && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Sparkles className="w-4 h-4" />
                <span>Best Match</span>
              </div>
              <button
                onClick={() => applyRecommendation(bestRecommendation)}
                className="w-full p-4 rounded-xl border-2 border-primary/30 bg-primary/5 hover:bg-primary/10 transition-all group"
              >
                <div className="flex gap-2 mb-3">
                  {bestRecommendation.colors.slice(0, 4).map((color, i) => (
                    <div
                      key={i}
                      className="flex-1 h-12 rounded-lg border border-border/50"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="text-left">
                  <p className="font-medium">{bestRecommendation.type}</p>
                  <p className="text-sm text-muted-foreground">{bestRecommendation.description}</p>
                </div>
              </button>
            </div>
          )}

          {/* 其他推荐 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Info className="w-4 h-4" />
              <span>More Combinations</span>
            </div>
            <div className="space-y-2">
              {recommendations.slice(1).map((rec, index) => (
                <button
                  key={index}
                  onClick={() => applyRecommendation(rec)}
                  className="w-full p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-muted/50 transition-all"
                >
                  <div className="flex gap-2 mb-2">
                    {rec.colors.slice(0, 4).map((color, i) => (
                      <div
                        key={i}
                        className="flex-1 h-10 rounded-md border border-border/50"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-sm">{rec.type}</p>
                    <p className="text-xs text-muted-foreground">{rec.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}