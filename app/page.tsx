'use client';

import FestivalTrim from '@/components/FestivalTrim'
import { Minimize2, Maximize2 } from 'lucide-react'
import HeaderBrand from '@/components/HeaderBrand'
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import TetCountdown from '@/components/TetCountdown';
import TetTreeFlipCard from '@/components/TetTreeFlipCard';
import { X, Sparkles, LogOut, Settings, Coins, User, ArrowRight } from 'lucide-react';
import { checkTetState, formatCoins } from '@/utils/tetHelper';
import api from '@/lib/api';
import { getValidAuthToken, clearAuthData } from '@/utils/auth';

type UserProfile = {
  fullName?: string;
  username?: string;
  avatar?: string;
  coins?: number;
  snowflakes?: number;
};

export default function Home() {
  const [calligraphies, setCalligraphies] = useState<any[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<UserProfile | null>(null);
  const [simpleView, setSimpleView] = useState(false)
  const [showPopup, setShowPopup] = useState(false);
  const [isFestivalTime, setIsFestivalTime] = useState(false);
  const [lunarYearName, setLunarYearName] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [leftTab, setLeftTab] = useState<'tree' | 'gold_board'>('tree');

  const syncTetState = useCallback(() => {
    const currentState = checkTetState();
    setLunarYearName(currentState.lunarYearName);
    setIsFestivalTime(currentState.isTet);

    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('preview');
      if (p === 'tet' || p === 'countdown') {
        setIsPreview(true);
      }
    }

    return currentState;
  }, []);

  useEffect(() => {
    let preview: string | null = null;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const p = params.get('preview');
      if (p === 'tet' || p === 'countdown') {
        preview = p;
      }
    }

    syncTetState();

    const stateTimer = window.setInterval(syncTetState, 500);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncTetState();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const token = getValidAuthToken();
    let popupTimer: number | undefined;

    if (token) {
      setIsLoggedIn(true);

      api
        .get('/users/profile')
        .then((res) => {
          setUserInfo(res.data);
        })
        .catch((err) => console.error('Lỗi lấy profile:', err));
    } else {
      setIsLoggedIn(false);
      popupTimer = window.setTimeout(() => {
        if (!preview) setShowPopup(true);
      }, 1200);
    }

    return () => {
      window.clearInterval(stateTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (popupTimer !== undefined) {
        window.clearTimeout(popupTimer);
      }
    };
  }, [syncTetState]);

  useEffect(() => {
    if (!isLoggedIn) return;

    const currentState = checkTetState();
    const tetTime = currentState.targetDate;
    const endOfMung10 = tetTime + 10 * 24 * 60 * 60 * 1000;

    api
      .get('/calligraphy/recent')
      .then((response) => {
        const filteredData = Array.isArray(response.data)
          ? response.data.filter((item: any) => {
            const itemTime = new Date(item.createdAt).getTime();
            return itemTime >= tetTime && itemTime <= endOfMung10;
          })
          : [];
        setCalligraphies(filteredData.slice(0, 10));
      })
      .catch((error) => {
        console.error('Lỗi lấy Bảng vàng:', error);
      });
  }, [isLoggedIn, isFestivalTime]);

  const handleLogout = () => {
    clearAuthData();
    setIsLoggedIn(false);
    setUserInfo(null);
    window.location.reload();
  };

  const displayName = userInfo?.fullName || userInfo?.username || 'Bạn';
  const userCoins = userInfo?.coins ?? 0;

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-between overflow-x-hidden font-sans selection:bg-yellow-400 selection:text-red-950">
      {/* BACKGROUND IMAGE & OVERLAY */}
      <div className="inset-0 z-[-2] fixed">
        <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
      </div>
      <div className="inset-0 z-10 bg-linear-to-b from-red-950/80 via-black/55 to-red-950/90 fixed"></div>

      {/* --- HEADER NAVBAR --- */}
      <header className="fixed top-0 left-0 festival-gutter w-full py-3 z-50 flex justify-between items-center bg-red-950/40 backdrop-blur-xl border-b border-yellow-500/25 shadow-lg transition-all">
        {/* LOGO */}
        <HeaderBrand />

        {/* USER INFO & ASSETS: HOÁN ĐỔI COIN Ở GIỮA TÊN + AVATAR VÀ ĐĂNG XUẤT */}
        {isLoggedIn ? (
          <div className="flex items-center festival-account gap-1.5 sm:gap-2.5 bg-black/40 backdrop-blur-md pl-1.5 pr-2 py-1 rounded-xl border border-yellow-500/30 shadow-xl">
              <button
                type="button"
                className="inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-1.5 rounded-lg text-xs text-yellow-200 hover:bg-yellow-300/15 lg:px-2"
                aria-pressed={simpleView}
                aria-label="Giao diện đơn giản"
                title={simpleView ? 'Hiện lại các hoạt động' : 'Chỉ xem đếm ngược'}
                onClick={() => setSimpleView(value => !value)}
              >
                {simpleView ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                <span className="hidden lg:inline">{simpleView ? 'Hiện hoạt động' : 'Chỉ đếm ngược'}</span>
              </button>
            {/* 1. AVATAR + TÊN (BẤM VÀO ĐỂ VÀO PROFILE) */}
            <Link
              href="/profile"
              className="flex items-center gap-2 px-1.5 py-0.5 rounded-full hover:bg-yellow-500/10 transition group"
              title="Cài đặt tài khoản"
            >
              {userInfo?.avatar ? (
                <img
                  src={userInfo.avatar}
                  alt="Avatar"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-yellow-400/70 object-cover shrink-0 shadow-sm"
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-linear-to-br from-yellow-400 to-amber-600 text-red-950 flex items-center justify-center rounded-full font-bold shadow-inner shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}

              <span className="text-white font-medium text-xs sm:text-sm max-w-20 truncate sm:max-w-28 group-hover:text-yellow-300 transition">
                {displayName}
              </span>

              <Settings className="w-3.5 h-3.5 text-white/50 group-hover:text-yellow-300 transition shrink-0" />
            </Link>

            <div className="h-5 w-px bg-yellow-400/20 shrink-0"></div>

            {/* 2. XU LỘC (Ở GIỮA) */}
            <div className="flex items-center gap-1.5">
              {/* XU LỘC */}
              <div
                className="flex items-center gap-1 bg-yellow-500/15 px-2.5 py-1 rounded-full border border-yellow-500/40 shrink-0"
                title={`${userCoins.toLocaleString('vi-VN')} Xu Lộc`}
              >
                <span className="text-yellow-300 font-bold text-xs sm:text-sm">
                  {formatCoins(userCoins)}
                </span>
                <span className="text-xs shrink-0">🪙</span>
              </div>

            </div>

            <div className="h-5 w-px bg-yellow-400/20 shrink-0"></div>

            {/* 3. NÚT ĐĂNG XUẤT */}
            <button
              onClick={handleLogout}
              className="p-1.5 text-white/60 hover:text-red-300 hover:bg-red-900/40 rounded-full transition focus:outline-none"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="tet-btn-gold px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg transform transition-transform hover:scale-105"
          >
            Đăng Nhập
          </Link>
        )}
      </header>

      {/* --- POPUP KHAI XUÂN CHO KHÁCH CHƯA ĐĂNG NHẬP --- */}
      {!isLoggedIn && showPopup && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-md px-4 animate-in fade-in duration-300"
          onClick={() => setShowPopup(false)}
        >
          <div
            className="relative tet-glass-gold p-7 sm:p-8 max-w-sm w-full text-center rounded-3xl shadow-[0_0_50px_rgba(234,179,8,0.3)] border-2 border-yellow-400 transform transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-3.5 right-3.5 text-red-200 hover:text-yellow-300 p-1 rounded-full transition-colors focus:outline-none"
              title="Đóng"
            >
              <X size={20} />
            </button>

            <div className="mx-auto mb-4 flex h-18 w-18 items-center justify-center rounded-2xl border border-yellow-400/40 bg-yellow-400/10 text-4xl shadow-inner animate-bounce">
              🧧
            </div>
            <div className="mb-2 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-yellow-300">
              <Sparkles className="h-3.5 w-3.5" />
              Mừng Xuân Mới
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <h3 className="text-2xl font-serif font-bold tet-gold-text mb-2">Khai Xuân Đón Lộc</h3>
            <p className="text-red-100/90 mb-6 text-xs sm:text-sm leading-relaxed">
              Đăng nhập ngay để xin chữ Thư Pháp Ông Đồ AI, hái lộc đầu năm và trải nghiệm các trò chơi dân gian rực rỡ!
            </p>
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 tet-btn-gold py-3 px-6 rounded-full text-sm font-bold shadow-lg"
            >
              <span>Đăng Nhập / Đăng Ký</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}

      {/* --- NỘI DUNG CHÍNH --- */}
      <div className="relative z-20 w-full festival-gutter grow flex flex-col justify-center pt-24 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center w-full">
          {/* CỘT GIỮA: COUNTDOWN ĐƯỢC THIẾT KẾ VỪA VẶN, VỪA MẮT */}
          <div className="lg:col-span-6 lg:col-start-4 order-1 lg:order-2 flex flex-col items-center justify-center w-full">
            <TetCountdown onTetArrived={syncTetState} />
          </div>

          {/* CỘT TRÁI & PHẢI HIỂN THỊ KHI ĐĂNG NHẬP HOẶC KHI ĐANG XEM PREVIEW */}
          {!simpleView && (isLoggedIn || isPreview) && (
            <>
              {isFestivalTime ? (
                <>
                  {/* CỘT TRÁI: THẺ CÂY TẾT 3D HOẶC BẢNG VÀNG KHAI BÚT */}
                  <div className="lg:col-span-3 lg:col-start-1 order-3 lg:order-1 w-full">
                    <div className="flex flex-col gap-3 w-full">
                      {/* BỘ CHUYỂN TAB CÂY TẾT 3D & BẢNG VÀNG */}
                      <div className="flex items-center justify-center p-1 bg-black/45 rounded-full border border-yellow-500/30 max-w-xs mx-auto w-full backdrop-blur-md">
                        <button
                          type="button"
                          onClick={() => setLeftTab('tree')}
                          className={`flex-1 py-1 px-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${leftTab === 'tree'
                              ? 'bg-linear-to-r from-yellow-400 to-amber-500 text-red-950 shadow-md'
                              : 'text-yellow-200/80 hover:text-white'
                            }`}
                        >
                          🎋 Cây Tết 3D
                        </button>
                        <button
                          type="button"
                          onClick={() => setLeftTab('gold_board')}
                          className={`flex-1 py-1 px-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${leftTab === 'gold_board'
                              ? 'bg-linear-to-r from-yellow-400 to-amber-500 text-red-950 shadow-md'
                              : 'text-yellow-200/80 hover:text-white'
                            }`}
                        >
                          📜 Bảng Vàng ({calligraphies.length})
                        </button>
                      </div>

                      {leftTab === 'tree' ? (
                        <TetTreeFlipCard
                          isFestivalTime={true}
                          lunarYearName={lunarYearName}
                          enableFlip={true}
                        />
                      ) : (
                        <div
                          className="w-full rounded-3xl border border-yellow-400/35 bg-black/40 p-4 sm:p-5 shadow-2xl backdrop-blur-xl flex flex-col justify-between"
                          style={{ minHeight: '340px' }}
                        >
                          {/* HEADER CÂN ĐỐI VỚI CÂY TẾT 3D */}
                          <div className="text-center mb-2">
                            <h2 className="font-serif text-lg sm:text-xl font-bold text-yellow-300 flex items-center justify-center gap-2">
                              <span>📜</span>
                              <span>Bảng Vàng Khai Bút</span>
                            </h2>
                            <p className="text-xs text-red-100/85 mt-0.5">
                              Lời chúc & chữ lộc đầu xuân
                            </p>
                            <div className="my-2.5 h-px bg-linear-to-r from-transparent via-yellow-400/35 to-transparent" />
                          </div>

                          {/* DANH SÁCH LỜI CHÚC THƯ HỌA (CHỮ TO RÕ, NỔI BẬT) */}
                          <div className="flex-1 space-y-2.5 max-h-55 overflow-y-auto pr-0.5 scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                            {calligraphies.map((item: any) => (
                              <Link
                                key={item._id}
                                href={`/chu-ong-do/${item._id}`}
                                className="group block outline-none"
                                title="Bấm để xem bức thư pháp khai xuân"
                              >
                                <div className="group relative overflow-hidden rounded-xl border border-yellow-500/25 bg-linear-to-r from-red-950/70 via-black/50 to-amber-950/60 p-2.5 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-yellow-400/60 hover:bg-red-950/75 hover:-translate-y-0.5 flex items-center gap-3">
                                  {/* Ô CHỮ THƯ PHÁP TO RÕ, ĐẬM ĐÀ */}
                                  <div className="shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-yellow-400/60 bg-linear-to-br from-red-800 via-red-900 to-amber-950 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                                    <span className="font-serif font-black text-xl sm:text-2xl text-transparent bg-clip-text bg-linear-to-b from-yellow-100 via-yellow-300 to-amber-400 drop-shadow">
                                      {item.givenWord}
                                    </span>
                                  </div>

                                  {/* LỜI CHÚC XUÂN (FONT RÕ RÀNG, DỄ ĐỌC) */}
                                  <div className="overflow-hidden min-w-0 flex-1">
                                    <p className="text-xs sm:text-sm text-yellow-100/95 font-serif italic leading-relaxed line-clamp-2">
                                      "{item.poem}"
                                    </p>
                                  </div>
                                </div>
                              </Link>
                            ))}

                            {calligraphies.length === 0 && (
                              <div className="my-auto flex flex-col items-center justify-center text-center py-5 px-2">
                                <p className="text-3xl mb-1.5 opacity-80 animate-pulse">🏮</p>
                                <p className="text-xs sm:text-sm text-yellow-100/85 font-serif italic mb-2.5">
                                  Chưa có lời chúc nào hôm nay.
                                </p>
                                <Link
                                  href="/xin-chu"
                                  className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/40 bg-yellow-400/15 px-3.5 py-1 text-xs font-bold text-yellow-300 hover:bg-yellow-400/25 transition hover:scale-105"
                                >
                                  <span>Khai bút xin chữ</span>
                                  <span>→</span>
                                </Link>
                              </div>
                            )}
                          </div>

                          {/* FOOTER GHI CHÚ */}
                          <div className="mt-2 pt-1.5 border-t border-yellow-500/15 text-center">
                            <p className="text-[11px] text-yellow-200/60 font-sans">
                              Nhấn vào chữ để xem chi tiết bức thư pháp
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CỘT PHẢI: 4 CHỨC NĂNG ĐỒNG BỘ (KHÔNG BADGE DƯ THỪA) */}
                  <div className="lg:col-span-3 lg:col-start-10 order-2 lg:order-3 w-full flex flex-col gap-3">
                    {/* 1. XIN CHỮ */}
                    <Link href="/xin-chu" className="relative group block outline-none">
                      <FestivalTrim />
                      <div className="tet-glass-gold rounded-2xl p-3.5 flex items-center gap-3.5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-yellow-300">
                        <div className="text-3xl group-hover:scale-110 transition-transform shrink-0">
                          🧧
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-300 font-serif">Xin Chữ Đầu Năm</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/85">Ông Đồ AI tặng chữ</p>
                        </div>
                      </div>
                    </Link>

                    {/* 2. HÁI LỘC: EMOJI CÂY 🌳 */}
                    <Link href="/hai-loc" className="relative group block outline-none">
                      <FestivalTrim />
                      <div className="tet-glass-gold rounded-2xl p-3.5 flex items-center gap-3.5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-yellow-300">
                        <div className="text-3xl group-hover:scale-110 transition-transform shrink-0">
                          🌳
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-300 font-serif">Hái Lộc Đầu Xuân</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/85">Rút quẻ rước tài lộc</p>
                        </div>
                      </div>
                    </Link>

                    {/* 3. CÂY TẾT CỦA TÔI */}
                    <Link href="/cay-tet" className="relative group block outline-none">
                      <FestivalTrim />
                      <div className="tet-glass-gold rounded-2xl p-3.5 flex items-center gap-3.5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-yellow-300">
                        <div className="text-3xl group-hover:scale-110 transition-transform shrink-0">
                          🎋
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-300 font-serif">Cây Tết Của Tôi</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/85">Treo lì xì & gửi lời chúc</p>
                        </div>
                      </div>
                    </Link>

                    {/* 4. TRÒ CHƠI DÂN GIAN */}
                    <Link href="/tro-choi" className="relative group block outline-none">
                      <FestivalTrim />
                      <div className="tet-glass-gold rounded-2xl p-3.5 flex items-center gap-3.5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-yellow-300">
                        <div className="text-3xl group-hover:scale-110 transition-transform shrink-0">
                          🎲
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-300 font-serif">Trò Chơi Dân Gian</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/85">Bầu cua, Lô tô</p>
                        </div>
                      </div>
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  {/* TRƯỜNG HỢP CHƯA ĐẾN TẾT (HOẶC ĐÃ HẾT TẾT): LOGIC NHƯ CŨ */}
                  {/* CỘT TRÁI: THẺ CÂY TẾT TĨNH KHI CHƯA TỚI TẾT (KHÔNG CHO LẬT) */}
                  <div className="lg:col-span-3 lg:col-start-1 order-3 lg:order-1 w-full">
                    <TetTreeFlipCard
                      isFestivalTime={false}
                      lunarYearName={lunarYearName}
                      enableFlip={false}
                    />
                  </div>

                  {/* CỘT PHẢI: 4 CHỨC NĂNG Ở TRẠNG THÁI CHƯA MỞ HỘI (VẪN CHO BẤM, CON TRỎ NOT-ALLOWED & MÀU SẮC DISABLED) */}
                  <div className="lg:col-span-3 lg:col-start-10 order-2 lg:order-3 w-full flex flex-col gap-3">
                    {/* THÔNG BÁO MỞ HỘI TRÊN CÙNG CỘT PHẢI */}
                    <div className="text-center grayscale opacity-60">
                      <span className="inline-block rounded-full border border-yellow-400/25 bg-black/40 px-3 py-1 text-[11px] font-semibold text-yellow-200/90 shadow">
                        🔒 Mở hội lúc 00:00 Giao Thừa (Mùng 1 Tết)
                      </span>
                    </div>

                    {/* 1. XIN CHỮ */}
                    <Link
                      href="/xin-chu"
                      className="relative cursor-not-allowed group block outline-none"
                      title="Chưa mở hội (Khai hội lúc Giao Thừa) - Nhấp để xem giới thiệu & lịch sử"
                    >
                      <FestivalTrim />
                      <div className="tet-glass rounded-2xl p-3.5 flex items-center gap-3.5 opacity-60 grayscale cursor-not-allowed transition-all duration-300 hover:opacity-85 hover:grayscale-40 hover:border-yellow-500/40">
                        <div className="text-3xl shrink-0 group-hover:scale-105 transition-transform">🧧</div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-400/80 font-serif">Xin Chữ Đầu Năm</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/80">Chưa mở hội</p>
                        </div>
                      </div>
                    </Link>

                    {/* 2. HÁI LỘC: EMOJI CÂY 🌳 */}
                    <Link
                      href="/hai-loc"
                      className="relative cursor-not-allowed group block outline-none"
                      title="Chưa mở hội (Khai hội lúc Giao Thừa) - Nhấp để xem giới thiệu & lịch sử"
                    >
                      <FestivalTrim />
                      <div className="tet-glass rounded-2xl p-3.5 flex items-center gap-3.5 opacity-60 grayscale cursor-not-allowed transition-all duration-300 hover:opacity-85 hover:grayscale-40 hover:border-yellow-500/40">
                        <div className="text-3xl shrink-0 group-hover:scale-105 transition-transform">🌳</div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-400/80 font-serif">Hái Lộc Đầu Xuân</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/80">Chưa mở hội</p>
                        </div>
                      </div>
                    </Link>

                    {/* 3. CÂY TẾT CỦA TÔI */}
                    <Link
                      href="/cay-tet"
                      className="relative cursor-not-allowed group block outline-none"
                      title="Chưa mở hội (Khai hội lúc Giao Thừa) - Nhấp để vào Vườn Cây Tết"
                    >
                      <FestivalTrim />
                      <div className="tet-glass rounded-2xl p-3.5 flex items-center gap-3.5 opacity-60 grayscale cursor-not-allowed transition-all duration-300 hover:opacity-85 hover:grayscale-40 hover:border-yellow-500/40">
                        <div className="text-3xl shrink-0 group-hover:scale-105 transition-transform">🎋</div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-400/80 font-serif">Cây Tết Của Tôi</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/80">Chưa mở hội</p>
                        </div>
                      </div>
                    </Link>

                    {/* 4. TRÒ CHƠI DÂN GIAN */}
                    <Link
                      href="/tro-choi"
                      className="relative cursor-not-allowed group block outline-none"
                      title="Chưa mở hội (Khai hội lúc Giao Thừa) - Nhấp để xem sòng cược"
                    >
                      <FestivalTrim />
                      <div className="tet-glass rounded-2xl p-3.5 flex items-center gap-3.5 opacity-60 grayscale cursor-not-allowed transition-all duration-300 hover:opacity-85 hover:grayscale-40 hover:border-yellow-500/40">
                        <div className="text-3xl shrink-0 group-hover:scale-105 transition-transform">🎲</div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base leading-snug font-semibold text-yellow-400/80 font-serif">Trò Chơi Dân Gian</h3>
                          <p className="mt-1 text-[13px] leading-relaxed text-red-100/80">Chưa mở hội</p>
                        </div>
                      </div>
                    </Link>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* FOOTER: NỘI DUNG NGUYÊN BẢN CŨ THEO YÊU CẦU */}
      <footer className="relative z-20 text-white/50 text-xs md:text-sm w-full text-center pb-4 pt-4">
        <p>© {new Date().getFullYear()} Developed by Mr.T • Happy Lunar New Year</p>
      </footer>
    </main>
  );
}
