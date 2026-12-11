'use client';

import { useEffect, useRef } from 'react';

const MAI_BLOSSOM = '/images/mai-blossom.png';
const DAO_BLOSSOM = '/images/dao-blossom.png';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  type: 0 | 1;
  swayAngle: number;
  swaySpeed: number;
}

export default function FallingFlowers() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const petalCount = isMobile ? 22 : 45;

    const maiImg = new Image();
    maiImg.src = MAI_BLOSSOM;
    const daoImg = new Image();
    daoImg.src = DAO_BLOSSOM;

    const imagesLoaded = [false, false];
    maiImg.onload = () => { imagesLoaded[0] = true; };
    daoImg.onload = () => { imagesLoaded[1] = true; };

    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height - height,
      size: 16 + Math.random() * 20,
      speedY: 1.2 + Math.random() * 1.8,
      speedX: -0.5 + Math.random() * 1.0,
      rotation: Math.random() * 360,
      rotationSpeed: (-1.5 + Math.random() * 3) * 0.02,
      opacity: 0.65 + Math.random() * 0.35,
      type: Math.random() > 0.5 ? 0 : 1,
      swayAngle: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayAngle += p.swaySpeed;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.swayAngle) * 0.75;
        p.rotation += p.rotationSpeed;

        if (p.y > height + 40) {
          p.y = -30;
          p.x = Math.random() * width;
        }
        if (p.x > width + 40) p.x = -30;
        if (p.x < -40) p.x = width + 30;

        const img = p.type === 0 ? maiImg : daoImg;
        const isLoaded = imagesLoaded[p.type];

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (isLoaded && img.complete) {
          ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
        } else {
          // Fallback shape (golden/pink petal) if image is still loading
          ctx.fillStyle = p.type === 0 ? '#fbbf24' : '#f472b6';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size / 2, p.size / 3, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
