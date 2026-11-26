'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Sparkles,
  TreePine,
  Gift,
  Share2,
  Copy,
  Check,
  Calendar,
  Loader2,
  ExternalLink,
  X,
} from 'lucide-react';
import api from '@/lib/api';
import { getValidAuthToken, clearAuthData } from '@/utils/auth';
import { TreeDetail, TreeTheme, ORNAMENT_LABELS, OrnamentType } from '@/types/tree.types';

export default function MyTetTreesPage() {
  const router = useRouter();

  const [trees, setTrees] = useState<TreeDetail[]>([]);
  const [sentGifts, setSentGifts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'trees' | 'sent-gifts'>('trees');
  const [loading, setLoading] = useState(true);

  // Modal tạo cây
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [treeName, setTreeName] = useState('');
  const [treeTheme, setTreeTheme] = useState<TreeTheme>('mai');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const token = getValidAuthToken();
    if (!token) {
      clearAuthData();
      router.replace('/login?session_expired=true');
      return;
    }

    const fetchData = async () => {
      try {
        const [treesRes, giftsRes] = await Promise.all([
          api.get('/trees/my'),
          api.get('/gifts/sent').catch(() => ({ data: [] })),
        ]);
        setTrees(Array.isArray(treesRes.data) ? treesRes.data : []);
        setSentGifts(Array.isArray(giftsRes.data) ? giftsRes.data : []);
      } catch (err) {
        console.error('Lỗi tải dữ liệu Cây Tết:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleCreateTree = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!treeName.trim()) {
      setCreateError('Vui lòng nhập tên Cây Tết!');
      return;
    }

    setCreating(true);
    setCreateError('');

    try {
      const res = await api.post('/trees', {
        name: treeName.trim(),
        year: currentYear,
        theme: treeTheme,
      });

      setTrees((prev) => [res.data, ...prev]);
      setShowCreateModal(false);
      setTreeName('');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setCreateError(Array.isArray(msg) ? msg[0] : msg || 'Tạo cây thất bại!');
    } finally {
      setCreating(false);
    }
  };

  const handleCopyLink = (treeId: string) => {
    const link = `${window.location.origin}/cay-tet/${treeId}`;
    navigator.clipboard.writeText(link);
    setCopiedId(treeId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const hasTreeThisYear = trees.some((t) => t.year === currentYear);

  if (loading) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-red-950 font-sans text-white">
        <div className="flex flex-col items-center gap-3">
          <Sparkles className="h-10 w-10 animate-spin text-yellow-300" />
          <p className="animate-pulse font-serif text-lg text-yellow-100">Đang chuẩn bị vườn xuân...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
      {/* BACKGROUND */}
      <div className="inset-0 z-[-2] fixed">
        <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
      </div>
      <div className="inset-0 z-10 bg-gradient-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

      <div className="relative z-20 max-w-5xl mx-auto">
        {/* TOP BAR CHUẨN CÂN ĐỐI */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
          <div className="flex-1 basis-0 flex items-center justify-start">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md shrink-0"
            >
              <ArrowLeft size={16} strokeWidth={2.5} />
              <span>Trang Chủ</span>
            </Link>
          </div>

          <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2 shrink-0 px-2 text-center">
            <Sparkles className="h-5 w-5 text-yellow-400" />
            Cây Tết Của Tôi
          </h1>

          <div className="flex-1 basis-0 flex items-center justify-end">
            {!hasTreeThisYear ? (
              <button
                onClick={() => setShowCreateModal(true)}
                className="tet-btn-gold px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg flex items-center gap-1.5 shrink-0"
              >
                <Plus size={16} />
                <span>Tạo Cây Tết</span>
              </button>
            ) : (
              <button
                onClick={() => setShowCreateModal(true)}
                className="tet-btn-gold px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg flex items-center gap-1.5 shrink-0"
              >
                <Plus size={16} />
                <span>Thêm Cây Mới</span>
              </button>
            )}
          </div>
        </div>

        {/* TABS */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-black/40 p-1.5 rounded-full border border-yellow-500/30 backdrop-blur-md">
            <button
              onClick={() => setActiveTab('trees')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'trees'
                  ? 'tet-btn-gold shadow-md'
                  : 'text-yellow-100/70 hover:text-yellow-200'
              }`}
            >
              Cây Tết Của Tôi ({trees.length})
            </button>
            <button
              onClick={() => setActiveTab('sent-gifts')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'sent-gifts'
                  ? 'tet-btn-gold shadow-md'
                  : 'text-yellow-100/70 hover:text-yellow-200'
              }`}
            >
              Lì Xì Đã Gửi ({sentGifts.length})
            </button>
          </div>
        </div>

        {/* TAB 1: CÂY TẾT CỦA TÔI */}
        {activeTab === 'trees' && (
          <div>
            {trees.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {trees.map((tree) => {
                  const isMai = tree.theme === 'mai';
                  const treeImg = isMai ? '/images/mai-tree.png' : '/images/dao-tree.png';

                  return (
                    <div
                      key={tree._id}
                      className="tet-glass-gold p-6 rounded-3xl shadow-xl flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-300 bg-yellow-400/10 px-3 py-1 rounded-full border border-yellow-400/30">
                            Xuân {tree.year} • {isMai ? 'Mai Vàng' : 'Đào Thắm'}
                          </span>
                          <span className="flex items-center gap-1 text-[11px] text-green-300 bg-green-950/60 border border-green-500/40 px-2 py-0.5 rounded-full font-bold">
                            Đang mở đón lộc
                          </span>
                        </div>

                        <div className="flex items-center gap-4 mb-5">
                          <div className="relative w-24 h-24 shrink-0 rounded-2xl bg-black/30 border border-yellow-400/20 p-2 flex items-center justify-center">
                            <Image src={treeImg} alt={tree.name} fill className="object-contain p-2" />
                          </div>
                          <div>
                            <h3 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text">
                              {tree.name}
                            </h3>
                            <p className="text-xs text-red-200/80 mt-1">
                              Mời bạn bè vào treo lì xì và gửi lời chúc đón Giao Thừa!
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-yellow-400/20 flex gap-2.5">
                        <Link
                          href={`/cay-tet/${tree._id}`}
                          className="flex-1 py-2.5 tet-btn-gold rounded-xl font-bold text-xs sm:text-sm text-center shadow-md flex items-center justify-center gap-1.5"
                        >
                          <span>Vào Xem Cây</span>
                          <ExternalLink size={14} />
                        </Link>

                        <button
                          onClick={() => handleCopyLink(tree._id)}
                          className="px-4 py-2.5 rounded-xl border border-yellow-400/30 bg-black/30 hover:bg-black/50 text-yellow-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition"
                          title="Sao chép link mời bạn bè"
                        >
                          {copiedId === tree._id ? <Check size={16} /> : <Copy size={16} />}
                          <span>{copiedId === tree._id ? 'Đã chép link' : 'Chép link'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 tet-glass p-8 rounded-3xl max-w-md mx-auto">
                <div className="text-6xl mb-4 animate-bounce">🎋</div>
                <h3 className="font-serif text-2xl font-bold text-yellow-300 mb-2">
                  Bạn Chưa Có Cây Tết
                </h3>
                <p className="text-xs sm:text-sm text-red-200 mb-6 leading-relaxed">
                  Tạo ngay một Cây Mai Vàng hoặc Cây Đào Thắm để bạn bè có thể treo lì xì và chúc mừng năm mới nhé!
                </p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="tet-btn-gold px-6 py-3 rounded-full text-sm font-bold shadow-xl inline-flex items-center gap-2"
                >
                  <Plus size={18} />
                  <span>Tạo Cây Tết Ngay</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LÌ XÌ ĐÃ GỬI */}
        {activeTab === 'sent-gifts' && (
          <div>
            {sentGifts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sentGifts.map((gift) => {
                  const ornament = ORNAMENT_LABELS[gift.ornamentType as OrnamentType] || ORNAMENT_LABELS.lixi;
                  const receiverName = gift.receiverId?.fullName || gift.receiverId?.username || 'Bạn';

                  return (
                    <div
                      key={gift._id}
                      className="tet-glass p-5 rounded-2xl flex items-start gap-4 border border-yellow-400/20"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-red-900/60 border border-yellow-400/40 flex items-center justify-center text-2xl shrink-0 shadow">
                        {ornament.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-sm text-yellow-300 truncate">
                            Gửi tới: {receiverName}
                          </h4>
                          <span className="text-[10px] text-yellow-100/60">
                            {new Date(gift.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <p className="text-xs text-white/80 line-clamp-2 italic font-handwriting text-base">
                          "{gift.content}"
                        </p>
                        <p className="text-[11px] text-yellow-200/50 mt-2">
                          Cây: {gift.treeId?.name || 'Cây Tết'} • {ornament.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 tet-glass p-8 rounded-3xl max-w-md mx-auto">
                <p className="text-4xl mb-3 opacity-80">🧧</p>
                <h3 className="font-serif text-lg font-bold text-yellow-300 mb-1">
                  Chưa Gửi Lì Xì Nào
                </h3>
                <p className="text-xs text-red-200">
                  Hãy ghé thăm Cây Tết của bạn bè để treo những phong bao may mắn đầu năm nhé!
                </p>
              </div>
            )}
          </div>
        )}

        {/* MODAL TẠO CÂY */}
        {showCreateModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
            onClick={() => setShowCreateModal(false)}
          >
            <div
              className="relative w-full max-w-md tet-glass-gold p-6 sm:p-8 rounded-3xl shadow-2xl border-2 border-yellow-400"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowCreateModal(false)}
                className="absolute top-4 right-4 text-red-200 hover:text-yellow-300 p-1 rounded-full transition-colors"
              >
                <X size={20} />
              </button>

              <div className="text-center mb-6">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10 border border-yellow-400/40 text-3xl shadow-inner">
                  🎋
                </div>
                <h2 className="font-serif text-2xl font-bold tet-gold-text">Tạo Cây Tết Mới</h2>
                <p className="text-xs text-yellow-100/70 mt-1">Xuân Ất Tỵ {currentYear}</p>
              </div>

              {createError && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-xs sm:text-sm">
                  {createError}
                </div>
              )}

              <form onSubmit={handleCreateTree} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-1.5">
                    Đặt tên cho Cây Tết:
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={treeName}
                    onChange={(e) => setTreeName(e.target.value)}
                    placeholder="Ví dụ: Cây Mai Tài Lộc Nhà Nam"
                    className="w-full rounded-xl border border-yellow-400/30 bg-black/40 py-2.5 px-3.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-2">
                    Chọn loại cây:
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTreeTheme('mai')}
                      className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 ${
                        treeTheme === 'mai'
                          ? 'border-yellow-300 bg-yellow-400/20 shadow-md'
                          : 'border-yellow-400/20 bg-black/30 hover:bg-white/5'
                      }`}
                    >
                      <span className="text-2xl">🌼</span>
                      <div>
                        <p className="text-xs font-bold text-yellow-300">Mai Vàng</p>
                        <p className="text-[10px] text-yellow-100/60">Phú quý phương Nam</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTreeTheme('dao')}
                      className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 ${
                        treeTheme === 'dao'
                          ? 'border-yellow-300 bg-yellow-400/20 shadow-md'
                          : 'border-yellow-400/20 bg-black/30 hover:bg-white/5'
                      }`}
                    >
                      <span className="text-2xl">🌸</span>
                      <div>
                        <p className="text-xs font-bold text-pink-300">Đào Phai</p>
                        <p className="text-[10px] text-yellow-100/60">Sắc thắm xứ Bắc</p>
                      </div>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creating || !treeName.trim()}
                  className="w-full py-3 tet-btn-gold rounded-full font-bold text-sm shadow-xl transition disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
                >
                  {creating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Đang ươm mầm cây...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Trồng Cây Đón Tết</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
