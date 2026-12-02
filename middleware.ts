import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';

// المسارات اللي محتاجة حماية
const protectedRoutes = ['/admin'];
// المسارات اللي ممنوع تدخلها وإنت مسجل دخول
const publicRoutes = ['/admin/login'];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  const isProtectedRoute = protectedRoutes.some((route) => 
    path.startsWith(route) && path !== '/admin/login'
  );
  const isPublicRoute = publicRoutes.includes(path);

  // قراءة الجلسة من الكوكيز
  const cookie = request.cookies.get('admin_session')?.value;
  const session = cookie ? await decrypt(cookie) : null;

  // 1. إذا كان المسار محمي وما في جلسة صحيحة -> توجيه لصفحة الدخول
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  // 2. إذا كان في جلسة صحيحة وحاول يدخل صفحة الدخول -> توجيه للوحة التحكم
  if (isPublicRoute && session) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  return NextResponse.next();
}

// تحديد المسارات اللي يشتغل عليها الميدلوير
export const config = {
  matcher: ['/admin/:path*'],
};