'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Ticket, Sparkles } from 'lucide-react';
import { formatCoins } from '@/utils/tetHelper';
import api from '@/lib/api';
import { getValidAuthToken } from '@/utils/auth';

interface TicketHistory {
    _id: string;
    sessionId: string;
    matrix: number[][];
    price: number;
    createdAt: string;
}

export default function LotoHistoryPage() {
    const router = useRouter();
    const [history, setHistory] = useState<TicketHistory[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const token = getValidAuthToken();
            if (!token) return router.push('/login');

            try {
                const response = await api.get('/loto/history');
                setHistory(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error('Lỗi lấy lịch sử:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [router]);

    return (
        <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
            {/* BACKGROUND */}
            <div className="inset-0 z-[-2] fixed">
                <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
            </div>
            <div className="inset-0 z-10 bg-linear-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

            <div className="relative z-20 w-full max-w-5xl mx-auto">
                {/* TOP BAR CHUẨN CÂN ĐỐI */}
                <div className="festival-toolbar flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
                    <div className="flex-1 basis-0 flex items-center justify-start">
                        <Link
                            href="/tro-choi/loto"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md shrink-0"
                        >
                            <ArrowLeft size={16} strokeWidth={2.5} />
                            <span>Về Sòng Lô Tô</span>
                        </Link>
                    </div>

                    <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2 shrink-0 px-2 text-center">
                        <Sparkles className="h-5 w-5 text-yellow-400" />
                        Lịch Sử Mua Vé Lô Tô
                    </h1>

                    <div className="flex-1 basis-0 flex items-center justify-end">
                        <div className="invisible pointer-events-none select-none px-4 py-2 text-sm" aria-hidden="true">
                            <span>Về Sòng Lô Tô</span>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-yellow-300 animate-pulse font-bold text-lg font-serif">
                        Đang mở sổ ghi vé lộc...
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-16 tet-glass rounded-3xl p-8 max-w-md mx-auto shadow-2xl">
                        <div className="text-6xl mb-4 animate-bounce">🎟️</div>
                        <h3 className="font-serif text-xl font-bold text-yellow-300 mb-2">Chưa Mua Vé Nào</h3>
                        <p className="text-red-200/90 text-sm mb-6">Bạn chưa mua tờ vé Lô Tô nào đầu xuân.</p>
                        <Link
                            href="/tro-choi/loto"
                            className="tet-btn-gold px-6 py-2.5 rounded-full text-sm font-bold shadow-xl inline-block"
                        >
                            Mua Vé Ngay
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {history.map((ticket) => (
                            <div key={ticket._id} className="tet-glass-gold rounded-3xl p-5 shadow-xl hover:border-yellow-300 transition-all flex flex-col relative overflow-hidden">
                                <div className="absolute -right-4 -top-4 opacity-[0.05] transform rotate-12 pointer-events-none">
                                    <Ticket size={120} className="text-yellow-400" />
                                </div>

                                {/* Header Card: Thời gian & Mã phiên */}
                                <div className="flex justify-between items-center mb-4 border-b border-yellow-500/20 pb-2 relative z-10">
                                    <div className="text-xs text-yellow-100/70">
                                        {new Date(ticket.createdAt).toLocaleTimeString('vi-VN')} • {new Date(ticket.createdAt).toLocaleDateString('vi-VN')}
                                    </div>
                                    <div className="text-xs font-mono text-yellow-300 bg-black/50 px-2 py-0.5 rounded-md border border-yellow-400/20">
                                        #{(ticket?.sessionId && ticket.sessionId.length >= 6) ? ticket.sessionId.slice(-6) : (ticket?.sessionId || '---')}
                                    </div>
                                </div>

                                {/* Ma trận vé 3x9 */}
                                <div className="bg-black/30 rounded-2xl p-3 mb-4 flex-1 relative z-10 flex flex-col gap-1 md:gap-1.5 justify-center border border-yellow-500/15">
                                    {ticket.matrix.map((row, rIdx) => (
                                        <div key={rIdx} className="grid grid-cols-9 gap-1">
                                            {row.map((num, cIdx) => (
                                                <div
                                                    key={cIdx}
                                                    className={`flex items-center justify-center aspect-square rounded-md text-[10px] sm:text-xs font-bold transition-colors ${
                                                        num === 0
                                                            ? 'bg-transparent text-transparent'
                                                            : 'bg-red-900/80 border border-yellow-500/40 text-yellow-200'
                                                    }`}
                                                >
                                                    {num === 0 ? '' : num}
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>

                                {/* Giá vé */}
                                <div className="flex justify-between items-center pt-3 border-t border-yellow-500/20 relative z-10">
                                    <span className="text-xs text-white/70">Giá vé:</span>
                                    <span className="text-sm font-bold text-yellow-300 flex items-center gap-1">
                                        {formatCoins(ticket.price)} 🪙
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
