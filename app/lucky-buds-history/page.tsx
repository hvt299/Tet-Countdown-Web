'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Gift, Share2, Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { getValidAuthToken } from '@/utils/auth';

export default function LuckyBudsHistoryPage() {
    const router = useRouter();
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const token = getValidAuthToken();
            if (!token) return router.push('/login');

            try {
                const response = await api.get('/lucky-buds/history');
                setHistory(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error('Lỗi lấy lịch sử hái lộc:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [router]);

    const handleShare = async (item: any) => {
        const websiteUrl = window.location.origin;
        const shareText = `🧧 Khai xuân hái lộc, mình vừa bốc được ${item.coinsReceived} Xu Lộc kèm lời chúc: "${item.wishId?.content}"\n\nCùng hái lộc và xem chi tiết tại đây nhé:\n👉 ${websiteUrl}/xem-loc/${item._id}`;

        if (navigator.share) {
            try { await navigator.share({ title: 'Hái Lộc Đầu Xuân', text: shareText }); } catch (error) { }
        } else {
            navigator.clipboard.writeText(shareText);
            alert('Đã copy thông tin Lộc và Link Website! Bạn có thể dán lên Facebook/Zalo.');
        }
    };

    return (
        <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
            <div className="inset-0 z-[-2] fixed">
                <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
            </div>
            <div className="inset-0 z-10 bg-linear-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

            <div className="relative z-20 w-full max-w-5xl mx-auto">
                {/* TOP BAR CHUẨN CÂN ĐỐI */}
                <div className="festival-toolbar flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
                    <div className="flex-1 basis-0 flex items-center justify-start">
                        <Link
                            href="/hai-loc"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md shrink-0"
                        >
                            <ArrowLeft size={16} strokeWidth={2.5} />
                            <span>Về Cây Lộc</span>
                        </Link>
                    </div>

                    <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2 shrink-0 px-2 text-center">
                        <Sparkles className="h-5 w-5 text-yellow-400" />
                        Lịch Sử Hái Lộc
                    </h1>

                    <div className="flex-1 basis-0 flex items-center justify-end">
                        <div className="invisible pointer-events-none select-none px-4 py-2 text-sm" aria-hidden="true">
                            <span>Về Cây Lộc</span>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-yellow-300 animate-pulse font-bold text-lg font-serif">
                        Đang mở sổ lộc đầu năm...
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-16 tet-glass rounded-3xl p-8 max-w-md mx-auto shadow-2xl">
                        <div className="text-6xl mb-4 animate-bounce">🌳</div>
                        <h3 className="font-serif text-xl font-bold text-yellow-300 mb-2">Chưa Hái Lộc Lần Nào</h3>
                        <p className="text-red-200/90 text-sm mb-6">Bạn chưa hái lộc đầu xuân lần nào. Hãy ghé Cây Lộc để nhận may mắn nhé!</p>
                        <Link href="/hai-loc" className="tet-btn-gold px-6 py-2.5 rounded-full text-sm font-bold shadow-xl inline-block">
                            Đến Cây Lộc Ngay
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {history.map((item) => (
                            <div key={item._id} className="tet-glass-gold rounded-3xl p-6 shadow-xl hover:border-yellow-300 transition-all flex flex-col items-center text-center">
                                <div className="text-[11px] text-yellow-300/80 mb-3 bg-black/40 px-3 py-1 rounded-full border border-yellow-400/20">
                                    {new Date(item.pickedAt).toLocaleDateString('vi-VN')} • {new Date(item.pickedAt).toLocaleTimeString('vi-VN')}
                                </div>

                                <div className="w-20 h-20 bg-linear-to-br from-red-600 to-amber-600 rounded-full flex items-center justify-center border-2 border-yellow-300 shadow-[0_0_20px_rgba(234,179,8,0.4)] mb-4">
                                    <span className="text-2xl font-black text-yellow-200">{item.coinsReceived}</span>
                                    <span className="text-xs text-yellow-200 ml-1">🪙</span>
                                </div>

                                <div className="grow w-full mb-4">
                                    <div className="bg-black/30 p-4 rounded-2xl border border-yellow-500/20 h-full flex items-center justify-center">
                                        <p className="text-yellow-100 text-xs sm:text-sm font-serif leading-relaxed italic">
                                            “{item.wishId?.content}”
                                        </p>
                                    </div>
                                </div>

                                <div className="w-full flex gap-3 pt-3 border-t border-yellow-500/20">
                                    <Link
                                        href={`/xem-loc/${item._id}`}
                                        className="flex-1 py-2 rounded-xl bg-black/40 border border-yellow-400/30 text-yellow-300 text-xs font-semibold hover:bg-black/60 transition flex items-center justify-center gap-1.5"
                                    >
                                        <Gift size={14} />
                                        <span>Chi Tiết</span>
                                    </Link>
                                    <button
                                        onClick={() => handleShare(item)}
                                        className="py-2 px-3.5 rounded-xl tet-btn-gold text-xs font-bold shadow flex items-center gap-1"
                                        title="Khoe lộc đầu năm"
                                    >
                                        <Share2 size={13} />
                                        <span>Khoe</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
