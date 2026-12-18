'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ScrollText, Share2, Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { getValidAuthToken } from '@/utils/auth';

export default function CalligraphyHistoryPage() {
    const router = useRouter();
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const token = getValidAuthToken();
            if (!token) return router.push('/login');

            try {
                const response = await api.get('/calligraphy/history');
                setHistory(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error('Lỗi lấy lịch sử xin chữ:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [router]);

    const handleShare = async (item: any) => {
        const websiteUrl = window.location.origin;
        const shareText = `🧧 Khai bút đầu Xuân, Ông Đồ tặng mình chữ "${item.givenWord}" (${item.vietnameseMeaning})\n\n📜 Thơ tặng:\n${item.poem}\n\nCùng xem chi tiết bức thư pháp tại đây nhé:\n👉 ${websiteUrl}/chu-ong-do/${item._id}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Chữ Ông Đồ - Tết Countdown',
                    text: shareText,
                });
            } catch (error) {}
        } else {
            navigator.clipboard.writeText(shareText);
            alert('Đã copy lời chúc và Link Website vào khay nhớ tạm! Bạn có thể dán lên Facebook/Zalo.');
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
                            href="/xin-chu"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md shrink-0"
                        >
                            <ArrowLeft size={16} strokeWidth={2.5} />
                            <span>Trở Về Xin Chữ</span>
                        </Link>
                    </div>

                    <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2 shrink-0 px-2 text-center">
                        <Sparkles className="h-5 w-5 text-yellow-400" />
                        Lịch Sử Xin Chữ
                    </h1>

                    <div className="flex-1 basis-0 flex items-center justify-end">
                        <div className="invisible pointer-events-none select-none px-4 py-2 text-sm" aria-hidden="true">
                            <span>Trở Về Xin Chữ</span>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-yellow-300 animate-pulse font-bold text-lg font-serif">
                        Đang mở sổ thư pháp...
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-16 tet-glass rounded-3xl p-8 max-w-md mx-auto shadow-2xl">
                        <div className="text-6xl mb-4 animate-bounce">📜</div>
                        <h3 className="font-serif text-xl font-bold text-yellow-300 mb-2">Chưa Xin Chữ Nào</h3>
                        <p className="text-red-200/90 text-sm mb-6">Bạn chưa xin chữ nào từ Ông Đồ AI. Hãy khai xuân xin chữ rước may mắn nhé!</p>
                        <Link
                            href="/xin-chu"
                            className="tet-btn-gold px-6 py-2.5 rounded-full text-sm font-bold shadow-xl inline-block"
                        >
                            Đến Xin Chữ Ngay
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {history.map((item) => (
                            <div key={item._id} className="tet-glass-gold rounded-3xl p-6 shadow-xl hover:border-yellow-300 transition-all flex flex-col justify-between">
                                <div>
                                    <div className="text-center mb-4 border-b border-yellow-500/20 pb-4">
                                        <div className="w-20 h-20 mx-auto bg-linear-to-br from-red-600 via-amber-600 to-yellow-600 text-yellow-200 rounded-2xl flex items-center justify-center text-4xl font-serif font-bold border-2 border-yellow-300 shadow-[0_0_20px_rgba(234,179,8,0.3)] mb-3">
                                            {item.givenWord}
                                        </div>
                                        <h3 className="text-yellow-300 font-bold uppercase tracking-widest text-base">{item.vietnameseMeaning}</h3>
                                        <p className="text-[11px] text-yellow-100/60 mt-1">{new Date(item.createdAt).toLocaleDateString('vi-VN')}</p>
                                    </div>

                                    <div className="mb-4">
                                        <p className="text-white/80 text-xs mb-2 italic">
                                            <span className="text-yellow-400 font-semibold not-italic">Cầu nguyện:</span> {item.userWish}
                                        </p>
                                        <div className="bg-black/30 p-3.5 rounded-2xl border border-yellow-500/20">
                                            <p className="text-red-100 text-xs sm:text-sm font-serif whitespace-pre-line leading-relaxed italic text-center">
                                                {item.poem}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2.5 pt-3 border-t border-yellow-500/20">
                                    <Link
                                        href={`/chu-ong-do/${item._id}`}
                                        className="flex-1 py-2 rounded-xl bg-black/40 border border-yellow-400/30 text-yellow-300 text-xs font-semibold hover:bg-black/60 transition flex items-center justify-center gap-1.5"
                                    >
                                        <ScrollText size={14} />
                                        <span>Xem Thư Pháp</span>
                                    </Link>

                                    <button
                                        onClick={() => handleShare(item)}
                                        className="py-2 px-3.5 rounded-xl tet-btn-gold text-xs font-bold shadow flex items-center gap-1"
                                        title="Chia sẻ chữ"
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
