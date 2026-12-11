'use client';

import { useState } from 'react';
import { X, Sparkles, Share2, Check, Lock, Gift, User } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '@/lib/api';
import { TreeGift, ORNAMENT_LABELS } from '@/types/tree.types';

interface Props {
  isOpen: boolean;
  gift: TreeGift | null;
  treeName: string;
  isOwner?: boolean;
  onClose: () => void;
  onOpenedSuccess: (openedGift: TreeGift) => void;
}

export default function LixiRevealModal({
  isOpen,
  gift,
  treeName,
  isOwner,
  onClose,
  onOpenedSuccess,
}: Props) {
  const [opening, setOpening] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !gift) return null;

  const ornament = ORNAMENT_LABELS[gift.ornamentType] || ORNAMENT_LABELS.lixi;
  const senderName = gift.sender?.fullName || gift.sender?.username || 'Bạn tốt';
  const isUnlocked = gift.contentsUnlocked;
  const canOpenNow = isOwner && isUnlocked && !gift.isOpened;

  const handleOpenLixi = async () => {
    if (!canOpenNow || opening) return;
    setOpening(true);

    try {
      const res = await api.patch(`/gifts/${gift._id}/open`);
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
      });
      onOpenedSuccess(res.data);
    } catch (error) {
      console.error('Lỗi khi mở lì xì:', error);
    } finally {
      setOpening(false);
    }
  };

  const handleShare = () => {
    const text = `🧧 Nhận được lời chúc Tết từ ${senderName}: "${gift.content}" trên Cây Tết "${treeName}"! Cùng khai xuân đón lộc nhé! ✨`;
    if (navigator.share) {
      navigator.share({ title: 'Lời chúc Tết', text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md tet-glass-gold p-6 sm:p-8 rounded-3xl shadow-2xl border-2 border-yellow-400 text-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-red-200 hover:text-yellow-300 p-1 rounded-full transition-colors z-20"
        >
          <X size={20} />
        </button>

        {/* HEADER */}
        <div className="mb-4">
          <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400/10 border border-yellow-400/40 text-4xl shadow-inner">
            {ornament.icon}
          </div>
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-yellow-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{ornament.label} Đầu Xuân</span>
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <p className="text-xs text-yellow-100/70 mt-1">
            Gửi bởi: <strong className="text-yellow-300">{senderName}</strong>
          </p>
        </div>

        {/* TRƯỜNG HỢP 1: CHƯA ĐẾN GIỜ MỞ (ĐANG NIÊM PHONG) */}
        {!isUnlocked && !gift.content ? (
          <div className="my-6 p-6 rounded-2xl bg-black/40 border border-yellow-500/30 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-red-950/80 border border-yellow-400/40 flex items-center justify-center text-yellow-300 mb-3 shadow">
              <Lock size={22} />
            </div>
            <h3 className="font-serif text-lg font-bold text-yellow-300 mb-1">
              Đang Được Niêm Phong
            </h3>
            <p className="text-xs text-red-100/80 leading-relaxed max-w-xs">
              Phong bao lì xì này chứa lời chúc bí mật đầu năm và sẽ tự động mở khóa vào đúng thời khắc Giao Thừa thiêng liêng!
            </p>
          </div>
        ) : (
          <>
            {/* TRƯỜNG HỢP 2: ĐÃ ĐẾN GIỜ MỞ NHƯNG CHỦ CÂY CHƯA BẤM MỞ */}
            {!gift.isOpened && isOwner ? (
              <div className="my-6">
                <button
                  type="button"
                  onClick={handleOpenLixi}
                  disabled={opening}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-amber-600 to-red-700 text-white font-bold text-base shadow-2xl border-2 border-yellow-300 transform hover:scale-105 transition-all flex flex-col items-center gap-1.5"
                >
                  <span className="text-3xl animate-bounce">🧧</span>
                  <span>{opening ? 'Đang mở phong bao...' : 'Bấm Để Mở Phong Bao Lì Xì'}</span>
                  <span className="text-[11px] text-yellow-200 font-normal">Khai xuân nghênh lộc may mắn</span>
                </button>
              </div>
            ) : (
              /* TRƯỜNG HỢP 3: ĐÃ MỞ / ĐƯỢC PHÉP XEM LỜI CHÚC */
              <div className="my-6 p-6 rounded-2xl bg-gradient-to-b from-red-800/80 to-red-950/90 border border-yellow-400/40 shadow-inner">
                <p className="text-xs font-semibold text-yellow-300/80 uppercase tracking-widest mb-2">
                  Thiệp Chúc Xuân
                </p>
                <p className="font-handwriting text-xl sm:text-2xl text-yellow-100 leading-relaxed italic">
                  "{gift.content || 'Chúc bạn năm mới an khang thịnh vượng!'}"
                </p>
                {gift.openedAt && (
                  <p className="text-[10px] text-yellow-200/50 mt-4">
                    Đã mở lúc: {new Date(gift.openedAt).toLocaleTimeString('vi-VN')} ngày{' '}
                    {new Date(gift.openedAt).toLocaleDateString('vi-VN')}
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {/* NÚT THAO TÁC */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-full border border-yellow-400/30 bg-black/30 hover:bg-black/50 text-xs sm:text-sm font-semibold text-white/80 transition"
          >
            Đóng
          </button>

          {gift.content && (
            <button
              onClick={handleShare}
              className="flex-1 py-2.5 tet-btn-gold rounded-full text-xs sm:text-sm font-bold shadow-lg flex items-center justify-center gap-2"
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />}
              <span>{copied ? 'Đã sao chép' : 'Chia sẻ'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
