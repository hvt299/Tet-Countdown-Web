'use client';

import { useState, useEffect, useRef } from 'react';
import { useWindowSize } from 'react-use';
import { checkTetState, TetState } from '@/utils/tetHelper';
import TetCelebration from '@/components/TetCelebration';
import { Sparkles, Clock } from 'lucide-react';

interface TetCountdownProps {
  onTetArrived?: () => void;
}

export default function TetCountdown({ onTetArrived }: TetCountdownProps) {
  const { width } = useWindowSize();
  const [tetState, setTetState] = useState<TetState | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isClient, setIsClient] = useState(false);
  const hasNotifiedRef = useRef(false);
  const onTetArrivedRef = useRef(onTetArrived);

  useEffect(() => {
    onTetArrivedRef.current = onTetArrived;
  }, [onTetArrived]);

  useEffect(() => {
    setIsClient(true);

    const updateCountdown = () => {
      const currentState = checkTetState();
      setTetState(currentState);

      if (currentState.isTet) {
        if (!hasNotifiedRef.current) {
          hasNotifiedRef.current = true;
          onTetArrivedRef.current?.();
        }
        return;
      }

      hasNotifiedRef.current = false;
      const now = Date.now();
      const distance = currentState.targetDate - now;

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 500);

    return () => clearInterval(interval);
  }, []);

  if (!isClient || !tetState) return null;

  // --- TRƯỜNG HỢP 1: ĐANG LÀ TẾT (SAU GIAO THỪA HOẶC ?preview=tet) ---
  if (tetState.isTet) {
    return <TetCelebration lunarYearName={tetState.lunarYearName} />;
  }

  // --- TRƯỜNG HỢP 2: ĐẾM NGƯỢC (TRƯỚC GIAO THỪA - THIẾT KẾ VỪA VẶN, VỪA MẮT) ---
  const timeUnits = [
    { label: 'Ngày', value: timeLeft.days },
    { label: 'Giờ', value: timeLeft.hours },
    { label: 'Phút', value: timeLeft.minutes },
    { label: 'Giây', value: timeLeft.seconds },
  ];

  return (
    <div className="z-20 flex flex-col items-center px-2 sm:px-4 w-full">
      {/* TIÊU ĐỀ SLEEK */}
      <div className="mb-6 sm:mb-8 text-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-yellow-300/90 mb-2">
          <Clock className="w-4 h-4 text-yellow-400 animate-pulse" />
          <span>Đếm Ngược Giao Thừa</span>
          <Sparkles className="w-4 h-4 text-yellow-400" />
        </div>
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-black uppercase tet-gold-text drop-shadow-md">
          Xuân {tetState.lunarYearName}
        </h1>
      </div>

      {/* 4 Ô THỜI GIAN VỪA VẶN */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-4 md:gap-5 w-full max-w-lg sm:max-w-xl justify-center">
        {timeUnits.map(({ label, value }) => (
          <div
            key={label}
            className="group flex flex-col items-center justify-center p-3 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border border-yellow-400/40 bg-linear-to-b from-red-950/90 to-black/85 backdrop-blur-md shadow-xl transition-transform hover:-translate-y-1"
          >
            <div className="font-mono text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tabular-nums text-yellow-200 drop-shadow">
              {value < 10 ? `0${value}` : value}
            </div>
            <div className="mt-1.5 sm:mt-2 text-xs md:text-sm font-medium tracking-wide text-yellow-300/80">
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* THÔNG ĐIỆP XUÂN NHẸ NHÀNG */}
      <p className="mt-6 sm:mt-8 text-sm sm:text-base md:text-lg text-yellow-100/75 italic font-handwriting text-center">
        "Đếm từng khoảnh khắc, đón xuân an lành"
      </p>
    </div>
  );
}
