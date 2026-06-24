import React, { useState, useEffect } from "react";
import { Smartphone, Sparkles, Heart, Download, ImageIcon, MessageSquare, Plus, Grid, Calendar, Info, X, Zap, ArrowLeft, Layers, Compass } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SEEDED_WALLPAPERS, CATEGORIES } from "./data";
import { Wallpaper } from "./types";
import PhoneSimulator from "./components/PhoneSimulator";
import WallpaperCard from "./components/WallpaperCard";
import AiCreatorTab from "./components/AiCreatorTab";
import AiAssistantTab from "./components/AiAssistantTab";
import GalleryTab from "./components/GalleryTab";
import FavoritesTab from "./components/FavoritesTab";

export default function App() {
  const [activeTab, setActiveTab] = useState<"explore" | "create" | "chat" | "gallery" | "favorites">("explore");
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [localWallpapers, setLocalWallpapers] = useState<Wallpaper[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewWallpaper, setPreviewWallpaper] = useState<Wallpaper | null>(null);

  // Initialize and load saved local storage wallpapers
  useEffect(() => {
    // Combine seeded wallpapers + local wallpapers
    setWallpapers(SEEDED_WALLPAPERS);

    const saved = localStorage.getItem("ai_wallpapers_gallery");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setLocalWallpapers(parsed);
      } catch (e) {
        console.error("Error reading wallpapers gallery:", e);
      }
    }

    const savedFavorites = localStorage.getItem("ai_wallpapers_favorites");
    if (savedFavorites) {
      try {
        setFavoriteIds(JSON.parse(savedFavorites));
      } catch (e) {
        console.error("Error reading favorites:", e);
      }
    }
  }, []);

  // Toggle wallpaper as favorite
  const handleToggleFavorite = (wp: Wallpaper) => {
    setFavoriteIds((prev) => {
      const isAlreadyFav = prev.includes(wp.id);
      let updated;
      if (isAlreadyFav) {
        updated = prev.filter((id) => id !== wp.id);
      } else {
        updated = [...prev, wp.id];
      }
      localStorage.setItem("ai_wallpapers_favorites", JSON.stringify(updated));
      return updated;
    });
  };

  // Handle saving new generated wallpapers
  const handleWallpaperGenerated = (newWp: Wallpaper) => {
    const updated = [newWp, ...localWallpapers];
    setLocalWallpapers(updated);
    localStorage.setItem("ai_wallpapers_gallery", JSON.stringify(updated));
    // Instantly switch tab to gallery to let them admire it or auto-show preview
    setActiveTab("gallery");
    setPreviewWallpaper(newWp);
  };

  // Delete wallpaper from gallery
  const handleDeleteLocalWallpaper = (id: string) => {
    const updated = localWallpapers.filter((w) => w.id !== id);
    setLocalWallpapers(updated);
    localStorage.setItem("ai_wallpapers_gallery", JSON.stringify(updated));
    if (previewWallpaper && previewWallpaper.id === id) {
      setPreviewWallpaper(null);
    }
  };

  // Trigger from chat to transfer prompt and switch to creation tab
  const handleApplyPromptFromChat = (promptText: string, categoryId: string) => {
    // Fill the prompt in a custom way
    const element = document.getElementById("creation-prompt-input") as HTMLTextAreaElement;
    if (element) {
      element.value = promptText;
    }
    // Also trigger tab change
    setActiveTab("create");
    // Wait a brief tick for tab rendering to set prompt value state
    setTimeout(() => {
      const liveInput = document.getElementById("creation-prompt-input") as HTMLTextAreaElement;
      if (liveInput) {
        liveInput.value = promptText;
        liveInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
      const styleBtn = document.getElementById(`style-selector-${categoryId}`);
      if (styleBtn) {
        styleBtn.click();
      }
    }, 100);
  };

  // Universal high-quality downloader
  const handleDownloadWallpaper = async (wp: Wallpaper) => {
    try {
      if (wp.url.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = wp.url;
        link.download = `${wp.title || "ai-wallpaper"}-${wp.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const response = await fetch(wp.url);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `${wp.title || "ai-wallpaper"}-${wp.id}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }
    } catch (err) {
      console.warn("Blob fetch download blocked, fallback to open window", err);
      window.open(wp.url, "_blank");
    }
  };

  // Filter wallpapers
  const filteredWallpapers = wallpapers.filter((wp) => {
    const matchFilter = selectedFilter === "all" || wp.category === selectedFilter;
    const matchSearch =
      wp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wp.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wp.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchFilter && matchSearch;
  });

  // Pick first seeded as daily featured hero
  const featuredHero = SEEDED_WALLPAPERS[0];

  // Derive unique list of all available wallpapers (seeded + local) to get favorites
  const allAvailableWallpapers = Array.from(
    new Map([...localWallpapers, ...wallpapers].map((w) => [w.id, w])).values()
  );
  const favoriteWallpapers = allAvailableWallpapers.filter((wp) =>
    favoriteIds.includes(wp.id)
  );

  return (
    <div id="main-app" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-400">
      
      {/* Immersive Top Visual Border */}
      <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 w-full"></div>

      {/* Primary Navigation & Brand Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Main Tabs Navigation */}
          <nav className="flex items-center bg-slate-900/80 rounded-2xl p-1 gap-1 border border-slate-800 w-full md:w-auto overflow-x-auto justify-between md:justify-start">
            <button
              id="tab-btn-favorites"
              onClick={() => setActiveTab("favorites")}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300 flex items-center gap-1.5 shrink-0 ${
                activeTab === "favorites"
                  ? "bg-rose-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <div className="relative">
                <Heart className={`w-4 h-4 ${favoriteIds.length > 0 ? "fill-white text-white" : ""}`} />
                {favoriteIds.length > 0 && (
                  <span className="absolute -top-1.5 -left-1.5 bg-rose-500 text-white font-sans text-[8px] font-extrabold w-3.5 h-3.5 rounded-full flex items-center justify-center animate-bounce">
                    {favoriteIds.length}
                  </span>
                )}
              </div>
              المفضلة
            </button>

            <button
              id="tab-btn-gallery"
              onClick={() => setActiveTab("gallery")}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300 flex items-center gap-1.5 shrink-0 ${
                activeTab === "gallery"
                  ? "bg-emerald-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <div className="relative">
                <ImageIcon className="w-4 h-4" />
                {localWallpapers.length > 0 && (
                  <span className="absolute -top-1.5 -left-1.5 bg-rose-500 text-white font-sans text-[8px] font-extrabold w-3.5 h-3.5 rounded-full flex items-center justify-center animate-bounce">
                    {localWallpapers.length}
                  </span>
                )}
              </div>
              معرضي الخاص
            </button>

            <button
              id="tab-btn-chat"
              onClick={() => setActiveTab("chat")}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300 flex items-center gap-1.5 shrink-0 ${
                activeTab === "chat"
                  ? "bg-emerald-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              المساعد الإبداعي
            </button>

            <button
              id="tab-btn-create"
              onClick={() => setActiveTab("create")}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300 flex items-center gap-1.5 shrink-0 ${
                activeTab === "create"
                  ? "bg-emerald-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              المولد الذكي
            </button>

            <button
              id="tab-btn-explore"
              onClick={() => setActiveTab("explore")}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-300 flex items-center gap-1.5 shrink-0 ${
                activeTab === "explore"
                  ? "bg-emerald-600 text-white shadow-lg"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Grid className="w-4 h-4" />
              تصفح اليوم
            </button>
          </nav>

          {/* Logo Brand Title (Aligned right for Arabic reading flow) */}
          <div className="flex items-center gap-3 md:order-last">
            <div className="text-right">
              <h1 className="text-lg md:text-xl font-black tracking-tight text-white flex items-center gap-2 justify-end">
                <span>رواق الخلفيات</span>
                <span className="text-emerald-500 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-lg text-xs tracking-widest uppercase font-mono">AI PRO</span>
              </h1>
              <p className="text-[10px] text-slate-400 mt-0.5">مولد خلفيات الهواتف الفاخرة بدقة 1K, 2K, 4K يومياً</p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Smartphone className="w-5 h-5" />
            </div>
          </div>

        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <AnimatePresence mode="wait">
          {activeTab === "explore" && (
            <motion.div
              key="explore-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-10 text-right"
            >
              {/* Daily Featured Wallpaper Hero Section */}
              <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl p-6 md:p-8 flex flex-col md:flex-row-reverse gap-8 items-center">
                {/* Visual Glow Effect */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

                {/* Left Side: Mock Frame preview */}
                <div className="relative shrink-0 w-[200px] h-[356px] rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 ring-4 ring-emerald-500/20 self-center">
                  <img
                    src={featuredHero.url}
                    alt={featuredHero.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/10 z-10 pointer-events-none"></div>
                  <div className="absolute top-3 right-3 bg-rose-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1 border border-rose-400/20 animate-pulse">
                    <Zap className="w-2.5 h-2.5" />
                    خلفية اليوم الموصى بها
                  </div>
                </div>

                {/* Right Side: Detailed Story and Prompt descriptions */}
                <div className="flex-1 space-y-5 z-10 text-right">
                  <div className="flex justify-end items-center gap-2">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold font-sans">4K Ultra HD</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-sans">
                      اليوم
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl md:text-3xl font-black text-white">{featuredHero.title}</h2>
                    <p className="text-sm text-slate-400 leading-relaxed max-w-2xl font-medium">
                      عمل فني تم تصميمه بعناية فائقة وتفاصيل سينمائية متقدمة. يجمع بين البعد الكوني والأضواء المتوهجة، ومعد خصيصاً ليضفي رونقاً مذهلاً وفخامة على شاشة هاتفك المحمول.
                    </p>
                  </div>

                  {/* Enhanced prompt box for copying or instant recreation */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between text-left">
                    <button
                      id="btn-featured-copy"
                      onClick={() => {
                        navigator.clipboard.writeText(featuredHero.prompt);
                      }}
                      className="w-full sm:w-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl border border-slate-800 transition"
                    >
                      نسخ المحث الفني
                    </button>
                    <p className="font-mono text-xs text-slate-400 truncate max-w-md w-full">{featuredHero.prompt}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 justify-end pt-2">
                    <button
                      id="btn-featured-preview"
                      onClick={() => setPreviewWallpaper(featuredHero)}
                      className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl transition flex items-center gap-2"
                    >
                      <Smartphone className="w-4.5 h-4.5" />
                      معاينة تفاعلية على الهاتف
                    </button>
                    <button
                      id="btn-featured-download"
                      onClick={() => handleDownloadWallpaper(featuredHero)}
                      className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center gap-2"
                    >
                      <Download className="w-4.5 h-4.5" />
                      تحميل بدقة كاملة
                    </button>
                  </div>
                </div>
              </div>

              {/* Curated Feed Filters & Search Bar */}
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  {/* Search Bar */}
                  <div className="relative w-full md:w-72">
                    <input
                      id="feed-search-input"
                      type="text"
                      placeholder="البحث بالكلمات، الوسوم..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-right"
                    />
                  </div>

                  <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
                    المكتبة اليومية المنسقة
                    <Compass className="w-5 h-5 text-emerald-500" />
                  </h3>
                </div>

                {/* Filter Buttons */}
                <div className="flex gap-2 overflow-x-auto pb-2 justify-start md:justify-end">
                  {CATEGORIES.map((cat) => (
                    <button
                      id={`filter-btn-${cat.id}`}
                      key={cat.id}
                      onClick={() => setSelectedFilter(cat.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold transition shrink-0 ${
                        selectedFilter === cat.id
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10"
                          : "bg-slate-900 text-slate-400 hover:bg-slate-850 hover:text-slate-200"
                      }`}
                    >
                      {cat.nameAr}
                    </button>
                  ))}
                  <button
                    id="filter-btn-all"
                    onClick={() => setSelectedFilter("all")}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition shrink-0 ${
                      selectedFilter === "all"
                        ? "bg-emerald-600 text-white shadow-md"
                        : "bg-slate-900 text-slate-400 hover:bg-slate-850 hover:text-slate-200"
                    }`}
                  >
                    الكل
                  </button>
                </div>

                {/* Wallpaper Feed Grid */}
                {filteredWallpapers.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 font-medium">
                    لم نجد أي خلفيات تطابق بحثك حالياً. حاول استخدام وسوم أخرى.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredWallpapers.map((wp) => (
                      <WallpaperCard
                        key={wp.id}
                        wallpaper={wp}
                        onPreview={setPreviewWallpaper}
                        onDownload={handleDownloadWallpaper}
                        isFavorite={favoriteIds.includes(wp.id)}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "create" && (
            <motion.div
              key="create-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <AiCreatorTab
                onWallpaperGenerated={handleWallpaperGenerated}
                onPreview={setPreviewWallpaper}
              />
            </motion.div>
          )}

          {activeTab === "chat" && (
            <motion.div
              key="chat-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <AiAssistantTab onApplyPrompt={handleApplyPromptFromChat} />
            </motion.div>
          )}

          {activeTab === "gallery" && (
            <motion.div
              key="gallery-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <GalleryTab
                wallpapers={localWallpapers}
                onPreview={setPreviewWallpaper}
                onDownload={handleDownloadWallpaper}
                onDelete={handleDeleteLocalWallpaper}
                onNavigateToCreate={() => setActiveTab("create")}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
              />
            </motion.div>
          )}

          {activeTab === "favorites" && (
            <motion.div
              key="favorites-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <FavoritesTab
                wallpapers={favoriteWallpapers}
                onPreview={setPreviewWallpaper}
                onDownload={handleDownloadWallpaper}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                onNavigateToExplore={() => setActiveTab("explore")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Dynamic Smartphone Preview Overlay Modal */}
      <AnimatePresence>
        {previewWallpaper && (
          <motion.div
            id="preview-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            {/* Modal Container */}
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-[32px] overflow-hidden max-w-4xl w-full flex flex-col md:flex-row relative shadow-2xl"
            >
              {/* Close Button */}
              <button
                id="btn-close-preview"
                onClick={() => setPreviewWallpaper(null)}
                className="absolute top-6 left-6 p-2 bg-slate-950/60 text-slate-400 hover:text-white rounded-full transition z-10 hover:scale-110"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left Side: Phone Simulator Preview Canvas */}
              <div className="p-6 md:p-8 flex-1 flex items-center justify-center bg-slate-950">
                <PhoneSimulator
                  imageUrl={previewWallpaper.url}
                  title={previewWallpaper.title}
                />
              </div>

              {/* Right Side: Design Details & Prompts (Aligned right) */}
              <div className="p-6 md:p-8 flex-1 flex flex-col justify-between text-right border-t md:border-t-0 md:border-r border-slate-800">
                <div className="space-y-6">
                  <div>
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold font-sans">
                      {previewWallpaper.size} Resolution
                    </span>
                    <h3 className="text-xl md:text-2xl font-black text-white mt-3">{previewWallpaper.title}</h3>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">المحث الإملائي الفني بالكامل</h4>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left overflow-x-auto max-h-32">
                      <pre className="font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{previewWallpaper.prompt}</pre>
                    </div>
                  </div>

                  <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800/50 space-y-2 text-sm leading-relaxed">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span className="font-semibold font-sans">{previewWallpaper.category}</span>
                      <span className="font-bold text-slate-300">النمط الفني</span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span className="font-semibold font-sans">{previewWallpaper.date}</span>
                      <span className="font-bold text-slate-300">تاريخ الإصدار</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    id="btn-modal-close-action"
                    onClick={() => setPreviewWallpaper(null)}
                    className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl transition"
                  >
                    إغلاق المعاينة
                  </button>
                  <button
                    id="btn-modal-download-action"
                    onClick={() => handleDownloadWallpaper(previewWallpaper)}
                    className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/10 transition flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    تحميل الخلفية الآن
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-slate-900/80 bg-slate-950 py-6 mt-12 text-center text-xs text-slate-500 select-none">
        <p className="font-sans">© 2026 رواق الخلفيات الذكي. جميع الحقوق محفوظة.</p>
        <p className="mt-1 font-medium text-slate-600">تم التطوير والبرمجة بالكامل بدعم من نماذج الذكاء الاصطناعي الأقوى Gemini وImagen</p>
      </footer>

    </div>
  );
}
