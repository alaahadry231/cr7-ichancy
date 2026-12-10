"use client";

import { useState } from "react";
import { Copy, Check, ChevronRight, ChevronLeft, X, Image as ImageIcon } from "lucide-react";

export default function PackageCard({ pkg }: { pkg: any }) {
  const [copied, setCopied] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const images = pkg.images || [];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(pkg.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <>
      <div className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-white">{pkg.name}</h3>
          <div className="flex flex-col items-end gap-2">
            <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-bold shrink-0">ريت: {pkg.rate}</span>
            {pkg.result_status && (
              <span className={`px-2 py-0.5 rounded text-xs font-bold border ${
                pkg.result_status === 'won' ? 'bg-green-500/10 text-green-500 border-green-500/30' :
                pkg.result_status === 'lost' ? 'bg-red-500/10 text-red-500 border-red-500/30' :
                'bg-yellow-500/10 text-yellow-500 border-yellow-500/30'
              }`}>
                {pkg.result_status === 'won' ? 'رابح' : pkg.result_status === 'lost' ? 'خاسر' : 'قيد الانتظار'}
              </span>
            )}
            {/* عرض سبب الخسارة (إذا كانت الحالة "خاسر" والسبب موجود) */}
            {pkg.result_status === 'lost' && pkg.loss_reason && (
              <p className="text-xs text-red-400 text-right">{pkg.loss_reason}</p>
            )}
          </div>
        </div>
        
        <div className="space-y-3 mb-6 text-gray-400 text-sm flex-grow">
          <p>عدد الخيارات: <span className="text-white font-bold">{pkg.options_count}</span></p>
          <div className="flex items-center gap-2">
            <span>الكود:</span> 
            <span className="text-white font-mono bg-background px-2 py-1 rounded border border-border tracking-wider">{pkg.code}</span>
          </div>
        </div>

        <div className="space-y-2 mt-auto">
          <button onClick={handleCopyCode} className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg transition-colors font-medium ${copied ? 'bg-green-500 text-white' : 'bg-primary hover:bg-primary-hover text-white'}`}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? "تم النسخ!" : "نسخ كود البكج"}
          </button>

          {images.length > 0 && (
            <button onClick={() => { setCurrentImageIndex(0); setIsGalleryOpen(true); }} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-background text-white border border-border hover:border-primary transition-colors font-medium">
              <ImageIcon size={18} />
              عرض صور البكج ({images.length})
            </button>
          )}
        </div>
      </div>

      {isGalleryOpen && images.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4">
          <button className="absolute top-6 right-6 text-gray-400 hover:text-white bg-white/10 p-2 rounded-full transition-colors" onClick={() => setIsGalleryOpen(false)}>
            <X size={24} />
          </button>
          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold text-white">{pkg.name}</h2>
            <p className="text-gray-400">صورة {currentImageIndex + 1} من {images.length}</p>
          </div>
          <div className="relative w-full max-w-5xl flex items-center justify-center h-[70vh]">
            <img src={images[currentImageIndex].url} alt={pkg.name} className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
            {images.length > 1 && (
              <>
                <button onClick={prevImage} className="absolute right-0 md:-right-16 bg-white/10 hover:bg-primary text-white p-3 rounded-full transition-colors backdrop-blur-md"><ChevronRight size={28} /></button>
                <button onClick={nextImage} className="absolute left-0 md:-left-16 bg-white/10 hover:bg-primary text-white p-3 rounded-full transition-colors backdrop-blur-md"><ChevronLeft size={28} /></button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-6 overflow-x-auto max-w-full pb-2">
              {images.map((img: any, idx: number) => (
                <button key={idx} onClick={() => setCurrentImageIndex(idx)} className={`w-20 h-14 shrink-0 rounded-md overflow-hidden border-2 transition-all ${idx === currentImageIndex ? 'border-primary scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}>
                  <img src={img.url} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}