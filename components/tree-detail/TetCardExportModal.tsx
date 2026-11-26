'use client';

import { useState, useRef } from 'react';
import { toPng, toJpeg } from 'html-to-image';
import { X, Download, Sparkles, Check, Loader2, Camera } from 'lucide-react';
import Image from 'next/image';
import { TreeDetail, TreeGift } from '@/types/tree.types';

interface Props {
  isOpen: boolean;
  tree: TreeDetail;
  gifts: TreeGift[];
  onClose: () => void;
}

export default function TetCardExportModal({ isOpen, tree, gifts, onClose }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<'png' | 'jpg'>('png');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  if (!isOpen) return null;

  const ownerName =
    typeof tree.ownerId === 'object' && tree.ownerId
      ? (tree.ownerId as any).fullName || (tree.ownerId as any).username || 'Gia Chủ'
      : 'Gia Chủ';

  const isMai = tree.theme === 'mai';
  const treeImg = isMai ? '/images/mai-tree.png' : '/images/dao-tree.png';

  const givers = Array.from(
    new Set(
      gifts
        .map((g) => g.sender?.fullName || g.sender?.username)
        .filter(Boolean) as string[],
    ),
  ).slice(0, 6);

  const handleDownload = async () => {
    if (!cardRef.current || isExporting) return;
    setIsExporting(true);
    setExportSuccess(false);

    try {
      await new Promise((r) => setTimeout(r, 150));
      const node = cardRef.current;
      const width = node.offsetWidth;
      const height = node.offsetHeight;

      const dataUrl =
        format === 'png'
          ? await toPng(node, {
              cacheBust: true,
              pixelRatio: 2,
              backgroundColor: '#2a0707',
              width,
              height,
            })
          : await toJpeg(node, {
              quality: 0.95,
              pixelRatio: 2,
              backgroundColor: '#2a0707',
              width,
              height,
            });

      const fileName = `thiep-tet-${tree.name.replace(/\s+/g, '-').toLowerCase()}-${tree.year}.${format}`;
      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      link.click();

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err) {
      console.error('Lỗi xuất ảnh thiệp:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg tet-glass-gold p-6 rounded-3xl shadow-2xl border-2 border-yellow-400 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-red-200 hover:text-yellow-300 p-1 rounded-full transition-colors z-20"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-yellow-300">
            <Camera size={15} />
            <span>Xuất Thiệp Chúc Xuân</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text mt-1">
            Thiệp Tết Độc Bản
          </h2>
        </div>

        {/* KHUNG THIỆP ĐỂ XUẤT ẢNH */}
        <div
          ref={cardRef}
          className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden p-6 text-center border-4 border-double border-yellow-400 bg-gradient-to-b from-[#4a0a0a] via-[#2d0505] to-[#1a0202] text-white flex flex-col justify-between shadow-inner"
        >
          {/* HOA VĂN 4 GÓC */}
          <div className="absolute top-2 left-2 text-yellow-400 text-xl pointer-events-none">❖</div>
          <div className="absolute top-2 right-2 text-yellow-400 text-xl pointer-events-none">❖</div>
          <div className="absolute bottom-2 left-2 text-yellow-400 text-xl pointer-events-none">❖</div>
          <div className="absolute bottom-2 right-2 text-yellow-400 text-xl pointer-events-none">❖</div>

          {/* TIÊU ĐỀ THIỆP */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-yellow-300">
              Cung Chúc Tân Xuân • {tree.year}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-yellow-200 mt-1 drop-shadow">
              {tree.name}
            </h3>
            <p className="text-xs text-red-200 mt-0.5">Gia chủ: {ownerName}</p>
          </div>

          {/* HÌNH CÂY TẾT THU NHỎ */}
          <div className="relative w-full h-44 my-auto flex items-center justify-center">
            <Image src={treeImg} alt="Cây Tết" fill className="object-contain" priority />
          </div>

          {/* NGƯỜI GỬI LỜI CHÚC & LỜI CHÚC TẾT */}
          <div>
            {givers.length > 0 && (
              <div className="mb-2">
                <p className="text-[10px] text-yellow-300/80 uppercase tracking-wider">
                  Bạn bè đã treo lì xì:
                </p>
                <p className="text-xs text-yellow-100 font-medium truncate max-w-xs mx-auto">
                  {givers.join(' • ')} {gifts.length > givers.length ? `+${gifts.length - givers.length}` : ''}
                </p>
              </div>
            )}

            <div className="border-t border-yellow-400/20 pt-2 text-[10px] text-yellow-200/60 flex items-center justify-between">
              <span>Tết Countdown</span>
              <span>Vạn sự như ý - An khang thịnh vượng</span>
            </div>
          </div>
        </div>

        {/* LỰA CHỌN ĐỊNH DẠNG & NÚT TẢI */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex bg-black/40 rounded-xl p-1 border border-yellow-400/20 text-xs">
            <button
              onClick={() => setFormat('png')}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                format === 'png' ? 'bg-yellow-400 text-red-950' : 'text-white/70'
              }`}
            >
              PNG
            </button>
            <button
              onClick={() => setFormat('jpg')}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                format === 'jpg' ? 'bg-yellow-400 text-red-950' : 'text-white/70'
              }`}
            >
              JPG
            </button>
          </div>

          <button
            onClick={handleDownload}
            disabled={isExporting}
            className="flex-1 py-2.5 tet-btn-gold rounded-full text-xs sm:text-sm font-bold shadow-xl flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Đang xuất ảnh...</span>
              </>
            ) : exportSuccess ? (
              <>
                <Check size={16} />
                <span>Đã Tải Thành Công!</span>
              </>
            ) : (
              <>
                <Download size={16} />
                <span>Tải Ảnh Thiệp ({format.toUpperCase()})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
