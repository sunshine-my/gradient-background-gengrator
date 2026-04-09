'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { calculateHarmony, getBestGradientHarmony, hexToHSL, type HarmonyType, type HarmonyResult } from '@/lib/colorHarmony';
import { Sparkles, Palette, Wand2, RefreshCw } from 'lucide-react';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

type SelectionMode = 'free' | 'recommend';

export function ColorWheel({ colors, onColorsChange }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<SelectionMode>('free');
  const [recommendedSet, setRecommendedSet] = useState<HarmonyResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Wheel position
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelRadius, setWheelRadius] = useState(70);

  const WHEEL_SIZE = 260;
  const CENTER = WHEEL_SIZE / 2;
  const RADIUS = WHEEL_SIZE / 2 - 15;

  // Initialize wheel position from first color
  useEffect(() => {
    const hsl = hexToHSL(colors[0] || '#FF0000');
    setWheelAngle(hsl.h);
    setWheelRadius(Math.min(100, hsl.s));
  }, []);

  // HSL to RGB conversion
  const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;

    if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
    else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
    else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
    else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
    else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }

    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255)
    ];
  };

  // Get color from HSL
  const getColorFromHSL = (h: number, s: number, l: number): string => {
    const [r, g, b] = hslToRgb(h, s, l);
    const toHex = (n: number) => {
      const hex = Math.round(n).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  };

  // Draw color wheel
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

    // Draw color wheel
    const imageData = ctx.createImageData(WHEEL_SIZE, WHEEL_SIZE);
    const data = imageData.data;

    for (let y = 0; y < WHEEL_SIZE; y++) {
      for (let x = 0; x < WHEEL_SIZE; x++) {
        const dx = x - CENTER;
        const dy = y - CENTER;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;

        if (distance <= RADIUS) {
          const saturation = Math.min(100, (distance / RADIUS) * 100);
          const [r, g, b] = hslToRgb(angle, saturation, 50);
          const idx = (y * WHEEL_SIZE + x) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Draw wheel border
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  // Draw marker
  const drawMarker = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawWheel();

    const markerX = CENTER + Math.cos(wheelAngle * Math.PI / 180) * (wheelRadius / 100 * RADIUS);
    const markerY = CENTER + Math.sin(wheelAngle * Math.PI / 180) * (wheelRadius / 100 * RADIUS);

    // Draw marker
    ctx.beginPath();
    ctx.arc(markerX, markerY, 10, 0, Math.PI * 2);
    ctx.fillStyle = colors[0] || '#FF0000';
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Outer ring
    ctx.beginPath();
    ctx.arc(markerX, markerY, 13, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

  }, [colors, wheelAngle, wheelRadius, drawWheel]);

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  useEffect(() => {
    drawMarker();
  }, [drawMarker]);

  // Handle canvas interaction
  const handleCanvasInteraction = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const dx = x - CENTER;
    const dy = y - CENTER;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > RADIUS) return;

    const angle = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
    const radius = Math.min(100, (distance / RADIUS) * 100);

    setWheelAngle(angle);
    setWheelRadius(radius);

    const baseColor = getColorFromHSL(angle, radius * 2, 50);

    if (mode === 'free') {
      // Free mode: only update first color
      const newColors = [baseColor, ...colors.slice(1)];
      onColorsChange(newColors);
    } else {
      // Recommend mode: generate full color set based on harmony
      const best = getBestGradientHarmony(baseColor);
      setRecommendedSet(best);
      onColorsChange(best.colors.slice(0, Math.max(2, colors.length)));
    }
  }, [mode, colors, onColorsChange]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    handleCanvasInteraction(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      handleCanvasInteraction(e);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Manual refresh for free mode
  const handleRefresh = () => {
    const baseColor = getColorFromHSL(wheelAngle, wheelRadius * 2, 50);
    if (mode === 'free') {
      const newColors = [baseColor, ...colors.slice(1)];
      onColorsChange(newColors);
    } else {
      const best = getBestGradientHarmony(baseColor);
      setRecommendedSet(best);
      onColorsChange(best.colors.slice(0, Math.max(2, colors.length)));
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Selection */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <button
          onClick={() => setMode('free')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
            mode === 'free' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => {
            setMode('recommend');
            // Auto-generate recommendation when switching to recommend mode
            const baseColor = getColorFromHSL(wheelAngle, wheelRadius * 2, 50);
            const best = getBestGradientHarmony(baseColor);
            setRecommendedSet(best);
            onColorsChange(best.colors.slice(0, Math.max(2, colors.length)));
          }}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
            mode === 'recommend' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="w-4 h-4" />
          智能推荐
        </button>
      </div>

      {/* Instructions */}
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
        {mode === 'free' ? (
          <span>在色轮上拖动选择主色，其他颜色保持不变</span>
        ) : (
          <span>在色轮上选择主色，系统将自动推荐最佳配色组合</span>
        )}
      </div>

      {/* Color Wheel */}
      <div className="flex justify-center">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={WHEEL_SIZE}
            height={WHEEL_SIZE}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="cursor-crosshair rounded-full shadow-lg"
            style={{ touchAction: 'none' }}
          />
        </div>
      </div>

      {/* Refresh Button */}
      <button
        onClick={handleRefresh}
        className="w-full flex items-center justify-center gap-2 p-2 rounded-lg border border-border hover:bg-muted transition-colors text-sm text-muted-foreground hover:text-foreground"
      >
        <RefreshCw className="w-4 h-4" />
        刷新颜色
      </button>

      {/* Current Colors Display */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            当前颜色组合 {mode === 'recommend' && recommendedSet && `(${recommendedSet.name})`}
          </span>
          {mode === 'recommend' && recommendedSet && (
            <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
              {recommendedSet.type === 'complementary' && '互补色'}
              {recommendedSet.type === 'analogous' && '类似色'}
              {recommendedSet.type === 'triadic' && '三角色'}
              {recommendedSet.type === 'split-complementary' && '分裂互补'}
              {recommendedSet.type === 'tetradic' && '四角色'}
              {recommendedSet.type === 'monochromatic' && '单色'}
            </span>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2">
          {colors.map((color, idx) => (
            <div
              key={idx}
              className="group relative"
            >
              <div
                className="w-12 h-12 rounded-lg shadow-md border-2 border-white"
                style={{ backgroundColor: color }}
              />
              <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-mono text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {color}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendation Info */}
      {mode === 'recommend' && recommendedSet && (
        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 space-y-2">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-primary" />
            <span className="font-medium text-sm">AI 推荐配色</span>
          </div>
          <p className="text-xs text-muted-foreground">
            基于色彩和谐理论，系统为您选择了<strong>{recommendedSet.name}</strong>方案。
            该方案在对比度和视觉协调性之间取得了最佳平衡。
          </p>
          <div className="text-xs text-muted-foreground mt-2">
            <span className="font-medium">算法说明：</span>
            通过计算颜色间的对比度比率，结合色彩和谐理论评分，自动选择最优配色方案。
          </div>
        </div>
      )}
    </div>
  );
}