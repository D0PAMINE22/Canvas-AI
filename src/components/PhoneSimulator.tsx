import React, { useState, useEffect } from "react";
import { Wifi, Battery, Signal, Lock, ShieldAlert, Smartphone, Clock, Grid, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PhoneSimulatorProps {
  imageUrl: string;
  title: string;
}

export default function PhoneSimulator({ imageUrl, title }: PhoneSimulatorProps) {
  const [isPreviewMode, setIsPreviewMode] = useState<"lock" | "home">("lock");
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    // Standard clock formatting
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const ampm = hours >= 12 ? "م" : "ص";
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setCurrentTime(`${hours}:${minutes} ${ampm}`);

      // Arabic formatted date
      const options: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };
      setCurrentDate(now.toLocaleDateString("ar-EG", options));
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div id="phone-simulator" className="flex flex-col items-center justify-center p-2">
      {/* Selector Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-4 gap-2 border border-slate-200/50 dark:border-slate-700/50">
        <button
          id="btn-preview-lock"
          onClick={() => setIsPreviewMode("lock")}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 flex items-center gap-1.5 ${
            isPreviewMode === "lock"
              ? "bg-white dark:bg-slate-950 text-emerald-600 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <Lock className="w-4 h-4" />
          شاشة القفل
        </button>
        <button
          id="btn-preview-home"
          onClick={() => setIsPreviewMode("home")}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 flex items-center gap-1.5 ${
            isPreviewMode === "home"
              ? "bg-white dark:bg-slate-950 text-emerald-600 shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <Grid className="w-4 h-4" />
          الشاشة الرئيسية
        </button>
      </div>

      {/* Outer Phone Frame */}
      <div className="relative w-[280px] h-[560px] md:w-[310px] md:h-[620px] rounded-[48px] bg-slate-950 p-3.5 shadow-2xl border-4 border-slate-800/80 ring-8 ring-slate-900/40 overflow-hidden flex flex-col">
        {/* Dynamic Notch / Island */}
        <div className="absolute top-5 left-1/2 transform -translate-x-1/2 w-28 h-6 bg-black rounded-full z-30 flex items-center justify-between px-3 text-[10px] text-white/40">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-blue-500/80"></div>
          </div>
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900"></div>
        </div>

        {/* Inner Screen Area */}
        <div className="relative w-full h-full rounded-[36px] overflow-hidden bg-slate-900 flex flex-col select-none">
          {/* Wallpaper Image */}
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title || "Wallpaper Preview"}
              className="absolute inset-0 w-full h-full object-cover z-0 transition-all duration-500 ease-out"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-emerald-950 flex flex-col items-center justify-center p-4 text-center z-0">
              <Smartphone className="w-12 h-12 text-slate-700 animate-pulse mb-3" />
              <p className="text-xs text-slate-500 font-sans">لم يتم اختيار أي خلفية بعد</p>
            </div>
          )}

          {/* Dark Overlay for better text readability */}
          <div className="absolute inset-0 bg-black/25 z-10 pointer-events-none"></div>

          {/* System Status Bar */}
          <div className="relative z-20 flex justify-between items-center px-6 pt-3 pb-1 text-white text-[11px] font-sans font-semibold drop-shadow-md">
            <span>{currentTime.split(" ")[0]}</span>
            <div className="flex items-center gap-1">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4 rotate-0" />
            </div>
          </div>

          {/* Screen Type Renderers */}
          <AnimatePresence mode="wait">
            {isPreviewMode === "lock" ? (
              <motion.div
                key="lockscreen"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="relative flex-1 flex flex-col justify-between items-center z-20 py-8 px-4"
              >
                {/* Time and Date */}
                <div className="text-center mt-6 drop-shadow-lg text-white">
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight select-none">
                    {currentTime.split(" ")[0]}
                  </h2>
                  <p className="text-xs md:text-sm font-medium opacity-90 mt-1.5 font-sans select-none">
                    {currentDate}
                  </p>
                </div>

                {/* Simulated notifications / Bottom widgets */}
                <div className="w-full flex flex-col gap-2 px-2 items-center">
                  <div className="w-full max-w-[220px] bg-white/10 backdrop-blur-md rounded-2xl p-2.5 border border-white/10 text-white flex items-start gap-2 text-right drop-shadow-md select-none">
                    <div className="bg-emerald-500/20 p-1.5 rounded-lg text-emerald-400 mt-0.5">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] opacity-75 font-sans">الآن</span>
                        <h4 className="text-[11px] font-bold">خلفيات الذكاء الاصطناعي</h4>
                      </div>
                      <p className="text-[10px] opacity-90 mt-0.5 truncate">تتوفر اليوم خلفيات جديدة كلياً بجودة 4K!</p>
                    </div>
                  </div>

                  {/* Lock Screen Shortcut Buttons */}
                  <div className="w-full flex justify-between items-center px-4 mt-4 text-white">
                    <div className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center border border-white/10 hover:bg-black/50 transition">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <p className="text-[10px] opacity-75 select-none font-medium text-center">اسحب للأعلى لفتح القفل</p>
                    <div className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center border border-white/10 hover:bg-black/50 transition">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="homescreen"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="relative flex-1 grid grid-cols-4 grid-rows-6 gap-3.5 px-5 py-8 z-20 items-center justify-center select-none"
              >
                {/* Home Screen Icons (Simulated glassmorphic apps) */}
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-md text-white/90">
                      {i === 0 ? (
                        <Smartphone className="w-5 h-5 text-emerald-400" />
                      ) : i === 1 ? (
                        <Clock className="w-5 h-5 text-amber-400" />
                      ) : i === 2 ? (
                        <Grid className="w-5 h-5 text-purple-400" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded bg-white/40"></div>
                      )}
                    </div>
                    <span className="text-[9px] text-white font-medium truncate max-w-full drop-shadow-md">
                      {i === 0 ? "المعرض" : i === 1 ? "خلفية اليوم" : i === 2 ? "الأدوات" : `تطبيق ${i}`}
                    </span>
                  </div>
                ))}

                {/* Bottom Dock */}
                <div className="col-span-4 mt-auto bg-white/15 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex justify-around items-center gap-2 drop-shadow-lg shadow-inner">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="w-10 h-10 rounded-xl bg-white/20 border border-white/10 flex items-center justify-center text-white"
                    >
                      <div className="w-3 h-3 rounded-full bg-white/50"></div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
