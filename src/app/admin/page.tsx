export const instant = false;

import {
  Package,
  Bot,
  ShieldCheck,
  EyeOff,
  BarChart3,
  Bell,
  Trophy,
  Users,
  Image as ImageIcon,
  Gift,
  Coins,
} from "lucide-react";
import Link from "next/link";
import LogoutButton from "@/components/admin/LogoutButton";
import { getPackageStats } from "@/lib/queries/packages";
import { getBotStats } from "@/lib/queries/bots";

export default async function AdminDashboard() {
  const pkgStats = await getPackageStats();
  const botStats = await getBotStats();

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">لوحة التحكم</h1>
          <p className="text-gray-400">مرحباً بك مجدداً، إليك نظرة سريعة على الموقع.</p>
        </div>
        <LogoutButton />
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">إجمالي البكجات</p>
            <h3 className="text-3xl font-bold text-white">{pkgStats.total}</h3>
          </div>
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <Package size={24} />
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">إجمالي البوتات</p>
            <h3 className="text-3xl font-bold text-white">{botStats.total}</h3>
          </div>
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <Bot size={24} />
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">بوتات معتمدة</p>
            <h3 className="text-3xl font-bold text-white">{botStats.verified}</h3>
          </div>
          <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center text-green-500">
            <ShieldCheck size={24} />
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">محتوى مخفي</p>
            <h3 className="text-3xl font-bold text-white">{Number(pkgStats.hidden) + Number(botStats.hidden)}</h3>
          </div>
          <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center text-red-500">
            <EyeOff size={24} />
          </div>
        </div>
      </div>

      {/* أزرار الإدارة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/admin/jackpot" className="bg-card border border-border p-6 rounded-xl hover:border-amber-400 transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-amber-300 transition-colors">جاكبوت التوقعات</h3>
            <p className="text-gray-400 text-sm">أكواد التحويل، الإيداعات، وتشغيل أو إيقاف الصفحة</p>
          </div>
          <Coins size={32} className="text-gray-500 group-hover:text-amber-300 transition-colors" />
        </Link>

        <Link href="/admin/wheel" className="bg-card border border-border p-6 rounded-xl hover:border-amber-400 transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-amber-300 transition-colors">عجلة الجوائز</h3>
            <p className="text-gray-400 text-sm">توليد الأكواد، ضبط النسب، ومتابعة الفائزين</p>
          </div>
          <Gift size={32} className="text-gray-500 group-hover:text-amber-300 transition-colors" />
        </Link>

        <Link href="/admin/challenge" className="bg-card border border-border p-6 rounded-xl hover:border-primary transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">تحدي التوقعات</h3>
            <p className="text-gray-400 text-sm">اختيار مباراة اليوم، إدخال النتائج، وإدارة الدورات</p>
          </div>
          <Trophy size={32} className="text-gray-500 group-hover:text-primary transition-colors" />
        </Link>

        <Link href="/admin/users" className="bg-card border border-border p-6 rounded-xl hover:border-primary transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">مستخدمو تيليغرام</h3>
            <p className="text-gray-400 text-sm">عرض جميع المسجلين بحساب تيليغرام وتوقعاتهم</p>
          </div>
          <Users size={32} className="text-gray-500 group-hover:text-primary transition-colors" />
        </Link>

        <Link href="/admin/our-packages" className="bg-card border border-border p-6 rounded-xl hover:border-primary transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">إدارة بكجاتنا</h3>
            <p className="text-gray-400 text-sm">نشر صور البكجات الرابحة ومتابعة التعليقات</p>
          </div>
          <ImageIcon size={32} className="text-gray-500 group-hover:text-primary transition-colors" />
        </Link>

        <Link href="/admin/packages" className="bg-card border border-border p-6 rounded-xl hover:border-primary transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">إدارة البكجات</h3>
            <p className="text-gray-400 text-sm">إضافة، تعديل، وحذف البكجات الرياضية</p>
          </div>
          <Package size={32} className="text-gray-500 group-hover:text-primary transition-colors" />
        </Link>

        <Link href="/admin/bots" className="bg-card border border-border p-6 rounded-xl hover:border-primary transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">إدارة البوتات</h3>
            <p className="text-gray-400 text-sm">إضافة، تعديل، وحذف البوتات المعتمدة</p>
          </div>
          <Bot size={32} className="text-gray-500 group-hover:text-primary transition-colors" />
        </Link>

        <Link href="/admin/notifications" className="bg-card border border-border p-6 rounded-xl hover:border-primary transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">إدارة الإشعارات</h3>
            <p className="text-gray-400 text-sm">إرسال إشعارات تظهر للزوار في الهيدر</p>
          </div>
          <Bell size={32} className="text-gray-500 group-hover:text-primary transition-colors" />
        </Link>

        <Link href="/admin/stats" className="bg-card border border-border p-6 rounded-xl hover:border-primary transition-colors flex items-center justify-between group">
          <div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">الإحصائيات</h3>
            <p className="text-gray-400 text-sm">زيارات الموقع، نقرات البوتات، والتحليلات</p>
          </div>
          <BarChart3 size={32} className="text-gray-500 group-hover:text-primary transition-colors" />
        </Link>
      </div>
    </div>
  );
}