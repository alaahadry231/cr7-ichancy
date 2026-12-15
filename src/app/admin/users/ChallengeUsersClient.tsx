"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Search,
  Trophy,
  Users,
} from "lucide-react";

interface TelegramUser {
  id: number;
  telegram_id: string;
  username: string | null;
  first_name: string;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
  predictions_count: number;
  total_points: number;
}

export default function ChallengeUsersClient() {
  const [users, setUsers] = useState<TelegramUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/challenge/admin/users");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر تحميل المستخدمين");
      } else {
        setUsers(data.users || []);
      }
    } catch {
      setError("خطأ في الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.first_name.toLowerCase().includes(q) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      u.telegram_id.toLowerCase().includes(q)
    );
  });

  const activePredictorsCount = users.filter((u) => u.predictions_count > 0).length;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-primary mb-2 transition-colors"
          >
            <ArrowRight size={16} />
            العودة للوحة التحكم
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            <Users className="text-primary" size={28} />
            مستخدمو تيليغرام المسجلون
          </h1>
        </div>

        <button
          onClick={fetchUsers}
          className="bg-card border border-border hover:border-primary text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          تحديث القائمة
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">إجمالي المسجلين بتيليغرام</p>
            <h3 className="text-3xl font-bold text-white">{users.length}</h3>
          </div>
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <Users size={24} />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">مشاركون بتوقعات فعلية</p>
            <h3 className="text-3xl font-bold text-white">{activePredictorsCount}</h3>
          </div>
          <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center text-green-400">
            <Trophy size={24} />
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl border bg-red-500/10 border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Search & Table */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-bold text-white">
            قائمة الأعضاء ({filteredUsers.length})
          </h2>
          <div className="relative">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="بحث بالاسم، المعرّف، أو ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-background border border-border rounded-xl pr-9 pl-3 py-2 text-sm text-white focus:border-primary outline-none w-full sm:w-64"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-gray-400 text-sm py-8 text-center">جاري تحميل المستخدمين...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">
            لا يوجد مستخدمون مطابقون للبحث.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead>
                <tr className="text-xs text-gray-400 border-b border-border">
                  <th className="py-3 px-3">#</th>
                  <th className="py-3 px-3">المستخدم</th>
                  <th className="py-3 px-3">تيليغرام</th>
                  <th className="py-3 px-3">Telegram ID</th>
                  <th className="py-3 px-3 text-center">التوقعات</th>
                  <th className="py-3 px-3 text-center">النقاط</th>
                  <th className="py-3 px-3">تاريخ التسجيل</th>
                  <th className="py-3 px-3">آخر دخول</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredUsers.map((u, idx) => (
                  <tr key={u.id} className="hover:bg-background/40 transition-colors">
                    <td className="py-3 px-3 text-gray-400">{idx + 1}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        {u.photo_url ? (
                          <img
                            src={u.photo_url}
                            alt={u.first_name}
                            className="w-9 h-9 rounded-full object-cover border border-border shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold shrink-0">
                            {u.first_name.charAt(0)}
                          </div>
                        )}
                        <span className="font-bold text-white">{u.first_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3" dir="ltr">
                      {u.username ? (
                        <a
                          href={`https://t.me/${u.username}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1 text-xs font-medium"
                        >
                          @{u.username}
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="text-gray-500 text-xs">بدون معرّف</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-400 font-mono" dir="ltr">
                      {u.telegram_id}
                    </td>
                    <td className="py-3 px-3 text-center text-gray-200 font-semibold">
                      {u.predictions_count}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="bg-primary/15 text-primary px-2.5 py-0.5 rounded-full text-xs font-bold">
                        {u.total_points}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-400">
                      {new Date(u.created_at).toLocaleString("ar-EG")}
                    </td>
                    <td className="py-3 px-3 text-xs text-gray-400">
                      {new Date(u.updated_at).toLocaleString("ar-EG")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
