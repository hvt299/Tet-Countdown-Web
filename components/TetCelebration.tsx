'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { Sparkles, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Fireworks } from '@fireworks-js/react';
import { useWindowSize } from 'react-use';

interface TetCelebrationProps {
  lunarYearName: string;
}

export default function TetCelebration({ lunarYearName }: TetCelebrationProps) {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const [canFire, setCanFire] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Hiệu ứng bắn pháo hoa thực thụ (các chùm nổ tròn 360 độ từ trên bầu trời)
  const launchFireworksBarrage = useCallback(() => {
    const fireworkPalettes = [
      ['#FFD700', '#FFA500', '#FF3300', '#FFFFFF'], // Vàng kim & đỏ thắm
      ['#FF0055', '#FF7700', '#FFFF00', '#FFFFFF'], // Hồng đào & ánh kim
      ['#00FFAA', '#00E5FF', '#FFD700', '#FFFFFF'], // Xanh ngọc & vàng rực
      ['#FF1493', '#FF4500', '#FFD700', '#FFF8DC'], // Lộc xuân rực rỡ
    ];

    // Chùm 1: Pháo hoa góc trái trên cao
    confetti({
      particleCount: isMobile ? 30 : 50,
      startVelocity: 36,
      spread: 360,
      ticks: 100,
      origin: { x: 0.3, y: 0.28 },
      colors: fireworkPalettes[0],
      shapes: ['circle'],
      scalar: 0.9,
      gravity: 0.75,
      decay: 0.93,
    });

    // Chùm 2 (sau 180ms): Pháo hoa góc phải trên cao
    setTimeout(() => {
      confetti({
        particleCount: isMobile ? 30 : 50,
        startVelocity: 38,
        spread: 360,
        ticks: 100,
        origin: { x: 0.7, y: 0.24 },
        colors: fireworkPalettes[1],
        shapes: ['circle'],
        scalar: 0.9,
        gravity: 0.75,
        decay: 0.93,
      });
    }, 180);

    // Chùm 3 (sau 360ms): Chùm đại pháo nở rộ giữa trời
    setTimeout(() => {
      confetti({
        particleCount: isMobile ? 40 : 70,
        startVelocity: 42,
        spread: 360,
        ticks: 120,
        origin: { x: 0.5, y: 0.18 },
        colors: fireworkPalettes[2],
        shapes: ['circle'],
        scalar: 1.0,
        gravity: 0.7,
        decay: 0.92,
      });
    }, 360);

    // Chùm 4 (sau 540ms): Pháo hoa kép 2 bên
    setTimeout(() => {
      confetti({
        particleCount: isMobile ? 22 : 36,
        startVelocity: 32,
        spread: 360,
        ticks: 90,
        origin: { x: 0.2, y: 0.34 },
        colors: fireworkPalettes[3],
        shapes: ['circle'],
        scalar: 0.85,
        gravity: 0.8,
        decay: 0.94,
      });
      confetti({
        particleCount: isMobile ? 22 : 36,
        startVelocity: 32,
        spread: 360,
        ticks: 90,
        origin: { x: 0.8, y: 0.34 },
        colors: fireworkPalettes[0],
        shapes: ['circle'],
        scalar: 0.85,
        gravity: 0.8,
        decay: 0.94,
      });
    }, 540);
  }, [isMobile]);

  // Bấm nút Khai Pháo Đầu Xuân: Bắn pháo hoa rực rỡ + phát âm thanh pháo nổ
  const handleManualFire = () => {
    if (!canFire) return;
    setCanFire(false);

    // Bắn chùm pháo hoa
    launchFireworksBarrage();

    // Phát âm thanh pháo nổ chân thực
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.volume = 0.45;
      audioRef.current.play().catch(() => {});
      setTimeout(() => {
        if (audioRef.current) audioRef.current.pause();
      }, 5000);
    }

    setTimeout(() => setCanFire(true), 1500);
  };

  // Nổ nhẹ một chùm pháo hoa chào mừng lúc mới vào trang và định kỳ cách quãng 28 giây
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const initialTimer = setTimeout(() => {
      // Nổ nhẹ 1 chùm pháo hoa tròn
      confetti({
        particleCount: isMobile ? 25 : 40,
        startVelocity: 35,
        spread: 360,
        ticks: 90,
        origin: { x: 0.5, y: 0.25 },
        colors: ['#FFD700', '#FFA500', '#FF3300', '#FFFFFF'],
        shapes: ['circle'],
        scalar: 0.9,
        gravity: 0.75,
        decay: 0.93,
      });
    }, 800);

    const interval = setInterval(() => {
      confetti({
        particleCount: isMobile ? 25 : 40,
        startVelocity: 35,
        spread: 360,
        ticks: 90,
        origin: { x: Math.random() > 0.5 ? 0.35 : 0.65, y: 0.22 },
        colors: ['#FFD700', '#FF0055', '#FF7700', '#FFFFFF'],
        shapes: ['circle'],
        scalar: 0.9,
        gravity: 0.75,
        decay: 0.93,
      });
    }, 28000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isMobile]);

  return (
    <div className="relative z-20 flex w-full max-w-xl flex-col items-center justify-center text-center px-3 py-2 sm:px-4">
      {/* ÂM THANH PHÁO HOA KHI KHAI PHÁO */}
      <audio ref={audioRef} src="/audio/phao-no.mp3" preload="auto" />

      {/* PHÁO HOA NỀN TINH GIẢN */}
      <Fireworks
        options={{
          opacity: 0.35,
          particles: isMobile ? 15 : 32,
          explosion: 2,
          intensity: 4,
          friction: 0.98,
          gravity: 1.2,
        }}
        style={{
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          position: 'fixed',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {/* HUY HIỆU THỜI KHẮC THIÊNG LIÊNG */}
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-yellow-400/40 bg-gradient-to-r from-red-950/90 via-red-900/90 to-amber-950/90 px-4 py-1.5 shadow-[0_0_25px_rgba(234,179,8,0.25)] backdrop-blur-md">
        <Sparkles className="h-4 w-4 animate-spin text-yellow-300" style={{ animationDuration: '6s' }} />
        <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-yellow-200">
          Thời Khắc Thiêng Liêng • Khai Xuân Đón Lộc
        </span>
        <Sparkles className="h-4 w-4 animate-spin text-yellow-300" style={{ animationDuration: '6s' }} />
      </div>

      {/* TIÊU ĐỀ LỘNG LẪY */}
      <h1 className="mb-2 font-serif text-3xl font-black uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-amber-500 drop-shadow-[0_4px_16px_rgba(234,179,8,0.45)] sm:text-5xl md:text-6xl">
        Chúc Mừng
        <span className="block mt-1 bg-gradient-to-b from-yellow-200 via-amber-300 to-yellow-600 bg-clip-text text-transparent">
          Năm Mới
        </span>
      </h1>

      {/* NĂM ÂM LỊCH */}
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/40 bg-black/45 px-5 py-1.5 backdrop-blur-md shadow-lg">
        <span className="font-serif text-lg sm:text-xl font-bold tracking-[0.25em] text-yellow-300">
          XUÂN {lunarYearName.toUpperCase()}
        </span>
      </div>

      {/* LỜI CHÚC ẤM ÁP */}
      <p className="max-w-md text-xs sm:text-sm md:text-base leading-relaxed text-red-100/90 drop-shadow-sm font-light">
        Kính chúc bạn cùng gia quyến một năm mới An Khang Thịnh Vượng, Vạn Sự Như Ý, Tấn Tài Tấn Lộc và ngập tràn niềm vui!
      </p>

      {/* NÚT TƯƠNG TÁC: KHAI PHÁO ĐẦU XUÂN */}
      <div className="mt-5 flex items-center justify-center">
        <button
          type="button"
          onClick={handleManualFire}
          disabled={!canFire}
          className="group relative inline-flex items-center gap-2 rounded-full border border-yellow-300/70 bg-gradient-to-r from-yellow-500 via-yellow-400 to-amber-500 px-6 py-2.5 text-xs sm:text-sm font-bold text-red-950 shadow-[0_0_20px_rgba(234,179,8,0.35)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(234,179,8,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 active:scale-95 disabled:opacity-70 cursor-pointer"
        >
          <Flame className="h-4 w-4 text-red-700 group-hover:animate-bounce" />
          <span>Khai Pháo Đầu Xuân</span>
          <Sparkles className="h-4 w-4 text-red-800" />
        </button>
      </div>
    </div>
  );
}
