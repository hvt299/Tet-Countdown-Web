'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { TreeDetail, TreeGift, ORNAMENT_LABELS, OrnamentType } from '@/types/tree.types';
import { Sparkles } from 'lucide-react';

interface Props {
  tree: TreeDetail;
  gifts: TreeGift[];
  onSelectGift: (gift: TreeGift) => void;
  onOpenSendModal?: () => void;
  isOwner?: boolean;
}

// 12 vị trí treo phụ kiện đẹp mắt trên các cành cây
const HANG_POSITIONS = [
  { top: '22%', left: '46%' },
  { top: '30%', left: '30%' },
  { top: '32%', left: '68%' },
  { top: '42%', left: '22%' },
  { top: '44%', left: '50%' },
  { top: '45%', left: '76%' },
  { top: '56%', left: '16%' },
  { top: '58%', left: '38%' },
  { top: '60%', left: '62%' },
  { top: '62%', left: '84%' },
  { top: '72%', left: '28%' },
  { top: '74%', left: '72%' },
];

export default function TetTreeScene({
  tree,
  gifts,
  onSelectGift,
  onOpenSendModal,
  isOwner,
}: Props) {
  const isMai = tree.theme === 'mai';
  const isQuat = tree.theme === 'quat';

  const treeImage = isMai
    ? '/images/mai-tree.png'
    : isQuat
    ? '/images/mai-tree.png'
    : '/images/dao-tree.png';

  const themeTitle = isMai
    ? 'Mai Vàng Phú Quý'
    : isQuat
    ? 'Quất Cảnh Tài Lộc'
    : 'Đào Thắm Nghênh Xuân';

  return (
    <div className="relative w-full max-w-4xl mx-auto rounded-3xl overflow-hidden border border-yellow-400/30 bg-gradient-to-b from-[#3a0a0a] via-[#1c0404] to-[#120202] shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl p-4 sm:p-8">
      {/* GLOW VÀNG VÀ ÁNH TRĂNG */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-3/4 h-3/4 rounded-full bg-gradient-to-b from-yellow-500/15 via-red-500/10 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-6 right-8 w-16 h-16 rounded-full bg-gradient-to-br from-yellow-100 to-amber-300 opacity-80 shadow-[0_0_40px_rgba(254,240,138,0.5)] pointer-events-none" />

      {/* HEADER CỦA CÂY */}
      <div className="relative z-10 text-center mb-4">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-yellow-300/80 bg-black/40 px-3 py-1 rounded-full border border-yellow-400/20">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          <span>{themeTitle} • Xuân {tree.year}</span>
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
        </div>
        <h2 className="font-serif text-2xl sm:text-4xl font-bold tet-gold-text mt-2">
          {tree.name}
        </h2>
      </div>

      {/* KHUNG CÂY TẾT CHÍNH */}
      <div className="relative w-full aspect-[4/4.5] sm:aspect-[4/3.8] max-h-[640px] flex items-center justify-center">
        {/* HÌNH CÂY CỔ THỤ */}
        <div className="relative w-full h-full animate-swing">
          <Image
            src={treeImage}
            alt="Cây Tết"
            fill
            className="object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.7)]"
            priority
          />
        </div>

        {/* VỊ TRÍ CÁC PHONG BAO LÌ XÌ & PHỤ KIỆN TREO CÂY */}
        {gifts.slice(0, 12).map((gift, idx) => {
          const pos = HANG_POSITIONS[idx] || HANG_POSITIONS[0];
          const ornament = ORNAMENT_LABELS[gift.ornamentType] || ORNAMENT_LABELS.lixi;
          const senderName = gift.sender?.fullName || gift.sender?.username || 'Bạn tốt';

          return (
            <div
              key={gift._id}
              style={{ top: pos.top, left: pos.left }}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
              onClick={() => onSelectGift(gift)}
            >
              {/* DÂY TREO */}
              <div className="w-0.5 h-5 bg-gradient-to-b from-yellow-300 to-red-600 mx-auto -mb-1 animate-pulse" />

              {/* PHỤ KIỆN ĐUNG ĐƯA */}
              <div
                className={`relative flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl shadow-xl border border-yellow-300/60 backdrop-blur-md transform transition-all duration-300 group-hover:scale-125 group-hover:-translate-y-1 ${
                  gift.isOpened
                    ? 'bg-amber-900/80 border-yellow-400/40 opacity-90'
                    : 'bg-gradient-to-br from-red-600 to-red-900 animate-bounce-slow shadow-[0_0_15px_rgba(234,179,8,0.4)]'
                }`}
              >
                <span className="text-xl sm:text-2xl drop-shadow-md">
                  {ornament.icon}
                </span>

                {/* BADGE MỞ LÌ XÌ */}
                {gift.isOpened && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-green-500 text-[9px] font-bold text-white shadow">
                    ✓
                  </span>
                )}
              </div>

              {/* TOOLTIP HIỆN TÊN NGƯỜI TREO */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-30">
                <div className="bg-black/90 text-yellow-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-yellow-400/40 shadow-xl whitespace-nowrap">
                  {senderName} • {ornament.label}
                </div>
                <div className="w-2 h-2 bg-black/90 rotate-45 -mt-1 border-r border-b border-yellow-400/40" />
              </div>
            </div>
          );
        })}

        {/* NÚT TREO LÌ XÌ & LỜI CHÚC TRỰC TIẾP TRÊN CẢNH CÂY */}
        {onOpenSendModal && (
          <button
            onClick={onOpenSendModal}
            className="absolute bottom-4 right-4 z-20 tet-btn-gold px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-1.5 hover:scale-105 transition-transform"
          >
            <span>🧧 {isOwner ? 'Treo Lời Chúc Mới' : 'Treo Lì Xì & Lời Chúc'}</span>
          </button>
        )}

        {/* THÔNG BÁO KHI CÂY CHƯA CÓ PHONG BAO NÀO */}
        {gifts.length === 0 && (
          <div className="absolute bottom-16 sm:bottom-6 left-4 z-20 max-w-[260px] sm:max-w-xs bg-black/60 border border-yellow-400/30 p-2.5 sm:p-3 rounded-2xl backdrop-blur-md text-left shadow-lg pointer-events-none">
            <p className="text-yellow-300 font-bold text-xs flex items-center gap-1 mb-0.5">
              <span>🌸 Cây Tết đón lộc đầu xuân</span>
            </p>
            <p className="text-[11px] text-red-100/80 leading-relaxed">
              Cây Tết đang sẵn sàng đón nhận những phong bao may mắn và câu chúc rực rỡ từ bạn bè!
            </p>
          </div>
        )}
      </div>

      {/* THỐNG KÊ NHẸ */}
      <div className="mt-4 pt-3 border-t border-yellow-400/15 flex items-center justify-between text-xs text-yellow-100/70">
        <p>✨ Tổng phụ kiện: <strong className="text-yellow-300">{gifts.length}</strong> phong bao & câu chúc</p>
        <p className="italic">Giao Thừa mở lì xì đón lộc!</p>
      </div>
    </div>
  );
}
