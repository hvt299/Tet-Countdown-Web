'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { io, Socket } from 'socket.io-client';
import { ArrowLeft, History, Info, Sparkles, Ticket, X } from 'lucide-react';
import { checkTetState, parseJwt, formatCoins } from '@/utils/tetHelper';
import { getValidAuthToken } from '@/utils/auth';
import api from '@/lib/api';
import LotoCaller from '@/components/loto/LotoCaller';
import TicketBoard from '@/components/loto/TicketBoard';

export type GameState = 'BUYING' | 'DRAWING' | 'CLOSED';

export default function LotoPage() {
    const router = useRouter();

    const [user, setUser] = useState<{ userId: string; fullName: string; coins: number } | null>(null);
    const [myCoins, setMyCoins] = useState(0);

    const socketRef = useRef<Socket | null>(null);
    const [gameState, setGameState] = useState<GameState>('CLOSED');
    const [timeLeft, setTimeLeft] = useState(0);
    const [sessionId, setSessionId] = useState('');
    const [jackpot, setJackpot] = useState(0);
    const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
    const [totalTicketsSold, setTotalTicketsSold] = useState(0);

    const [myTickets, setMyTickets] = useState<number[][][]>([]);

    const [playerCount, setPlayerCount] = useState(0);
    const [waitingKinhCount, setWaitingKinhCount] = useState(0);
    const [winnerModal, setWinnerModal] = useState<{ message: string, jackpot: number } | null>(null);
    const [showRules, setShowRules] = useState(false);

    const fetchMyCoins = async () => {
        try {
            const res = await api.get('/users/profile');
            setMyCoins(res.data.coins || 0);
        } catch (err) {
            console.error('Lỗi lấy thông tin xu:', err);
        }
    };

    useEffect(() => {
        const token = getValidAuthToken();
        if (!token) {
            router.push('/login');
            return;
        }

        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const decoded = parseJwt(token) as any;
        if (decoded) setUser(decoded);

        const socket = io(`${API_URL}/loto`);
        socketRef.current = socket;

        if (decoded) {
            socket.emit('syncSession', { userId: decoded.sub });
        }

        socket.on('loto:syncData', (data: any) => {
            setMyTickets(data.myTickets || []);
            setGameState(data.state);
            setTimeLeft(data.time);
            setSessionId(data.sessionId);
            setJackpot(data.jackpot);
            setDrawnNumbers(data.drawnNumbers);
            setTotalTicketsSold(data.totalTicketsSold);
            setPlayerCount(data.playerCount || 0);
            setWaitingKinhCount(data.waitingKinhCount || 0);
            fetchMyCoins();
        });

        let lastSessionId = '';

        socket.on('loto:timeUpdate', (data: any) => {
            setGameState(data.state);
            setTimeLeft(data.time);
            setJackpot(data.jackpot);
            setDrawnNumbers(data.drawnNumbers);
            setTotalTicketsSold(data.totalTicketsSold);
            setPlayerCount(data.playerCount || 0);
            setWaitingKinhCount(data.waitingKinhCount || 0);

            if (lastSessionId && data.sessionId && data.sessionId !== lastSessionId) {
                setMyTickets([]);
                setWinnerModal(null);
                fetchMyCoins();
            }
            lastSessionId = data.sessionId || '';
            setSessionId(data.sessionId || '');
        });

        socket.on('loto:buySuccess', (data: any) => {
            setMyTickets(prev => [...prev, data.ticket]);
            setMyCoins(prev => prev - 10);
        });

        socket.on('loto:kinhSuccess', () => {
            fetchMyCoins();
        });

        socket.on('loto:sessionEnded', (data: any) => {
            if (data.winnerId) {
                setWinnerModal({ message: data.message, jackpot: data.jackpot });
            } else {
                setWinnerModal({ message: '💨 Không ai KINH! Jackpot được cộng dồn!', jackpot: data.jackpot });
            }
            fetchMyCoins();
        });

        socket.on('loto:error', (data: any) => {
            alert(data.message);
            fetchMyCoins();
        });

        fetchMyCoins();

        return () => {
            socket.disconnect();
        };
    }, [router]);

    const handleBuyTicket = () => {
        const { isTet } = checkTetState();
        if (!isTet) return alert('Sòng Lô Tô sẽ chính thức mở bán vé vào đêm Giao Thừa (Mùng 1 đến hết Mùng 10 Âm lịch). Mời bạn xem luật và lịch sử nhé!');
        if (gameState !== 'BUYING') return alert('Chỉ có thể mua vé khi đang mở bán!');
        if (myTickets.length >= 3) return alert('Bạn đã mua tối đa 3 vé!');
        if (myCoins < 10) return alert('Bạn không đủ 10 xu để mua vé!');
        if (!user || !socketRef.current) return;

        socketRef.current.emit('buyTicket', { userId: (user as any).sub });
    };

    const handleKinh = (ticketIndex: number) => {
        if (gameState !== 'DRAWING') return;
        if (!user || !socketRef.current) return;

        socketRef.current.emit('callKinh', {
            userId: (user as any).sub,
            ticketIndex: ticketIndex
        });
    };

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
                            Lô Tô Đầu Xuân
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
                            href="/tro-choi/loto/history"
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

                {/* KHU VỰC SÂN CHƠI CHÍNH VÀ MÀN HÌNH KHÓA */}
                {gameState === 'CLOSED' ? (
                    <div className="max-w-md mx-auto my-12 tet-glass-gold p-8 rounded-3xl text-center shadow-2xl backdrop-blur-md border border-yellow-500/40">
                        <div className="text-5xl mb-4">🔒</div>
                        <h2 className="text-2xl font-bold font-serif tet-gold-text mb-3">Sảnh Đã Đóng</h2>
                        <p className="text-yellow-200/80 text-sm leading-relaxed mb-6">
                            Sảnh Lô Tô Đầu Xuân chỉ mở cửa vào đúng <strong className="text-yellow-400">3 ngày (Mùng 4, 5, 6 Tết)</strong>.<br />
                            Quý khách vui lòng quay lại sau nhé!
                        </p>
                        <button
                            onClick={() => router.push('/tro-choi')}
                            className="tet-btn-gold px-8 py-2.5 rounded-full font-bold text-sm shadow-lg hover:scale-105 transition-transform"
                        >
                            Quay lại Sảnh Trò Chơi
                        </button>
                    </div>
                ) : (
                    <div className="w-full">
                        {myTickets.length === 0 ? (
                            /* Khi chưa có vé: căn giữa cân đối */
                            <div className="max-w-md mx-auto flex flex-col items-center gap-6">
                                <LotoCaller
                                    gameState={gameState}
                                    timeLeft={timeLeft}
                                    drawnNumbers={drawnNumbers}
                                    jackpot={jackpot}
                                    totalTicketsSold={totalTicketsSold}
                                    playerCount={playerCount}
                                    waitingKinhCount={waitingKinhCount}
                                />

                                <button
                                    onClick={handleBuyTicket}
                                    disabled={gameState !== 'BUYING'}
                                    className={`w-full flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-base sm:text-lg transition-all duration-300 shadow-xl border-2
                                        ${gameState === 'BUYING'
                                            ? 'bg-linear-to-r from-red-600 to-amber-600 text-yellow-100 border-yellow-400 hover:scale-[1.02] active:scale-98 cursor-pointer shadow-[0_0_20px_rgba(234,179,8,0.3)]'
                                            : 'bg-black/40 text-stone-400 border-stone-700 cursor-not-allowed opacity-80'}
                                    `}
                                >
                                    <Ticket size={20} />
                                    Mua Vé Tham Gia (10 Xu)
                                </button>
                            </div>
                        ) : (
                            /* Khi đã có vé: bố cục 2 cột cân xứng trái / phải */
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                                {/* Cột trái: Bầu show + Nút mua vé */}
                                <div className="lg:col-span-5 flex flex-col gap-5 sticky top-6">
                                    <LotoCaller
                                        gameState={gameState}
                                        timeLeft={timeLeft}
                                        drawnNumbers={drawnNumbers}
                                        jackpot={jackpot}
                                        totalTicketsSold={totalTicketsSold}
                                        playerCount={playerCount}
                                        waitingKinhCount={waitingKinhCount}
                                    />

                                    <button
                                        onClick={handleBuyTicket}
                                        disabled={gameState !== 'BUYING' || myTickets.length >= 3}
                                        className={`w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-base transition-all duration-300 shadow-xl border-2
                                            ${gameState === 'BUYING' && myTickets.length < 3
                                                ? 'bg-linear-to-r from-red-600 to-amber-600 text-yellow-100 border-yellow-400 hover:scale-[1.02] active:scale-98 cursor-pointer shadow-[0_0_20px_rgba(234,179,8,0.3)]'
                                                : 'bg-black/40 text-stone-400 border-stone-700 cursor-not-allowed opacity-80'}
                                        `}
                                    >
                                        <Ticket size={20} />
                                        {myTickets.length >= 3 ? 'Đã Mua Tối Đa 3 Vé' : 'Mua Thêm Vé (10 Xu)'}
                                    </button>
                                </div>

                                {/* Cột phải: Bàn vé của người chơi */}
                                <div className="lg:col-span-7 flex flex-col gap-4">
                                    <div className="flex items-center justify-between px-2">
                                        <h3 className="font-serif text-lg font-bold text-yellow-300 flex items-center gap-2">
                                            <span>🎟️</span> Vé Của Bạn ({myTickets.length}/3)
                                        </h3>
                                        <span className="text-xs text-yellow-200/60">Theo dõi số để bấm KINH!</span>
                                    </div>
                                    <div className="max-h-[75vh] overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-yellow-500/30 [&::-webkit-scrollbar-thumb]:rounded-full">
                                        <TicketBoard
                                            myTickets={myTickets}
                                            drawnNumbers={drawnNumbers}
                                            gameState={gameState}
                                            onKinh={handleKinh}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* POPUP LUẬT CHƠI LÔ TÔ */}
            {showRules && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
                    <div className="tet-glass-gold border border-yellow-500/50 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl relative">
                        <button
                            onClick={() => setShowRules(false)}
                            className="absolute top-4 right-4 text-yellow-400/80 hover:text-yellow-200 p-1"
                        >
                            <X size={20} />
                        </button>
                        <h2 className="text-2xl font-bold tet-gold-text font-serif mb-4 flex items-center gap-2 border-b border-yellow-500/20 pb-2">
                            <Info size={22} className="text-yellow-400" />
                            Luật Chơi Lô Tô
                        </h2>
                        <ul className="text-yellow-100/90 text-sm space-y-3 mb-6 list-disc pl-5">
                            <li>Bạn có <strong className="text-yellow-400">10 phút</strong> để mua vé đầu ván. Mua tối đa <strong className="text-yellow-400">3 vé</strong> với giá 10 xu/vé.</li>
                            <li>Khi sòng đóng, hệ thống sẽ bốc 1 số ngẫu nhiên sau mỗi <strong className="text-yellow-400">10 giây</strong>.</li>
                            <li>Tờ vé đủ điều kiện KINH khi có <strong className="text-yellow-400">đúng 5 số trên cùng 1 hàng ngang</strong> khớp với các số đã bốc.</li>
                            <li>Ai bấm <strong>KINH!</strong> nhanh nhất sẽ ẵm trọn quỹ Jackpot. Nếu không ai Kinh, tiền được cộng dồn sang ván sau!</li>
                            <li><strong className="text-red-400">Lưu ý:</strong> Bấm Kinh khi chưa đủ 5 số sẽ bị phạt trừ <strong className="text-red-400">100 xu</strong>. Hãy nhìn kỹ vé chớp sáng rồi mới bấm nhé!</li>
                        </ul>
                        <button onClick={() => setShowRules(false)} className="w-full tet-btn-gold py-2.5 rounded-xl font-bold text-sm">
                            Đã Hiểu
                        </button>
                    </div>
                </div>
            )}

            {/* POPUP THÔNG BÁO CHIẾN THẮNG */}
            {winnerModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
                    <div className="tet-glass-gold border-2 border-yellow-400 rounded-3xl p-6 md:p-8 text-center shadow-[0_0_50px_rgba(250,204,21,0.4)] max-w-md w-full">
                        <div className="text-5xl mb-4 animate-bounce">🎉</div>
                        <h2 className="text-2xl md:text-3xl font-black tet-gold-text mb-3 uppercase tracking-wider">
                            KẾT QUẢ VÁN ĐẤU
                        </h2>
                        <p className="text-yellow-100 text-base font-medium mb-6 leading-relaxed">
                            {winnerModal.message}
                        </p>
                        <div className="bg-black/50 border border-yellow-500/40 rounded-xl py-3 mb-6 shadow-inner">
                            <p className="text-yellow-300/80 text-xs uppercase font-bold mb-1">Giải Thưởng</p>
                            <p className="text-3xl md:text-4xl font-black tet-gold-text">
                                {formatCoins(winnerModal.jackpot)} <span className="text-2xl filter-none">🪙</span>
                            </p>
                        </div>
                        <button
                            onClick={() => setWinnerModal(null)}
                            className="tet-btn-gold px-8 py-2.5 rounded-full font-bold text-base shadow-lg hover:scale-105 active:scale-95 transition-all"
                        >
                            Đóng & Tiếp Tục
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}
