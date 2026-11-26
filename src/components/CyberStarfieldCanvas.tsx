import React, { useEffect, useRef } from 'react';

interface CyberStarfieldCanvasProps {
  threatTier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  frictionPct: number;
}

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  speed: number;
}

export const CyberStarfieldCanvas: React.FC<CyberStarfieldCanvasProps> = ({
  threatTier,
  frictionPct,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const starCount = 200;
    const stars: Star[] = [];

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width * 2,
        y: (Math.random() - 0.5) * height * 2,
        z: Math.random() * 1000 + 10,
        size: Math.random() * 1.5 + 0.5,
        speed: Math.random() * 0.8 + 0.4,
      });
    }

    let gridOffset = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Base threat color mapping: Cyan = Normal, Gold = Caution, Crimson = Danger
      let ambientColor = 'rgba(0, 243, 255, ';
      let gridColor = 'rgba(0, 243, 255, ';

      if (threatTier === 'CRITICAL' || frictionPct > 75) {
        ambientColor = 'rgba(244, 63, 94, '; // Crimson Danger
        gridColor = 'rgba(244, 63, 94, ';
      } else if (threatTier === 'HIGH' || frictionPct > 50) {
        ambientColor = 'rgba(255, 170, 0, '; // Gold Caution
        gridColor = 'rgba(255, 170, 0, ';
      }

      // 1. Ambient Threat-Reactive Nebular Glows (corners and center)
      const topGrad = ctx.createRadialGradient(
        width * 0.5,
        -100,
        20,
        width * 0.5,
        0,
        height * 0.6
      );
      topGrad.addColorStop(0, `${ambientColor}0.12)`);
      topGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, height);

      const bottomGrad = ctx.createRadialGradient(
        width * 0.5,
        height + 100,
        20,
        width * 0.5,
        height,
        height * 0.5
      );
      bottomGrad.addColorStop(0, `${ambientColor}0.08)`);
      bottomGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. 3D Perspective Cyber Horizon Grid at the bottom
      const horizonY = height * 0.68;
      gridOffset = (gridOffset + 0.4 + (frictionPct / 100) * 0.8) % 40;

      ctx.save();
      ctx.lineWidth = 0.5;

      // Horizontal receding lines
      for (let y = horizonY; y < height; y += (y - horizonY + 12) * 0.22) {
        const alpha = Math.min(0.25, ((y - horizonY) / (height - horizonY)) * 0.28);
        ctx.strokeStyle = `${gridColor}${alpha})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Vertical perspective lines converging to horizon
      const vLineCount = 18;
      const step = width / vLineCount;
      const vanishX = width * 0.5;

      for (let i = -vLineCount; i <= vLineCount * 2; i++) {
        const startX = i * step + gridOffset;
        ctx.strokeStyle = `${gridColor}0.09)`;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(startX, height);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Drifting 3D Starfield
      const fov = 400;
      const speedMultiplier = 1 + (frictionPct / 100) * 1.5;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.z -= star.speed * speedMultiplier;

        if (star.z <= 0) {
          star.z = 1000;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        const k = fov / star.z;
        const px = star.x * k + width / 2;
        const py = star.y * k + height / 2;

        if (px >= 0 && px < width && py >= 0 && py < height) {
          const alpha = Math.min(1, Math.max(0.1, (1000 - star.z) / 1000));
          const pSize = Math.max(0.6, star.size * k * 0.8);

          ctx.beginPath();
          ctx.arc(px, py, pSize, 0, Math.PI * 2);
          ctx.fillStyle = `${ambientColor}${alpha * 0.75})`;
          ctx.fill();

          // Draw small motion streak for fast stars
          if (star.z < 350) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            const prevK = fov / (star.z + 12);
            ctx.lineTo(star.x * prevK + width / 2, star.y * prevK + height / 2);
            ctx.strokeStyle = `${ambientColor}${alpha * 0.3})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [threatTier, frictionPct]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-80"
    />
  );
};
