'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import api from '@/lib/api';
import { getValidAuthToken, setAuthSession, clearAuthData } from '@/utils/auth';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

export default function LoginPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [checkingUser, setCheckingUser] = useState(true);

  useEffect(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isExpired = params?.get('session_expired') === 'true' || params?.get('expired') === 'true';

    if (isExpired) {
      clearAuthData();
      setMessage({ type: 'error', text: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
      setCheckingUser(false);
      return;
    }

    const token = getValidAuthToken();
    if (token) {
      router.replace('/');
    } else {
      setCheckingUser(false);
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!isLogin && !passwordRegex.test(formData.password)) {
      setMessage({
        type: 'error',
        text: 'Mật khẩu phải từ 8 ký tự trở lên, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.',
      });
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        const response = await api.post('/auth/login', {
          username: formData.username,
          password: formData.password,
        });

        const { access_token, user } = response.data;
        setAuthSession(access_token, user);
        router.push('/');
      } else {
        await api.post('/auth/register', formData);
        setMessage({
          type: 'success',
          text: 'Đăng ký thành công! Vui lòng kiểm tra email (cả mục Spam) để kích hoạt tài khoản.',
        });
        setTimeout(() => {
          setIsLogin(true);
          setMessage(null);
        }, 3000);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message;
      setMessage({
        type: 'error',
        text: Array.isArray(errorMsg) ? errorMsg[0] : errorMsg || 'Có lỗi xảy ra, vui lòng thử lại!',
      });
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setMessage(null);

      try {
        const response = await api.post('/auth/google', {
          token: tokenResponse.access_token,
        });

        const { access_token, user } = response.data;
        setAuthSession(access_token, user);
        router.push('/');
      } catch (err: any) {
        const errorMsg = err.response?.data?.message;
        setMessage({
          type: 'error',
          text: Array.isArray(errorMsg) ? errorMsg[0] : errorMsg || 'Đăng nhập Google thất bại!',
        });
        setLoading(false);
      }
    },
    onError: () => {
      setMessage({ type: 'error', text: 'Đăng nhập Google bị hủy hoặc gặp sự cố!' });
    },
  });

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setMessage(null);
  };

  if (checkingUser) {
    return (
      <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-red-950 font-sans text-white">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-red-950/80 via-black/60 to-red-950/90" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-yellow-400/30 bg-yellow-400/10 shadow-[0_0_35px_rgba(234,179,8,0.2)]">
            <Sparkles className="h-10 w-10 animate-spin text-yellow-300" />
          </div>
          <p className="animate-pulse font-serif text-lg text-yellow-200">Đang kiểm tra tài khoản đón Tết...</p>
        </div>
      </main>
    );
  }

  const inputClass =
    'w-full rounded-xl border border-yellow-400/20 bg-black/40 py-3 pl-11 pr-4 font-sans text-sm text-white placeholder:text-white/40 outline-none transition duration-300 focus:border-yellow-400/70 focus:ring-2 focus:ring-yellow-400/20';

  return (
    <main className="relative min-h-screen flex items-center justify-center font-sans overflow-hidden py-12 px-4 selection:bg-yellow-400 selection:text-red-950">
      {/* BACKGROUND */}
      <div className="inset-0 z-[-2] fixed">
        <Image src="/images/bg-tet.png" alt="Tet Background" fill className="object-cover object-center" priority />
      </div>
      <div className="inset-0 z-10 bg-gradient-to-b from-red-950/80 via-black/60 to-red-950/90 fixed"></div>

      <div className="relative z-20 w-full max-w-md tet-glass-gold p-6 sm:p-8 rounded-3xl shadow-2xl transition-all duration-300">
        {/* BACK BUTTON */}
        <button
          onClick={() => router.push('/')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-yellow-300 hover:text-yellow-100 transition-colors focus:outline-none mb-4"
          title="Trở về Trang Chủ"
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
          <span>Trang Chủ</span>
        </button>

        {/* HEADER */}
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-yellow-400/40 bg-yellow-400/10 text-3xl shadow-inner">
            {isLogin ? '🧧' : '🏮'}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tet-gold-text">
            {isLogin ? 'Đón Tết Sum Vầy' : 'Khai Xuân Như Ý'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-red-200/80">
            {isLogin ? 'Đăng nhập để nhận lì xì và xin chữ Ông Đồ' : 'Tạo tài khoản nhận ngay lộc xuân đầu năm'}
          </p>
        </div>

        {/* ALERT MESSAGE */}
        {message && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-xl p-3 text-xs sm:text-sm font-medium leading-relaxed ${
              message.type === 'success'
                ? 'border border-green-400/40 bg-green-500/20 text-green-200'
                : 'border border-red-400/40 bg-red-500/20 text-red-200'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-yellow-300 mb-1.5">Họ và tên</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-yellow-400/60" />
                <input
                  type="text"
                  name="fullName"
                  required
                  className={inputClass}
                  placeholder="Nguyễn Văn A"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-yellow-300 mb-1.5">Tên đăng nhập</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-yellow-400/60" />
              <input
                type="text"
                name="username"
                required
                className={inputClass}
                placeholder="tet2026"
                value={formData.username}
                onChange={handleChange}
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-yellow-300 mb-1.5">Địa chỉ Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-yellow-400/60" />
                <input
                  type="email"
                  name="email"
                  required
                  className={inputClass}
                  placeholder="nguyenvana@gmail.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-yellow-300">Mật khẩu</label>
              {isLogin && (
                <Link
                  href="/forgot-password"
                  className="text-xs text-yellow-300/80 hover:text-yellow-200 transition-colors"
                >
                  Quên mật khẩu?
                </Link>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-yellow-400/60" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                className={`${inputClass} pr-11`}
                placeholder={isLogin ? '••••••••' : 'Ít nhất 8 ký tự, 1 hoa, 1 số, 1 ký tự đặc biệt'}
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-yellow-300"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 text-sm sm:text-base tet-btn-gold rounded-xl font-bold transition duration-300 disabled:opacity-50"
          >
            {loading ? 'Đang xử lý...' : isLogin ? 'Đăng Nhập Ngay' : 'Tạo Tài Khoản Mới'}
          </button>
        </form>

        {/* GOOGLE SIGN IN */}
        <div className="mt-5">
          <div className="relative flex items-center py-2 mb-2">
            <div className="grow border-t border-yellow-400/20"></div>
            <span className="shrink-0 px-3 text-[11px] text-yellow-200/60 uppercase tracking-widest">hoặc</span>
            <div className="grow border-t border-yellow-400/20"></div>
          </div>

          <button
            type="button"
            onClick={() => loginWithGoogle()}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-yellow-400/20 bg-white/5 hover:bg-white/10 text-white font-medium text-xs sm:text-sm transition duration-300 disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Đăng nhập với Google
          </button>
        </div>

        {/* SWITCH MODE */}
        <p className="mt-5 text-center text-xs text-red-200/80">
          {isLogin ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
          <button
            type="button"
            onClick={toggleMode}
            className="text-yellow-300 hover:text-yellow-100 font-bold underline transition-colors"
          >
            {isLogin ? 'Đăng ký ngay' : 'Đăng nhập ngay'}
          </button>
        </p>
      </div>
    </main>
  );
}
