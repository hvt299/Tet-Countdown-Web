'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import axios from 'axios';
import Link from 'next/link';
import { ArrowLeft, PenTool, ScrollText, Sparkles, History } from 'lucide-react';
import { checkTetState, parseJwt } from '@/utils/tetHelper';
import { getValidAuthToken } from '@/utils/auth';
import api from '@/lib/api';

export default function XinChuPage() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        userName: '',
        userWish: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState<any>(null);
    const [isFestivalTime, setIsFestivalTime] = useState(false);

    useEffect(() => {
        const currentState = checkTetState();
        const now = new Date().getTime();
        const tetTime = currentState.targetDate;
        const endOfMung10 = tetTime + (10 * 24 * 60 * 60 * 1000);

        const isFestival = now >= tetTime && now <= endOfMung10;
        setIsFestivalTime(isFestival);

        const token = getValidAuthToken();
        if (token) {
            try {
                const decoded = parseJwt(token) as any;
                if (decoded && decoded.fullName) {
                    setFormData((prev) => ({ ...prev, userName: decoded.fullName }));
                }
            } catch (e) {}
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        const token = getValidAuthToken();

        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const response = await api.post('/calligraphy/ask', formData);

            setResult(response.data);
        } catch (err: any) {
            const errorMsg = err.response?.data?.message;
            setError(Array.isArray(errorMsg) ? errorMsg[0] : errorMsg || 'Ông Đồ đang bận, xin vui lòng thử lại sau!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
            {/* BACKGROUND */}
            <div className="inset-0 z-[-2] fixed">
                <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
            </div>
            <div className="inset-0 z-10 bg-linear-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

            {/* CONTAINER CHUẨN ĐỒNG BỘ MAX-W-5XL */}
            <div className="relative z-20 max-w-5xl mx-auto">
                {/* TOP BAR CHUẨN CÂN ĐỐI */}
                <div className="festival-toolbar flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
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
                        Xin Chữ Đầu Năm
                    </h1>

                    <div className="flex-1 basis-0 flex items-center justify-end">
                        <Link
                            href="/calligraphy-history"
                            className="tet-btn-gold px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg flex items-center gap-1.5 shrink-0"
                        >
                            <History size={16} />
                            <span className="hidden sm:inline">Lịch Sử</span>
                        </Link>
                    </div>
                </div>

                {/* CARD NỘI DUNG CHÍNH */}
                <div className="max-w-2xl mx-auto tet-glass rounded-3xl shadow-2xl p-6 sm:p-10 border border-yellow-500/30 transition-all duration-300">
                    {/* FORM XIN CHỮ (Chỉ hiện khi chưa có kết quả và đang không tải) */}
                    {!result && !loading && (
                        <div className="animate-in fade-in zoom-in duration-500">
                            <div className="text-center mb-8">
                                <div className="text-6xl mb-4 animate-bounce">📜</div>
                                <p className="text-red-200 text-base md:text-lg italic font-handwriting">
                                    "Mỗi năm hoa đào nở<br />
                                    Lại thấy ông đồ già..."
                                </p>
                                <p className="mt-4 text-xs sm:text-sm text-yellow-300/80">
                                    Hãy thành tâm viết ra mong cầu, Ông Đồ AI sẽ tặng bạn một chữ mang linh khí đất trời.
                                </p>
                                <div className="mt-3 inline-block px-4 py-1.5 bg-red-950/60 border border-yellow-500/30 rounded-full">
                                    <p className="text-xs text-red-200">
                                        <span className="font-bold text-yellow-400">* Lời nhắn:</span> Ông Đồ viết tối đa 3 chữ/ngày, mỗi lần cách nhau 10 phút để mài mực.
                                    </p>
                                </div>
                            </div>

                            {error && (
                                <div className="mb-6 p-4 bg-red-900/60 border border-red-500/50 rounded-xl text-red-100 text-center shadow-inner leading-relaxed text-sm">
                                    {error.split('\n').map((line, i) => (
                                        <p key={i}>{line}</p>
                                    ))}
                                </div>
                            )}

                            {isFestivalTime ? (
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="block text-yellow-300 text-sm font-bold mb-2">Tên người nhận chữ</label>
                                        <input
                                            type="text" required maxLength={50}
                                            className="w-full px-4 py-3 text-base rounded-xl bg-red-950/50 border border-yellow-500/30 text-white focus:outline-none focus:border-yellow-400 transition-colors"
                                            placeholder="Tên của bạn hoặc người thân..."
                                            value={formData.userName}
                                            onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-yellow-300 text-sm font-bold mb-2">Lời cầu nguyện đầu năm</label>
                                        <textarea
                                            required maxLength={200} rows={3}
                                            className="w-full px-4 py-3 text-base rounded-xl bg-red-950/50 border border-yellow-500/30 text-white focus:outline-none focus:border-yellow-400 transition-colors resize-none placeholder-red-300/40"
                                            placeholder="Ví dụ: Cầu cho gia đình bình an, công việc năm nay hanh thông thuận lợi..."
                                            value={formData.userWish}
                                            onChange={(e) => setFormData({ ...formData, userWish: e.target.value })}
                                        />
                                        <div className="text-right text-xs text-red-300 mt-1">
                                            {formData.userWish.length}/200
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full py-3.5 mt-2 text-lg tet-btn-gold rounded-full shadow-lg flex items-center justify-center gap-2"
                                    >
                                        <Sparkles size={20} />
                                        <span>Xin Chữ Ngay</span>
                                    </button>
                                </form>
                            ) : (
                                <div className="mt-8 p-6 bg-red-950/60 border border-yellow-500/30 rounded-2xl text-center shadow-inner">
                                    <div className="text-4xl mb-3 opacity-60">🔒</div>
                                    <h3 className="text-lg font-bold text-yellow-300 mb-2 font-serif">Chưa đến giờ khai bút</h3>
                                    <p className="text-red-200/90 text-xs sm:text-sm leading-relaxed">
                                        Ông Đồ chỉ mở cửa cho chữ từ lúc Giao Thừa đến hết Mùng 10 Âm lịch.<br />
                                        Quý khách vui lòng xem lại <strong className="text-yellow-300">Lịch sử xin chữ</strong> ở góc trên nhé!
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* MÀN HÌNH LOADING KHI GỌI GEMINI */}
                    {loading && (
                        <div className="py-20 flex flex-col items-center justify-center text-center animate-in fade-in duration-500">
                            <div className="relative w-24 h-24 mb-6">
                                <div className="absolute inset-0 border-4 border-yellow-500/20 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-yellow-500 rounded-full border-t-transparent animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center text-4xl animate-pulse">🖌️</div>
                            </div>
                            <h2 className="text-2xl font-bold text-yellow-300 font-serif mb-2">Ông Đồ đang mài mực...</h2>
                            <p className="text-red-200 italic text-sm">Xin quý khách kiên nhẫn đợi trong giây lát, chữ đang được phóng bút.</p>
                        </div>
                    )}

                    {/* BỨC LIỄN ĐỎ - KẾT QUẢ AI */}
                    {result && !loading && (
                        <div className="animate-in slide-in-from-bottom-10 fade-in duration-700 flex flex-col items-center">
                            <div className="text-center mb-6">
                                <h2 className="text-yellow-300 text-lg font-serif mb-1">Dành tặng cho</h2>
                                <p className="text-white text-2xl font-bold">{result.userName}</p>
                            </div>

                            {/* GIẤY XUYẾN CHỈ */}
                            <div className="relative w-full max-w-sm bg-red-800 rounded-sm shadow-[0_10px_30px_rgba(0,0,0,0.8)] border-[6px] border-double border-yellow-400 p-6 md:p-8 flex flex-col items-center justify-center min-h-100">
                                <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>
                                <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>
                                <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>
                                <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-yellow-400/50"></div>

                                {/* CHỮ THƯ PHÁP */}
                                <h1 className="relative z-10 text-[7rem] md:text-[9rem] font-serif text-yellow-300 drop-shadow-[2px_2px_4px_rgba(0,0,0,0.5)] leading-none mb-4">
                                    {result.givenWord}
                                </h1>

                                <div className="relative z-10 bg-yellow-400/20 px-4 py-1 rounded border border-yellow-400/50 mb-6 text-center">
                                    <span className="text-yellow-200 font-bold text-xl uppercase tracking-widest">{result.vietnameseMeaning}</span>
                                </div>

                                {/* BÀI THƠ */}
                                <div className="relative z-10 w-full text-center">
                                    <ScrollText className="w-6 h-6 text-yellow-400/60 mx-auto mb-3" />
                                    <div className="text-red-50 text-base md:text-lg italic font-serif leading-relaxed whitespace-pre-line">
                                        {result.poem}
                                    </div>
                                </div>
                            </div>

                            {/* Ý NGHĨA */}
                            <div className="w-full mt-8 p-5 bg-red-950/60 border border-yellow-500/30 rounded-2xl text-center shadow-inner">
                                <h3 className="text-yellow-300 font-bold mb-2">Ông Đồ gửi gắm:</h3>
                                <p className="text-red-100/90 text-sm md:text-base leading-relaxed">
                                    {result.content}
                                </p>
                            </div>

                            {/* NÚT ACTION LẠI */}
                            <div className="flex gap-4 mt-8 w-full">
                                <Link
                                    href="/calligraphy-history"
                                    className="flex-1 py-3 text-yellow-300 border border-yellow-500/50 hover:bg-yellow-500/10 rounded-full font-bold transition-colors text-center text-sm"
                                >
                                    Xem sổ Lịch sử
                                </Link>
                                <button
                                    onClick={() => {
                                        setResult(null);
                                        setFormData({ ...formData, userWish: '' });
                                    }}
                                    className="flex-1 py-3 tet-btn-gold rounded-full font-bold shadow-lg text-sm"
                                >
                                    Xin chữ mới
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}