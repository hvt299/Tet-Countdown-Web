'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Gift, Sparkles, ArrowLeft, Share2, Check } from 'lucide-react';
import api from '@/lib/api';

export default function PublicLuckyBudsPage() {
    const params = useParams();
    const id = params?.id as string;

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get(`/lucky-buds/${id}`);
                setData(res.data);
            } catch (error) {
                console.error('Lỗi tải lộc:', error);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchData();
    }, [id]);

    const handleCopy = () => {
        if (typeof window === 'undefined') return;
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    if (loading) {
        return (
            <main className="relative min-h-screen flex items-center justify-center bg-red-950 font-sans text-white">
                <div className="flex flex-col items-center gap-3">
                    <Sparkles className="h-10 w-10 animate-spin text-yellow-300" />
                    <p className="animate-pulse font-serif text-lg text-yellow-100">Đang mở túi lộc đầu xuân...</p>
                </div>
            </main>
        );
    }

    if (!data) {
        return (
            <main className="relative min-h-screen flex items-center justify-center bg-red-950 font-sans text-white p-4">
                <div className="text-center tet-glass p-8 rounded-3xl max-w-sm">
                    <p className="text-4xl mb-3">🧧</p>
                    <h2 className="font-serif text-xl font-bold text-yellow-300 mb-2">Không tìm thấy túi lộc!</h2>
                    <p className="text-xs text-red-200 mb-6">Túi lộc này có thể đã hết hạn hoặc không tồn tại.</p>
                    <Link href="/hai-loc" className="tet-btn-gold px-5 py-2.5 rounded-full text-xs font-bold inline-block">
                        Về Cây Lộc
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
            <div className="inset-0 z-[-2] fixed">
                <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
            </div>
            <div className="inset-0 z-10 bg-gradient-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

            <div className="relative z-20 w-full max-w-5xl mx-auto">
                {/* TOP BAR CHUẨN CÂN ĐỐI */}
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
                    <div className="flex-1 basis-0 flex items-center justify-start">
                        <Link
                            href="/hai-loc"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md shrink-0"
                        >
                            <ArrowLeft size={16} strokeWidth={2.5} />
                            <span>Hái Lộc</span>
                        </Link>
                    </div>

                    <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2 shrink-0 px-2 text-center">
                        <Sparkles className="h-5 w-5 text-yellow-400" />
                        Túi Lộc Đầu Xuân
                    </h1>

                    <div className="flex-1 basis-0 flex items-center justify-end">
                        <button
                            onClick={handleCopy}
                            className="tet-btn-gold px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg flex items-center gap-1.5 shrink-0"
                        >
                            {copied ? <Check size={16} /> : <Share2 size={16} />}
                            <span className="hidden sm:inline">{copied ? 'Đã sao chép' : 'Chia sẻ'}</span>
                        </button>
                    </div>
                </div>

                <div className="flex flex-col items-center">
                    {/* Tên người hái */}
                    <div className="text-center mb-6 bg-black/50 backdrop-blur-md px-6 py-2.5 rounded-full border border-yellow-500/30 shadow-lg">
                        <p className="text-yellow-300 text-xs font-serif">Túi lộc đầu năm của</p>
                        <p className="text-white text-xl font-bold mt-0.5">{data.user?.fullName || data.user?.username || 'Bạn tốt'}</p>
                    </div>

                    {/* Bao lì xì */}
                    <div className="relative w-full max-w-sm tet-glass-gold rounded-3xl shadow-2xl border-2 border-yellow-400 p-8 flex flex-col items-center text-center overflow-hidden">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-yellow-300 mb-4">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Lộc Vàng Đầu Năm</span>
                            <Sparkles className="h-3.5 w-3.5" />
                        </div>

                        <div className="relative bg-gradient-to-br from-yellow-200 to-amber-300 p-6 rounded-full w-36 h-36 flex flex-col items-center justify-center shadow-inner border-4 border-yellow-500 mb-6 transform hover:scale-105 transition-transform">
                            <span className="text-5xl font-extrabold text-red-600">{data.coinsReceived}</span>
                            <span className="text-xs font-bold text-red-900 mt-1 uppercase">Xu Lộc 🪙</span>
                        </div>

                        <div className="w-full text-center bg-black/30 p-4 rounded-2xl border border-yellow-500/20">
                            <p className="text-red-100 text-sm italic font-handwriting text-lg leading-relaxed">
                                "{data.wish?.content}"
                            </p>
                        </div>
                    </div>

                    {/* CTA Kêu gọi bạn bè vào chơi */}
                    <Link
                        href="/hai-loc"
                        className="mt-8 tet-btn-gold font-bold px-8 py-3.5 rounded-full shadow-xl hover:scale-105 transition-transform flex items-center gap-2 text-sm"
                    >
                        <Gift size={18} />
                        <span>Tôi Muốn Hái Lộc</span>
                    </Link>
                </div>
            </div>
        </main>
    );
}
