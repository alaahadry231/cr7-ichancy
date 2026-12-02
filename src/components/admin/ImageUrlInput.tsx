"use client";

import { validateImageUrl } from "@/lib/image-validator";
import { useState } from "react";
import { X, Plus, Image as ImageIcon } from "lucide-react";

interface ImageUrlInputProps {
  value: string[];
  onChange: (urls: string[]) => void;
}

export default function ImageUrlInput({ value, onChange }: ImageUrlInputProps) {
  const [currentUrl, setCurrentUrl] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const handleAdd = async () => {
    if (currentUrl.trim() && !value.includes(currentUrl.trim())) {
      setIsValidating(true);
      const isValid = await validateImageUrl(currentUrl.trim());
      setIsValidating(false);
      
      if (isValid) {
        onChange([...value, currentUrl.trim()]);
        setCurrentUrl("");
      } else {
        alert("الرابط غير صالح أو لا يحتوي على صورة. جرب رابط صورة آخر.");
      }
    }
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {/* إدخال الرابط */}
      <div className="flex gap-2">
        <input
          type="url"
          value={currentUrl}
          onChange={(e) => setCurrentUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary"
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={isValidating}
          className="bg-primary hover:bg-primary-hover text-white px-4 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 min-w-[100px] justify-center"
        >
          {isValidating ? (
            "جاري التحقق..."
          ) : (
            <>
              <Plus size={18} />
              إضافة
            </>
          )}
        </button>
      </div>

      {/* معاينة الصور المضافة */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
          {value.map((url, index) => (
            <div key={index} className="relative group bg-background border border-border rounded-lg overflow-hidden aspect-video flex items-center justify-center">
              <img 
                src={url} 
                alt={`Preview ${index + 1}`} 
                className="object-cover w-full h-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="hidden absolute inset-0 flex flex-col items-center justify-center text-red-500 bg-background">
                <ImageIcon size={24} />
                <span className="text-xs mt-1">رابط غير صالح</span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute top-1 left-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}