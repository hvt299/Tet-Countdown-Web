'use client';

import { useState } from 'react';
import { X, Send, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '@/lib/api';
import { OrnamentType, ORNAMENT_LABELS } from '@/types/tree.types';

interface Props {
  isOpen: boolean;
  treeId: string;
  treeName: string;
  receiverName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const ORNAMENT_OPTIONS: OrnamentType[] = [
  'lixi',
  'thoi_vang',
  'cau_doi',
  'den_long',
  'phao_hoa',
  'dong_tien',
];

const THEME_OPTIONS = [
  { id: 'red_lixi', label: 'Đỏ May Mắn', color: 'bg-red-600' },
  { id: 'gold_lixi', label: 'Vàng Phú Quý', color: 'bg-amber-400' },
  { id: 'emerald_lixi', label: 'Xanh Trường Thọ', color: 'bg-emerald-600' },
];

export default function SendLixiModal({
  isOpen,
  treeId,
  treeName,
  receiverName,
  onClose,
  onSuccess,
}: Props) {
  const [ornamentType, setOrnamentType] = useState<OrnamentType>('lixi');
  const [theme, setTheme] = useState('red_lixi');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Vui lòng viết lời chúc xuân gửi đến bạn!');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/gifts', {
        treeId,
        content: content.trim(),
        ornamentType,
        theme,
      });

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg[0] : msg || 'Gửi lì xì thất bại, vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg tet-glass-gold p-6 sm:p-8 rounded-3xl shadow-2xl border-2 border-yellow-400/60"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-red-200 hover:text-yellow-300 p-1 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10 border border-yellow-400/40 text-3xl shadow-inner">
            🧧
          </div>
          <h2 className="font-serif text-2xl font-bold tet-gold-text">
            Treo Lì Xì & Gửi Lời Chúc
          </h2>
          <p className="text-xs sm:text-sm text-yellow-100/70 mt-1">
            Gửi tới <strong className="text-yellow-300">{receiverName}</strong> trên Cây{' '}
            <strong className="text-yellow-300">"{treeName}"</strong>
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-xs sm:text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* CHỌN LOẠI PHỤ KIỆN TREO */}
          <div>
            <label className="block text-xs font-semibold text-yellow-300 mb-2">
              Chọn vật phẩm treo cây:
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {ORNAMENT_OPTIONS.map((type) => {
                const info = ORNAMENT_LABELS[type];
                const isSelected = ornamentType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrnamentType(type)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-yellow-300 bg-yellow-400/20 scale-105 shadow-md'
                        : 'border-yellow-400/20 bg-black/30 hover:bg-yellow-400/10'
                    }`}
                  >
                    <span className="text-2xl mb-1">{info.icon}</span>
                    <span className="text-[10px] text-yellow-100 font-medium truncate w-full text-center">
                      {info.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CHỌN MÀU PHONG BAO */}
          <div>
            <label className="block text-xs font-semibold text-yellow-300 mb-2">
              Sắc màu may mắn:
            </label>
            <div className="flex gap-2.5">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition ${
                    theme === opt.id
                      ? 'border-yellow-300 bg-yellow-400/20 text-yellow-200'
                      : 'border-yellow-400/20 bg-black/30 text-white/70 hover:bg-white/5'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${opt.color} shadow-sm`} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* LỜI CHÚC XUÂN */}
          <div>
            <label className="block text-xs font-semibold text-yellow-300 mb-1.5">
              Thiệp chúc mừng xuân (niêm phong đến Giao Thừa):
            </label>
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Chúc bạn và gia đình năm mới vạn sự như ý, tỷ sự như mơ, triệu triệu bất ngờ..."
              className="w-full rounded-2xl border border-yellow-400/30 bg-black/50 p-3.5 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400/40"
            />
            <div className="text-right text-[11px] text-yellow-100/50 mt-1">
              {content.length}/2000 ký tự
            </div>
          </div>

          {/* NÚT GỬI */}
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="w-full py-3 tet-btn-gold rounded-full font-bold text-sm shadow-xl transition disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Đang niêm phong lì xì...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Treo Lì Xì Lên Cây</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
