import React, { useState, useEffect } from "react";
import { Sparkles, Palette, Crop, ShieldAlert, CheckCircle, Flame, Layers, Wand2 } from "lucide-react";
import { CATEGORIES, SIZE_PRESETS } from "../data";
import { Wallpaper } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface AiCreatorTabProps {
  onWallpaperGenerated: (wallpaper: Wallpaper) => void;
  onPreview: (wallpaper: Wallpaper) => void;
}

const LOADING_STEPS = [
  "جاري إيقاظ خيال الذكاء الاصطناعي الفني...",
  "نقوم الآن بترجمة الكلمات وصياغة المشهد بذكاء...",
  "تحسين ضربات الفرشاة الرقمية وضبط مستويات الإضاءة البصرية...",
  "توليد بكسلات بدقة عالية جداً تتناسب مع أحدث الهواتف...",
  "تلميع الخلفية وإجراء الرندرة النهائية بدقة UHD الحارقة..."
];

export default function AiCreatorTab({ onWallpaperGenerated, onPreview }: AiCreatorTabProps) {
  const [prompt, setPrompt] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("anime");
  const [selectedSize, setSelectedSize] = useState<"1K" | "2K" | "4K">("1K");
  const [enableEnhance, setEnableEnhance] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<Wallpaper | null>(null);

  // Rotate loading text steps for better UX
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingStepIdx(0);
      interval = setInterval(() => {
        setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    const cat = CATEGORIES.find((c) => c.id === catId);
    if (cat) {
      // Pre-fill prompt if empty or simple
      if (!prompt.trim()) {
        setPrompt(cat.placeholderPromptAr);
      }
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("الرجاء كتابة وصف للخلفية أولاً.");
      return;
    }

    setLoading(true);
    setError(null);
    setGeneratedResult(null);

    try {
      const response = await fetch("/api/generate-wallpaper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          category: selectedCategory,
          size: selectedSize,
          aspectRatio: "9:16",
          enhance: enableEnhance,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل توليد الخلفية من الخادم.");
      }

      const newWallpaper: Wallpaper = {
        id: `gen-${Date.now()}`,
        title: prompt.slice(0, 20) + (prompt.length > 20 ? "..." : ""),
        prompt: data.enhancedPrompt || prompt,
        category: selectedCategory,
        url: data.imageUrl,
        size: selectedSize,
        aspectRatio: "9:16",
        date: "الآن",
        likes: 1,
        tags: [selectedCategory, selectedSize, "توليد_خاص"],
        isLocal: true,
      };

      setGeneratedResult(newWallpaper);
      onWallpaperGenerated(newWallpaper);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "حدث خطأ غير متوقع أثناء الاتصال بالذكاء الاصطناعي.");
    } finally {
      setLoading(false);
    }
  };

  const currentCategory = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div id="ai-creator-tab" className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-right">
      
      {/* Creation Config Section */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-50 dark:border-slate-800">
            <div className="bg-emerald-100 dark:bg-emerald-950/40 p-2.5 rounded-2xl text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">صمّم خلفيتك الإبداعية الخاصة</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">اكتب فكرتك وسيقوم الذكاء الاصطناعي برسمها بأعلى جودة</p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            {/* 1. Prompt Area */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <button
                  type="button"
                  onClick={() => {
                    if (currentCategory) setPrompt(currentCategory.placeholderPromptAr);
                  }}
                  className="text-xs text-emerald-600 hover:text-emerald-500 flex items-center gap-1.5 font-medium transition"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  اقتراح وصف جاهز
                </button>
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">وصف الخلفية (اكتب بالعربية أو الإنجليزية)</label>
              </div>
              <textarea
                id="creation-prompt-input"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="مثال: رائد فضاء يسبح في حقل من زهور النيون المتوهجة بأسلوب لوحة زيتية ملونة..."
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 p-4 text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none transition"
              />
            </div>

            {/* 2. Choose Art Style / Category */}
            <div>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-3">نمط الفن المطلوب</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      id={`style-selector-${cat.id}`}
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all ${
                        isSelected
                          ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                          : "bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <Palette className="w-4 h-4 mb-1.5" />
                      <span className="text-xs font-bold">{cat.nameAr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Prompt Enhancer Toggle */}
            <div className="flex items-center justify-between p-4 bg-emerald-50/50 dark:bg-emerald-950/10 rounded-2xl border border-emerald-100/30">
              <div className="flex items-center gap-3">
                <input
                  id="toggle-enhance"
                  type="checkbox"
                  checked={enableEnhance}
                  onChange={(e) => setEnableEnhance(e.target.checked)}
                  className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500/20 border-slate-300 dark:border-slate-700 focus:outline-none accent-emerald-600 cursor-pointer"
                />
                <div className="text-right">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">مُحسّن المحث التلقائي بالذكاء الاصطناعي</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">تطوير فكرتك تلقائياً وإضافة لمسات إبداعية وتفاصيل فنية سينمائية</p>
                </div>
              </div>
            </div>

            {/* 4. Select Resolution Size Preset (Required 1K, 2K, 4K) */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-sans">نسبة الأبعاد: 9:16 (شاشة الهاتف بالكامل)</span>
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">دقة وجودة الصورة (Resolution)</label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SIZE_PRESETS.map((preset) => {
                  const isSelected = selectedSize === preset.id;
                  return (
                    <button
                      id={`size-selector-${preset.id}`}
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedSize(preset.id)}
                      className={`relative flex items-center justify-between p-3.5 rounded-2xl border text-right transition-all ${
                        isSelected
                          ? "bg-slate-900 border-slate-900 dark:bg-white dark:border-white text-white dark:text-slate-900 shadow-md"
                          : "bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <div>
                        <h4 className="text-xs font-extrabold">{preset.name}</h4>
                        <p className="text-[10px] opacity-75 mt-0.5 font-sans">{preset.resolution}</p>
                      </div>
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md font-sans ${
                        isSelected 
                          ? "bg-emerald-500 text-white" 
                          : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      }`}>
                        {preset.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs p-4 rounded-2xl border border-rose-100 dark:border-rose-900/50 flex items-start gap-2 text-right">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold">فشل توليد الخلفية</h5>
                  <p className="mt-1 leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            {/* Generate Action Button */}
            <button
              id="btn-trigger-generate"
              type="submit"
              disabled={loading}
              className={`w-full py-4 px-6 rounded-2xl font-bold text-white transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
                loading
                  ? "bg-slate-400 dark:bg-slate-800 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 active:scale-[0.99]"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>جاري الرسم والتحضير...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  <span>توليد الخلفية الذكية الآن</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Generation Result & Mock Preview Section */}
      <div className="lg:col-span-5 flex flex-col items-center justify-center">
        <div className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 min-h-[450px] flex flex-col justify-center items-center relative overflow-hidden">
          
          <AnimatePresence mode="wait">
            {loading ? (
              // Loading State Screen
              <motion.div
                key="loading-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center text-center p-6 space-y-6 max-w-sm"
              >
                <div className="relative flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full border-4 border-emerald-500/10 border-t-emerald-500 animate-spin"></div>
                  <Sparkles className="w-8 h-8 text-emerald-500 absolute animate-bounce" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-extrabold text-slate-800 dark:text-slate-200">الذكاء الاصطناعي يبدع من أجلك</h4>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold min-h-[40px] px-4 leading-relaxed transition-all duration-500">
                    {LOADING_STEPS[loadingStepIdx]}
                  </p>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <motion.div
                    className="bg-emerald-500 h-full rounded-full"
                    animate={{ width: ["10%", "45%", "78%", "98%"] }}
                    transition={{ duration: 15, ease: "easeInOut", repeat: Infinity }}
                  />
                </div>
              </motion.div>
            ) : generatedResult ? (
              // Success Screen with instant actions
              <motion.div
                key="success-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center text-center space-y-4 w-full"
              >
                <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 rounded-full text-xs font-bold">
                  <CheckCircle className="w-4 h-4" />
                  تم التوليد بنجاح!
                </div>

                {/* Vertical Wallpaper Preview Frame */}
                <div className="relative w-[180px] h-[320px] rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 ring-4 ring-slate-900/10">
                  <img
                    src={generatedResult.url}
                    alt="Generated masterpiece"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">عملك الفني الفريد</h4>
                  <p className="text-[11px] text-slate-400 max-w-xs line-clamp-2 px-2 font-sans">{generatedResult.prompt}</p>
                </div>

                <div className="flex gap-2 w-full max-w-xs justify-center pt-2">
                  <button
                    id="btn-creator-preview"
                    onClick={() => onPreview(generatedResult)}
                    className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    تجربة ومحاكاة
                  </button>
                  <a
                    id="link-creator-download"
                    href={generatedResult.url}
                    download={`ai-wallpaper-${Date.now()}.png`}
                    className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    حفظ ومشاركة
                  </a>
                </div>
              </motion.div>
            ) : (
              // Empty / Prompting State Screen
              <motion.div
                key="empty-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center text-center p-6 space-y-4 max-w-xs"
              >
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-3xl text-slate-400">
                  <Palette className="w-10 h-10 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">استوديو معاينة الرسم</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 leading-relaxed">
                    بعد ضبط المعلمات وكتابة وصفك المميز، اضغط على زر التوليد في اليمين لمشاهدة سحر الرسم الرقمي لحظياً هنا.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

    </div>
  );
}
