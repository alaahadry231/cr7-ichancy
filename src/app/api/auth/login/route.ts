import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPasswordHash = "$2b$10$1gz9XUMtyEJQ9kPmmzSGPuzcsTMW5041haX0Hcs/RFtqSldDDsZ7y"; // حط الهاش هون
    const jwtSecret = process.env.JWT_SECRET;

    if (!adminUsername || !adminPasswordHash || !jwtSecret) {
      return NextResponse.json({ error: 'إعدادات السيرفر ناقصة' }, { status: 500 });
    }

    // التحقق من اسم المستخدم
    if (username !== adminUsername) {
      return NextResponse.json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' }, { status: 401 });
    }

    // التحقق من كلمة المرور
    const isPasswordValid = await bcrypt.compare(password, adminPasswordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' }, { status: 401 });
    }

    // إنشاء الجلسة (JWT)
    const session = await encrypt({ username: adminUsername, role: 'admin' });

    // إرجاع النجاح مع تخزين الجلسة في الكوكيز
    const response = NextResponse.json({ success: true });
    response.cookies.set('admin_session', session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24, // يوم واحد
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: 'حدث خطأ في السيرفر' }, { status: 500 });
  }
}