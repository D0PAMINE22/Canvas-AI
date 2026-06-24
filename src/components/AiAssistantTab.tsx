import React, { useState, useRef, useEffect } from "react";
import { Send, User, Sparkles, MessageSquare, RefreshCw, Star, ArrowLeftRight, HelpCircle } from "lucide-react";
import { CHATBOT_ROLES } from "../data";
import { ChatMessage } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface AiAssistantTabProps {
  onApplyPrompt: (prompt: string, category: string) => void;
}

const SUGGESTED_QUESTIONS = [
  { text: "اقترح فكرة خلفية خيالية مذهلة", cat: "anime" },
  { text: "اكتب لي محثاً سينمائياً لغابة ضبابية", cat: "nature" },
  { text: "أريد خلفية فضاء سريالية ملونة", cat: "space" },
  { text: "كيف أصنع خلفية نيون سايبربانك؟", cat: "cyberpunk" }
];

export default function AiAssistantTab({ onApplyPrompt }: AiAssistantTabProps) {
  const [selectedRole, setSelectedRole] = useState(CHATBOT_ROLES[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  // Seed initial welcome message based on selected role
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: `أهلاً بك! أنا **${selectedRole.name}**، رفيقك الذكي لتصميم الخلفيات. \n\n${selectedRole.description}\n\nكيف يمكنني مساعدتك اليوم في اختيار أو صياغة فكرة خلفية استثنائية لهاتفك؟`,
        timestamp: new Date(),
        modelUsed: selectedRole.model,
      }
    ]);
  }, [selectedRole]);

  // Scroll to bottom on new messages
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          selectedModel: selectedRole.model,
          systemRole: selectedRole.prompt,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل الخادم في الرد.");
      }

      const assistantMsg: ChatMessage = {
        id: `assist-${Date.now()}`,
        role: "assistant",
        content: data.content,
        timestamp: new Date(),
        modelUsed: data.modelUsed || selectedRole.model,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error: any) {
      console.error(error);
      const errMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: `عذراً، حدث خطأ أثناء الاتصال بالخادم الذكي: \n\n\`${error.message || "خطأ مجهول"}\` \n\nيرجى التأكد من تشغيل الخادم وتفعيل الـ API key الخاص بـ Gemini.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Extract English prompts found in code blocks to offer direct generation action
  const renderMessageContent = (content: string) => {
    const codeBlockRegex = /```(?:[a-zA-Z]*\n)?([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }

      const codeContent = match[1].trim();
      parts.push({ isCode: true, code: codeContent });
      lastIndex = codeBlockRegex.lastIndex;
    }

    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }

    if (parts.length === 0) {
      return <p className="whitespace-pre-line text-sm leading-relaxed">{content}</p>;
    }

    return (
      <div className="space-y-3">
        {parts.map((p, idx) => {
          if (typeof p === "string") {
            return <p key={idx} className="whitespace-pre-line text-sm leading-relaxed">{p}</p>;
          } else {
            return (
              <div key={idx} className="bg-slate-950 text-slate-100 rounded-xl p-3.5 my-2 border border-slate-800 text-left font-mono text-xs relative group/code overflow-x-auto">
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/code:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      onApplyPrompt(p.code, selectedRole.id === "pro_craftsman" ? "3d" : "anime");
                    }}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md font-sans text-[10px] font-extrabold flex items-center gap-1 transition"
                  >
                    <Sparkles className="w-3 h-3" />
                    تطبيق في المولد
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(p.code);
                    }}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md font-sans text-[10px] font-medium transition"
                  >
                    نسخ
                  </button>
                </div>
                <pre>{p.code}</pre>
              </div>
            );
          }
        })}
      </div>
    );
  };

  return (
    <div id="ai-assistant-tab" className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-right">
      
      {/* Sidebar: Role selection */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">اختر رفيقك الذكي في التصميم</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">لكل مساعد شخصية مميزة ونموذج ذكاء اصطناعي خاص به</p>
          </div>

          <div className="space-y-3">
            {CHATBOT_ROLES.map((role) => {
              const isSelected = selectedRole.id === role.id;
              return (
                <button
                  id={`role-btn-${role.id}`}
                  key={role.id}
                  onClick={() => setSelectedRole(role)}
                  className={`w-full p-4 rounded-2xl border text-right transition-all flex flex-col gap-2 ${
                    isSelected
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-950 dark:text-white"
                      : "bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 shadow-sm text-slate-500 dark:text-slate-400 font-semibold border border-slate-100 dark:border-slate-800">
                      {role.model === "gemini-3.1-pro-preview" ? "Gemini 3.1 Pro" : role.model === "gemini-3.1-flash-lite" ? "Gemini Lite Fast" : "Gemini 3.5 Flash"}
                    </span>
                    <h4 className="font-extrabold text-sm flex items-center gap-1.5">
                      {role.name}
                      {role.id === "pro_craftsman" && <Star className="w-4 h-4 fill-amber-400 text-amber-400" />}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    {role.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Chat Window */}
      <div className="lg:col-span-8 flex flex-col h-[520px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
          <button
            id="btn-clear-chat"
            onClick={() => {
              setMessages([
                {
                  id: "welcome-reset",
                  role: "assistant",
                  content: `تم إعادة تهيئة الحوار مع **${selectedRole.name}**!\n\nكيف تود أن نبدأ التصميم الآن؟`,
                  timestamp: new Date(),
                }
              ]);
            }}
            className="text-xs text-slate-400 hover:text-rose-500 flex items-center gap-1.5 font-medium transition"
            title="إعادة بدء المحادثة"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            تفريغ المحادثة
          </button>
          
          <div className="flex items-center gap-3">
            <div className="text-right">
              <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">{selectedRole.name}</h4>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">متصل الآن ومستعد للإلهام</span>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Messages Thread (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isAssistant = msg.role === "assistant";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 max-w-[85%] ${isAssistant ? "mr-0 ml-auto flex-row-reverse" : "mr-auto ml-0"}`}
                >
                  {/* Bubble content */}
                  <div className={`p-4 rounded-3xl text-right ${
                    isAssistant
                      ? "bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm"
                      : "bg-emerald-600 text-white rounded-tr-none shadow-md"
                  }`}>
                    {isAssistant ? (
                      renderMessageContent(msg.content)
                    ) : (
                      <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
                    )}
                    
                    {/* Model label / Time badge */}
                    <div className={`text-[9px] mt-2 font-sans opacity-60 flex items-center gap-1.5 ${isAssistant ? "justify-end" : "justify-start"}`}>
                      {isAssistant && msg.modelUsed && (
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 font-semibold">
                          {msg.modelUsed}
                        </span>
                      )}
                      <span>
                        {msg.timestamp.toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>

                  {/* Icon */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1 shadow-sm ${
                    isAssistant 
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-500" 
                      : "bg-emerald-500 text-white"
                  }`}>
                    {isAssistant ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Loading Indicator Bubble */}
          {loading && (
            <div className="flex gap-3 max-w-[80%] mr-0 ml-auto flex-row-reverse">
              <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-500 shadow-sm flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
                </div>
                <span className="text-xs">جاري تفكير وصياغة الرد الإبداعي...</span>
              </div>
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
            </div>
          )}
          <div ref={threadEndRef} />
        </div>

        {/* Suggested Prompt Chips */}
        {messages.length < 3 && !loading && (
          <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-950 flex flex-wrap gap-2 justify-end border-t border-slate-100 dark:border-slate-800/80">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button
                id={`suggest-chip-${idx}`}
                key={idx}
                onClick={() => handleSendMessage(q.text)}
                className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30 rounded-full border border-emerald-100/30 hover:border-emerald-500 transition duration-300"
              >
                {q.text}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/80 flex gap-2">
          <input
            id="chat-message-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSendMessage(input);
            }}
            placeholder="اسأل المساعد عن أفكار، أو اطلب تحويل فكرة في ذهنك لمحث ذكي..."
            className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-right transition"
          />
          <button
            id="btn-send-message"
            onClick={() => handleSendMessage(input)}
            disabled={!input.trim() || loading}
            className={`p-3 rounded-2xl text-white transition flex items-center justify-center ${
              !input.trim() || loading
                ? "bg-slate-300 dark:bg-slate-800 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-500 active:scale-95"
            }`}
          >
            <Send className="w-5 h-5 rotate-180" />
          </button>
        </div>
      </div>

    </div>
  );
}
