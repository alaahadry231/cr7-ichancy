"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, X, ExternalLink } from "lucide-react";

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [hasUnread, setHasUnread] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/notifications")
      .then(res => res.json())
      .then(data => {
        setNotifications(data.notifications || []);
        
        const lastRead = localStorage.getItem("notifications_last_read");
        if (data.notifications && data.notifications.length > 0) {
          const latestNotifTime = new Date(data.notifications[0].created_at).getTime();
          if (!lastRead || latestNotifTime > Number(lastRead)) {
            setHasUnread(true);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      localStorage.setItem("notifications_last_read", Date.now().toString());
      setHasUnread(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={handleOpen} className="relative text-gray-400 hover:text-primary transition-colors p-1">
        <Bell size={22} />
        {hasUnread && (
          <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-background"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="p-3 border-b border-border flex items-center justify-between">
            <h3 className="font-bold text-white text-sm">الإشعارات</h3>
            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white">
              <X size={16} />
            </button>
          </div>
          
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-center text-gray-500 py-8 text-sm">لا توجد إشعارات حالياً</p>
            ) : (
              notifications.map((notif: any) => (
                <div key={notif.id} className="p-4 border-b border-border last:border-0 hover:bg-background/50 transition-colors">
                  <h4 className="font-bold text-white text-sm mb-1">{notif.title}</h4>
                  <p className="text-gray-400 text-xs mb-2">{notif.message}</p>
                  
                  {/* زر الانتقال للبوت (إذا كان الإشعار مرتبط ببوت) */}
                  {notif.bot_id && notif.bot_telegram_url && (
                    <a 
                      href={notif.bot_telegram_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-md transition-colors font-medium mt-1"
                    >
                      الانتقال إلى البوت
                      <ExternalLink size={12} />
                    </a>
                  )}

                  {/* زر الرابط الخارجي (إذا كان الإشعار مرتبط برابط خارجي) */}
                  {notif.external_url && (
                    <a 
                      href={notif.external_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-md transition-colors font-medium mt-1"
                    >
                      {notif.external_url.includes("t.me") ? "تواصل معنا على تلغرام" : "المزيد"}
                      <ExternalLink size={12} />
                    </a>
                  )}
                  
                  <span className="block text-[10px] text-gray-600 mt-2">
                    {new Date(notif.created_at).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}