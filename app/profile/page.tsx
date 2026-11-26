'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  User,
  BadgeCheck,
  AlertCircle,
  Coins,
  Snowflake,
  Lock,
  Eye,
  EyeOff,
  Camera,
  Save,
  ShieldCheck,
  Sparkles,
  LogOut,
  Calendar,
} from 'lucide-react';
import api from '@/lib/api';
import { getValidAuthToken, clearAuthData, setAuthSession } from '@/utils/auth';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

type UserProfile = {
  _id?: string;
  fullName?: string;
  username?: string;
  email?: string;
  avatar?: string;
  role?: string;
  coins?: number;
  snowflakes?: number;
  isVerified?: boolean;
  createdAt?: string;
};

export default function ProfilePage() {
  const router = useRouter();

  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [avatar, setAvatar] = useState('');

  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const token = getValidAuthToken();
    if (!token) {
      clearAuthData();
      router.replace('/login?session_expired=true');
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await api.get('/users/profile');
        const user = response.data;
        setProfileData(user);
        setFullName(user.fullName || '');
        setAvatar(user.avatar || '');
      } catch (error) {
        console.error('Lỗi khi lấy profile:', error);
        clearAuthData();
        router.replace('/login');
      } finally {
        setPageLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProfile(true);
    setProfileMsg(null);

    try {
      const response = await api.patch('/users/profile', {
        fullName: fullName.trim(),
        avatar: avatar.trim(),
      });

      const updatedUser = response.data.user || response.data;
      setProfileData((prev) => ({
        ...prev,
        fullName: updatedUser.fullName ?? fullName.trim(),
        avatar: updatedUser.avatar ?? avatar.trim(),
      }));

      if (response.data.access_token) {
        setAuthSession(response.data.access_token, {
          ...(profileData || {}),
          fullName: updatedUser.fullName ?? fullName.trim(),
          avatar: updatedUser.avatar ?? avatar.trim(),
        });
      }

      setProfileMsg({ type: 'success', text: 'Cập nhật hồ sơ du xuân thành công!' });
    } catch (err: any) {
      const errorMsg = err.response?.data?.message;
      setProfileMsg({
        type: 'error',
        text: Array.isArray(errorMsg) ? errorMsg[0] : errorMsg || 'Cập nhật hồ sơ thất bại!',
      });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp!' });
      return;
    }

    if (!passwordRegex.test(passwordData.newPassword)) {
      setPasswordMsg({
        type: 'error',
        text: 'Mật khẩu mới chưa đủ mạnh (tối thiểu 8 ký tự, 1 hoa, 1 thường, 1 số, 1 ký tự đặc biệt).',
      });
      return;
    }

    setLoadingPassword(true);

    try {
      const response = await api.patch('/users/change-password', {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordMsg({
        type: 'success',
        text: response.data.message || 'Đổi mật khẩu thành công! Vui lòng đăng nhập lại.',
      });
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      clearAuthData();
      setTimeout(() => router.push('/login'), 1500);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message;
      setPasswordMsg({
        type: 'error',
        text: Array.isArray(errorMsg) ? errorMsg[0] : errorMsg || 'Đổi mật khẩu thất bại!',
      });
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleLogout = () => {
    clearAuthData();
    router.replace('/login');
  };

  if (pageLoading) {
    return (
      <main className="relative flex min-h-screen items-center justify-center bg-red-950 font-sans text-white">
        <div className="flex flex-col items-center gap-3">
          <Sparkles className="h-10 w-10 animate-spin text-yellow-300" />
          <p className="animate-pulse font-serif text-lg text-yellow-100">Đang tải thông tin du xuân...</p>
        </div>
      </main>
    );
  }

  const inputClass =
    'w-full rounded-xl border border-yellow-400/20 bg-black/40 py-2.5 px-3.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-yellow-400/70 focus:ring-1 focus:ring-yellow-400/30';
  const disabledInputClass =
    'w-full rounded-xl border border-yellow-400/10 bg-black/20 py-2.5 px-3.5 text-sm text-white/50 cursor-not-allowed outline-none';

  return (
    <main className="relative min-h-screen font-sans overflow-x-hidden py-10 px-4 selection:bg-yellow-400 selection:text-red-950">
      {/* BACKGROUND */}
      <div className="inset-0 z-[-2] fixed">
        <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
      </div>
      <div className="inset-0 z-10 bg-gradient-to-b from-red-950/85 via-black/60 to-red-950/90 fixed"></div>

      <div className="relative z-20 max-w-5xl mx-auto space-y-6">
        {/* TOP BAR */}
        <div className="flex items-center justify-between pb-4 border-b border-yellow-500/20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors bg-black/30 px-4 py-2 rounded-full border border-yellow-500/30 backdrop-blur-md"
          >
            <ArrowLeft size={16} strokeWidth={2.5} />
            <span>Trang Chủ</span>
          </Link>

          <h1 className="font-serif text-xl sm:text-2xl font-bold tet-gold-text flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-yellow-400" />
            Hồ Sơ Đón Tết
          </h1>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-red-300 hover:text-red-100 bg-red-950/60 hover:bg-red-900/80 px-3.5 py-2 rounded-full border border-red-500/40 transition-colors"
          >
            <LogOut size={15} />
            <span>Đăng xuất</span>
          </button>
        </div>

        {/* KHỐI TỔNG QUAN TÀI KHOẢN & TÀI SẢN (FULL WIDTH TRÊN CÙNG) */}
        <div className="tet-glass-gold p-6 rounded-3xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* THÔNG TIN USER */}
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Avatar"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-yellow-400 object-cover shadow-lg"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 text-red-950 flex items-center justify-center text-3xl font-bold font-serif shadow-inner">
                    {fullName?.charAt(0) || profileData?.username?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 bg-red-900 p-1.5 rounded-full border border-yellow-400 shadow-md">
                  <Camera size={12} className="text-yellow-300" />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold text-white truncate">
                    {fullName || profileData?.username}
                  </h2>
                  {profileData?.isVerified ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-green-300 bg-green-950/60 border border-green-500/40 px-2 py-0.5 rounded-full">
                      <BadgeCheck size={12} /> Đã xác minh
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded-full">
                      <AlertCircle size={12} /> Chưa xác minh
                    </span>
                  )}
                </div>
                <p className="text-xs text-yellow-300/80 mt-0.5">@{profileData?.username}</p>
                <p className="text-[11px] text-white/50 mt-1 flex items-center gap-1">
                  <Calendar size={11} /> Tham gia:{' '}
                  {profileData?.createdAt
                    ? new Date(profileData.createdAt).toLocaleDateString('vi-VN')
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* THẺ TÀI SẢN KÉP */}
            <div className="grid grid-cols-2 gap-3 shrink-0 sm:w-80">
              <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-2xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-400/20 text-yellow-300 flex items-center justify-center shrink-0">
                  <Coins className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-yellow-200/70 font-semibold">Xu Lộc Tết</p>
                  <p className="text-base sm:text-lg font-bold text-yellow-300 truncate">
                    {(profileData?.coins ?? 0).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>

              <div className="bg-sky-500/10 border border-sky-400/30 rounded-2xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-400/20 text-sky-300 flex items-center justify-center shrink-0">
                  <Snowflake className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-sky-200/70 font-semibold">Bông Tuyết</p>
                  <p className="text-base sm:text-lg font-bold text-sky-300 truncate">
                    {(profileData?.snowflakes ?? 0).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2 KHỐI CÂN ĐỐI NHAU VỀ CHIỀU CAO */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* KHỐI 1: CHỈNH SỬA THÔNG TIN */}
          <div className="tet-glass-gold p-6 rounded-3xl flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">📝</span>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-yellow-300">
                  Chỉnh Sửa Thông Tin
                </h3>
              </div>

              {profileMsg && (
                <div
                  className={`mb-4 p-3 rounded-xl text-xs sm:text-sm font-medium ${
                    profileMsg.type === 'success'
                      ? 'bg-green-500/20 border border-green-500/40 text-green-200'
                      : 'bg-red-500/20 border border-red-500/40 text-red-200'
                  }`}
                >
                  {profileMsg.text}
                </div>
              )}

              <form id="profileForm" onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-1">Họ và tên</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-1">Link ảnh đại diện (Avatar URL)</label>
                  <input
                    type="url"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-yellow-300/60 mb-1">Tên đăng nhập</label>
                  <input type="text" disabled value={profileData?.username || ''} className={disabledInputClass} />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-yellow-300/60 mb-1">Email</label>
                  <input type="email" disabled value={profileData?.email || ''} className={disabledInputClass} />
                </div>
              </form>
            </div>

            <div className="pt-4 mt-4 border-t border-yellow-400/15">
              <button
                type="submit"
                form="profileForm"
                disabled={loadingProfile}
                className="w-full py-2.5 tet-btn-gold rounded-xl font-bold text-sm transition duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save size={16} />
                <span>{loadingProfile ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
              </button>
            </div>
          </div>

          {/* KHỐI 2: ĐỔI MẬT KHẨU */}
          <div className="tet-glass-gold p-6 rounded-3xl flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🔐</span>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-yellow-300">
                  Đổi Mật Khẩu
                </h3>
              </div>

              {passwordMsg && (
                <div
                  className={`mb-4 p-3 rounded-xl text-xs sm:text-sm font-medium ${
                    passwordMsg.type === 'success'
                      ? 'bg-green-500/20 border border-green-500/40 text-green-200'
                      : 'bg-red-500/20 border border-red-500/40 text-red-200'
                  }`}
                >
                  {passwordMsg.text}
                </div>
              )}

              <form id="passwordForm" onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-1">Mật khẩu hiện tại</label>
                  <div className="relative">
                    <input
                      type={showOldPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={passwordData.oldPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-yellow-300"
                    >
                      {showOldPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-1">Mật khẩu mới</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      placeholder="Tạo mật khẩu mới an toàn"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-yellow-300"
                    >
                      {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-1">Xác nhận mật khẩu mới</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      placeholder="Nhập lại mật khẩu mới"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-yellow-300"
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-yellow-400/20 bg-black/30 p-2.5 text-[11px] text-yellow-100/70 space-y-1">
                  <p className="flex items-center gap-1 font-bold text-yellow-300">
                    <ShieldCheck size={13} /> Yêu cầu mật khẩu:
                  </p>
                  <p className="leading-tight">• Tối thiểu 8 ký tự, gồm 1 hoa, 1 thường, 1 số, 1 ký tự đặc biệt.</p>
                </div>
              </form>
            </div>

            <div className="pt-4 mt-4 border-t border-yellow-400/15">
              <button
                type="submit"
                form="passwordForm"
                disabled={loadingPassword || !passwordData.oldPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                className="w-full py-2.5 tet-btn-gold rounded-xl font-bold text-sm transition duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Lock size={16} />
                <span>{loadingPassword ? 'Đang cập nhật...' : 'Cập Nhật Mật Khẩu'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
