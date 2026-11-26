'use client';

import { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Share2,
  Copy,
  Check,
  Camera,
  Sparkles,
  Plus,
  ChevronLeft,
  ChevronRight,
  Settings,
  X,
} from 'lucide-react';
import api from '@/lib/api';
import { getValidAuthToken } from '@/utils/auth';
import { TreeDetail, TreeGift, TreeTheme } from '@/types/tree.types';
import TetTreeScene from '@/components/tree-detail/TetTreeScene';
import SendLixiModal from '@/components/tree-detail/SendLixiModal';
import LixiRevealModal from '@/components/tree-detail/LixiRevealModal';
import TetCardExportModal from '@/components/tree-detail/TetCardExportModal';

export default function TreeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [treeData, setTreeData] = useState<TreeDetail | null>(null);
  const [gifts, setGifts] = useState<TreeGift[]>([]);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [selectedGift, setSelectedGift] = useState<TreeGift | null>(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Edit Tree Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editTheme, setEditTheme] = useState<TreeTheme>('mai');
  const [updatingTree, setUpdatingTree] = useState(false);
  const [updateError, setUpdateError] = useState('');

  const fetchTree = async (p = 1) => {
    try {
      const res = await api.get(`/trees/${id}?page=${p}&limit=12`);
      const { tree, isOwner: ownerFlag, gifts: giftList, pagination } = res.data;
      setTreeData(tree);
      setIsOwner(Boolean(ownerFlag));
      setGifts(giftList || []);
      setTotalPages(pagination?.totalPages || 1);
      if (tree) {
        setEditName(tree.name);
        setEditTheme(tree.theme);
      }
    } catch (err) {
      console.error('Lỗi tải Cây Tết:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTree(page);
  }, [id, page]);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleUpdateTree = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      setUpdateError('Tên cây không được để trống!');
      return;
    }

    setUpdatingTree(true);
    setUpdateError('');

    try {
      const res = await api.patch(`/trees/${id}`, {
        name: editName.trim(),
        theme: editTheme,
      });
      setTreeData((prev) => (prev ? { ...prev, name: res.data.name, theme: res.data.theme } : null));
      setShowEditModal(false);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setUpdateError(Array.isArray(msg) ? msg[0] : msg || 'Chỉnh sửa thất bại!');
    } finally {
      setUpdatingTree(false);
    }
  };

  const handleGiftOpenedSuccess = (updatedGift: TreeGift) => {
    setGifts((prev) =>
      prev.map((g) => (g._id === updatedGift._id ? { ...g, ...updatedGift, isOpened: true } : g)),
    );
    setSelectedGift((prev) => (prev ? { ...prev, ...updatedGift, isOpened: true } : null));
  };

  if (loading) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-red-950 font-sans text-white">
        <div className="flex flex-col items-center gap-3">
          <Sparkles className="h-10 w-10 animate-spin text-yellow-300" />
          <p className="animate-pulse font-serif text-lg text-yellow-100">Đang nở hoa đón lộc...</p>
        </div>
      </main>
    );
  }

  if (!treeData) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-red-950 font-sans text-white p-4">
        <div className="text-center tet-glass p-8 rounded-3xl max-w-sm">
          <p className="text-4xl mb-3">🏮</p>
          <h2 className="font-serif text-xl font-bold text-yellow-300 mb-2">Không tìm thấy Cây Tết!</h2>
          <p className="text-xs text-red-200 mb-6">Cây Tết này có thể đã kết thúc hoặc không tồn tại.</p>
          <Link href="/" className="tet-btn-gold px-5 py-2.5 rounded-full text-xs font-bold inline-block">
            Về Trang Chủ
          </Link>
        </div>
      </main>
    );
  }

  const ownerName =
    typeof treeData.ownerId === 'object' && treeData.ownerId
      ? (treeData.ownerId as any).fullName || (treeData.ownerId as any).username || 'Gia Chủ'
      : 'Gia Chủ';

  return (
    <main className="relative min-h-screen font-sans overflow-x-hidden py-8 px-4 selection:bg-yellow-400 selection:text-red-950">
      {/* BACKGROUND */}
      <div className="inset-0 z-[-2] fixed">
        <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
      </div>
      <div className="inset-0 z-10 bg-gradient-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

      <div className="relative z-20 max-w-5xl mx-auto">
        {/* TOP BAR */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-yellow-500/20">
          <Link
            href="/cay-tet"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-3.5 py-1.5 rounded-full border border-yellow-500/30 backdrop-blur-md"
          >
            <ArrowLeft size={16} strokeWidth={2.5} />
            <span>Vườn Cây</span>
          </Link>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setShowExportModal(true)}
              className="px-3.5 py-1.5 rounded-full border border-yellow-400/40 bg-black/40 hover:bg-yellow-400/20 text-yellow-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition backdrop-blur-md"
              title="Xuất thiệp chúc xuân"
            >
              <Camera size={15} />
              <span className="hidden sm:inline">Xuất Thiệp Tết</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="px-3.5 py-1.5 rounded-full border border-yellow-400/40 bg-black/40 hover:bg-yellow-400/20 text-yellow-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition backdrop-blur-md"
              title="Chia sẻ Cây Tết"
            >
              {copied ? <Check size={15} /> : <Share2 size={15} />}
              <span className="hidden sm:inline">{copied ? 'Đã sao chép' : 'Chia sẻ'}</span>
            </button>

            {isOwner && (
              <button
                onClick={() => setShowEditModal(true)}
                className="px-3.5 py-1.5 rounded-full border border-yellow-400/40 bg-black/40 hover:bg-yellow-400/20 text-yellow-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition backdrop-blur-md"
                title="Chỉnh sửa Cây Tết"
              >
                <Settings size={15} />
                <span className="hidden sm:inline">Chỉnh Sửa</span>
              </button>
            )}

            <button
              onClick={() => setShowSendModal(true)}
              className="tet-btn-gold px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-lg flex items-center gap-1"
            >
              <Plus size={16} />
              <span>{isOwner ? 'Treo Lời Chúc' : 'Treo Lì Xì'}</span>
            </button>
          </div>
        </div>

        {/* MAIN TREE SCENE */}
        <TetTreeScene
          tree={treeData}
          gifts={gifts}
          isOwner={isOwner}
          onSelectGift={(gift) => setSelectedGift(gift)}
          onOpenSendModal={() => setShowSendModal(true)}
        />

        {/* PHÂN TRANG NẾU CÓ NHIỀU HƠN 12 PHONG BAO */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 rounded-full border border-yellow-400/30 bg-black/40 text-yellow-300 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-xs sm:text-sm font-semibold text-yellow-200">
              Trang {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-2 rounded-full border border-yellow-400/30 bg-black/40 text-yellow-300 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* MODAL CHỈNH SỬA CÂY (DÀNH CHO CHỦ CÂY) */}
        {showEditModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
            onClick={() => setShowEditModal(false)}
          >
            <div
              className="relative w-full max-w-md tet-glass-gold p-6 sm:p-8 rounded-3xl shadow-2xl border-2 border-yellow-400"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowEditModal(false)}
                className="absolute top-4 right-4 text-red-200 hover:text-yellow-300 p-1 rounded-full transition-colors"
              >
                <X size={20} />
              </button>

              <div className="text-center mb-6">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10 border border-yellow-400/40 text-3xl shadow-inner">
                  🎋
                </div>
                <h2 className="font-serif text-2xl font-bold tet-gold-text">Chỉnh Sửa Cây Tết</h2>
                <p className="text-xs text-yellow-100/70 mt-1">Thay đổi tên hoặc phong cách cây xuân</p>
              </div>

              {updateError && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-xs sm:text-sm">
                  {updateError}
                </div>
              )}

              <form onSubmit={handleUpdateTree} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-yellow-300 mb-1.5">
                    Tên Cây Tết
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-yellow-400/30 text-white placeholder-red-300/40 focus:outline-none focus:border-yellow-400 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-yellow-300 mb-2">
                    Phong Cách Cây
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setEditTheme('mai')}
                      className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition ${
                        editTheme === 'mai'
                          ? 'border-yellow-400 bg-yellow-400/20 shadow-md'
                          : 'border-white/10 bg-black/20 hover:border-yellow-400/40'
                      }`}
                    >
                      <span className="text-2xl">🌼</span>
                      <span className="text-xs font-bold text-yellow-200">Mai Vàng Phú Quý</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditTheme('dao')}
                      className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition ${
                        editTheme === 'dao'
                          ? 'border-yellow-400 bg-yellow-400/20 shadow-md'
                          : 'border-white/10 bg-black/20 hover:border-yellow-400/40'
                      }`}
                    >
                      <span className="text-2xl">🌸</span>
                      <span className="text-xs font-bold text-pink-200">Đào Thắm Nghênh Xuân</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={updatingTree}
                    className="w-full py-3 tet-btn-gold rounded-full font-bold text-sm shadow-xl flex items-center justify-center gap-2"
                  >
                    <span>{updatingTree ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL TREO LÌ XÌ */}
        {showSendModal && (
          <SendLixiModal
            isOpen={showSendModal}
            treeId={treeData._id}
            treeName={treeData.name}
            receiverName={ownerName}
            onClose={() => setShowSendModal(false)}
            onSuccess={() => fetchTree(page)}
          />
        )}

        {/* MODAL MỞ / XEM LÌ XÌ */}
        {selectedGift && (
          <LixiRevealModal
            isOpen={Boolean(selectedGift)}
            gift={selectedGift}
            treeName={treeData.name}
            isOwner={isOwner}
            onClose={() => setSelectedGift(null)}
            onOpenedSuccess={handleGiftOpenedSuccess}
          />
        )}

        {/* MODAL XUẤT ẢNH THIỆP TẾT */}
        {showExportModal && (
          <TetCardExportModal
            isOpen={showExportModal}
            tree={treeData}
            gifts={gifts}
            onClose={() => setShowExportModal(false)}
          />
        )}
      </div>
    </main>
  );
}
