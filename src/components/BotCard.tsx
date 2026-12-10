"use client";

import { useState } from "react";
import { Bot, ShieldCheck, ExternalLink, ShieldAlert } from "lucide-react";

export default function BotCard({ bot }: { bot: any }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors flex flex-col justify-between h-full">
      <div className="flex items-center gap-4 mb-4">
        
        <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center border border-border shrink-0 overflow-hidden">
          {bot.image_url && !imgError ? (
            <img 
              src={bot.image_url} 
              alt={bot.name} 
              className="w-full h-full object-cover" 
              onError={() => setImgError(true)}
            />
          ) : (
            <Bot size={32} className="text-primary" />
          )}
        </div>

        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            {bot.name}
            {bot.is_verified ? (
              <span title="موثوق"><ShieldCheck size={18} className="text-green-500" /></span>
            ) : (
              <span title="غير موثوق"><ShieldAlert size={18} className="text-gray-500" /></span>
            )}
          </h3>
          <p className="text-sm text-gray-400">
            {bot.is_verified ? "موثوق ومعتمد" : "غير معتمد"}
          </p>
        </div>
      </div>

      {bot.description && (
        <p className="text-sm text-gray-400 mb-4 line-clamp-2" title={bot.description}>
          {bot.description}
        </p>
      )}
      
      <a 
        href={bot.telegram_url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          fetch("/api/track/bot-click", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ botId: bot.id }),
          }).catch(() => {});
        }}
        className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white py-2 rounded-lg transition-colors mt-4 font-medium"
      >
        الانتقال إلى البوت
        <ExternalLink size={18} />
      </a>
    </div>
  );
}