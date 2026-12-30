'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Sparkles, ChevronRight, Lock } from 'lucide-react';
import { checkTetState } from '@/utils/tetHelper';

export default function GamesHubPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isFestivalTime, setIsFestivalTime] = useState(false);

  useEffect(() => {
    setMounted(true);

    const syncFestivalState = () => {
      const { isTet } = checkTetState();
      setIsFestivalTime(isTet);
    };

    syncFestivalState();
    const timer = window.setInterval(syncFestivalState, 1000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFestivalState();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
      {/* BACKGROUND CHUNG */}
      <div className="inset-0 z-[-2] fixed">
        <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
      </div>
      <div className="inset-0 z-10 bg-linear-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

      {/* CONTAINER CHUẨN MAX-W-5XL */}
      <div className="relative z-20 max-w-5xl mx-auto">
        {/* TOP BAR CHUẨN /CAY-TET */}
        <div className="festival-toolbar flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md"
          >
            <ArrowLeft size={16} strokeWidth={2.5} />
            <span>Trang Chủ</span>
          </Link>

          <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-yellow-400" />
            Trò Chơi Dân Gian
          </h1>

          <div className="w-24"></div>
        </div>

        <div className="text-center mb-8">
          <p className="text-yellow-200 text-lg sm:text-xl md:text-2xl font-handwriting italic">
            "Thử vận may đầu năm, rước tài lộc vào nhà!"
          </p>
          <p className="mt-2 text-xs sm:text-sm text-yellow-100/70">
            {isFestivalTime
              ? 'Mời bạn chọn sòng để giải trí đầu xuân cùng các linh vật và con số may mắn.'
              : 'Các trò chơi dân gian sẽ chính thức khai sòng từ đêm Giao Thừa đến hết Mùng 10 Âm lịch.'}
          </p>
        </div>

        {/* MENU TRÒ CHƠI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* 1. BẦU CUA TÔM CÁ */}
          <Link
            href="/tro-choi/bau-cua"
            className={`group block outline-none ${!isFestivalTime ? 'cursor-not-allowed' : ''}`}
            title={!isFestivalTime ? 'Chưa mở sòng (Khai hội lúc Giao Thừa) - Bấm để vào sòng xem luật & lịch sử' : 'Vào sòng cược'}
          >
            <div
              className={`h-full rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center transform transition-all duration-300 shadow-xl ${
                isFestivalTime
                  ? 'tet-glass-gold hover:-translate-y-2 hover:border-yellow-300'
                  : 'tet-glass opacity-60 grayscale cursor-not-allowed hover:opacity-85 hover:grayscale-40 hover:border-yellow-500/40'
              }`}
            >
              <div className="text-6xl mb-4 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 drop-shadow-md">
                🎲
              </div>
              <h3 className={`text-xl sm:text-2xl font-bold font-serif mb-2 ${isFestivalTime ? 'text-yellow-300' : 'text-yellow-400/80'}`}>
                Bầu Cua Tôm Cá
              </h3>
              <p className="text-xs sm:text-sm text-red-100/80 leading-relaxed min-h-10">
                Sòng cược náo nhiệt thời gian thực, tung xúc xắc và nhận thưởng liền tay!
              </p>

              <div className="mt-5 w-full pt-4 border-t border-yellow-400/20 flex items-center justify-between">
                {isFestivalTime ? (
                  <span className="text-[11px] font-bold text-green-300 bg-green-950/60 border border-green-500/40 px-3 py-1 rounded-full animate-pulse">
                    Đang mở sòng
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-red-200 bg-red-950/60 border border-red-500/40 px-3 py-1 rounded-full flex items-center gap-1">
                    <Lock size={12} /> Chưa mở sòng
                  </span>
                )}
                <span className="text-xs font-bold text-yellow-300 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Vào sòng cược <ChevronRight size={14} />
                </span>
              </div>
            </div>
          </Link>

          {/* 2. LÔ TÔ */}
          <Link
            href="/tro-choi/loto"
            className={`group block outline-none ${!isFestivalTime ? 'cursor-not-allowed' : ''}`}
            title={!isFestivalTime ? 'Chưa mở sòng (Khai hội lúc Giao Thừa) - Bấm để vào sòng xem luật & lịch sử' : 'Mua vé ngay'}
          >
            <div
              className={`h-full rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center transform transition-all duration-300 shadow-xl ${
                isFestivalTime
                  ? 'tet-glass-gold hover:-translate-y-2 hover:border-yellow-300'
                  : 'tet-glass opacity-60 grayscale cursor-not-allowed hover:opacity-85 hover:grayscale-40 hover:border-yellow-500/40'
              }`}
            >
              <div className="text-6xl mb-4 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300 drop-shadow-md">
                🎟️
              </div>
              <h3 className={`text-xl sm:text-2xl font-bold font-serif mb-2 ${isFestivalTime ? 'text-yellow-300' : 'text-yellow-400/80'}`}>
                Lô Tô Đầu Xuân
              </h3>
              <p className="text-xs sm:text-sm text-red-100/80 leading-relaxed min-h-10">
                Cùng chọn vé, hồi hộp dò số quay cầu, kinh báo rinh Jackpot siêu lộc!
              </p>

              <div className="mt-5 w-full pt-4 border-t border-yellow-400/20 flex items-center justify-between">
                {isFestivalTime ? (
                  <span className="text-[11px] font-bold text-amber-300 bg-amber-950/60 border border-amber-500/40 px-3 py-1 rounded-full animate-pulse">
                    Đang mở sòng
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-red-200 bg-red-950/60 border border-red-500/40 px-3 py-1 rounded-full flex items-center gap-1">
                    <Lock size={12} /> Chưa mở sòng
                  </span>
                )}
                <span className="text-xs font-bold text-yellow-300 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Mua vé ngay <ChevronRight size={14} />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
