'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { io, Socket } from 'socket.io-client';
import { ArrowLeft, History, Info, Sparkles, X } from 'lucide-react';
import { checkTetState, parseJwt, formatCoins } from '@/utils/tetHelper';
import { getValidAuthToken } from '@/utils/auth';
import api from '@/lib/api';
import Board from '@/components/bau-cua/Board';
import BetControls from '@/components/bau-cua/BetControls';
import DiceShaker from '@/components/bau-cua/DiceShaker';

export type GameState = 'BETTING' | 'SHAKING' | 'RESULT' | 'CLOSED';
export type AnimalBets = { bau: number; cua: number; tom: number; ca: number; ga: number; nai: number };

export default function BauCuaPage() {
    const router = useRouter();

    const [user, setUser] = useState<{ userId: string; fullName: string; coins: number } | null>(null);
    const [myCoins, setMyCoins] = useState(0);

    const socketRef = useRef<Socket | null>(null);
    const [gameState, setGameState] = useState<GameState>('CLOSED');
    const [timeLeft, setTimeLeft] = useState(0);
    const [sessionId, setSessionId] = useState('');
    const [result, setResult] = useState<string[]>([]);

    const [totalBets, setTotalBets] = useState<AnimalBets>({ bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 });
    const [myBets, setMyBets] = useState<AnimalBets>({ bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 });
    const [selectedChip, setSelectedChip] = useState(10);

    const [playerCount, setPlayerCount] = useState(0);
    const [resultModal, setResultModal] = useState<{ profit: number } | null>(null);
    const [showRules, setShowRules] = useState(false);

    useEffect(() => {
        const token = getValidAuthToken();
        if (!token) {
            router.push('/login');
            return;
        }

        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

        const decoded = parseJwt(token) as any;
        if (decoded) {
            setUser(decoded);
        }

        const socket = io(`${API_URL}/bau-cua`);
        socketRef.current = socket;

        if (decoded) {
            socket.emit('syncSession', { userId: decoded.sub });
        }

        socket.on('bauCua:syncData', (data: any) => {
            if (data.state) setGameState(data.state);
            else if (data.gameState) setGameState(data.gameState);
            if (typeof data.time === 'number') setTimeLeft(data.time);
            setSessionId(data.sessionId || '');
            if (data.result) setResult(data.result);
            if (data.totalBets) setTotalBets(data.totalBets);
            setPlayerCount(data.playerCount || 0);

            if (data.myBets) {
                setMyBets(data.myBets);
            } else if (decoded && data.usersBets && data.usersBets[decoded.sub]) {
                setMyBets(data.usersBets[decoded.sub]);
            } else {
                setMyBets({ bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 });
            }

            fetchMyCoins();
        });

        socket.on('bauCua:timeUpdate', (data: any) => {
            if (data.state) setGameState(data.state);
            if (typeof data.time === 'number') setTimeLeft(data.time);
            if (data.sessionId) setSessionId(data.sessionId);
            if (data.playerCount !== undefined) setPlayerCount(data.playerCount || 0);
        });

        socket.on('bauCua:stateChange', (data: any) => {
            if (data.state) setGameState(data.state);
            if (typeof data.time === 'number') setTimeLeft(data.time);
            if (data.sessionId) setSessionId(data.sessionId);

            if (data.state === 'BETTING') {
                setMyBets({ bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 });
                setTotalBets({ bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 });
                setResult([]);
                setResultModal(null);
                fetchMyCoins();
            }

            if (data.state === 'RESULT') {
                setResult(data.result);
                fetchMyCoins();
            }
        });

        socket.on('bauCua:betUpdate', (data: any) => {
            setTotalBets(data.totalBets);
            if (decoded && data.usersBets && data.usersBets[decoded.sub]) {
                setMyBets(data.usersBets[decoded.sub]);
            }
        });

        socket.on('bauCua:betSuccess', (data: any) => {
            setMyBets(data.userBets);
            setMyCoins(prev => prev - data.amount);
        });

        socket.on('bauCua:clearSuccess', (data: any) => {
            setMyBets({ bau: 0, cua: 0, tom: 0, ca: 0, ga: 0, nai: 0 });
            setMyCoins(prev => prev + data.refundAmount);
        });

        socket.on('bauCua:error', (data: any) => {
            alert(data.message);
            fetchMyCoins();
        });

        return () => {
            socket.disconnect();
        };
    }, [router]);

    const fetchMyCoins = async () => {
        try {
            const res = await api.get('/users/profile');
            setMyCoins(res.data.coins || 0);
        } catch (err) {
            console.error('Lỗi lấy xu:', err);
        }
    };

    useEffect(() => {
        if (gameState === 'RESULT' && result.length === 3) {
            const hasPlayed = Object.values(myBets).some(val => val > 0);
            if (!hasPlayed) return;

            let totalBetAmount = 0;
            let totalWinAmount = 0;

            const counts: Record<string, number> = {};
            result.forEach(animal => {
                counts[animal] = (counts[animal] || 0) + 1;
            });

            for (const [animal, bet] of Object.entries(myBets)) {
                if (bet > 0) {
                    totalBetAmount += bet;
                    const matchCount = counts[animal] || 0;
                    if (matchCount > 0) {
                        totalWinAmount += bet + (bet * matchCount);
                    }
                }
            }

            const profit = totalWinAmount - totalBetAmount;
            if (totalBetAmount > 0) {
                setResultModal({ profit });
            }
        }
    }, [gameState, result, myBets]);

    const handlePlaceBet = (animal: string) => {
        const { isTet } = checkTetState();
        if (!isTet) return alert('Sòng Bầu Cua sẽ chính thức mở cược vào đêm Giao Thừa (Mùng 1 đến hết Mùng 10 Âm lịch). Mời bạn xem luật và lịch sử nhé!');
        if (gameState !== 'BETTING') return alert('Đã hết thời gian đặt cược!');
        if (myCoins < selectedChip) return alert('Bạn không đủ xu để đặt cược!');
        if (!user || !socketRef.current) return;

        socketRef.current.emit('placeBet', {
            userId: (user as any).sub,
            animal: animal,
            amount: selectedChip
        });
    };

    const handleClearBets = () => {
        if (gameState !== 'BETTING') return alert('Chỉ có thể hủy cược khi đang trong thời gian đặt cược!');
        if (!user || !socketRef.current) return;

        const hasAnyBet = Object.values(myBets).some(amount => amount > 0);
        if (!hasAnyBet) {
            return alert('Bạn chưa đặt cược ván này, không có gì để hủy!');
        }

        socketRef.current.emit('clearBets', {
            userId: (user as any).sub,
        });
    };

    const hasBets = Object.values(myBets).some(amount => amount > 0);

    return (
        <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
            {/* BACKGROUND */}
            <div className="inset-0 z-[-2] fixed">
                <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
            </div>
            <div className="inset-0 z-10 bg-linear-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

            <div className="relative z-20 w-full max-w-5xl mx-auto">
                {/* TOP BAR CHUẨN CÂN ĐỐI VỚI PHẦN TỬ GIẢ LẬP ĐỐI TRỌNG */}
                <div className="festival-toolbar flex items-center justify-between mb-8 pb-4 border-b border-yellow-500/20">
                    {/* BÊN TRÁI: Nút quay lại + phần tử giả lập vô hình để cân bằng với 3 phần tử bên phải */}
                    <div className="flex-1 basis-0 flex items-center justify-start gap-2">
                        <Link
                            href="/tro-choi"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md shrink-0"
                        >
                            <ArrowLeft size={16} strokeWidth={2.5} />
                            <span>Sảnh Trò Chơi</span>
                        </Link>
                        {/* Phần tử giả lập vô hình (invisible) để đẩy tiêu đề vào đúng tâm giữa màn hình */}
                        <div className="invisible pointer-events-none select-none hidden md:flex items-center gap-2" aria-hidden="true">
                            <div className="px-3 py-1.5 text-xs">000 🪙</div>
                            <div className="px-3.5 py-1.5 text-xs">Lịch Sử</div>
                            <div className="p-2"><Info size={16} /></div>
                        </div>
                    </div>

                    {/* Ở GIỮA: Tiêu đề luôn nằm chính diện trung tâm */}
                    <div className="flex flex-col items-center text-center shrink-0 px-2">
                        <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-yellow-400" />
                            Bầu Cua Tôm Cá
                        </h1>
                        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-yellow-200/70 mt-0.5">
                            <span>Phiên: <strong className="font-mono text-yellow-300">#{(sessionId && sessionId.length >= 6) ? sessionId.slice(-6) : (sessionId || '---')}</strong></span>
                            <span>•</span>
                            <span className="text-green-300 animate-pulse font-medium">👥 {playerCount} đang chơi</span>
                        </div>
                    </div>

                    {/* BÊN PHẢI: 3 thành phần (Xu, Lịch Sử, Luật) */}
                    <div className="flex-1 basis-0 flex items-center justify-end gap-2">
                        {/* Xu */}
                        <div className="flex items-center gap-1.5 bg-black/40 px-3 py-1.5 rounded-full border border-yellow-400/30 shadow backdrop-blur-md" title={`${myCoins.toLocaleString('vi-VN')} Xu`}>
                            <span className="text-yellow-300 font-bold text-xs sm:text-sm font-mono">{formatCoins(myCoins)}</span>
                            <span className="text-xs">🪙</span>
                        </div>

                        {/* Lịch sử */}
                        <Link
                            href="/tro-choi/bau-cua/history"
                            className="tet-btn-gold px-3.5 py-1.5 rounded-full text-xs font-bold shadow flex items-center gap-1"
                        >
                            <History size={14} />
                            <span className="hidden sm:inline">Lịch Sử</span>
                        </Link>

                        {/* Luật */}
                        <button
                            onClick={() => setShowRules(true)}
                            className="p-2 rounded-full border border-yellow-400/30 bg-black/30 text-yellow-300 hover:text-yellow-100 transition backdrop-blur-md"
                            title="Xem luật chơi"
                        >
                            <Info size={16} />
                        </button>
                    </div>
                </div>

                {/* SÂN CHƠI CHÍNH CÂN ĐỐI Ở GIỮA */}
                {gameState === 'CLOSED' ? (
                    <div className="text-center py-16 tet-glass rounded-3xl p-8 max-w-md mx-auto shadow-2xl">
                        <div className="text-6xl mb-4 opacity-70 animate-pulse">🔒</div>
                        <h2 className="text-2xl font-bold text-yellow-300 font-serif mb-3">Sòng Chưa Mở Cược</h2>
                        <p className="text-red-200/90 text-sm leading-relaxed mb-6">
                            Hội Bầu Cua Tôm Cá sẽ chính thức mở cửa từ đêm Giao Thừa đến hết Mùng 10 Âm lịch. Quý khách vui lòng xem luật và lịch sử nhé!
                        </p>
                        <Link
                            href="/tro-choi"
                            className="tet-btn-gold px-6 py-2.5 rounded-full text-sm font-bold shadow-xl inline-block"
                        >
                            Quay Lại Sảnh Trò Chơi
                        </Link>
                    </div>
                ) : (
                    <div className="tet-glass rounded-3xl p-4 sm:p-8 max-w-4xl mx-auto shadow-2xl flex flex-col items-center">
                        {/* 1. KHU VỰC NHÀ CÁI XÓC ĐĨA (CANH GIỮA TRÊN CÙNG) */}
                        <div className="w-full flex justify-center mb-6">
                            <DiceShaker gameState={gameState} timeLeft={timeLeft} result={result} />
                        </div>

                        {/* 2. BÀN CƯỢC 6 LINH VẬT (CANH GIỮA CÂN ĐỐI) */}
                        <div className="w-full flex justify-center">
                            <Board
                                gameState={gameState}
                                totalBets={totalBets}
                                myBets={myBets}
                                onPlaceBet={handlePlaceBet}
                                result={result}
                            />
                        </div>

                        {/* 3. KHAY PHỈNH VÀ NÚT HỦY CƯỢC (CANH GIỮA DƯỚI CÙNG) */}
                        <div className="w-full flex justify-center mt-6">
                            <BetControls
                                selectedChip={selectedChip}
                                onSelectChip={setSelectedChip}
                                onClearBets={handleClearBets}
                                hasBets={hasBets}
                                disabled={gameState !== 'BETTING'}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* POPUP LUẬT CHƠI BẦU CUA */}
            {showRules && (
                <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-md px-4" onClick={() => setShowRules(false)}>
                    <div className="tet-glass-gold border-2 border-yellow-400 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setShowRules(false)}
                            className="absolute top-4 right-4 text-red-200 hover:text-yellow-300 p-1 rounded-full transition-colors"
                        >
                            <X size={20} />
                        </button>
                        <h2 className="text-xl font-bold text-yellow-300 font-serif mb-4 flex items-center gap-2 border-b border-yellow-500/20 pb-3">
                            <Info size={20} /> Luật Chơi Bầu Cua
                        </h2>
                        <ul className="text-red-100/90 text-xs sm:text-sm space-y-2.5 mb-6 list-disc pl-5 leading-relaxed">
                            <li>Bạn có <strong className="text-yellow-300">60 giây</strong> để chọn phỉnh xu và đặt cược vào các linh vật.</li>
                            <li>Được phép <strong className="text-yellow-300">Hủy cược</strong> nhận lại tiền nếu đổi ý khi đồng hồ đang đếm ngược.</li>
                            <li>Hết giờ cược, hệ thống sẽ xóc đĩa và hiển thị kết quả trả thưởng.</li>
                            <li>
                                Tỷ lệ trả thưởng:
                                <br />• Trúng 1 con: Hoàn vốn + Lãi <strong className="text-green-300">x1</strong>.
                                <br />• Trúng 2 con: Hoàn vốn + Lãi <strong className="text-green-300">x2</strong>.
                                <br />• Trúng 3 con: Hoàn vốn + Lãi <strong className="text-green-300">x3</strong>.
                            </li>
                        </ul>
                        <button onClick={() => setShowRules(false)} className="w-full tet-btn-gold py-2.5 rounded-full font-bold text-sm shadow-lg">
                            Đã Hiểu
                        </button>
                    </div>
                </div>
            )}

            {/* POPUP THÔNG BÁO KẾT QUẢ THẮNG/THUA */}
            {resultModal && (
                <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
                    <div className="tet-glass-gold border-2 border-yellow-400 rounded-3xl p-6 sm:p-8 text-center shadow-[0_0_50px_rgba(250,204,21,0.4)] max-w-sm w-full animate-in zoom-in duration-300">
                        <div className="text-5xl mb-3">
                            {resultModal.profit > 0 ? '🎉' : resultModal.profit === 0 ? '🤝' : '💸'}
                        </div>
                        <h2 className={`text-2xl font-black mb-1 uppercase font-serif ${resultModal.profit > 0 ? 'text-yellow-300' : resultModal.profit === 0 ? 'text-gray-300' : 'text-red-300'}`}>
                            {resultModal.profit > 0 ? 'Chúc Mừng!' : resultModal.profit === 0 ? 'Hòa Vốn!' : 'Trắng Tay!'}
                        </h2>

                        <div className="bg-black/40 border border-yellow-500/30 rounded-2xl py-4 my-5 shadow-inner">
                            <p className="text-yellow-100/70 text-xs uppercase font-bold mb-1">
                                {resultModal.profit >= 0 ? 'Bạn Nhận Được' : 'Bạn Đã Thua'}
                            </p>
                            <p className={`text-3xl font-black ${resultModal.profit >= 0 ? 'text-green-300' : 'text-red-400'}`}>
                                {resultModal.profit > 0 ? '+' : ''}{formatCoins(resultModal.profit)} 🪙
                            </p>
                        </div>

                        <button
                            onClick={() => setResultModal(null)}
                            className="w-full tet-btn-gold py-3 rounded-full font-bold text-sm shadow-lg"
                        >
                            Chơi Ván Mới
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}
