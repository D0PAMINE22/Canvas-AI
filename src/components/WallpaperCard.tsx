import React, { useState } from "react";
import { Heart, Eye, Download, Sparkles, Smartphone } from "lucide-react";
import { Wallpaper } from "../types";
import { motion } from "motion/react";

interface WallpaperCardProps {
  key?: string | number;
  wallpaper: Wallpaper;
  onPreview: (wallpaper: Wallpaper) => void;
  onDownload: (wallpaper: Wallpaper) => void | Promise<void>;
  isFavorite?: boolean;
  onToggleFavorite?: (wallpaper: Wallpaper) => void;
}

export default function WallpaperCard({
  wallpaper,
  onPreview,
  onDownload,
  isFavorite = false,
  onToggleFavorite,
}: WallpaperCardProps) {
  const [localLiked, setLocalLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(wallpaper.likes || 0);

  const liked = onToggleFavorite ? isFavorite : localLiked;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(wallpaper);
      if (isFavorite) {
        setLikesCount((prev) => Math.max(0, prev - 1));
      } else {
        setLikesCount((prev) => prev + 1);
      }
    } else {
      if (localLiked) {
        setLocalLiked(false);
        setLikesCount((prev) => Math.max(0, prev - 1));
      } else {
        setLocalLiked(true);
        setLikesCount((prev) => prev + 1);
      }
    }
  };

  const getCategoryNameAr = (cat: string) => {
    const categoriesMap: { [key: string]: string } = {
      anime: "أنمي ورقمي",
      cyberpunk: "سايبربانك",
      nature: "طبيعة",
      space: "فضاء ومجرات",
      minimalist: "بسيط وجمالي",
      "3d": "مجسم ثلاثي الأبعاد",
      watercolor: "ألوان مائية",
      islamic: "زخارف وفن إسلامي",
    };
    return categoriesMap[cat] || "تصميم عام";
  };

  return (
    <motion.div
      id={`wallpaper-card-${wallpaper.id}`}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group relative bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 dark:border-slate-800 transition-all flex flex-col h-[380px]"
    >
      {/* Image Container with 9:16 vertical crop preview */}
      <div className="relative w-full h-[280px] overflow-hidden bg-slate-100 dark:bg-slate-950">
        <img
          src={wallpaper.url}
          alt={wallpaper.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Floating Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <span className="px-2.5 py-1 text-[11px] font-bold bg-slate-900/80 backdrop-blur-md text-white rounded-full font-sans border border-white/10 shadow-sm">
            {wallpaper.size}
          </span>
          {wallpaper.isLocal && (
            <span className="px-2.5 py-1 text-[11px] font-bold bg-emerald-600/90 backdrop-blur-md text-white rounded-full flex items-center gap-1 border border-emerald-400/20 shadow-sm">
              <Sparkles className="w-3 h-3 animate-pulse" />
              توليد فريد
            </span>
          )}
        </div>

        <div className="absolute top-3 left-3 z-10">
          <span className="px-2.5 py-1 text-[11px] font-bold bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-200 rounded-full shadow-sm border border-slate-100 dark:border-slate-800">
            {getCategoryNameAr(wallpaper.category)}
          </span>
        </div>

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4 gap-3 z-10">
          <button
            id={`btn-card-preview-${wallpaper.id}`}
            onClick={() => onPreview(wallpaper)}
            className="p-3 bg-white/90 backdrop-blur-sm text-slate-900 rounded-full hover:bg-emerald-600 hover:text-white hover:scale-110 transition-all shadow-lg flex items-center justify-center"
            title="معاينة على الهاتف"
          >
            <Smartphone className="w-5 h-5" />
          </button>
          <button
            id={`btn-card-download-${wallpaper.id}`}
            onClick={() => onDownload(wallpaper)}
            className="p-3 bg-emerald-600 text-white rounded-full hover:bg-emerald-500 hover:scale-110 transition-all shadow-lg flex items-center justify-center"
            title="تحميل بجودة عالية"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Description Section */}
      <div className="p-4 flex flex-col justify-between flex-1 text-right">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm md:text-base line-clamp-1">
            {wallpaper.title}
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 line-clamp-1 font-sans">
            {wallpaper.prompt}
          </p>
        </div>

        <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-50 dark:border-slate-800/80">
          <span className="text-[11px] text-slate-400 font-medium">
            {wallpaper.date}
          </span>

          <button
            id={`btn-card-like-${wallpaper.id}`}
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
              liked
                ? "text-rose-500 bg-rose-50 dark:bg-rose-950/30"
                : "text-slate-400 hover:text-rose-500 bg-slate-50 dark:bg-slate-800/50"
            }`}
          >
            <span className="text-xs font-semibold font-sans">{likesCount}</span>
            <Heart className={`w-4 h-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
