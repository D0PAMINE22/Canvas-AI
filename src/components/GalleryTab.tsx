import React from "react";
import { Sparkles, Trash2, Smartphone, Download, Image as ImageIcon } from "lucide-react";
import { Wallpaper } from "../types";
import { motion, AnimatePresence } from "motion/react";
import WallpaperCard from "./WallpaperCard";

interface GalleryTabProps {
  wallpapers: Wallpaper[];
  onPreview: (wallpaper: Wallpaper) => void;
  onDownload: (wallpaper: Wallpaper) => void | Promise<void>;
  onDelete: (id: string) => void;
  onNavigateToCreate: () => void;
  favoriteIds: string[];
  onToggleFavorite: (wallpaper: Wallpaper) => void;
}

export default function GalleryTab({
  wallpapers,
  onPreview,
  onDownload,
  onDelete,
  onNavigateToCreate,
  favoriteIds,
  onToggleFavorite,
}: GalleryTabProps) {
  return (
    <div id="gallery-tab" className="text-right">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 border-b border-slate-50 dark:border-slate-800 pb-5">
        <button
          id="btn-nav-create-gallery"
          onClick={onNavigateToCreate}
          className="px-4 py-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold text-xs rounded-xl flex items-center gap-1.5 hover:bg-emerald-100 transition"
        >
          <Sparkles className="w-4 h-4" />
          توليد خلفية جديدة الآن
        </button>

        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">معرض إبداعاتك الفريدة</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">الخلفيات التي قمت بتوليدها وتصميمها بواسطة الذكاء الاصطناعي</p>
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {wallpapers.length === 0 ? (
          <motion.div
            key="empty-gallery"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center text-center py-16 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 max-w-xl mx-auto space-y-6"
          >
            <div className="bg-slate-100 dark:bg-slate-800 p-5 rounded-full text-slate-400">
              <ImageIcon className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-lg">المعرض فارغ تماماً</h3>
              <p className="text-sm text-slate-400 dark:text-slate-500 max-w-sm leading-relaxed">
                لم تقم بتصميم وتوليد أي خلفيات بعد. استخدم المولد الذكي أو استشر المساعد الإبداعي لإنشاء تحفتك الأولى!
              </p>
            </div>
            <button
              id="btn-gallery-empty-action"
              onClick={onNavigateToCreate}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-2xl shadow-lg hover:shadow-emerald-500/10 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4.5 h-4.5" />
              ابدأ التصميم الآن
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="gallery-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          >
            {wallpapers.map((wp) => (
              <div key={wp.id} className="relative group">
                <WallpaperCard
                  wallpaper={wp}
                  onPreview={onPreview}
                  onDownload={onDownload}
                  isFavorite={favoriteIds.includes(wp.id)}
                  onToggleFavorite={onToggleFavorite}
                />
                
                {/* Delete button layered on bottom left */}
                <button
                  id={`btn-delete-${wp.id}`}
                  onClick={() => onDelete(wp.id)}
                  className="absolute bottom-4 left-4 p-2 text-slate-400 hover:text-rose-600 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-slate-100 dark:border-slate-800 rounded-lg transition-all z-20 shadow-sm"
                  title="حذف من المعرض"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
