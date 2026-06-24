import React from "react";
import { Heart, Sparkles, Smartphone, Download, Image as ImageIcon } from "lucide-react";
import { Wallpaper } from "../types";
import { motion, AnimatePresence } from "motion/react";
import WallpaperCard from "./WallpaperCard";

interface FavoritesTabProps {
  wallpapers: Wallpaper[];
  onPreview: (wallpaper: Wallpaper) => void;
  onDownload: (wallpaper: Wallpaper) => void | Promise<void>;
  favoriteIds: string[];
  onToggleFavorite: (wallpaper: Wallpaper) => void;
  onNavigateToExplore: () => void;
}

export default function FavoritesTab({
  wallpapers,
  onPreview,
  onDownload,
  favoriteIds,
  onToggleFavorite,
  onNavigateToExplore,
}: FavoritesTabProps) {
  return (
    <div id="favorites-tab" className="text-right">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 border-b border-slate-50 dark:border-slate-800 pb-5">
        <button
          id="btn-nav-explore-favorites"
          onClick={onNavigateToExplore}
          className="px-4 py-2 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 font-bold text-xs rounded-xl flex items-center gap-1.5 hover:bg-rose-100 transition"
        >
          <Sparkles className="w-4 h-4" />
          اكتشف وتصفح المزيد من الخلفيات
        </button>

        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 justify-end">
            <span>مجموعتك المفضلة</span>
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">الخلفيات والأعمال الفنية التي نالت إعجابك واحتفظت بها</p>
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {wallpapers.length === 0 ? (
          <motion.div
            key="empty-favorites"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center text-center py-16 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 max-w-xl mx-auto space-y-6"
          >
            <div className="bg-slate-100 dark:bg-slate-800 p-5 rounded-full text-rose-400/80">
              <Heart className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-lg">لا توجد خلفيات مفضلة</h3>
              <p className="text-sm text-slate-400 dark:text-slate-500 max-w-sm leading-relaxed">
                لم تقم بإضافة أي خلفية إلى مفضلتك حتى الآن. تصفح اليوم واضغط على زر القلب لحفظها هنا للوصول السريع!
              </p>
            </div>
            <button
              id="btn-favorites-empty-action"
              onClick={onNavigateToExplore}
              className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm rounded-2xl shadow-lg hover:shadow-rose-500/10 transition-all flex items-center gap-2"
            >
              <Heart className="w-4.5 h-4.5 fill-white" />
              تصفح المعرض العام
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="favorites-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          >
            {wallpapers.map((wp) => (
              <WallpaperCard
                key={wp.id}
                wallpaper={wp}
                onPreview={onPreview}
                onDownload={onDownload}
                isFavorite={favoriteIds.includes(wp.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
