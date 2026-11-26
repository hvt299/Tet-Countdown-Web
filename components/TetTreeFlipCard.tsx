'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Calendar, Sparkles, RefreshCw, Trees, Flower2 } from 'lucide-react';

interface TetTreeFlipCardProps {
  isFestivalTime: boolean;
  lunarYearName: string;
  enableFlip?: boolean;
}

export default function TetTreeFlipCard({
  isFestivalTime,
  lunarYearName,
  enableFlip = true,
}: TetTreeFlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedTree, setSelectedTree] = useState<'mai' | 'dao'>('mai');

  // Chỉ cho phép lật khi đang trong thời gian mở hội Tết (Giao Thừa Mùng 1 - Mùng 10)
  const canFlip = isFestivalTime && enableFlip;

  // Giao diện tĩnh (Mặt trước)
  const renderFrontContent = () => {
    if (isFestivalTime) {
      return (
        <div className="w-full rounded-3xl border border-yellow-400/35 bg-black/40 p-5 text-center shadow-2xl backdrop-blur-xl md:p-6 transition-all hover:border-yellow-400/50">
          <div className="relative mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-yellow-300/50 bg-gradient-to-br from-red-800 to-red-950 shadow-[0_0_25px_rgba(234,179,8,0.2)]">
              <span className="text-3xl">🌸</span>
            </div>
            {canFlip && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(true);
                }}
                title="Lật thẻ ngắm Cây Mai Vàng & Đào Thắm"
                aria-label="Lật thẻ ngắm Cây Mai Vàng & Đào Thắm"
                className="absolute right-0 top-0 flex items-center gap-1 rounded-full border border-yellow-300/40 bg-black/60 px-2.5 py-1 text-[11px] font-medium text-yellow-200 shadow-md backdrop-blur-md transition-all hover:scale-105 hover:border-yellow-300 hover:text-yellow-100 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3 animate-spin text-yellow-300" style={{ animationDuration: '8s' }} />
                <span>Xem Cây</span>
              </button>
            )}
          </div>

          <h2 className="mb-2 font-serif text-xl font-bold text-yellow-300 md:text-2xl">
            Cây Tết Diệu Kỳ
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-red-100/90">
            Mỗi độ xuân về, một cây lộc biếc đơm hoa, lưu giữ ước nguyện và tài lộc đầu năm.
          </p>

          <div className="my-4 h-px bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent" />

          <div className="space-y-2.5 text-left text-xs sm:text-sm text-white/85">
            <p className="flex items-start gap-2.5">
              <span className="text-base shrink-0">🎋</span>
              <span>Mai vàng phú quý, Đào thắm trường thọ rước lộc vào nhà.</span>
            </p>
            <p className="flex items-start gap-2.5">
              <span className="text-base shrink-0">🧧</span>
              <span>Treo bao lì xì may mắn và gửi gắm lời chúc bình an.</span>
            </p>
            <p className="flex items-start gap-2.5">
              <span className="text-base shrink-0">✨</span>
              <span>Hội xuân mở cửa từ Giao Thừa đến hết Mùng 10 Tết.</span>
            </p>
          </div>
        </div>
      );
    }

    // Giao diện khi Chưa tới Tết (hoặc đã kết thúc hội) - Thẻ tĩnh 100%
    return (
      <div className="w-full rounded-3xl border border-yellow-400/30 bg-black/45 p-5 text-center shadow-2xl backdrop-blur-xl md:p-6">
        <div className="relative mb-4 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-yellow-300/40 bg-gradient-to-br from-amber-800/70 to-red-950/90 shadow-[0_0_25px_rgba(234,179,8,0.2)]">
            <Calendar className="h-8 w-8 text-yellow-300" />
          </div>
        </div>

        <h2 className="mb-2 font-serif text-xl font-bold text-yellow-300 md:text-2xl">
          Hẹn Bạn Ở Thời Khắc Giao Thừa!
        </h2>
        <p className="text-xs sm:text-sm text-yellow-100/80 mb-2">
          Xuân {lunarYearName} Đang Đến Gần
        </p>

        <div className="my-3.5 h-px bg-gradient-to-r from-transparent via-yellow-400/35 to-transparent" />

        <div className="space-y-2.5 text-left text-xs sm:text-sm text-white/80">
          <p className="flex items-start gap-2.5">
            <span className="text-base shrink-0">🌸</span>
            <span>Trồng và trang trí Cây Mai, Cây Đào rực rỡ đón mừng năm mới.</span>
          </p>
          <p className="flex items-start gap-2.5">
            <span className="text-base shrink-0">🧧</span>
            <span>Xin chữ Thư Pháp Ông Đồ AI và hái lộc đầu xuân may mắn.</span>
          </p>
          <p className="flex items-start gap-2.5">
            <span className="text-base shrink-0">🎲</span>
            <span>Tham gia hội chợ trò chơi dân gian Bầu Cua, Lô Tô nhận thưởng.</span>
          </p>
        </div>
      </div>
    );
  };

  // Nếu không đủ điều kiện lật, trả về giao diện thẻ tĩnh 100%
  if (!canFlip) {
    return (
      <div className="w-full">
        {renderFrontContent()}
      </div>
    );
  }

  // Giao diện lật 3D (chỉ kích hoạt khi Tới Tết)
  return (
    <div
      className="group relative w-full [perspective:1200px]"
      style={{ minHeight: '340px' }}
    >
      <div
        className={`relative w-full h-full transition-transform duration-700 ease-out [transform-style:preserve-3d] ${
          isFlipped ? '[transform:rotateY(180deg)]' : ''
        }`}
      >
        {/* MẶT TRƯỚC (FRONT) */}
        <div
          className="w-full [backface-visibility:hidden] cursor-pointer"
          onClick={() => setIsFlipped(true)}
        >
          {renderFrontContent()}
        </div>

        {/* MẶT SAU (BACK) - CÂY MAI / CÂY ĐÀO LUNG LINH */}
        <div
          className="absolute inset-0 w-full h-full rounded-3xl border border-yellow-400/40 bg-gradient-to-b from-red-950/95 via-black/85 to-amber-950/90 p-4 sm:p-5 text-center shadow-2xl backdrop-blur-xl [backface-visibility:hidden] [transform:rotateY(180deg)] flex flex-col items-center justify-between cursor-pointer"
          onClick={() => setIsFlipped(false)}
        >
          {/* HEADER MẶT SAU & NÚT CHỌN CÂY MAI / CÂY ĐÀO */}
          <div className="flex w-full items-center justify-between gap-1">
            {/* CỤM NÚT ĐỔI MAI / ĐÀO */}
            <div
              className="inline-flex rounded-full border border-yellow-400/30 bg-black/60 p-0.5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedTree('mai')}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-all ${
                  selectedTree === 'mai'
                    ? 'bg-yellow-400 text-red-950 shadow-sm'
                    : 'text-yellow-200/80 hover:text-yellow-100'
                }`}
              >
                🌼 Mai Vàng
              </button>
              <button
                type="button"
                onClick={() => setSelectedTree('dao')}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-all ${
                  selectedTree === 'dao'
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'text-yellow-200/80 hover:text-yellow-100'
                }`}
              >
                🌸 Đào Thắm
              </button>
            </div>

            {/* NÚT LẬT LẠI */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
              title="Quay lại thông tin"
              aria-label="Quay lại thông tin"
              className="flex items-center gap-1 rounded-full border border-yellow-300/40 bg-black/60 px-2 py-0.5 text-[11px] font-medium text-yellow-200 transition-all hover:scale-105 hover:text-white"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Lật lại</span>
            </button>
          </div>

          {/* HÌNH ẢNH CÂY TẾT LUNG LINH */}
          <div className="relative my-auto flex items-center justify-center py-1">
            <div className="relative">
              <img
                src={selectedTree === 'mai' ? '/images/mai-tree.png' : '/images/dao-tree.png'}
                alt={selectedTree === 'mai' ? 'Cây Mai Vàng Phú Quý' : 'Cây Đào Hồng May Mắn'}
                className="max-h-44 sm:max-h-48 w-auto object-contain drop-shadow-[0_0_25px_rgba(234,179,8,0.4)] transition-transform duration-300 group-hover:scale-105"
                draggable={false}
              />
              {/* Ánh sáng lung linh nhẹ bao quanh cây */}
              <div
                className={`pointer-events-none absolute inset-0 -m-3 rounded-full blur-xl ${
                  selectedTree === 'mai' ? 'bg-yellow-400/20' : 'bg-pink-500/20'
                }`}
              />
            </div>
          </div>

          {/* FOOTER MẶT SAU */}
          <div className="w-full">
            <p className="font-serif text-sm font-bold text-yellow-300">
              {selectedTree === 'mai' ? '🌼 Mai Vàng Phú Quý' : '🌸 Đào Thắm Cát Tường'}
            </p>
            <p className="mt-0.5 text-[11px] text-white/60">
              Xuân {lunarYearName} • Nhấn vào thẻ để quay lại
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
