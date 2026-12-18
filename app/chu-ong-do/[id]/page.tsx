'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ScrollText, ArrowLeft, Share2, Sparkles, Check } from 'lucide-react';
import api from '@/lib/api';

export default function PublicCalligraphyPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id as string;

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get(`/calligraphy/public/${id}`);
                setData(res.data);
            } catch (error) {
                console.error('Lỗi tải thư pháp:', error);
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
                    <p className="animate-pulse font-serif text-lg text-yellow-100">Đang mở bức liễn đỏ...</p>
                </div>
            </main>
        );
    }

    if (!data) {
        return (
            <main className="relative min-h-screen flex items-center justify-center bg-red-950 font-sans text-white p-4">
                <div className="text-center tet-glass p-8 rounded-3xl max-w-sm">
                    <p className="text-4xl mb-3">📜</p>
                    <h2 className="font-serif text-xl font-bold text-yellow-300 mb-2">Không tìm thấy thư pháp!</h2>
                    <p className="text-xs text-red-200 mb-6">Bức thư pháp này có thể đã được gỡ hoặc không tồn tại.</p>
                    <Link href="/xin-chu" className="tet-btn-gold px-5 py-2.5 rounded-full text-xs font-bold inline-block">
                        Về Xin Chữ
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
                            <span>Xin Chữ</span>
                        </Link>
                    </div>

                    <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2 shrink-0 px-2 text-center">
                        <Sparkles className="h-5 w-5 text-yellow-400" />
                        Bức Liễn Thư Pháp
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

                {/* THỂ HIỆN BỨC LIỄN */}
                <div className="flex flex-col items-center">
                    <div className="text-center mb-6 bg-black/50 backdrop-blur-md px-6 py-2.5 rounded-full border border-yellow-500/30">
                        <p className="text-yellow-300 text-xs font-serif">Thư pháp dành tặng cho</p>
                        <p className="text-white text-xl font-bold mt-0.5">{data.user?.fullName || data.userName}</p>
                    </div>

                    {/* GIẤY XUYẾN CHỈ */}
                    <div className="relative w-full max-w-sm bg-red-800 rounded-sm shadow-[0_15px_40px_rgba(0,0,0,0.85)] border-[6px] border-double border-yellow-400 p-6 sm:p-8 flex flex-col items-center justify-center min-h-115">
                        <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>
                        <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>
                        <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>
                        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>

                        {/* CHỮ THƯ PHÁP */}
                        <h1 className="relative z-10 text-[7rem] sm:text-[9rem] font-serif text-yellow-300 drop-shadow-[2px_2px_4px_rgba(0,0,0,0.5)] leading-none mb-4">
                            {data.givenWord}
                        </h1>

                        <div className="relative z-10 bg-yellow-400/20 px-5 py-1.5 rounded-lg border border-yellow-400/50 mb-6 text-center">
                            <span className="text-yellow-200 font-bold text-xl uppercase tracking-widest">{data.vietnameseMeaning}</span>
                        </div>

                        {/* BÀI THƠ */}
                        <div className="relative z-10 w-full text-center">
                            <ScrollText className="w-6 h-6 text-yellow-400/60 mx-auto mb-3" />
                            <div className="text-red-50 text-base md:text-lg italic font-serif leading-relaxed whitespace-pre-line">
                                {data.poem}
                            </div>
                        </div>
                    </div>

                    {/* LỜI ÔNG ĐỒ */}
                    {data.content && (
                        <div className="w-full max-w-sm mt-6 p-4 bg-red-950/60 border border-yellow-500/30 rounded-2xl text-center shadow-inner">
                            <h3 className="text-yellow-300 font-bold mb-1 text-xs uppercase tracking-wider">Ông Đồ gửi gắm:</h3>
                            <p className="text-red-100/90 text-xs sm:text-sm leading-relaxed">{data.content}</p>
                        </div>
                    )}

                    <div className="mt-8 flex gap-3">
                        <Link
                            href="/xin-chu"
                            className="tet-btn-gold px-6 py-2.5 rounded-full text-sm font-bold shadow-xl flex items-center gap-2"
                        >
                            <span>Tôi Muốn Xin Chữ</span>
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}
