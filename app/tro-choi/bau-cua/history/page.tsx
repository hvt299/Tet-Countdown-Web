'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { formatCoins } from '@/utils/tetHelper';
import api from '@/lib/api';
import { getValidAuthToken } from '@/utils/auth';

const ANIMAL_ICONS: Record<string, { icon: string, name: string }> = {
    nai: { icon: '🦌', name: 'Nai' }, bau: { icon: '🥒', name: 'Bầu' },
    ga: { icon: '🐓', name: 'Gà' }, ca: { icon: '🐟', name: 'Cá' },
    cua: { icon: '🦀', name: 'Cua' }, tom: { icon: '🦐', name: 'Tôm' }
};

export default function BauCuaHistoryPage() {
    const router = useRouter();
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            const token = getValidAuthToken();
            if (!token) return router.push('/login');

            try {
                const response = await api.get('/bau-cua/history');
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
            <div className="inset-0 z-[-2] fixed">
                <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
            </div>
            <div className="inset-0 z-10 bg-linear-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

            <div className="relative z-20 w-full max-w-5xl mx-auto">
                {/* TOP BAR CHUẨN CÂN ĐỐI */}
                <div className="festival-toolbar flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
                    <div className="flex-1 basis-0 flex items-center justify-start">
                        <Link
                            href="/tro-choi/bau-cua"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md shrink-0"
                        >
                            <ArrowLeft size={16} strokeWidth={2.5} />
                            <span>Về Sòng Bầu Cua</span>
                        </Link>
                    </div>

                    <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2 shrink-0 px-2 text-center">
                        <Sparkles className="h-5 w-5 text-yellow-400" />
                        Lịch Sử Cược Bầu Cua
                    </h1>

                    <div className="flex-1 basis-0 flex items-center justify-end">
                        <div className="invisible pointer-events-none select-none px-4 py-2 text-sm" aria-hidden="true">
                            <span>Về Sòng Bầu Cua</span>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-yellow-300 animate-pulse font-bold text-lg font-serif">
                        Đang mở sổ ghi sòng cược...
                    </div>
                ) : history.length === 0 ? (
                    <div className="text-center py-16 tet-glass rounded-3xl p-8 max-w-md mx-auto shadow-2xl">
                        <div className="text-6xl mb-4 animate-bounce">🎲</div>
                        <h3 className="font-serif text-xl font-bold text-yellow-300 mb-2">Chưa Có Ván Cược Nào</h3>
                        <p className="text-red-200/90 text-sm mb-6">Bạn chưa tham gia ván cược Bầu Cua nào đầu xuân.</p>
                        <Link
                            href="/tro-choi/bau-cua"
                            className="tet-btn-gold px-6 py-2.5 rounded-full text-sm font-bold shadow-xl inline-block"
                        >
                            Vào Sòng Ngay
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {history.map((item) => {
                            const isWin = item.netProfit > 0;
                            const userBets = Object.entries(item.bets).filter(([_, amount]) => (amount as number) > 0);

                            return (
                                <div key={item._id} className="tet-glass-gold rounded-3xl p-5 shadow-xl hover:border-yellow-300 transition-all flex flex-col relative overflow-hidden">
                                    {/* Dấu watermark Thắng/Thua mờ ở góc */}
                                    <div className="absolute -right-4 -top-4 opacity-10 transform rotate-12 pointer-events-none">
                                        {isWin ? <TrendingUp size={120} className="text-green-500" /> : <TrendingDown size={120} className="text-red-500" />}
                                    </div>

                                    {/* Header Card: Thời gian & Mã phiên */}
                                    <div className="flex justify-between items-center mb-4 border-b border-yellow-500/20 pb-2 relative z-10">
                                        <div className="text-xs text-yellow-100/70">
                                            {new Date(item.createdAt).toLocaleTimeString('vi-VN')} • {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                                        </div>
                                        <div className="text-xs font-mono text-yellow-300 bg-black/50 px-2 py-0.5 rounded-md border border-yellow-400/20">
                                            #{(item?.sessionId && item.sessionId.length >= 6) ? item.sessionId.slice(-6) : (item?.sessionId || '---')}
                                        </div>
                                    </div>

                                    {/* Kết quả Mở Bát */}
                                    <div className="flex flex-col items-center mb-4 relative z-10">
                                        <span className="text-[11px] text-yellow-300/80 uppercase tracking-widest mb-2 font-bold">Kết quả Mở Bát</span>
                                        <div className="flex gap-2.5">
                                            {item.result.map((animal: string, idx: number) => (
                                                <div key={idx} className="w-11 h-11 bg-white/95 rounded-xl border border-yellow-400/60 flex items-center justify-center text-2xl shadow-inner">
                                                    {ANIMAL_ICONS[animal]?.icon}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Chi tiết Cược */}
                                    <div className="bg-black/30 p-3 rounded-2xl border border-yellow-500/20 mb-4 grow relative z-10">
                                        <span className="text-[10px] text-yellow-200/70 uppercase tracking-wider block mb-1.5 font-bold">Cửa Đặt:</span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {userBets.map(([animal, amount]) => (
                                                <span key={animal} className="bg-red-950/70 text-yellow-200 px-2.5 py-1 rounded-lg text-xs font-semibold border border-yellow-400/20 flex items-center gap-1">
                                                    <span>{ANIMAL_ICONS[animal]?.icon}</span>
                                                    <span>{ANIMAL_ICONS[animal]?.name}:</span>
                                                    <strong className="text-yellow-400">{formatCoins(amount as number)}</strong>
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Lợi nhuận Ván */}
                                    <div className="flex justify-between items-center pt-3 border-t border-yellow-500/20 relative z-10">
                                        <span className="text-xs text-white/70">Tổng kết:</span>
                                        <span className={`text-base font-black flex items-center gap-1 ${isWin ? 'text-green-300' : item.netProfit === 0 ? 'text-yellow-300' : 'text-red-300'}`}>
                                            {item.netProfit > 0 ? `+${formatCoins(item.netProfit)}` : formatCoins(item.netProfit)} 🪙
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}
