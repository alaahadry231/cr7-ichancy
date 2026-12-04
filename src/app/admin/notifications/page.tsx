export const instant = false;

import { Bell, Plus } from "lucide-react";
import Link from "next/link";
import { getAllNotifications } from "@/lib/queries/notifications";
import DeleteNotificationButton from "@/components/admin/DeleteNotificationButton";

export default async function AdminNotificationsPage() {
  const notifications = await getAllNotifications();

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Bell className="text-primary" size={32} />
          <div>
            <h1 className="text-3xl font-bold text-white">إدارة الإشعارات</h1>
            <p className="text-gray-400">إرسال إشعارات للزوار تظهر في الهيدر.</p>
          </div>
        </div>
        <Link href="/admin/notifications/new" className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors">
          <Plus size={20} />
          إشعار جديد
        </Link>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <Bell size={48} className="text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">لا توجد إشعارات</h2>
          <p className="text-gray-400">اضغط على "إشعار جديد" لتبدأ.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notifications.map((notif: any) => (
            <div key={notif.id} className="bg-card border border-border rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white mb-2">{notif.title}</h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-3">{notif.message}</p>
                {notif.bot_name && (
                  <p className="text-xs text-primary mb-4">مرتبط بـ: {notif.bot_name}</p>
                )}
              </div>
              <div className="flex justify-between items-center border-t border-border pt-3 mt-3">
                <span className="text-xs text-gray-500">
                  {new Date(notif.created_at).toLocaleDateString('ar-EG')}
                </span>
                <DeleteNotificationButton id={notif.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}