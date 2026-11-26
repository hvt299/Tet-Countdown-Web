import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const token = request.cookies.get('access_token')?.value;
    const { pathname } = request.nextUrl;

    const isAuthRoute =
        pathname.startsWith('/login') ||
        pathname.startsWith('/forgot-password') ||
        pathname.startsWith('/reset-password');

    // Trang cần đăng nhập:
    // - /cay-tet (quản lý danh sách cây của mình)
    // - /profile (quản lý thông tin tài khoản)
    // - /xin-chu, /calligraphy-history (xin chữ và xem lịch sử xin chữ)
    // - /hai-loc, /lucky-buds-history (hái lộc và xem lịch sử hái lộc)
    // - /tro-choi (sảnh & các trò chơi dân gian Bầu Cua, Lô Tô)
    // Chú ý: /cay-tet/[id], /chu-ong-do/[id], /xem-loc/[id] là trang công khai để bạn bè có thể xem và gửi lì xì!
    const isCayTetRoot = pathname === '/cay-tet' || pathname === '/cay-tet/';
    const isProtectedRoute =
        isCayTetRoot ||
        pathname.startsWith('/profile') ||
        pathname.startsWith('/xin-chu') ||
        pathname.startsWith('/hai-loc') ||
        pathname.startsWith('/tro-choi') ||
        pathname.startsWith('/calligraphy-history') ||
        pathname.startsWith('/lucky-buds-history');

    if (isAuthRoute && token) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    if (isProtectedRoute && !token) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/',
        '/login',
        '/forgot-password',
        '/reset-password',
        '/auth/verify',
        '/profile',
        '/cay-tet',
        '/cay-tet/:path*',
        '/xin-chu',
        '/chu-ong-do/:path*',
        '/calligraphy-history',
        '/hai-loc',
        '/xem-loc/:path*',
        '/lucky-buds-history',
        '/tro-choi/:path*',
    ],
};